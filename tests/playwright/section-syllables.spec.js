// Раздел «Сколько слогов?» (День2): кнопка на старте, разбивка по слогам,
// линии-чертушки под слогами, ответ числами, ошибка не блокирует.
const { test, expect } = require('@playwright/test');
const {
  open, spoken, solveLevel, nextVisible, clickNext, runSection
} = require('./utils');

test('День2: кнопка на старте открывает слоги, слово звучит по слогам', async ({ page }) => {
  await open(page);
  const day2 = await page.$$('.start-btn');
  const btn = await Promise.all(day2.map(async (b) => b.textContent()));
  expect(btn.some((t) => t.includes('ДЕНЬ2'))).toBe(true);
  await page.click('.start-btn.day2');
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.__APP.state.sec)).toBe(9);
  expect(await page.evaluate(() => window.__APP.state.run.from)).toBe(9);
  expect(await page.$$('.syl-num')).toHaveLength(4);
  expect(await page.$$('.syl-ch')).toHaveLength(2); // «Санки» — два слога
  await page.waitForTimeout(500);
  const log = (await spoken(page)).join(' ');
  expect(log).toContain('Сколько слогов');
  expect(log).toContain('сан');
  expect(log).toContain('ки');
  expect(await page.$$eval('.syl-ch.on', (els) => els.length)).toBeGreaterThan(0);
  expect(await nextVisible(page)).toBe(false);
});

test('День2: ошибка — «Попробуй ещё» и подсказка, верный ответ — ДАЛЬШЕ', async ({ page }) => {
  await open(page);
  await page.evaluate(() => window.__APP.startDay2());
  await page.waitForTimeout(400);
  await page.click('.syl-nums .syl-num:nth-child(1)'); // «1» — неверно
  await page.waitForTimeout(300);
  expect((await spoken(page)).join(' ')).toContain('Попробуй ещё');
  expect(await nextVisible(page)).toBe(false);
  expect(await page.$$('.syl-num.hint')).toHaveLength(1);
  await page.click('.syl-nums .syl-num:nth-child(2)'); // «2» — верно
  await page.waitForTimeout(300);
  expect((await spoken(page)).join(' ')).toContain('2 слога');
  expect(await nextVisible(page)).toBe(true);
  await clickNext(page);
  expect(await page.evaluate(() => window.__APP.state.lvl)).toBe(1);
});

test('День2: весь раздел из16 уровней решается и открывает финал', async ({ page }) => {
  test.setTimeout(240000);
  await open(page);
  await page.evaluate(() => window.__APP.startDay2());
  await page.waitForTimeout(200);
  await runSection(page, 9, 16);
  expect(await page.isVisible('.final')).toBe(true);
});

test('слоги: разбивка слов совпадает с озвучкой', async ({ page }) => {
  await open(page);
  const cases = await page.evaluate(() => ({
    sanki: window.__APP.syllables('санки').join('-'),
    zima: window.__APP.syllables('зима').join('-'),
    sneg: window.__APP.syllables('снег').join('-'),
    snegovik: window.__APP.syllables('снеговик').join('-'),
    pugovitsy: window.__APP.syllables('пуговицы').join('-')
  }));
  expect(cases.sanki).toBe('сан-ки');
  expect(cases.zima).toBe('зи-ма');
  expect(cases.sneg).toBe('снег');
  expect(cases.snegovik).toBe('сне-го-вик');
  expect(cases.pugovitsy).toBe('пу-го-ви-цы');
});
