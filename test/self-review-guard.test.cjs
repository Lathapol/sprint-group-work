const assert = require('node:assert/strict');
const { test } = require('node:test');
const request = require('supertest');
const { createApp } = require('../dist/app');

test('AC-11-03: route rejects malformed self-review decision with no history write', async () => {
  const actorId = 41;
  let historyWrites = 0;
  let updateFilter;
  const row = { id: 9, requesterId: actorId, reviewerId: actorId, state: 'IN_REVIEW', amount: '25.00' };
  const db = {
    session: { findUnique: async () => ({ expiresAt: new Date(Date.now() + 60_000), user: { id: actorId, username: 'synthetic-reviewer', role: 'REVIEWER' } }) },
    $transaction: async callback => callback({
      request: {
        updateMany: async args => { updateFilter = args.where; return { count: 0 }; },
        findUnique: async () => row,
      },
      requestHistory: { create: async () => { historyWrites++; } },
    }),
  };
  const response = await request(createApp(db, 8, 10)).post('/api/requests/9/approve')
    .set('Cookie', 'session=' + 'a'.repeat(64)).send({}).expect(403);
  assert.equal(response.body.error.code, 'FORBIDDEN');
  assert.equal(updateFilter.requesterId.not, actorId, 'conditional write must exclude the acting owner');
  assert.equal(historyWrites, 0, 'a denied self-decision must append no event');
});
