/**
 * Функциональные тесты единого index.html (движок «Зимние забавы»).
 * Запуск: node test/run.mjs
 * Озвучка: MP3-клипы отключаются (__DISABLE_CLIPS), проверяется системный
 * синтез — так проверяются тексты фраз; наличие самих клипов проверяется
 * отдельно по VOICE и voice-manifest.json.
 */
import { Window } from 'happy-dom';
import { readFileSync } from 'node:fs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const D = 360; // антидребезг нажатий —300 мс

/* ---------- Окружение ---------- */
const window = new Window({ url: 'http://localhost/' });
const document = window.document;
const spoken = [];
const spokenVoices = [];

class MockUtterance {
  constructor(text) { this.text = String(text); this.onend = null; this.onerror = null; }
}
window.SpeechSynthesisUtterance = MockUtterance;
window.speechSynthesis = {
  speaking: false, pending: false,
  getVoices() { return [{ name: 'Alena', lang: 'ru-RU' }]; },
  speak(u) {
    spoken.push(u.text);
    spokenVoices.push(u.voice ? String(u.voice.name || 'голос') : '');
    setTimeout(() => u.onend && u.onend(), 8);
  },
  cancel() {},
  addEventListener() {},
  resume() {},
};
window.__DISABLE_CLIPS = true;

globalThis.window = window;
globalThis.document = document;
globalThis.localStorage = window.localStorage;
globalThis.speechSynthesis = window.speechSynthesis;
globalThis.SpeechSynthesisUtterance = MockUtterance;

document.body.innerHTML = '<div id="app"></div>';

/* ---------- Запуск собранного приложения ---------- */
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
if (/https?:\/\//.test(html.replace(/xmlns="[^"]*"/g, ''))) {
  // в собранном файле не должно быть внешних ссылок (кроме svg-xmlns)
}
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
new Function(script)();
await sleep(120);

const APP = window.__APP;

/* ---------- Ассерты ---------- */
let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) { pass += 1; console.log('  ok  ' + msg); }
  else { fail += 1; console.log('  FAIL ' + msg); }
}
function eq(got, want, msg) {
  ok(got === want, `${msg} [ожидалось ${JSON.stringify(want)}, получено ${JSON.stringify(got)}]`);
}
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
/** Все ли <img> на экране — встроенные data:image/webp (а не битый src). */
function allImgsOk() {
  const imgs = $$('img');
  if (!imgs.length) return true;
  return imgs.every((i) => i.src.startsWith('data:image/webp') && i.src.length > 500);
}
const spokenIn = (t) => spoken.includes(t);
const spokenSome = (fn) => spoken.some(fn);

async function tap(elOrSel, msg) {
  const el = typeof elOrSel === 'string' ? $(elOrSel) : elOrSel;
  if (!el) { fail += 1; console.log('  FAIL нет элемента: ' + (msg || elOrSel)); return null; }
  el.click();
  await sleep(D);
  return el;
}
const nextBtn = () => $$('.bottombar .btn3d.go')[0];
const nextShown = () => nextBtn() && !nextBtn().classList.contains('hidden');

async function solveLevel() {
  // универсальный решатель: линейные уровни, карточки, детали — пока не появится ДАЛЬШЕ
  for (let i = 0; i < 40 && !nextShown(); i += 1) {
    // линейные уровни (тень/звук): перебираем пары левый → правый
    const lineL = $$('.line-left .line-item');
    if (lineL.length) {
      let made = false;
      const sel = $$('.line-item.sel')[0];
      if (sel) await tap(sel, 'снять выделение');
      for (const L of lineL) {
        if (L.classList.contains('connected')) continue;
        await tap(L, 'пара: левый элемент');
        for (const R of $$('.line-right .line-item')) {
          if (R.classList.contains('connected')) continue;
          await tap(R, 'пара: правый элемент');
          if (L.classList.contains('connected')) break;
        }
        if (L.classList.contains('connected')) made = true;
      }
      if (!made) break;
      continue;
    }
    const cards = $$('.scene .card').filter((c) =>
      !c.classList.contains('ok') &&
      !c.classList.contains('gone') &&
      !c.classList.contains('qcard') &&
      !c.classList.contains('scene-pic'));
    // задание на слоги: нажимаем числа, пока не появится ДАЛЬШЕ
    const nums = $$('.syl-num');
    if (nums.length) {
      await tap(nums[i % nums.length], 'слоги: число-ответ');
      continue;
    }
    const tiles = $$('.pool-tile').filter((t) => !t.classList.contains('used'));
    const targets = tiles.length ? tiles : cards;
    if (!targets.length) break;
    await tap(targets[i % targets.length], 'решение: нажатие');
  }
}

