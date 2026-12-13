// Конфигурация Playwright для «Зимние забавы».
// Запуск: npx playwright install chromium && npx playwright test --config tests/playwright/playwright.config.js
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: __dirname,
  timeout: 90000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    browserName: 'chromium',
    headless: true,
  },
});
