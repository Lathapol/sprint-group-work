import { PrismaClient } from '@prisma/client';
import { expect, test } from '@playwright/test';

test('AC-11-02: form errors retain input, disable during save, and recover from a stale edit', async ({ page }) => {
  const db = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL });
  const marker = 'F11 forms ' + Date.now();
  const owner = await db.user.findUniqueOrThrow({ where: { username: 'requester1' } });
  const reviewer = await db.user.findUniqueOrThrow({ where: { username: 'reviewer1' } });
  const returned = await db.request.create({ data: {
    title: marker + ' returned original', category: 'PURCHASE', amount: '25.50',
    justification: 'Synthetic returned form fixture', state: 'RETURNED',
    requesterId: owner.id, reviewerId: reviewer.id, decisionReason: 'Please revise',
    history: { create: [
      { actorId: owner.id, toState: 'PENDING' },
      { actorId: reviewer.id, fromState: 'PENDING', toState: 'IN_REVIEW' },
      { actorId: reviewer.id, fromState: 'IN_REVIEW', toState: 'RETURNED', reason: 'Please revise' },
    ] },
  } });
  let createdId: number | undefined;
  let releasePost: (() => void) | undefined;
  let releasePatch: (() => void) | undefined;
  let releaseDecision: (() => void) | undefined;
  try {
    await page.goto('/');
    await page.getByLabel('Username', { exact: true }).fill('requester1');
    await page.getByLabel('Password', { exact: true }).fill('wrong temporary password');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('alert')).toHaveText('Invalid username or password.');
    await expect(page.getByLabel('Username', { exact: true })).toHaveValue('requester1');
    await expect(page.getByLabel('Password', { exact: true })).toHaveValue('wrong temporary password');
    await page.getByLabel('Password', { exact: true }).fill(process.env.SEED_PASSWORD!);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();

    await page.getByRole('link', { name: 'New request', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'New request', exact: true })).toBeVisible();
    await page.getByLabel('Title', { exact: true }).fill('  ');
    await page.getByLabel('Category', { exact: true }).selectOption('');
    await page.getByLabel('Amount (THB)', { exact: true }).fill('1.001');
    await page.getByLabel('Justification', { exact: true }).fill('  ');
    await page.getByRole('button', { name: 'Submit request', exact: true }).click();
    for (const error of ['Enter a title.', 'Choose a valid category.', 'Enter a positive THB amount with up to two decimal places.', 'Enter a justification.']) {
      await expect(page.getByText(error, { exact: true })).toBeVisible();
    }
    await expect(page.getByLabel('Title', { exact: true })).toHaveValue('  ');
    await expect(page.getByLabel('Category', { exact: true })).toHaveValue('');
    await expect(page.getByLabel('Amount (THB)', { exact: true })).toHaveValue('1.001');
    await expect(page.getByLabel('Justification', { exact: true })).toHaveValue('  ');

    await page.getByLabel('Title', { exact: true }).fill(marker + ' create retry');
    await page.getByLabel('Category', { exact: true }).selectOption('PURCHASE');
    await page.getByLabel('Amount (THB)', { exact: true }).fill('99.50');
    await page.getByLabel('Justification', { exact: true }).fill('Synthetic create retry');
    await page.route('**/api/requests', async route => {
      if (route.request().method() === 'POST') {
        await new Promise<void>(resolve => { releasePost = resolve; });
      }
      await route.continue();
    });
    await page.getByRole('button', { name: 'Submit request', exact: true }).click();
    const submit = page.getByRole('button', { name: 'Submit request', exact: true });
    await expect(submit).toBeDisabled();
    releasePost!();
    await expect(page.getByRole('heading', { name: marker + ' create retry', exact: true })).toBeVisible();
    createdId = Number(new URL(page.url()).pathname.split('/').at(-1));

    await page.getByRole('button', { name: 'Sign out', exact: true }).click();
    await page.getByLabel('Username', { exact: true }).fill('reviewer1');
    await page.getByLabel('Password', { exact: true }).fill(process.env.SEED_PASSWORD!);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await page.getByRole('button', { name: 'Queue', exact: true }).click();
    await page.getByRole('link', { name: marker + ' create retry', exact: true }).click();
    await page.getByRole('button', { name: 'Claim request', exact: true }).click();
    await page.getByRole('button', { name: 'Reject', exact: true }).click();
    await expect(page.getByRole('alert')).toHaveText('Enter a valid decision reason.');
    await page.getByLabel('Decision reason (required for rejection or return)', { exact: true }).fill('Synthetic reviewer retry');
    await page.route('**/api/requests/' + createdId + '/reject', async route => {
      if (route.request().method() === 'POST') {
        await new Promise<void>(resolve => { releaseDecision = resolve; });
      }
      await route.continue();
    });
    await page.getByRole('button', { name: 'Reject', exact: true }).click();
    const reject = page.getByRole('button', { name: 'Reject', exact: true });
    await expect(reject).toBeDisabled();
    releaseDecision!();
    await expect(page.getByText('Rejected', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Sign out', exact: true }).click();
    await page.getByLabel('Username', { exact: true }).fill('requester1');
    await page.getByLabel('Password', { exact: true }).fill(process.env.SEED_PASSWORD!);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('link', { name: 'New request', exact: true })).toBeVisible();
    await page.goto('/requests/' + returned.id);
    await expect(page.getByRole('heading', { name: 'Edit returned request', exact: true })).toBeVisible();
    await page.getByLabel('Title', { exact: true }).fill('  ');
    await page.getByLabel('Amount (THB)', { exact: true }).fill('0');
    await page.getByLabel('Justification', { exact: true }).fill('  ');
    await page.getByRole('button', { name: 'Save changes', exact: true }).click();
    for (const error of ['Enter a title.', 'Enter a positive THB amount with up to two decimal places.', 'Enter a justification.']) {
      await expect(page.getByText(error, { exact: true })).toBeVisible();
    }
    await expect(page.getByLabel('Title', { exact: true })).toHaveValue('  ');
    await expect(page.getByLabel('Amount (THB)', { exact: true })).toHaveValue('0');
    await expect(page.getByLabel('Justification', { exact: true })).toHaveValue('  ');

    await page.getByLabel('Title', { exact: true }).fill(marker + ' stale edit');
    await page.getByLabel('Amount (THB)', { exact: true }).fill('30.25');
    await page.getByLabel('Justification', { exact: true }).fill('Synthetic stale edit retry');
    await page.route('**/api/requests/' + returned.id, async route => {
      if (route.request().method() === 'PATCH') {
        await new Promise<void>(resolve => { releasePatch = resolve; });
        await route.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ error: { message: 'Synthetic concurrent edit conflict' } }) });
      } else await route.continue();
    });
    await page.getByRole('button', { name: 'Save changes', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Save changes', exact: true })).toBeDisabled();
    releasePatch!();
    await expect(page.getByRole('alert')).toHaveText('Synthetic concurrent edit conflict');
    await expect(page.getByText(/Your unsaved input is retained below/)).toBeVisible();
    await expect(page.getByLabel('Title', { exact: true })).toHaveValue(marker + ' stale edit');
    await page.getByRole('button', { name: 'Refresh request', exact: true }).click();
    await expect(page.getByLabel('Title', { exact: true })).toHaveValue(marker + ' returned original');
    await expect(page.getByRole('button', { name: 'Save changes', exact: true })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Resubmit request', exact: true })).toBeEnabled();
    await page.unroute('**/api/requests/' + returned.id);
    await page.getByLabel('Title', { exact: true }).fill(marker + ' successful retry');
    await expect(page.getByRole('button', { name: 'Save changes', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'Save changes', exact: true }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Changes saved. Resubmit when ready.' })).toBeVisible();
    await expect(page.getByLabel('Title', { exact: true })).toHaveValue(marker + ' successful retry');
  } finally {
    releasePost?.(); releasePatch?.(); releaseDecision?.();
    if (createdId) {
      await db.requestHistory.deleteMany({ where: { requestId: createdId } });
      await db.request.deleteMany({ where: { id: createdId } });
    }
    await db.requestHistory.deleteMany({ where: { requestId: returned.id } });
    await db.request.deleteMany({ where: { id: returned.id } });
    await db.$disconnect();
  }
});