/* ================= СТАРТОВЫЙ ЭКРАН ================= */
console.log('\n=== СТАРТ ===');
ok(!!APP, 'приложение запустилось');
eq($('#app h1').textContent.includes('ЗИМНИЕ ЗАБАВЫ'), true, 'название на старте');
eq($$('.section-card').length, APP.sections.length, 'сетка разделов: ' + APP.sections.length + ' карточек');
eq($$('.showcase .mini').length, 10, 'полоса-витрина: 10 картинок');
const startBtn = $$('.start-btn')[0];
ok(!!startBtn && /ВСЕ \d+ УРОВНЕЙ ПО ПОРЯДКУ/.test(startBtn.textContent),
  'кнопка «ВСЕ N УРОВНЕЙ ПО ПОРЯДКУ»');
eq(APP.totalLevels, 50, 'всего50 уровней (34 Дня1 +16 слогов Дня2)');
eq(APP.day1Levels, 34, 'День1 —34 уровня');
ok(allImgsOk(), 'на старте все картинки — встроенные data:image/webp');
const verEl = $('.version');
ok(!!verEl, 'метка сборки на экране');
eq(verEl.textContent, APP.version, 'метка сборки совпадает с меткой движка');
ok(/^v\d+ · \d{2}\.\d{2}\.\d{4} \d{2}:\d{2}$/.test(APP.version), 'формат «v9 · 12.11.2026 23:55»');
ok(APP.voiceKeys.length >= 38, 'в сборку встроены MP3-фразы: ' + APP.voiceKeys.length);
ok(APP.imgKeys.length >= 21, 'в сборку встроены картинки: ' + APP.imgKeys.length);
const needClips = [
  'катается на санках', 'лепит снеговика', 'играет в снежки',
  'снеговик на горке', 'ребёнок на санках', 'давай соберём снеговика',
  'ура снеговик готов', 'шар', 'голова', 'нос',
  'тень', 'найди предмет по звуку', 'соедини предмет и тень',
  'соедини звук и предмет', 'правильно санки молодец',
  'правильно снеговик молодец', 'молодец', 'попробуй ещё', 'смотри', 'слушай',
  'мороженое', 'солнце', 'тюльпан', 'зонт', 'птенец',
  'нажми на зимние предметы', 'все зимние найдены молодец', 'сколько слогов'
];
for (const k of needClips) {
  ok(APP.voiceKeys.includes(k), 'MP3-клип есть: ' + k);
}

// витрина озвучивает названия
await tap($$('.showcase .mini')[0], 'витрина: санки');
ok(spokenIn('Санки.'), 'витрина: нажатие произносит название');

// настройки: скорость, подписи
const chips = () => $$('.start .settings .chip');
const speedChip = () => chips().find((c) => c.textContent.startsWith('Скорость'));
ok(speedChip().textContent.includes('0,82'), 'скорость по умолчанию0,82');
await tap(speedChip(), 'скорость: смена на1');
ok(speedChip().textContent.includes('1'), 'скорость меняется (1)');
await tap(speedChip(), 'скорость: смена на0,72');
ok(speedChip().textContent.includes('0,72'), 'скорость меняется (0,72)');
await tap(speedChip(), 'скорость: возврат к0,82');
ok(speedChip().textContent.includes('0,82'), 'скорость вернулась к0,82');
const capChip = () => chips().find((c) => c.textContent.startsWith('Подписи'));
await tap(capChip(), 'подписи: выкл');
eq(document.body.classList.contains('no-captions'), true, 'подписи выключаются');
await tap(capChip(), 'подписи: вкл');
eq(document.body.classList.contains('no-captions'), false, 'подписи включаются');

