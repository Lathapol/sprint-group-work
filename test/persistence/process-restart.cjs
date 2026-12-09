const assert = require('node:assert/strict');
const { createHash, randomBytes, randomUUID } = require('node:crypto');
const { spawn } = require('node:child_process');
const net = require('node:net');
const { execFileSync } = require('node:child_process');
const { PrismaClient } = require('@prisma/client');

const databaseUrl = process.env.TEST_DATABASE_URL;
assert.ok(databaseUrl, 'Set TEST_DATABASE_URL to a disposable migrated PostgreSQL database.');

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject));
  const { port } = server.address();
  await new Promise(resolve => server.close(resolve));
  return port;
}

async function startServer(port) {
  const child = spawn(process.execPath, ['dist/server.js'], {
    cwd: process.cwd(), windowsHide: true,
    env: { ...process.env, DATABASE_URL: databaseUrl, PORT: String(port), NODE_ENV: 'test', RELEASE_COMMIT: 'process-restart-test' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  child.stdout.on('data', chunk => { logs += chunk.toString(); });
  child.stderr.on('data', chunk => { logs += chunk.toString(); });
  const base = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null) throw new Error(`API process exited before readiness: ${logs}`);
    try {
      const response = await fetch(base + '/api/health');
      if (response.ok) return { child, base, logs: () => logs };
    } catch { /* retry while the child starts */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  child.kill();
  throw new Error(`API process did not become ready: ${logs}`);
}

async function stopServer(child) {
  const alive = () => {
    if (!child.pid) return false;
    try { process.kill(child.pid, 0); return true; } catch (error) { if (error.code === 'ESRCH') return false; throw error; }
  };
  if (!alive()) return;
  child.kill('SIGTERM');
  for (let i = 0; i < 10 && alive(); i++) await new Promise(resolve => setTimeout(resolve, 100));
  if (alive()) {
    if (process.platform === 'win32' && child.pid) {
      try { execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { /* It may have exited between checks. */ }
    } else child.kill('SIGKILL');
  }
  for (let i = 0; i < 50 && alive(); i++) await new Promise(resolve => setTimeout(resolve, 100));
  assert.equal(alive(), false, 'API process must stop before the next start');
}

async function snapshot(base, id, token) {
  const headers = { Cookie: `session=${token}` };
  const detailResponse = await fetch(`${base}/api/requests/${id}`, { headers });
  assert.equal(detailResponse.status, 200);
  const historyResponse = await fetch(`${base}/api/requests/${id}/history`, { headers });
  assert.equal(historyResponse.status, 200);
  return { request: (await detailResponse.json()).data, history: (await historyResponse.json()).data };
}

async function main() {
  const db = new PrismaClient({ datasourceUrl: databaseUrl });
  let ownerId, reviewerId, requestId, first, second;
  try {
    const marker = randomUUID();
    const owner = await db.user.create({ data: { username: `restart-owner-${marker}`, role: 'REQUESTER', passwordHash: 'synthetic-restart-fixture' } });
    ownerId = owner.id;
    const reviewer = await db.user.create({ data: { username: `restart-reviewer-${marker}`, role: 'REVIEWER', passwordHash: 'synthetic-restart-fixture' } });
    reviewerId = reviewer.id;
    const token = randomBytes(32).toString('hex');
    await db.session.create({ data: { id: token, userId: owner.id, expiresAt: new Date(Date.now() + 60 * 60 * 1000) } });
    const times = Array.from({ length: 6 }, (_, i) => new Date(Date.UTC(2026, 0, 1, 0, 0, i)));
    const row = await db.request.create({ data: {
      title: `F11 restart fixture ${marker}`, category: 'PURCHASE', amount: '125.50',
      justification: 'Synthetic process restart persistence check', state: 'APPROVED',
      requesterId: owner.id, reviewerId: reviewer.id, decisionReason: 'Synthetic approved fixture', decidedAt: times[5],
      history: { create: [
        { actorId: owner.id, toState: 'PENDING', createdAt: times[0] },
        { actorId: reviewer.id, fromState: 'PENDING', toState: 'IN_REVIEW', createdAt: times[1] },
        { actorId: reviewer.id, fromState: 'IN_REVIEW', toState: 'RETURNED', reason: 'Synthetic return', createdAt: times[2] },
        { actorId: owner.id, fromState: 'RETURNED', toState: 'RETURNED', reason: 'Request details updated.', createdAt: times[3] },
        { actorId: owner.id, fromState: 'RETURNED', toState: 'IN_REVIEW', createdAt: times[4] },
        { actorId: reviewer.id, fromState: 'IN_REVIEW', toState: 'APPROVED', reason: 'Synthetic approved fixture', createdAt: times[5] },
      ] },
    } });
    requestId = row.id;
    const port = await freePort();
    first = await startServer(port);
    const before = await snapshot(first.base, requestId, token);
    await stopServer(first.child);
    second = await startServer(port);
    const after = await snapshot(second.base, requestId, token);
    assert.deepEqual(after, before);
    assert.equal(after.history.length, 6);
    const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
    process.stdout.write(JSON.stringify({
      check: 'AC-11-03 / TEST-11-03 process-restart subcheck',
      result: 'PASS',
      sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
      runtime: { node: process.version, platform: `${process.platform}-${process.arch}` },
      requestId,
      historyEntriesBeforeAndAfter: after.history.length,
      processIds: [first.child.pid, second.child.pid],
      processWasStoppedAndStarted: first.child.pid !== second.child.pid,
      snapshotSha256Before: digest(before), snapshotSha256After: digest(after),
      details: 'Requester-authenticated request JSON and complete ordered history JSON were byte-equivalent across two separate API process starts with the same PostgreSQL database.',
    }, null, 2) + '\n');
  } finally {
    if (second?.child.exitCode === null) await stopServer(second.child);
    if (first?.child.exitCode === null) await stopServer(first.child);
    if (requestId) await db.requestHistory.deleteMany({ where: { requestId } });
    if (requestId) await db.request.deleteMany({ where: { id: requestId } });
    await db.session.deleteMany({ where: { userId: { in: [ownerId, reviewerId].filter(Boolean) } } });
    await db.user.deleteMany({ where: { id: { in: [ownerId, reviewerId].filter(Boolean) } } });
    await db.$disconnect();
  }
}

main().catch(error => {
  console.error('F-11 process restart check failed:', error.message);
  process.exitCode = 1;
});
