import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { expect, test } from '@playwright/test';

test('TEST-09-04 UI: high-value approval waits for a different reviewer and records both actors', async ({ page }) => {
  const db = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL });
  const title = 'Second approval UI ' + randomUUID();
  try {
    const owner = await db.user.findUniqueOrThrow({ where: { username: 'requester1' } });
    const reviewer1 = await db.user.findUniqueOrThrow({ where: { username: 'reviewer1' } });
    const reviewer2 = await db.user.findUniqueOrThrow({ where: { username: 'reviewer2' } });
    async function login(username: string) {
      await page.getByLabel('Username').fill(username);
      await page.getByLabel('Password').fill(process.env.SEED_PASSWORD!);
      await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    }
    await page.goto('/');
    await login('requester1');
    await page.getByRole('link', { name: 'New request' }).click();
    await page.getByLabel('Title', { exact: true }).fill(title);
    await page.getByLabel('Category', { exact: true }).selectOption('PURCHASE');
    await page.getByLabel('Amount (THB)', { exact: true }).fill('50000.00');
    await page.getByLabel('Justification', { exact: true }).fill('Synthetic threshold test');
    await page.getByRole('button', { name: 'Submit request', exact: true }).click();
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await login('reviewer1');
    await page.getByRole('button', { name: 'Queue', exact: true }).click();
    await page.getByRole('link', { name: title }).click();
    await page.getByRole('button', { name: 'Claim request' }).click();
    await page.getByRole('button', { name: 'Approve', exact: true }).click();
    await expect(page.getByText('Awaiting second approval', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Approve as second Reviewer' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await login('reviewer2');
    await page.getByRole('button', { name: 'All', exact: true }).click();
    await page.getByRole('link', { name: title }).click();
    await expect(page.getByText('first approval is recorded', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: 'Approve as second Reviewer' }).click();
    await expect(page.locator('dl').getByText('Approved', { exact: true })).toBeVisible();
    await expect(page.getByText('reviewer1', { exact: true })).toBeVisible();
    await expect(page.locator('dd').filter({ hasText: /^reviewer2$/ })).toBeVisible();
    const saved = await db.request.findFirstOrThrow({ where: { requesterId: owner.id, title }, include: { history: true } });
    expect(saved.state).toBe('APPROVED');
    expect(saved.reviewerId).toBe(reviewer1.id);
    expect(saved.secondReviewerId).toBe(reviewer2.id);
    expect(saved.firstApprovedAt).toBeTruthy();
    expect(saved.history.map(event => event.toState)).toEqual(['PENDING', 'IN_REVIEW', 'AWAITING_SECOND_APPROVAL', 'APPROVED']);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await login('requester1');
    await page.getByRole('link', { name: title, exact: true }).click();
    await expect(page.locator('dl').getByText('Approved', { exact: true })).toBeVisible();
    await expect(page.locator('dd').filter({ hasText: /^reviewer1 at / })).toBeVisible();
    await expect(page.locator('dd').filter({ hasText: /^reviewer2$/ })).toBeVisible();
  } finally { await db.$disconnect(); }
});