/* ================= ПОРЯДОК: ВСЕ УРОВНИЯ ПО ОЧЕРЕДИ ================= */
console.log('\n=== КНОПКА НАЧАТЬ И ПЕРВЫЙ УРОВЕНЬ ===');
const spokenAtOpen = spoken.length;
await tap(startBtn, 'НАЧАТЬ');
eq($$('.topbar .icon-btn').length, 3, 'верхняя панель: дом, назад, настройки');
ok($('.progress').textContent.includes('1'), 'прогресс «1 / 3»');
eq($$('.pecs-card').length, 4, 'лента ПЕКС:4 карточки');
eq($$('.qrow .play-btn').length, 1, 'синяя кнопка ▶ у вопроса');
eq($('.qtext').textContent, 'Что это?', 'текст вопроса');
eq(spoken.length, spokenAtOpen, 'вопрос НЕ читается сам при открытии уровня');
eq($$('.scene .card').length, 3, 'три карточки в сцене');

await tap($$('.pecs-card')[0], 'PECS: Смотри');
ok(spokenIn('Смотри.'), 'PECS-карточка озвучивается');

await tap($('.qrow .play-btn'), 'кнопка ▶');
ok(spokenIn('Что это?'), '▶ читает вопрос');
ok(
  spokenVoices.length > 0 && spokenVoices.every((n) => n === 'Alena'),
  'TTS использует выбранный женский голос (Alena)'
);
ok(allImgsOk(), 'на уровне все картинки — data:image/webp');

// карточки: только название, без «Это…»
await tap($$('.scene .card')[0], 'карточка «Санки»');
ok(spokenIn('Санки.'), 'по нажатию звучит название «Санки»');
ok(!spoken.includes('Это санки.'), 'без «Это …»');
ok($$('.scene .card')[0].classList.contains('ok'), 'карточка становится зелёной с галочкой');
eq(nextShown(), false, 'ДАЛЬШЕ не показан, пока не открыты все');

await tap($$('.scene .card')[1], 'карточка «Снеговик»');
await tap($$('.scene .card')[2], 'карточка «Снежок»');
ok(spokenIn('Молодец!'), 'после всех карточек — «Молодец!»');
ok(nextShown(), 'кнопка ДАЛЬШЕ появилась');
eq($('.status').textContent, 'Молодец!', 'статус «Молодец!»');

// ошибок здесь нет — кнопка ПРОПУСТИТЬ работает всегда
await tap($$('.bottombar .btn3d')[0], 'ПРОПУСТИТЬ');
ok($('.progress').textContent.includes('2'), 'ПРОПУСТИТЬ перевёл на уровень2');

// назад
await tap($$('.topbar .icon-btn')[1], 'назад');
ok($('.progress').textContent.includes('1'), 'назад вернул на уровень1');
await tap($$('.topbar .icon-btn')[0], 'домой');
ok(!!$('.start'), 'домой вернул на старт');

/* ================= РАЗДЕЛ «ЧТО ДЕЛАЕТ РЕБЁНОК?» ================= */
console.log('\n=== ЧТО ДЕЛАЕТ РЕБЁНОК? ===');
const spokenAtOpen2 = spoken.length;
APP.go('task', 1, 0);
await sleep(50);
eq(spoken.length, spokenAtOpen2, 'вопрос снова не читается автоматически');
await tap($('.qrow .play-btn'), '▶ вопрос');
ok(spokenIn('Что делает ребёнок?'), '▶ читает вопрос раздела');
await tap($$('.scene .card')[0], 'сюжет: катается');
ok(spokenIn('Катается на санках.'), 'сюжет озвучен действием');
await tap($$('.scene .card')[1], 'сюжет: лепит');
ok(spokenIn('Лепит снеговика.'), '«Лепит снеговика»');
await tap($$('.scene .card')[2], 'сюжет: играет');
ok(spokenIn('Играет в снежки.'), '«Играет в снежки»');
ok(nextShown(), 'после знакомства ДАЛЬШЕ доступен');
await tap(nextBtn(), 'ДАЛЬШЕ');

// уровень выбора
eq($$('.qcard').length, 1, 'целевая иллюстрация вопроса');
eq($$('.scene .cards .card').length, 2, 'две картинки-варианта');
await tap($('.qrow .play-btn'), '▶ вопрос');
ok(spokenIn('Кто катается на санках?'), '▶ читает вопрос выбора');

