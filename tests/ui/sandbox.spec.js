import { test, expect } from '@playwright/test';

test.describe('Practice Sandbox', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to app with test course bundle
    await page.goto('?course=test-course');
    // Wait for bundle to load and navigation to render
    await page.waitForSelector('#nav-sandbox', { timeout: 10000 });
    // Navigate to sandbox view
    await page.click('#nav-sandbox');
  });

  test('renders sandbox editor with language selector', async ({ page }) => {
    await expect(page.locator('#sandbox-editor')).toBeVisible();
    await expect(page.locator('#sandbox-language-selector')).toBeVisible();
    await expect(page.locator('#sandbox-language-selector')).toHaveValue('javascript');
  });

  test('language selector includes JavaScript, Python, and HTML', async ({ page }) => {
    const options = await page.locator('#sandbox-language-selector option').allTextContents();
    expect(options).toContain('JavaScript');
    expect(options).toContain('Python');
    expect(options).toContain('HTML/CSS/JS');
  });

  test('shows version history dropdown', async ({ page }) => {
    await expect(page.locator('#sandbox-version-history')).toBeVisible();
  });

  test('shows export and import buttons', async ({ page }) => {
    await expect(page.locator('#sandbox-export-btn')).toBeVisible();
    await expect(page.locator('#sandbox-import-btn')).toBeVisible();
  });

  test('shows prompt builder button', async ({ page }) => {
    await expect(page.locator('#sandbox-prompt-builder-btn')).toBeVisible();
  });

  test('shows iframe preview panel for HTML mode', async ({ page }) => {
    await page.selectOption('#sandbox-language-selector', 'html');
    await expect(page.locator('#sandbox-preview-panel')).toBeVisible();
    await expect(page.locator('#sandbox-run-preview-btn')).toBeVisible();
  });

  test('hides iframe preview panel for non-HTML modes', async ({ page }) => {
    await page.selectOption('#sandbox-language-selector', 'python');
    await expect(page.locator('#sandbox-preview-panel')).not.toBeVisible();
  });

  test('auto-saves code to localStorage on Ctrl+S', async ({ page }) => {
    await page.fill('#sandbox-editor', 'console.log("test");');
    await page.keyboard.press('Control+s');
    
    // Reload page and verify content persists
    await page.reload();
    await page.click('text=Sandbox');
    await expect(page.locator('#sandbox-editor')).toHaveValue('console.log("test");');
  });

  test('exports current code as file', async ({ page }) => {
    await page.fill('#sandbox-editor', 'const x = 42;');
    
    const downloadPromise = page.waitForEvent('download');
    await page.click('#sandbox-export-btn');
    const download = await downloadPromise;
    
    expect(download.suggestedFilename()).toMatch(/\.js$/);
  });

  test('imports code from file upload', async ({ page }) => {
    const fileContent = 'function hello() { return "world"; }';
    await page.setInputFiles('#sandbox-import-input', {
      name: 'test.js',
      mimeType: 'text/javascript',
      buffer: Buffer.from(fileContent)
    });
    
    await expect(page.locator('#sandbox-editor')).toHaveValue(fileContent);
  });

  test('prompt builder generates AI-ready prompt with code', async ({ page }) => {
    await page.fill('#sandbox-editor', 'def add(a, b):\n    pass');
    await page.click('#sandbox-prompt-builder-btn');
    
    await expect(page.locator('#sandbox-prompt-dialog')).toBeVisible();
    await page.fill('#sandbox-problem-description', 'How do I implement addition?');
    await page.click('#sandbox-copy-prompt-btn');
    
    // Verify clipboard contains code and problem
    const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboardText).toContain('def add(a, b):');
    expect(clipboardText).toContain('How do I implement addition?');
  });

  test('version history saves snapshots', async ({ page }) => {
    // Write version 1
    await page.fill('#sandbox-editor', 'version 1');
    await page.keyboard.press('Control+s');
    
    // Write version 2
    await page.fill('#sandbox-editor', 'version 2');
    await page.keyboard.press('Control+s');
    
    // Check version history has 2 entries
    const optionCount = await page.locator('#sandbox-version-history option').count();
    expect(optionCount).toBeGreaterThanOrEqual(2);
  });

  test('restores code from version history', async ({ page }) => {
    await page.fill('#sandbox-editor', 'original code');
    await page.keyboard.press('Control+s');
    
    await page.fill('#sandbox-editor', 'modified code');
    await page.keyboard.press('Control+s');
    
    // Select older version from dropdown (index 2 since versions are newest-first)
    await page.selectOption('#sandbox-version-history', { index: 2 });
    
    await expect(page.locator('#sandbox-editor')).toHaveValue('original code');
  });

  test('HTML preview renders in sandboxed iframe', async ({ page }) => {
    await page.selectOption('#sandbox-language-selector', 'html');
    await page.fill('#sandbox-editor', '<h1>Test Header</h1>');
    await page.click('#sandbox-run-preview-btn');
    
    const iframe = page.frameLocator('#sandbox-preview');
    await expect(iframe.locator('h1')).toHaveText('Test Header');
  });
});
