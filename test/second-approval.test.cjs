const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { test } = require('node:test');
const { PrismaClient } = require('@prisma/client');
const request = require('supertest');
const { createApp } = require('../dist/app');

test('F-09 second approval boundaries, authorization, and concurrent final decisions', async t => {
  assert.ok(process.env.TEST_DATABASE_URL, 'Set TEST_DATABASE_URL to an isolated migrated database.');
  const db = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL });
  const api = request(createApp(db, 8, 10));
  const userIds = [];
  const requestIds = [];
  t.after(async () => {
    await db.requestHistory.deleteMany({ where: { requestId: { in: requestIds } } });
    await db.request.deleteMany({ where: { id: { in: requestIds } } });
    await db.session.deleteMany({ where: { userId: { in: userIds } } });
    await db.user.deleteMany({ where: { id: { in: userIds } } });
    await db.$disconnect();
  });
  async function actor(role) {
    const user = await db.user.create({ data: { username: randomUUID(), passwordHash: 'unused', role } });
    userIds.push(user.id);
    const token = randomUUID().replaceAll('-', '') + randomUUID().replaceAll('-', '');
    await db.session.create({ data: { id: token, userId: user.id, expiresAt: new Date(Date.now() + 60000) } });
    return { ...user, cookie: 'session=' + token };
  }
  const owner = await actor('REQUESTER');
  const first = await actor('REVIEWER');
  const second = await actor('REVIEWER');
  const third = await actor('REVIEWER');
  async function create(amount) {
    const row = await api.post('/api/requests').set('Cookie', owner.cookie)
      .send({ title: 'F09 boundary', category: 'PURCHASE', amount, justification: 'Synthetic test' }).expect(201);
    requestIds.push(row.body.data.id);
    const path = '/api/requests/' + row.body.data.id;
    await api.post(path + '/claim').set('Cookie', first.cookie).send({}).expect(200);
    return { row: row.body.data, path };
  }
  await t.test('TEST-09-01: 49,999.99 stays one-stage; inclusive threshold waits', async () => {
    const below = await create('49999.99');
    const finalBelow = await api.post(below.path + '/approve').set('Cookie', first.cookie).send({}).expect(200);
    assert.equal(finalBelow.body.data.state, 'APPROVED');
    assert.equal(finalBelow.body.data.secondReviewerId, null);
    for (const amount of ['50000.00', '50000.01']) {
      const high = await create(amount);
      const waiting = await api.post(high.path + '/approve').set('Cookie', first.cookie).send({}).expect(200);
      assert.equal(waiting.body.data.state, 'AWAITING_SECOND_APPROVAL');
      assert.ok(waiting.body.data.firstApprovedAt);
      assert.equal(waiting.body.data.decidedAt, null);
      assert.equal(waiting.body.data.secondReviewerId, null);
      await api.get(high.path + '/history').set('Cookie', owner.cookie).expect(200).then(res => {
        assert.equal(res.body.data.at(-1).toState, 'AWAITING_SECOND_APPROVAL');
      });
    }
  });
  await t.test('TEST-09-02: only a different reviewer decides and failed operations do not mutate', async () => {
    const high = await create('50000.00');
    await api.post(high.path + '/approve').set('Cookie', first.cookie).send({}).expect(200);
    const before = await db.requestHistory.count({ where: { requestId: high.row.id } });
    await api.post(high.path + '/second-approve').send({}).expect(401);
    await api.post(high.path + '/second-approve').set('Cookie', owner.cookie).send({}).expect(403);
    await api.post(high.path + '/second-approve').set('Cookie', first.cookie).send({}).expect(403);
    await api.post(high.path + '/second-reject').set('Cookie', second.cookie).send({ reason: ' ' }).expect(400);
    assert.equal(await db.requestHistory.count({ where: { requestId: high.row.id } }), before);
    const done = await api.post(high.path + '/second-reject').set('Cookie', second.cookie).send({ reason: 'Out of policy' }).expect(200);
    assert.equal(done.body.data.state, 'REJECTED');
    assert.equal(done.body.data.reviewerId, first.id);
    assert.equal(done.body.data.secondReviewerId, second.id);
    assert.equal(done.body.data.decisionReason, 'Out of policy');
  });
  await t.test('TEST-09-03: concurrent eligible final decisions produce one terminal transition', async () => {
    const high = await create('75000.00');
    await api.post(high.path + '/approve').set('Cookie', first.cookie).send({}).expect(200);
    const results = await Promise.all([
      api.post(high.path + '/second-approve').set('Cookie', second.cookie).send({}),
      api.post(high.path + '/second-reject').set('Cookie', third.cookie).send({ reason: 'Concurrent rejection' }),
    ]);
    assert.deepEqual(results.map(x => x.status).sort(), [200, 409]);
    const saved = await api.get(high.path).set('Cookie', owner.cookie).expect(200);
    assert.ok(['APPROVED', 'REJECTED'].includes(saved.body.data.state));
    assert.ok([second.id, third.id].includes(saved.body.data.secondReviewerId));
    assert.equal(await db.requestHistory.count({ where: { requestId: high.row.id, fromState: 'AWAITING_SECOND_APPROVAL' } }), 1);
    const report = await api.get('/api/reports/summary').set('Cookie', first.cookie).expect(200);
    const finalActor = report.body.data.byReviewer.find(row => row.reviewer.id === saved.body.data.secondReviewerId);
    assert.ok(finalActor, 'summary attributes the terminal decision to the second Reviewer');
    const expectedApproved = await db.request.count({ where: { secondReviewerId: saved.body.data.secondReviewerId, state: 'APPROVED' } });
    const expectedRejected = await db.request.count({ where: { secondReviewerId: saved.body.data.secondReviewerId, state: 'REJECTED' } });
    assert.equal(finalActor.approved, expectedApproved);
    assert.equal(finalActor.rejected, expectedRejected);
  });
});