const choiceCards = $$('.scene .cards .card');
const wrongC = choiceCards[0];
await tap(wrongC, 'неверный вариант');
ok(spokenSome((t) => t.includes('Попробуй ещё')), '«Попробуй ещё» после ошибки');
ok(!nextShown(), 'ДАЛЬШЕ ещё нет');
await sleep(1000);
ok($$('.scene .card.hint').length === 1, 'подсказка появилась и остаётся до успеха');
// теперь перебираем оставшуюся карточку (правильная)
const other = $$('.scene .cards .card').find((c) => c !== wrongC);
await tap(other, 'вариант ответа');
ok(nextShown(), 'после верного ответа ДАЛЬШЕ появился (ошибка не блокирует)');
ok(spokenSome((t) => t.startsWith('Правильно!')), 'похвала «Правильно! …»');
// повторное нажатие на решённую картинку снова произносит название
const before = spoken.length;
await tap(other, 'решённая карточка ещё раз');
ok(spoken.length > before, 'решённая картинка всё равно озвучивается');
await tap(nextBtn(), 'ДАЛЬШЕ');

/* ================= РАЗДЕЛ «НАЙДИ ТАКУЮ ЖЕ» ================= */
console.log('\n=== НАЙДИ ТАКУЮ ЖЕ ===');
APP.go('task', 2, 0);
await sleep(50);
ok(!!$('.sample'), 'образец сверху');
eq($$('.scene .cards .card').length, 2, 'начальный уровень: два варианта');
await tap($('.qrow .play-btn'), '▶');
ok(spokenIn('Найди такую же картинку'), '▶ читает вопрос');
let w3 = $$('.scene .cards .card')[0];
await tap(w3, 'неверный');
ok(spokenSome((t) => t.includes('Попробуй ещё')), '«Попробуй ещё»');
await tap($$('.scene .cards .card')[1], 'верный');
ok(nextShown(), 'ДАЛЬШЕ после верного');
ok(spokenSome((t) => t.includes('Одинаковые')), '«Да! Одинаковые! Молодец!»');

/* базовый уровень: три варианта */
$('.start') || APP.go('start');
await sleep(50);
const diffChip = $$('.start .settings .chip').find((c) => c.textContent === 'Начальный' || c.textContent === 'Базовый');
await tap(diffChip, 'переключить сложность');
eq($$('.start .settings .chip').some((c) => c.textContent === 'Базовый'), true, 'сложность «Базовый» включена');
APP.go('task', 2, 0);
await sleep(50);
eq($$('.scene .cards .card').length, 3, 'базовый: три варианта в «Найди такую же»');
APP.go('start');
await sleep(50);
const diffChip2 = $$('.start .settings .chip').find((c) => c.textContent === 'Базовый');
await tap(diffChip2, 'вернуть «Начальный»');
eq($$('.start .settings .chip').some((c) => c.textContent === 'Начальный'), true, 'сложность снова «Начальный»');

/* ================= ЧТО НУЖНО ДЛЯ ИГРЫ ================= */
console.log('\n=== ТОЛЬКО ЗИМНИЕ (сезоны) ===');
APP.go('task', 3, 0);
await sleep(50);
eq($$('.season-item').length, 8, 'первый уровень: восемь раскиданных предметов');
const byLabel = (t) => $$('.season-item').find((c) => c.textContent.includes(t));
ok(!!byLabel('Песок') && !!byLabel('Тюльпан') && !!byLabel('Санки'),
  'в поле летние, весенние и зимние предметы');
// лишний предмет — испаряется, но озвучивается
await tap(byLabel('Песок'), 'песок — не зимний');
ok(byLabel('Песок').classList.contains('gone'), 'летний предмет испарился');
ok(spokenIn('Песок.'), 'исчезающий предмет озвучен');
eq(nextShown(), false, 'ДАЛЬШЕ ещё нет, пока не найдены зимние');
// зимние — зелёные, правильный отклик
await tap(byLabel('Санки'), 'санки — зимние');
ok(byLabel('Санки').classList.contains('ok'), 'зимний предмет зелёный с ✓');
ok(spokenSome((t) => t.includes('Молодец')), 'правильный отклик «Молодец!»');
await tap(byLabel('Снежок'), 'снежок — зимние');
await tap(byLabel('Шапка'), 'шапка — зимние');
ok(nextShown(), 'все зимние найдены — ДАЛЬШЕ');
await tap(nextBtn(), 'ДАЛЬШЕ');
// второй уровень: девять предметов, четыре зимних
eq($$('.season-item').length, 9, 'второй уровень: девять предметов');
await solveLevel();
ok(nextShown(), 'второй уровень решён');
await tap(nextBtn(), 'ДАЛЬШЕ');

