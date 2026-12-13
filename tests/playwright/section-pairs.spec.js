// Раздел «Найди пару»: образец на звук, тени, звуковые кнопки — соединение линией.
const { test, expect } = require('@playwright/test');
const { open, spoken, runSection, solveLevel, nextVisible, clickNext } = require('./utils');

const SI = 7;
const LEVELS = 4;

test('раздел «Найди пару»: все уровни открываются и решаются', async ({ page }) => {
  await open(page);
  await runSection(page, SI, LEVELS);
  expect(await page.isVisible('.final')).toBe(true);
  expect(await page.textContent('.final h1')).toContain('МОЛОДЕЦ');
});

test('образец — кнопка звука; вопрос не читается сам', async ({ page }) => {
  await open(page);
  await page.evaluate(([s]) => window.__APP.go('task', s, 0), [SI]);
  await page.waitForTimeout(150);
  expect(await spoken(page)).toEqual([]);
  expect(await page.isVisible('.audio-sample')).toBe(true);
  await page.click('.audio-sample');
  await page.waitForTimeout(250);
  expect((await spoken(page)).join(' ')).toContain('Санки');
  // неверный предмет не блокирует
  const cards = await page.$$('.scene .cards .card');
  await cards[1].click();
  await page.waitForTimeout(360);
  expect((await spoken(page)).join(' ')).toContain('Попробуй ещё');
  expect(await nextVisible(page)).toBe(false);
  await solveLevel(page);
  expect(await nextVisible(page)).toBe(true);
});

test('тени: ошибка не даёт линии, верная пара — зелёная линия', async ({ page }) => {
  await open(page);
  await page.evaluate(([s]) => window.__APP.go('task', s, 2), [SI]);
  await page.waitForTimeout(150);
  expect(await page.$$('.line-left .line-item')).toHaveLength(3);
  expect(await page.$$('.line-right .line-item')).toHaveLength(3);
  await page.click('.line-left .line-item');
  await page.waitForTimeout(200);
  await page.click('.line-right .line-item:nth-child(2)');
  await page.waitForTimeout(360);
  expect(await page.$$('.line-svg line')).toHaveLength(0);
  expect((await spoken(page)).join(' ')).toContain('Попробуй ещё');
  await solveLevel(page);
  expect(await page.$$('.line-svg line')).toHaveLength(3);
  expect(await nextVisible(page)).toBe(true);
});

test('звуковые кнопки: нажатие воспроизводит слово', async ({ page }) => {
  await open(page);
  await page.evaluate(([s]) => window.__APP.go('task', s, 3), [SI]);
  await page.waitForTimeout(150);
  expect(await page.$$('.line-left .line-item.li-speaker')).toHaveLength(3);
  await page.click('.line-left .line-item');
  await page.waitForTimeout(250);
  expect((await spoken(page)).join(' ')).toContain('Шапка');
  await solveLevel(page);
  expect(await nextVisible(page)).toBe(true);
  await clickNext(page);
  expect(await page.isVisible('.final')).toBe(true);
});
