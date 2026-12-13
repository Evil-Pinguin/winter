// Общие хелперы Playwright-тестов.
const path = require('path');

const FILE_URL = 'file://' + path.resolve(__dirname, '../../index.html');

/** Открывает собранное приложение; речь перехватывается в __speechLog. */
async function open(page) {
  await page.addInitScript(() => {
    window.__DISABLE_CLIPS = true; // фразы идут через синтез — их текст проверяем
    window.__speechLog = [];
    if (window.speechSynthesis) {
      const orig = window.speechSynthesis.speak.bind(window.speechSynthesis);
      window.speechSynthesis.speak = (u) => {
        window.__speechLog.push(String(u.text));
        return orig(u);
      };
    }
  });
  await page.goto(FILE_URL);
  await page.waitForSelector('.start');
}

const spoken = (page) => page.evaluate(() => window.__speechLog.slice());

async function nextVisible(page) {
  return page.evaluate(() => {
    const b = document.querySelector('.bottombar .btn3d.go');
    return !!b && !b.classList.contains('hidden');
  });
}

/** Универсально решает текущий уровень (карточки/детали), пока не появится ДАЛЬШЕ. */
async function solveLevel(page) {
  for (let i = 0; i < 24 && !(await nextVisible(page)); i += 1) {
    const clicked = await page.evaluate((step) => {
      const notOk = (c) =>
        !c.classList.contains('ok') &&
        !c.classList.contains('qcard') &&
        !c.classList.contains('scene-pic');
      const tiles = [...document.querySelectorAll('.pool-tile')].filter(
        (t) => !t.classList.contains('used')
      );
      const cards = [...document.querySelectorAll('.scene .card')].filter(notOk);
      const targets = tiles.length ? tiles : cards;
      if (!targets.length) return false;
      targets[step % targets.length].click();
      return true;
    }, i);
    if (!clicked) break;
    await page.waitForTimeout(360);
  }
}

async function clickNext(page) {
  await page.click('.bottombar .btn3d.go');
  await page.waitForTimeout(250);
}

/** Проходит все уровни раздела: вопрос есть, ▶ читает, уровень решается. */
async function runSection(page, sectionIndex, levelCount) {
  for (let li = 0; li < levelCount; li += 1) {
    await page.evaluate(([si, l]) => window.__APP.go('task', si, l), [sectionIndex, li]);
    await page.waitForTimeout(150);
    if (!(await page.isVisible('.qtext'))) throw new Error('нет вопроса: ' + sectionIndex + '.' + li);
    if (!(await page.isVisible('.qrow .play-btn'))) throw new Error('нет ▶: ' + sectionIndex + '.' + li);
    await solveLevel(page);
    if (!(await nextVisible(page))) throw new Error('не решился: ' + sectionIndex + '.' + li);
    await clickNext(page);
  }
}

/** Проверка отсутствия прокрутки на заданном размере экрана. */
async function assertNoScroll(page, width, height) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(120);
  const scrollable = await page.evaluate(
    () =>
      document.documentElement.scrollHeight > document.documentElement.clientHeight ||
      document.body.scrollHeight > document.body.clientHeight
  );
  if (scrollable) {
    throw new Error(`прокрутка на ${width}×${height}`);
  }
}

const SIZES = [
  [1180, 820],
  [1024, 768],
  [1366, 768],
  [820, 1180],
  [390, 844],
];

module.exports = { FILE_URL, open, spoken, nextVisible, solveLevel, clickNext, runSection, assertNoScroll, SIZES };