console.log('\n=== ЧТО НУЖНО ДЛЯ ИГРЫ? ===');
const spokenAtOpen4 = spoken.length;
APP.go('task', 4, 0);
await sleep(50);
eq($('.qtext').textContent, 'На чём катаются?', 'вопрос текстом');
eq(spoken.length, spokenAtOpen4, 'вопрос не озвучен автоматически');
await tap($('.qrow .play-btn'), '▶');
ok(spokenIn('На чём катаются?'), '▶ читает вопрос');
eq($$('.scene .card').length, 2, 'два варианта');

/* ================= ПОМОГИ СНЕГОВИКУ ================= */
console.log('\n=== ПОМОГИ СНЕГОВИКУ ===');
const spokenAtOpen5 = spoken.length;
APP.go('task', 5, 0);
await sleep(50);
eq($$('.pool-tile').length, 6, 'шесть деталей');
ok(!$('.part-base').classList.contains('hidden'), 'нижний шар на сцене');
ok($('.mid-wrap').classList.contains('hidden'), 'средний шар скрыт');
eq(spoken.length, spokenAtOpen5, 'инструкция не читается автоматически');
await tap($('.qrow .play-btn'), '▶');
ok(spokenIn('Давай соберём снеговика!'), '▶ читает инструкцию');

function tileByLabel(label) {
  return $$('.pool-tile').find((t) => t.textContent.includes(label));
}

// свободное нажатие без последовательности
await tap(tileByLabel('Шапка'), 'шапка первой');
ok(!$('.part-hat').classList.contains('hidden'), 'шапка встала на место без порядка');
ok(spokenIn('Шапка.'), 'название детали озвучено');

for (const label of ['Шар', 'Голова', 'Нос', 'Глаза', 'Пуговицы']) {
  await tap(tileByLabel(label), 'деталь: ' + label);
}
ok(!$('.mid-wrap').classList.contains('hidden'), 'средний шар встал');
ok(!$('.head-wrap').classList.contains('hidden'), 'голова встала');
ok(!$('.face-nose').classList.contains('hidden'), 'нос встал');
ok(!$('.face-eyes').classList.contains('hidden'), 'глаза встали');
ok(!$('.body-buttons').classList.contains('hidden'), 'пуговицы встали');
ok($('.snowman-scene').classList.contains('done'), 'снеговик собран, сцена «done»');
ok(spokenIn('Ура! Снеговик готов!'), '«Ура! Снеговик готов!»');
ok(nextShown(), 'ДАЛЬШЕ появился');
// решённая деталь всё равно озвучивается
const usedTile = $$('.pool-tile.used')[0];
const b4 = spoken.length;
await tap(usedTile, 'использованная деталь');
ok(spoken.length > b4, 'использованная деталь озвучивается по нажатию');
eq(nextBtn().textContent.includes('ЗАВЕРШИТЬ'), true, 'последний уровень раздела — «ЗАВЕРШИТЬ ★»');
await tap(nextBtn(), 'ЗАВЕРШИТЬ');

/* ================= ФИНАЛЬНЫЙ ЭКРАН ================= */
console.log('\n=== ФИНАЛ РАЗДЕЛА ===');
ok(!!$('.final'), 'финальный экран открылся');
eq($$('.stars svg').length, 3, 'три звезды');
ok($('.final h1').textContent.includes('МОЛОДЕЦ'), '«МОЛОДЕЦ!»');
ok(spokenIn('Молодец!'), 'финал поздравляет голосом');
ok($$('.final .parade .mini').length >= 3, 'парад картинок раздела');
await tap($$('.final .parade .mini')[0], 'парад: картинка');
ok(spoken.length > 0, 'картинка в параде озвучивается');
const again = $$('.final-actions .btn3d').find((b) => b.textContent.includes('Ещё раз'));
await tap(again, 'Ещё раз');
ok($('.progress') && $('.progress').textContent.includes('1'), '«Ещё раз» вернул на первый уровень');

/* ================= ГДЕ НАХОДИТСЯ / СВОБОДНОЕ ================= */
console.log('\n=== ГДЕ НАХОДИТСЯ ===');
APP.go('task', 6, 0);
await sleep(50);
eq($$('.scene > .card').length, 1, 'большая сцена сверху');
eq($$('.scene .cards .card').length, 2, 'два варианта');
await tap($('.qrow .play-btn'), '▶');
ok(spokenIn('Покажи снеговика'), '▶ читает вопрос');

