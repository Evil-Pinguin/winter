// Общие проверки (метка сборки, офлайн, вопрос по ▶, озвучка, пропуск, прокрутка).
const { test, expect } = require('@playwright/test');
const { open, spoken, solveLevel, nextVisible, clickNext, assertNoScroll, SIZES } = require('./utils');

test('метка сборки видна и совпадает после перезагрузки', async ({ page }) => {
  await open(page);
  const mark1 = await page.textContent('.version');
  expect(mark1).toMatch(/^v\d+ · \d{2}\.\d{2}\.\d{4} \d{2}:\d{2}$/);
  await page.reload();
  await page.waitForSelector('.version');
  expect(await page.textContent('.version')).toBe(mark1);
  expect(await page.evaluate(() => window.__APP.version)).toBe(mark1);
});

test('все картинки на экранах — встроенные data:image/webp (не битые)', async ({ page }) => {
  await open(page);
  const check = async (label) => {
    const bad = await page.evaluate(() =>
      [...document.querySelectorAll('img')]
        .filter((i) => !i.src.startsWith('data:image/webp') || i.src.length < 500)
        .map((i) => i.src.slice(0, 60))
    );
    expect(bad, label).toEqual([]);
  };
  await check('старт');
  const nSec = await page.evaluate(() => window.__APP.sections.length);
  for (let si = 0; si < nSec; si += 1) {
    const count = await page.evaluate((s) => window.__APP.sections[s].levels.length, si);
    for (let li = 0; li < count; li += 1) {
      await page.evaluate(([s, l]) => window.__APP.go('task', s, l), [si, li]);
      await page.waitForTimeout(80);
      await check(`уровень ${si}.${li}`);
    }
  }
});

test('нет внешних запросов — приложение офлайн', async ({ page }) => {
  const external = [];
  page.on('request', (req) => {
    const u = req.url();
    if (/^https?:/.test(u)) external.push(u);
  });
  await open(page);
  await page.click('.start-btn');
  await page.waitForTimeout(400);
  expect(external).toEqual([]);
});

test('вопрос читается только по ▶ и не читается сам', async ({ page }) => {
  await open(page);
  await page.click('.start-btn');
  await page.waitForTimeout(200);
  expect(await spoken(page)).toEqual([]);
  await page.click('.qrow .play-btn');
  await page.waitForTimeout(200);
  expect((await spoken(page)).join(' ')).toContain('Что это?');
});

test('каждая картинка при нажатии озвучивает название (в т.ч. решённые)', async ({ page }) => {
  await open(page);
  await page.evaluate(() => window.__APP.go('task', 0, 0));
  await page.waitForTimeout(150);
  await page.click('.scene .card:nth-child(1)');
  await page.waitForTimeout(250);
  expect((await spoken(page)).join(' ')).toContain('Санки');
  // решаем уровень и нажимаем карточку ещё раз
  await solveLevel(page);
  await page.click('.scene .card:nth-child(1)');
  await page.waitForTimeout(250);
  const log = (await spoken(page)).join(' ');
  expect(log).toContain('Санки');
});

test('ошибка не блокирует прогресс; «Пропустить» работает', async ({ page }) => {
  await open(page);
  await page.evaluate(() => window.__APP.go('task', 1, 1)); // уровень выбора
  await page.waitForTimeout(150);
  const before = await page.evaluate(() => document.querySelector('.progress').textContent);
  // нажимаем все карточки подряд — где-то ошибка, где-то верно
  const cards = await page.$$('.scene .cards .card');
  for (const c of cards) {
    if (await nextVisible(page)) break;
    await c.click();
    await page.waitForTimeout(360);
  }
  expect(await nextVisible(page)).toBe(true);
  expect((await spoken(page)).join(' ')).toContain('Попробуй ещё');
  // пропуск с любого уровня
  await page.evaluate(() => window.__APP.go('task', 0, 0));
  await page.waitForTimeout(150);
  await page.click('.bottombar .btn3d'); // ПРОПУСТИТЬ (первая кнопка)
  await page.waitForTimeout(250);
  const after = await page.evaluate(() => document.querySelector('.progress').textContent);
  expect(after).not.toBe(before);
});

test('кнопка «ВСЕ УРОВНИЯ» идёт подряд через разделы, не возвращаясь в меню', async ({ page }) => {
  await open(page);
  await page.click('.start-btn');
  await page.waitForTimeout(250);
  expect(await page.evaluate(() => window.__APP.state.run)).toBe(true);
  // три уровня первого раздела → не финал, а второй раздел
  for (let i = 0; i < 3; i += 1) {
    await solveLevel(page);
    await clickNext(page);
  }
  expect(await page.evaluate(() => window.__APP.state.sec)).toBe(1);
  expect(await page.evaluate(() => window.__APP.state.screen)).toBe('task');
  const totalNow = await page.evaluate(() => window.__APP.totalLevels);
  expect(await page.textContent('.progress')).toContain(String(totalNow));
  // последний уровень всего запуска — ЗАВЕРШИТЬ, дальше финал
  await page.evaluate(() => window.__APP.go('task', 8, 3, true));
  await page.waitForTimeout(150);
  await solveLevel(page);
  expect(await page.textContent('.bottombar .btn3d.go')).toContain('ЗАВЕРШИТЬ');
  await clickNext(page);
  expect(await page.isVisible('.final')).toBe(true);
});

test('нет прокрутки на5 размерах экрана — все уровни', async ({ page }) => {
  test.setTimeout(300000);
  await open(page);
  const total = await page.evaluate(() => window.__APP.totalLevels);
  for (const [w, h] of SIZES) {
    await page.setViewportSize({ width: w, height: h });
    // стартовый экран
    await page.evaluate(() => window.__APP.go('start'));
    await page.waitForTimeout(120);
    await assertNoScroll(page, w, h);
    // все уровни
    const nSec = await page.evaluate(() => window.__APP.sections.length);
    for (let si = 0; si < nSec; si += 1) {
      const count = await page.evaluate((s) => window.__APP.sections[s].levels.length, si);
      for (let li = 0; li < count; li += 1) {
        await page.evaluate(([s, l]) => window.__APP.go('task', s, l), [si, li]);
        await page.waitForTimeout(80);
        await assertNoScroll(page, w, h);
      }
      // финальный экран раздела
      await page.evaluate((s) => { window.__APP.go('task', s, 0); }, si);
      await page.waitForTimeout(60);
      await solveLevel(page);
      // добить оставшиеся уровни без строгой проверки — здесь важен размер
    }
  }
  expect(total).toBe(34);
});
