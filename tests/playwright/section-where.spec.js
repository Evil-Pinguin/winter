// Раздел «Где находится?»: уровень открывается, вопрос читается по ▶, решается, ДАЛЬШЕ появляется.
const { test, expect } = require('@playwright/test');
const { open, spoken, runSection, solveLevel, nextVisible, clickNext } = require('./utils');

const SI = 5;
const LEVELS = 4;

test('раздел «Где находится?»: все уровни открываются и решаются', async ({ page }) => {
  await open(page);
  await runSection(page, SI, LEVELS);
  expect(await page.isVisible('.final')).toBe(true);
  expect((await page.textContent('.final h1'))).toContain('МОЛОДЕЦ');
});

test('раздел «Где находится?»: вопрос и озвучка работают', async ({ page }) => {
  await open(page);
  await page.evaluate(([s]) => window.__APP.go('task', s, 0), [SI]);
  await page.waitForTimeout(150);
  expect(await spoken(page)).toEqual([]); // не читается сам
  await page.click('.qrow .play-btn');
  await page.waitForTimeout(250);
  expect((await spoken(page)).length).toBeGreaterThan(0);
  await solveLevel(page);
  expect(await nextVisible(page)).toBe(true);
  expect((await spoken(page)).join(' ')).toContain('Да!');
  await clickNext(page);
});