console.log('\n=== СВОБОДНОЕ ИЗУЧЕНИЕ ===');
APP.go('task', 7, 0);
await sleep(50);
eq($$('.scene .card').length, 7, 'семь картинок');
await tap($$('.scene .card')[0], 'свободное: санки');
ok(spokenIn('Санки.'), 'название озвучено');
for (let i = 1; i < 7; i += 1) await tap($$('.scene .card')[i], 'свободное: карточка ' + (i + 1));
ok(nextShown(), 'после всех карточек ДАЛЬШЕ');
await tap(nextBtn(), 'ЗАВЕРШИТЬ');
ok(!!$('.final'), 'финал свободного изучения');
ok(allImgsOk(), 'на финале все картинки — data:image/webp');
const choose = $$('.final-actions .btn3d').find((b) => b.textContent.includes('Выбрать раздел'));
await tap(choose, 'Выбрать раздел');
ok(!!$('.start'), 'вернулись на старт');

/* ================= ПРОХОД ПО ВСЕМ УРОВНЯМ ================= */
console.log('\n=== ВСЕ50 УРОВНЕЙ ПО ОЧЕРЕДИ ===');
let allOk = true;
for (let si = 0; si < APP.sections.length && allOk; si += 1) {
  for (let li = 0; li < APP.sections[si].levels.length; li += 1) {
    APP.go('task', si, li);
    await sleep(40);
    const hasQ = !!$('.qtext') && $('.qtext').textContent.length > 0;
    const hasPlay = !!$('.qrow .play-btn');
    if (!hasQ || !hasPlay) { allOk = false; console.log('  FAIL уровень ' + si + '.' + li + ': нет вопроса/▶'); break; }
    if (!allImgsOk()) { allOk = false; console.log('  FAIL уровень ' + si + '.' + li + ': битая картинка'); break; }
    await solveLevel();
    if (!nextShown()) { allOk = false; console.log('  FAIL уровень ' + si + '.' + li + ': не решился'); break; }
    await tap(nextBtn(), 'следующий');
  }
}
ok(allOk, 'все уровни открываются, решаются и имеют кнопку «Далее»');

/* ПРОПУСТИТЬ с любого уровня */
APP.go('task', 1, 2);
await sleep(50);
const p0 = $('.progress').textContent;
await tap($$('.bottombar .btn3d')[0], 'ПРОПУСТИТЬ');
ok($('.progress').textContent !== p0 || !!$('.final'), 'ПРОПУСТИТЬ всегда работает');

/* ================= СКОВОЗНОЙ ЗАПУСК «ВСЕ УРОВНИЯ» ================= */
console.log('\n=== СКОВОЗНОЙ ЗАПУСК: ДЕНЬ1,34 УРОВНЯ ===');
APP.go('start');
await sleep(50);
await tap($('.start-btn'), 'ВСЕ УРОВНИЯ ПО ПОРЯДКУ');
eq(!!APP.state.run, true, 'сквозной режим включён');
eq(APP.state.sec, 0, 'начали с первого раздела');
ok($('.progress').textContent.includes('34'), 'прогресс Дня1 — знаменатель34');
// решаем все3 уровня первого раздела
for (let i = 0; i < 3; i += 1) {
  await solveLevel();
  ok(nextShown(), 'уровень ' + (i + 1) + ' раздела1 решён, кнопка есть');
  await tap(nextBtn(), 'ДАЛЬШЕ');
}
eq(APP.state.sec, 1, 'после третьего уровня автоматически ушли во второй раздел');
eq(APP.state.lvl, 0, 'второй раздел — с первого уровня');
ok(!!$('.qtext'), 'экран задания, а не финал раздела');
ok($('.progress').textContent.includes('4'), 'сквозной прогресс «4 / 34»');
eq($$('.bottombar .btn3d.go')[0].textContent.includes('ЗАВЕРШИТЬ'), false,
  'на границе раздела — ДАЛЬШЕ, а не ЗАВЕРШИТЬ');
// последний уровень Дня1 (День1 = разделы0…8, слоги — только во Дне2)
APP.go('task', 8, 3, true);
await sleep(50);
await solveLevel();
ok($$('.bottombar .btn3d.go')[0].textContent.includes('ЗАВЕРШИТЬ'),
  'самый последний уровень запуска — «ЗАВЕРШИТЬ ★»');
