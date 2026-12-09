const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { test } = require('node:test');
const { PrismaClient } = require('@prisma/client');
const request = require('supertest');
const { createApp } = require('../dist/app');

test('request ownership, concurrent claim and final decision', async (t) => {
  assert.ok(process.env.TEST_DATABASE_URL, 'Set TEST_DATABASE_URL to a migrated test database.');
  const db = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL });
  const api = request(createApp(db, 8, 10));
  const userIds = [];
  t.after(async () => {
    try {
      const owned = { requesterId: { in: userIds } };
      await db.requestHistory.deleteMany({ where: { request: owned } });
      await db.request.deleteMany({ where: owned });
      await db.session.deleteMany({ where: { userId: { in: userIds } } });
      await db.user.deleteMany({ where: { id: { in: userIds } } });
    } finally {
      await db.$disconnect();
    }
  });

  async function actor(role) {
    const { id } = await db.user.create({
      data: { username: randomUUID(), passwordHash: 'unused', role },
    });
    userIds.push(id);
    const token = randomUUID().replaceAll('-', '') + randomUUID().replaceAll('-', '');
    await db.session.create({
      data: { id: token, userId: id, expiresAt: new Date(Date.now() + 60_000) },
    });
    return { id, cookie: 'session=' + token };
  }

  const owner = await actor('REQUESTER');
  const other = await actor('REQUESTER');
  const reviewers = [await actor('REVIEWER'), await actor('REVIEWER')];
  const submit = { title: 'Lab equipment', category: 'PURCHASE', amount: '99.50', justification: 'Sprint demo' };
  await api.post('/api/requests').send(submit).expect(401);
  const beforeInvalid = await db.request.count({ where: { requesterId: { in: userIds } } });
  for (const [field, value] of [
    ['title', '   '], ['justification', '  '], ['category', 'NOT_A_CATEGORY'],
    ['amount', '0'], ['amount', '-1'], ['amount', '1.001'],
    ['amount', '12345678901'], ['amount', '1e3'],
  ]) {
    const response = await api.post('/api/requests').set('Cookie', owner.cookie)
      .send({ ...submit, [field]: value }).expect(400);
    assert.equal(response.body.error.fields[field] !== undefined, true, field + ': ' + value);
  }
  assert.equal(await db.request.count({ where: { requesterId: { in: userIds } } }), beforeInvalid,
    'invalid create attempts must not write requests');
  const maximum = await api.post('/api/requests').set('Cookie', owner.cookie)
    .send({ ...submit, amount: '9999999999.99' }).expect(201);
  assert.equal(maximum.body.data.amount, '9999999999.99', 'maximum supported THB amount is inclusive');
  const created = await api.post('/api/requests').set('Cookie', owner.cookie).send(submit).expect(201);
  const id = created.body.data.id;
  const path = '/api/requests/' + id;
  assert.equal(created.body.data.state, 'PENDING');
  assert.equal(created.body.data.reviewerId, null);
  await api.get(path).set('Cookie', other.cookie).expect(404);
  await api.post(path + '/claim').set('Cookie', owner.cookie).send({}).expect(403);
  await api.post(path + '/approve').set('Cookie', reviewers[0].cookie).send({}).expect(403);

  const claims = await Promise.all(reviewers.map(({ cookie }) =>
    api.post(path + '/claim').set('Cookie', cookie).send({}),
  ));
  assert.deepEqual(claims.map(({ status }) => status).sort(), [200, 409]);
  const winnerIndex = claims.findIndex(({ status }) => status === 200);
  const winner = reviewers[winnerIndex];
  const loser = reviewers[1 - winnerIndex];
  assert.equal(await db.requestHistory.count({ where: { requestId: id, toState: 'IN_REVIEW' } }), 1);
  await api.post(path + '/approve').set('Cookie', loser.cookie).send({}).expect(403);
  await api.post(path + '/reject').set('Cookie', winner.cookie).send({ reason: ' ' }).expect(400);
  await api.post(path + '/reject').set('Cookie', winner.cookie).send({ reason: 'Budget limit' }).expect(200);
  await api.post(path + '/approve').set('Cookie', winner.cookie).send({}).expect(409);

  const saved = await api.get(path).set('Cookie', owner.cookie).expect(200);
  assert.equal(saved.body.data.state, 'REJECTED');
  assert.equal(saved.body.data.reviewerId, winner.id);
  assert.equal(saved.body.data.decisionReason, 'Budget limit');
  assert.equal(await db.requestHistory.count({ where: { requestId: id } }), 3);

  await t.test('AC-11-03: self-claim and self-decision are denied without writes', async () => {
    const selfClaim = await db.request.create({ data: {
      title: 'Self claim guard', category: 'PURCHASE', amount: '10.00', justification: 'Synthetic guard test',
      requesterId: reviewers[0].id,
    } });
    await api.post('/api/requests/' + selfClaim.id + '/claim').set('Cookie', reviewers[0].cookie).send({}).expect(403);
    assert.equal((await db.request.findUnique({ where: { id: selfClaim.id } })).state, 'PENDING');
    // The table CHECK makes a same-ID reviewer decision row unrepresentable, so
    // verify that invariant directly rather than bypassing the DB constraint.
    await assert.rejects(db.request.create({ data: {
      title: 'Self decision guard', category: 'PURCHASE', amount: '10.00', justification: 'Synthetic guard test',
      requesterId: reviewers[0].id, reviewerId: reviewers[0].id, state: 'IN_REVIEW',
    } }), /request_no_self_review/);
    assert.equal(await db.requestHistory.count({ where: { requestId: selfClaim.id } }), 0);
  });

  await t.test('AC-11-03: competing approve and reject produce one final event', async () => {
    const fresh = await api.post('/api/requests').set('Cookie', owner.cookie).send(submit).expect(201);
    const racePath = '/api/requests/' + fresh.body.data.id;
    await api.post(racePath + '/claim').set('Cookie', reviewers[0].cookie).send({}).expect(200);
    const outcomes = await Promise.all([
      api.post(racePath + '/approve').set('Cookie', reviewers[0].cookie).send({}),
      api.post(racePath + '/reject').set('Cookie', reviewers[0].cookie).send({ reason: 'Concurrent test rejection' }),
    ]);
    assert.deepEqual(outcomes.map(result => result.status).sort(), [200, 409]);
    const saved = await api.get(racePath).set('Cookie', owner.cookie).expect(200);
    assert.ok(['APPROVED', 'REJECTED'].includes(saved.body.data.state));
    assert.equal(await db.requestHistory.count({ where: { requestId: fresh.body.data.id, toState: { in: ['APPROVED', 'REJECTED'] } } }), 1);
  });
});
