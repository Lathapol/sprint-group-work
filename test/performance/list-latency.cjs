const assert = require('node:assert/strict');
const os = require('node:os');
const { randomBytes, randomUUID } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { PrismaClient } = require('@prisma/client');
const { createApp } = require('../../dist/app');

const sampleCount = Number(process.env.LIST_LATENCY_SAMPLES ?? 100);
const warmupCount = Number(process.env.LIST_LATENCY_WARMUPS ?? 20);
const fixtureCount = 1000;

async function main() {
  assert.ok(process.env.TEST_DATABASE_URL, 'Set TEST_DATABASE_URL to a disposable migrated PostgreSQL database.');
  const db = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL });
  const fixture = randomUUID();
  let server;
  const actorIds = [];
  try {
    const owners = await Promise.all([0, 1].map(i => db.user.create({ data: {
      username: `perf-owner-${i}-${fixture}`, role: 'REQUESTER', passwordHash: 'synthetic-performance-fixture',
    } })));
    const reviewers = await Promise.all([0, 1].map(i => db.user.create({ data: {
      username: `perf-reviewer-${i}-${fixture}`, role: 'REVIEWER', passwordHash: 'synthetic-performance-fixture',
    } })));
    actorIds.push(...owners.map(actor => actor.id), ...reviewers.map(actor => actor.id));
    const tokens = new Map();
    for (const actor of [...owners, ...reviewers]) {
      const token = randomBytes(32).toString('hex');
      tokens.set(actor.id, token);
      await db.session.create({ data: { id: token, userId: actor.id, expiresAt: new Date(Date.now() + 60 * 60 * 1000) } });
    }
    const states = ['PENDING', 'IN_REVIEW', 'RETURNED', 'AWAITING_SECOND_APPROVAL', 'APPROVED', 'REJECTED', 'WITHDRAWN'];
    const categories = ['PURCHASE', 'TRAVEL', 'FUNDING', 'REIMBURSEMENT'];
    const fixtures = Array.from({ length: fixtureCount }, (_, index) => {
      const state = states[index % states.length];
      const reviewer = reviewers[(Math.floor(index / 7) + index) % reviewers.length];
      const final = state === 'APPROVED' || state === 'REJECTED';
      return {
        title: `F11 latency fixture ${fixture} ${String(index).padStart(4, '0')}`,
        category: categories[index % categories.length],
        amount: state === 'AWAITING_SECOND_APPROVAL' ? '50000.00' : ((index % 10000) + 1).toFixed(2),
        justification: `Synthetic list latency request ${index}`,
        requesterId: owners[index % owners.length].id,
        reviewerId: ['PENDING', 'WITHDRAWN'].includes(state) ? null : reviewer.id,
        secondReviewerId: null,
        firstApprovedAt: state === 'AWAITING_SECOND_APPROVAL' ? new Date() : null,
        state,
        decisionReason: ['RETURNED', 'REJECTED'].includes(state) ? 'Synthetic benchmark decision' : null,
        decidedAt: final ? new Date() : null,
      };
    });
    await db.request.createMany({ data: fixtures });

    server = createApp(db, 8, 10).listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => {
      server.once('listening', resolve);
      server.once('error', reject);
    });
    const baseUrl = `http://127.0.0.1:${server.address().port}/api/requests`;
    async function measure(scenario) {
      const start = process.hrtime.bigint();
      const response = await fetch(baseUrl + scenario.query, { headers: { Cookie: `session=${tokens.get(scenario.actor.id)}` } });
      assert.equal(response.status, 200);
      const payload = await response.json();
      assert.equal(payload.data.length, scenario.expected, `${scenario.name} row count`);
      return Number(process.hrtime.bigint() - start) / 1e6;
    }
    const scenarios = [
      ...owners.map((actor, i) => ({ name: `requester-${i + 1}-all`, actor, role: 'REQUESTER', query: '', expected: fixtures.filter(f => f.requesterId === actor.id).length })),
      ...reviewers.flatMap((actor, i) => [
        { name: `reviewer-${i + 1}-all`, actor, role: 'REVIEWER', query: '', expected: fixtureCount },
        { name: `reviewer-${i + 1}-mine`, actor, role: 'REVIEWER', query: '?mine=true', expected: fixtures.filter(f => f.reviewerId === actor.id).length },
      ]),
      { name: 'requester-1-pending-purchase', actor: owners[0], role: 'REQUESTER', query: '?state=PENDING&category=PURCHASE', expected: fixtures.filter(f => f.requesterId === owners[0].id && f.state === 'PENDING' && f.category === 'PURCHASE').length },
      { name: 'requester-2-approved-travel', actor: owners[1], role: 'REQUESTER', query: '?state=APPROVED&category=TRAVEL', expected: fixtures.filter(f => f.requesterId === owners[1].id && f.state === 'APPROVED' && f.category === 'TRAVEL').length },
      { name: 'reviewer-1-returned-purchase', actor: reviewers[0], role: 'REVIEWER', query: '?state=RETURNED&category=PURCHASE', expected: fixtures.filter(f => f.state === 'RETURNED' && f.category === 'PURCHASE').length },
      { name: 'reviewer-2-in-review-travel-mine', actor: reviewers[1], role: 'REVIEWER', query: '?state=IN_REVIEW&category=TRAVEL&mine=true', expected: fixtures.filter(f => f.state === 'IN_REVIEW' && f.category === 'TRAVEL' && f.reviewerId === reviewers[1].id).length },
    ];
    const measurements = [];
    for (const scenario of scenarios) {
      for (let i = 0; i < warmupCount; i++) await measure(scenario);
      const samplesMs = [];
      for (let i = 0; i < sampleCount; i++) samplesMs.push(await measure(scenario));
      const sorted = [...samplesMs].sort((a, b) => a - b);
      const percentile = p => sorted[Math.ceil(p * sorted.length) - 1];
      measurements.push({
        name: scenario.name, role: scenario.role, query: scenario.query,
        fixtureRowsReturned: scenario.expected, sampleCount, warmupCount,
        p50Ms: percentile(0.50), p95Ms: percentile(0.95), maxMs: sorted[sorted.length - 1], samplesMs,
        passed: percentile(0.95) < 500,
      });
    }
    const result = {
      check: 'AC-11-01 / TEST-11-01',
      target: { p95Ms: 500, fixtureRequests: fixtureCount },
      result: { scenarios: measurements.length, passed: measurements.every(item => item.passed) },
      dataset: {
        rows: fixtureCount,
        ownerCounts: owners.map(actor => fixtures.filter(f => f.requesterId === actor.id).length),
        reviewerCounts: reviewers.map(actor => fixtures.filter(f => f.reviewerId === actor.id).length),
        stateCounts: Object.fromEntries(states.map(state => [state, fixtures.filter(f => f.state === state).length])),
        categoryCounts: Object.fromEntries(categories.map(category => [category, fixtures.filter(f => f.category === category).length])),
      },
      measurements,
      environment: {
        sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
        node: process.version, platform: `${process.platform}-${process.arch}`,
        cpu: os.cpus()[0]?.model ?? 'unknown', logicalCpuCount: os.cpus().length,
        totalMemoryBytes: os.totalmem(), freeMemoryBytesAtCapture: os.freemem(),
        postgres: await db.$queryRaw`SELECT current_setting('server_version') AS version`,
        transport: 'HTTP loopback, authenticated API response JSON parsed; single Node process and local PostgreSQL',
        timingExcludes: 'database setup, fixture creation, authentication, and warm-up requests',
      },
    };
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    if (!result.result.passed) process.exitCode = 2;
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    if (actorIds.length) {
      const requestIds = await db.request.findMany({ where: { requesterId: { in: actorIds }, title: { contains: fixture } }, select: { id: true } });
      await db.requestHistory.deleteMany({ where: { requestId: { in: requestIds.map(row => row.id) } } });
      await db.request.deleteMany({ where: { id: { in: requestIds.map(row => row.id) } } });
      await db.session.deleteMany({ where: { userId: { in: actorIds } } });
      await db.user.deleteMany({ where: { id: { in: actorIds } } });
    }
    await db.$disconnect();
  }
}

main().catch(error => {
  console.error('F-11 list-latency measurement failed:', error.message);
  process.exitCode = 1;
});