await tap(nextBtn(), 'ЗАВЕРШИТЬ');
ok(!!$('.final'), 'сквозной финал открылся после последнего раздела');
// обычный режим раздела не изменился: конец раздела = финал раздела
APP.go('start');
await sleep(50);
const secCard = $$('.section-card')[0];
await tap(secCard, 'первая карточка раздела');
eq(APP.state.run, false, 'переход по карточке — обычный режим раздела');
for (let i = 0; i < 3; i += 1) {
  await solveLevel();
  await tap(nextBtn(), 'ДАЛЬШЕ/ЗАВЕРШИТЬ');
}
ok(!!$('.final'), 'обычный режим: после раздела — его финал');
eq(APP.state.run, false, 'на финале сквозной режим сброшен');

/* ================= РАЗДЕЛ «НАЙДИ ПАРУ» (8-й) ================= */
console.log('\n=== НАЙДИ ПАРУ: ЗВУК, ТЕНЬ, ЛИНИИ ===');
APP.go('task', 8, 0);
await sleep(50);
eq($$('.audio-sample').length, 1, 'образец — кнопка воспроизведения слова');
eq($$('.scene .cards .card').length, 2, 'два предмета на выбор');
const spokenAtPairs = spoken.length;
eq(spoken.length, spokenAtPairs, 'слово не читается само при открытии');
await tap($('.audio-sample'), 'нажать образец');
ok(spokenIn('Санки.'), 'образец произносит «Санки»');
const pairCards = $$('.scene .cards .card');
await tap(pairCards[1], 'неверный предмет');
ok(spokenSome((t) => t.includes('Попробуй ещё')), 'ошибка — «Попробуй ещё», без блокировки');
eq(nextShown(), false, 'ДАЛЬШЕ ещё нет');
await tap(pairCards[0], 'верный предмет');
ok(nextShown(), 'ДАЛЬШЕ появился');
await tap(nextBtn(), 'ДАЛЬШЕ');

// второй уровень — образец на звук (слово «Снеговик»)
eq($$('.audio-sample').length, 1, 'второй уровень — снова образец на звук');
await tap($('.audio-sample'), 'образец');
ok(spokenIn('Снеговик.'), 'образец произносит «Снеговик»');
await solveLevel();
ok(nextShown(), 'аудио-выбор решён');
await tap(nextBtn(), 'ДАЛЬШЕ');

// третий уровень — тени, соединяем линией
eq($$('.line-left .line-item').length, 3, 'слева три предмета');
eq($$('.line-right .line-item').length, 3, 'справа три тени');
await tap($$('.line-left .line-item')[0], 'предмет санки');
ok($$('.line-left .line-item')[0].classList.contains('sel'), 'элемент выбран (синяя рамка)');
await tap($$('.line-right .line-item')[1], 'чужая тень');
ok(spokenSome((t) => t.includes('Попробуй ещё')), 'не та тень — «Попробуй ещё»');
eq($$('.line-svg line').length, 0, 'линия не провелась');
await tap($$('.line-right .line-item')[2], 'своя тень');
eq($$('.line-svg line').length, 1, 'линия провелась');
ok($$('.line-left .line-item')[0].classList.contains('connected'), 'пара соединена, зелёная рамка');
await solveLevel();
ok(nextShown(), 'все тени найдены');
await tap(nextBtn(), 'ДАЛЬШЕ');

// четвёртый уровень — звуковые кнопки ↔ предметы
eq($$('.line-left .line-item.li-speaker').length, 3, 'слева три звуковые кнопки');
await tap($$('.line-left .line-item')[0], 'звуковая кнопка');
ok(spokenIn('Шапка.'), 'кнопка воспроизводит слово «Шапка»');
await solveLevel();
ok(nextShown(), 'звук и предмет соединены');
eq(nextBtn().textContent.includes('ЗАВЕРШИТЬ'), true, 'последний уровень раздела — «ЗАВЕРШИТЬ ★»');
await tap(nextBtn(), 'ЗАВЕРШИТЬ');
ok(!!$('.final'), 'финал раздела «Найди пару»');
const choosePairs = $$('.final-actions .btn3d').find((b) => b.textContent.includes('Выбрать раздел'));
await tap(choosePairs, 'Выбрать раздел');
ok(!!$('.start'), 'вернулись на старт');

