const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { PrismaClient } = require('@prisma/client');
const request = require('supertest');
const { createApp } = require('../../dist/app');

async function main() {
  assert.ok(process.env.TEST_DATABASE_URL, 'Set TEST_DATABASE_URL to a disposable migrated and seeded PostgreSQL database.');
  const db = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL });
  try {
    const users = await db.user.findMany({ select: { passwordHash: true } });
    assert.ok(users.length >= 4, 'expected the four synthetic seeded accounts');
    const bcrypt = users.map(({ passwordHash }) => passwordHash);
    assert.ok(bcrypt.every(value => /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(value)), 'every stored value must be a full bcrypt hash');
    const salts = bcrypt.map(value => value.slice(0, 29));
    assert.equal(new Set(salts).size, salts.length, 'every stored password has a unique salt');
    const columns = await db.$queryRaw`SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'User' AND column_name ILIKE '%password%'`;
    assert.deepEqual(columns.map(row => row.column_name), ['passwordHash'], 'schema contains no separate plaintext password field');

    const marker = 'F11-sensitive-log-marker-' + randomUUID();
    const brokenDb = { session: { findUnique: async () => { throw new Error(marker); } } };
    const captured = [];
    const original = console.error;
    let status;
    try {
      console.error = (...args) => captured.push(args.map(String).join(' '));
      const response = await request(createApp(brokenDb, 8, 10)).get('/api/auth/me')
        .set('Cookie', 'session=' + 'a'.repeat(64));
      status = response.status;
      assert.equal(status, 500);
      assert.ok(!JSON.stringify(captured).includes(marker), 'controlled error logs must exclude sensitive error text');
    } finally { console.error = original; }

    process.stdout.write(JSON.stringify({
      check: 'AC-11-03 / TEST-11-03 password/log audit subcheck', result: 'PASS',
      storedUsersAudited: users.length, bcryptHashes: bcrypt.length,
      uniqueSalts: new Set(salts).size, plaintextPasswordColumns: 0,
      syntheticSecretInControlledErrorLogs: false,
      relatedRegression: 'test/auth.test.cjs asserts login and /api/auth/me return only id, username and role.',
    }, null, 2) + '\n');
  } finally { await db.$disconnect(); }
}

main().catch(error => {
  console.error('F-11 password/log audit failed:', error.message);
  process.exitCode = 1;
});
