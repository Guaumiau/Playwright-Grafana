const { test, expect } = require('@playwright/test');

const BASE_URL = 'https://the-internet.herokuapp.com';

test.describe('Advanced Playwright Scenarios', () => {

  test('I login successfully into the secure area', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('#username', 'tomsmith');
    await page.fill('#password', 'SuperSecretPassword!');
    await page.click('button[type="submit"]');
    await expect(page.locator('#flash')).toContainText('You logged into a secure area!');
  });

  test('I wait for the dynamic element to appear', async ({ page }) => {
    await page.goto(`${BASE_URL}/dynamic_loading/1`);
    await page.click('button:has-text("Start")');
    const finish = page.locator('#finish');
    await expect(finish).toBeVisible({ timeout: 10000 });
    await expect(finish).toHaveText('Hello World!');
  });

  test('I type text inside an iFrame editor', async ({ page }) => {
    await page.goto(`${BASE_URL}/iframe`);
    const frame = page.frameLocator('#mce_0_ifr');
    const body = frame.locator('body');
    await body.clear();
    await body.type('Playwright handles iFrames smoothly');
    await expect(body).toHaveText('Playwright handles iFrames smoothly');
  });

  test('I accept a JavaScript confirmation alert', async ({ page }) => {
    await page.goto(`${BASE_URL}/javascript_alerts`);
    page.on('dialog', dialog => {
      dialog.accept();
    });
    await page.click('button:has-text("Click for JS Confirm")');
    await expect(page.locator('#result')).toContainText('You clicked: Ok');
  });

  test('I select option 2 from the dropdown menu', async ({ page }) => {
    await page.goto(`${BASE_URL}/dropdown`);
    await page.selectOption('#dropdown', '2');
    await expect(page.locator('#dropdown')).toHaveValue('2');
  });

  test('I fail by asserting an unchecked checkbox is checked', async ({ page }) => {
    await page.goto(`${BASE_URL}/checkboxes`);
    await expect(page.locator('input[type="checkbox"]').first()).toBeChecked({ timeout: 2000 });
  });
  
  test('I open a new tab and verify the content', async ({ page, context }) => {
    await page.goto(`${BASE_URL}/windows`);
    const pagePromise = context.waitForEvent('page');
    await page.click('a[href="/windows/new"]');
    const newPage = await pagePromise;
    await newPage.waitForLoadState();
    await expect(newPage.locator('h3')).toHaveText('New Window');
  });
});