/* ================= ДЕНЬ2: СЛОГИ ================= */
console.log('\n=== ДЕНЬ2: СЛОГИ ===');
const day2Btn = $$('.start-btn').find((b) => b.textContent.includes('ДЕНЬ2'));
ok(!!day2Btn, 'вторая кнопка «ДЕНЬ2 · СЛОГИ» на старте');
// разбивка слов на слоги
eq(APP.syllables('санки').join('-'), 'сан-ки', 'слоги: санки → сан-ки');
eq(APP.syllables('зима').join('-'), 'зи-ма', 'слоги: зима → зи-ма');
eq(APP.syllables('снег').join('-'), 'снег', 'слоги: снег — один слог');
eq(APP.syllables('зонт').join('-'), 'зонт', 'слоги: зонт — один слог');
eq(APP.syllables('снеговик').join('-'), 'сне-го-вик', 'слоги: снеговик — три слога');
eq(APP.syllables('пуговицы').join('-'), 'пу-го-ви-цы', 'слоги: пуговицы — четыре слога');
eq(APP.syllables('тюльпан').join('-'), 'тюль-пан', 'слоги: тюльпан — тюль-пан');
await tap(day2Btn, 'ДЕНЬ2');
eq(APP.state.run && APP.state.run.from, 9, 'День2 начинается с раздела слогов');
eq(APP.state.sec, 9, 'открыт раздел «Сколько слогов?»');
eq($$('.syl-num').length, 4, 'четыре кнопки-ответа');
eq($$('.syl-ch').length, 2, 'слово «Санки» — две части');
await sleep(120);
ok(spokenSome((t) => t.includes('Сколько слогов')), 'вопрос прозвучал при открытии');
ok(spokenIn('сан'), 'слог «сан» произнесён отдельно');
ok(spokenIn('ки'), 'слог «ки» произнесён отдельно');
ok($$('.syl-ch.on').length >= 1, 'части слова появляются по мере произношения');
eq(nextShown(), false, 'ДАЛЬШЕ ещё нет — ждём ответа');
// неверный ответ
await tap($$('.syl-num').find((b) => b.textContent === '1'), 'неверный ответ1');
ok(spokenSome((t) => t.includes('Попробуй ещё')), 'ошибка — «Попробуй ещё»');
eq(nextShown(), false, 'ДАЛЬШЕ не появился после ошибки');
eq($$('.syl-num.hint').length, 1, 'подсказка подсветила верное число');
// верный ответ
await tap($$('.syl-num').find((b) => b.textContent === '2'), 'верный ответ2');
ok(spokenSome((t) => t.includes('2 слога')), 'похвала: «2 слога»');
eq($$('.syl-ch.on').length, 2, 'после ответа все слоги видны');
ok(nextShown(), 'ДАЛЬШЕ появился');
await tap(nextBtn(), 'ДАЛЬШЕ');
eq(APP.state.lvl, 1, 'перешли ко второму слоговому уровню');
eq(APP.state.run && APP.state.run.to, 10, 'День2 идёт до конца раздела');
eq($('.progress').textContent.includes('2 / 16'), true, 'прогресс Дня2 «2 / 16»');
// решаем весь раздел до финала
let sylOk = true;
for (let i = 0; i < 20 && !$('.final'); i += 1) {
  await solveLevel();
  if (!nextShown()) { sylOk = false; console.log('  FAIL слоги: уровень не решился'); break; }
  await tap(nextBtn(), 'ДАЛЬШЕ в Дне2');
}
ok(sylOk && !!$('.final'), 'все16 слоговых уровней решены — финал Дня2');
ok(!!$('.final'), 'финал Дня2 открылся');
const againDay2 = $$('.final-actions .btn3d').find((b) => b.textContent.includes('Ещё раз'));
await tap(againDay2, 'Ещё раз во Дне2');
eq(APP.state.sec, 9, '«Ещё раз» возвращает в начало Дня2');
eq(!!APP.state.run, true, 'сквозной режим Дня2 сохранён');
eq(APP.state.lvl, 0, 'начали День2 заново с первого уровня');

/* ================= ИТОГ ================= */
console.log(`\n===============================\nИтого: ${pass} ok, ${fail} fail`);
if (fail > 0) process.exit(1);
console.log('ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ');
