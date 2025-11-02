import { test, expect } from '@playwright/test';

test.describe('Contacts and Tasks Manager', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
  });

  test('should display contacts list', async ({ page }) => {
    await page.waitForSelector('text=Showing', { timeout: 10000 });
    const contactList = page.locator('text=/contact/i').first();
    await expect(contactList).toBeVisible();
  });

  test('should search contacts', async ({ page }) => {
    await page.waitForSelector('input[placeholder*="Search"]', { timeout: 10000 });

    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill('John');

    await page.waitForTimeout(1000); // Wait for search results
    await expect(searchInput).toHaveValue('John');
  });

  test('should select a contact and show tasks panel', async ({ page }) => {
    await page.waitForSelector('text=Showing', { timeout: 10000 });

    // Wait for contacts to load and click the first contact
    const firstContact = page.locator('[role="listitem"]').first();
    await firstContact.waitFor({ timeout: 10000 });
    await firstContact.click();

    // Verify tasks panel is visible
    await expect(page.locator('text=Tasks')).toBeVisible({ timeout: 5000 });
  });

  test('should create a new task', async ({ page }) => {
    await page.waitForSelector('text=Showing', { timeout: 10000 });

    // Select a contact
    const firstContact = page.locator('[role="listitem"]').first();
    await firstContact.waitFor({ timeout: 10000 });
    await firstContact.click();

    // Click add task button
    await page.waitForSelector('text=Add Task', { timeout: 5000 });
    await page.locator('text=Add Task').click();

    // Fill in task form
    await page.fill('input[placeholder*="Enter task title"]', 'E2E Test Task');
    await page.fill('textarea[placeholder*="Enter task description"]', 'This is a test task');

    // Submit form
    await page.click('button:has-text("Save")');

    // Verify task appears in list
    await expect(page.locator('text=E2E Test Task')).toBeVisible({ timeout: 5000 });
  });

  test('should toggle task completion', async ({ page }) => {
    await page.waitForSelector('text=Showing', { timeout: 10000 });

    // Select a contact
    const firstContact = page.locator('[role="listitem"]').first();
    await firstContact.waitFor({ timeout: 10000 });
    await firstContact.click();

    // Create a task first
    await page.waitForSelector('text=Add Task', { timeout: 5000 });
    await page.locator('text=Add Task').click();
    await page.fill('input[placeholder*="Enter task title"]', 'Task to Toggle');
    await page.click('button:has-text("Save")');

    // Wait for task to appear and toggle it
    await page.waitForSelector('text=Task to Toggle', { timeout: 5000 });
    const checkbox = page.locator('input[type="checkbox"]').first();
    await checkbox.click();

    // Verify checkbox is checked
    await expect(checkbox).toBeChecked();
  });
});
