// Раздел «Только зимние»: раскиданные предметы, правильные — зелёные,
// лишние — испаряются, но озвучиваются.
const { test, expect } = require('@playwright/test');
const { open, spoken, runSection, solveLevel, nextVisible, clickNext } = require('./utils');

const SI = 3;
const LEVELS = 2;

const byLabel = (page, text) =>
  page.$$eval('.season-item', (els, t) => {
    const el = els.find((e) => e.textContent.includes(t));
    return !!el;
  }, text);

test('раздел «Только зимние»: оба уровня решаются', async ({ page }) => {
  await open(page);
  await runSection(page, SI, LEVELS);
  expect(await page.isVisible('.final')).toBe(true);
});

test('лишний предмет испаряется и озвучивается, зимний — зелёный', async ({ page }) => {
  await open(page);
  await page.evaluate(([s]) => window.__APP.go('task', s, 0), [SI]);
  await page.waitForTimeout(150);
  expect(await page.$$eval('.season-item', (els) => els.length)).toBe(8);
  // песок — не зимний
  await page.click('.season-item:has-text("Песок")');
  await page.waitForTimeout(400);
  const gone = await page.$$eval('.season-item', (els) =>
    els.filter((e) => e.textContent.includes('Песок')).every((e) => e.classList.contains('gone'))
  );
  expect(gone).toBe(true);
  expect((await spoken(page)).join(' ')).toContain('Песок');
  expect(await nextVisible(page)).toBe(false);
  // санки — зимние
  await page.click('.season-item:has-text("Санки")');
  await page.waitForTimeout(300);
  const ok = await page.$$eval('.season-item', (els) =>
    els.filter((e) => e.textContent.includes('Санки')).every((e) => e.classList.contains('ok'))
  );
  expect(ok).toBe(true);
  expect((await spoken(page)).join(' ')).toContain('Молодец');
  await solveLevel(page);
  expect(await nextVisible(page)).toBe(true);
  await clickNext(page);
  expect(await page.$$('.season-item')).toHaveLength(9);
});
