/**
 * Функциональная проверка всех упражнений (критерии приёмки ТЗ, п. 13)
 * + проверка нового UX: главное меню с кнопкой НАЧАТЬ и автопереходы.
 * Запуск: node test/run.mjs
 */
import { Window } from 'happy-dom';
import { readFileSync } from 'node:fs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CLICK_DELAY = 600; // > 300 мс (антидребезг) и > 500 мс (антиповтор озвучки)

/* ---------- Моки браузерного окружения ---------- */
const window = new Window({ url: 'http://localhost/' });
const document = window.document;

const spoken = [];
class MockUtterance {
  constructor(text) {
    this.text = String(text);
    this.onend = null;
    this.onerror = null;
  }
}
window.SpeechSynthesisUtterance = MockUtterance;
window.speechSynthesis = {
  speaking: false,
  pending: false,
  getVoices() { return [{ name: 'Alena', lang: 'ru-RU' }]; },
  speak(u) {
    spoken.push(u.text);
    this.speaking = true;
    setTimeout(() => {
      this.speaking = false;
      if (u.onend) u.onend();
    }, 8);
  },
  cancel() { this.speaking = false; },
  addEventListener() {},
  removeEventListener() {},
  resume() {},
};

globalThis.window = window;
globalThis.document = document;
globalThis.localStorage = window.localStorage;
globalThis.speechSynthesis = window.speechSynthesis;
globalThis.SpeechSynthesisUtterance = MockUtterance;

/* Разбираем index.html (без скриптов) — даёт разметку для getElementById */
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const bodyHtml = (html.match(/<body[^>]*>([\s\S]*)<\/body>/) || [, ''])[1]
  .replace(/<script[\s\S]*?<\/script>/g, '');
document.body.innerHTML = bodyHtml;

/* ---------- Ассерты ---------- */
let pass = 0;
let fail = 0;
function ok(cond, msg) {
  if (cond) { pass += 1; console.log('  ok  ' + msg); }
  else { fail += 1; console.log('  FAIL ' + msg); }
}
function eq(got, want, msg) {
  ok(got === want, `${msg} [ожидалось: ${JSON.stringify(want)}, получено: ${JSON.stringify(got)}]`);
}

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

async function tap(elOrSel, msg) {
  const el = typeof elOrSel === 'string' ? $(elOrSel) : elOrSel;
  if (!el) { fail += 1; console.log('  FAIL элемент не найден: ' + (msg || elOrSel)); return null; }
  el.click();
  await sleep(CLICK_DELAY);
  return el;
}
const spokenIncludes = (t) => spoken.includes(t);
const spokenSome = (fn) => spoken.some(fn);
const lastSpoken = () => spoken[spoken.length - 1];

/* ---------- Запуск приложения ---------- */
await import('../js/main.js');
await sleep(150);

console.log('\n=== ГЛАВНОЕ МЕНЮ ===');
eq($$('.ex-card').length, 7, 'в меню 7 упражнений');
eq($$('#pecs button').length, 4, 'PECS-панель: 4 карточки');
eq($$('#pecs img.pecs-img').length, 4, 'PECS-карточки с картинками');
ok($$('#pecs img.pecs-img').every((i) => (i.getAttribute('src') || '').startsWith('assets/img/pecs_')), 'у PECS-карточек свои иллюстрации');
ok($('#btn-home').classList.contains('hidden'), 'кнопка «Меню» скрыта на главном экране');
eq($('#screen-title').textContent, 'Зимние забавы', 'заголовок экрана');
const startBtn = $('.btn-start');
ok(!!startBtn, 'есть большая кнопка НАЧАТЬ');
ok(startBtn && startBtn.textContent.includes('НАЧАТЬ'), 'кнопка подписана «НАЧАТЬ»');

await tap($$('#pecs button')[0], 'PECS Смотри');
ok(spokenIncludes('Смотри.'), 'PECS «Смотри» озвучивается');
await tap($$('#pecs button')[3], 'PECS Молодец');
ok(spokenIncludes('Молодец.'), 'PECS «Молодец» озвучивается');

await tap($$('.diff-btn')[1], 'кнопка БАЗОВЫЙ');
eq($('#diff-chip').textContent, 'Базовый', 'переключение уровня в чипе');
await tap($$('.diff-btn')[0], 'кнопка НАЧАЛЬНЫЙ');
eq($('#diff-chip').textContent, 'Начальный', 'возврат уровня Начальный');

console.log('\n=== УПРАЖНЕНИЕ 1: ЧТО ЭТО? (старт из меню) ===');
await tap(startBtn, 'кнопка НАЧАТЬ');
eq($('#screen-title').textContent, 'Что это?', 'НАЧАТЬ открывает первое упражнение');
eq($$('.card').length, 3, 'три большие карточки');
ok(spokenSome((t) => t.includes('Нажми на картинки')), 'инструкция озвучена');
eq($$('#controls .btn').length, 4, 'ПОВТОРИТЬ + ПРОПУСТИТЬ + ЗАНОВО + ДАЛЬШЕ');

const c1 = $$('.card')[0];
c1.click();
ok(c1.classList.contains('lifted'), 'карточка увеличивается при нажатии');
await sleep(300);
ok(spokenIncludes('Санки.'), 'название предмета озвучено («Санки»)');
ok(!spoken.includes('Это санки.'), 'без «Это …» — только название');
await sleep(CLICK_DELAY);

// антидребезг: два быстрых клика = одно срабатывание
const n0 = spoken.length;
c1.click(); c1.click();
await sleep(250);
eq(spoken.length, n0 + 1, 'быстрое двойное нажатие срабатывает один раз');

await tap($$('.card')[1], 'карточка «Снеговик»');
ok(spokenIncludes('Снеговик.'), 'озвучка «Снеговик» (без «Это»)');
await tap($$('.card')[2], 'карточка «Снежок»');
ok(spokenIncludes('Снежок.'), 'озвучка «Снежок» (без «Это»)');

// ПОВТОРИТЬ
await tap($$('#controls .btn')[0], 'ПОВТОРИТЬ');
ok(spokenSome((t) => t.includes('Нажми на картинки')), 'ПОВТОРИТЬ озвучил инструкцию повторно');

// возврат в меню и обратно
await tap($('#btn-home'), 'кнопка Меню');
eq($('#screen-title').textContent, 'Зимние забавы', 'возврат в меню работает');
await tap($$('.ex-card')[0], 'снова открыть упр. 1 из списка');

// ВСЕ три картинки рассмотрены → экран завершения появляется САМ
await tap($$('.card')[0], 'упр.1 карточка 1');
await tap($$('.card')[1], 'упр.1 карточка 2');
await tap($$('.card')[2], 'упр.1 карточка 3');
await sleep(2400);
ok(!!$('.finish'), 'авто-переход: экран завершения после просмотра всех картинок');
ok($('.finish h1').textContent.includes('МОЛОДЕЦ'), 'поздравление «МОЛОДЕЦ!»');
eq($$('.finish .btn').length, 3, 'кнопки ЗАНОВО / В МЕНЮ / ДАЛЬШЕ (необязательные)');

// ЗАНОВО на экране завершения
await tap($$('.finish .btn')[0], 'ЗАНОВО на завершении');
ok(!!$('.stage'), 'ЗАНОВО перезапускает упражнение');
// ДАЛЬШЕ ведёт к завершению
await tap($('.btn-next'), 'ДАЛЬШЕ');
ok(!!$('.finish'), 'ДАЛЬШЕ открыл завершение');
// …а дальше упражнение НАЧИНАЕТСЯ САМО, без нажатий
await sleep(4300);
eq($('#screen-title').textContent, 'Что делает ребёнок?', 'авто-переход: следующее упражнение началось само');

console.log('\n=== УПРАЖНЕНИЕ 2: ЧТО ДЕЛАЕТ РЕБЁНОК? ===');
eq($$('.tab').length, 2, 'два режима (Знакомство / Выбор)');
ok($$('.tab')[0].classList.contains('active'), 'по умолчанию режим «Знакомство»');
eq($$('.card').length, 3, 'три сюжетные иллюстрации');
await tap($$('.card')[0], 'сюжетная иллюстрация');
ok(spokenIncludes('Катается на санках.'), 'режим А: озвучка действия');
await tap($$('.card')[1], 'вторая иллюстрация');
ok(spokenIncludes('Лепит снеговика.'), 'режим А: «Лепит снеговика»');
await tap($$('.card')[2], 'третья иллюстрация');
ok(spokenIncludes('Играет в снежки.'), 'режим А: «Играет в снежки»');

// все три рассмотрены → режим «Выбор» включается САМ
await sleep(2700);
ok($$('.tab')[1].classList.contains('active'), 'авто-переход в режим «Выбор» без нажатий');
eq($$('.qcard').length, 1, 'целевая иллюстрация с вопросом');
eq($$('.card').length, 2, 'две картинки с действиями');
ok(spokenIncludes('Кто катается на санках?'), 'голосовой вопрос прозвучал');

// неверный ответ
let wrongC = $$('.card').find((c) => !c.hasAttribute('data-correct'));
let rightC = $$('.card').find((c) => c.hasAttribute('data-correct'));
await tap(wrongC, 'неверный вариант');
ok(spokenIncludes('Попробуй ещё.'), '«Попробуй ещё» при неправильном ответе');
ok(!rightC.classList.contains('correct'), 'правильная карточка не подсвечена после ошибки');
await sleep(1100);
ok(rightC.classList.contains('hint'), 'начальный уровень: подсказка после ошибки');
await tap(rightC, 'верный вариант');
ok(rightC.classList.contains('correct'), 'верный ответ подсвечен зелёным');
ok(spokenSome((t) => t.startsWith('Правильно! Катается!')), '«Правильно! Катается! Молодец!»');
ok(!$('.btn-next').classList.contains('hidden'), 'кнопка ДАЛЬШЕ показана (но необязательна)');

for (let i = 2; i <= 6; i += 1) {
  await tap($('.btn-next'), `ДАЛЬШЕ к раунду ${i}`);
  const r = $$('.card').find((c) => c.hasAttribute('data-correct'));
  await tap(r, `раунд ${i}: верный ответ`);
  ok(r.classList.contains('correct'), `раунд ${i}: верный ответ засчитан`);
}
await tap($('.btn-next'), 'ДАЛЬШЕ после 6-го раунда');
ok(!!$('.finish'), 'упражнение 2 завершено');
await tap($$('.finish .btn')[2], 'ДАЛЬШЕ → упр. 3');

console.log('\n=== УПРАЖНЕНИЕ 3: НАЙДИ ТАКУЮ ЖЕ ===');
eq($('#screen-title').textContent, 'Найди такую же', 'заголовок');
ok(spokenIncludes('Найди такую же картинку.'), 'инструкция озвучена');
ok(!!$('.sample'), 'большая карточка-образец сверху');
eq($$('.card').length, 2, 'начальный уровень: два варианта');
for (let round = 1; round <= 6; round += 1) {
  const w = $$('.card').find((c) => !c.hasAttribute('data-correct'));
  const r = $$('.card').find((c) => c.hasAttribute('data-correct'));
  await tap(w, `раунд ${round}: неверный вариант`);
  ok(spokenIncludes('Попробуй ещё.'), `раунд ${round}: «Попробуй ещё»`);
  ok(!r.classList.contains('correct'), `раунд ${round}: нет ложного «верно»`);
  await tap(r, `раунд ${round}: верный вариант`);
  ok(r.classList.contains('correct'), `раунд ${round}: верный ответ`);
  ok(spokenSome((t) => t.includes('Одинаковые')), `раунд ${round}: «Да! Одинаковые!»`);
  await tap($('.btn-next'), `раунд ${round}: ДАЛЬШЕ`);
}
ok(!!$('.finish'), 'упражнение 3 завершено');
await tap($$('.finish .btn')[2], 'ДАЛЬШЕ → упр. 4');

console.log('\n=== УПРАЖНЕНИЕ 4: ЧТО НУЖНО ДЛЯ ИГРЫ? ===');
eq($('#screen-title').textContent, 'Что нужно для игры?', 'заголовок');
eq($('.question').textContent, 'На чём катаются?', 'первый вопрос показан текстом');
ok(spokenIncludes('На чём катаются?'), 'вопрос озвучен');
eq($$('.card').length, 2, 'всегда два варианта');

// ПОВТОРИТЬ
await tap($$('#controls .btn')[0], 'ПОВТОРИТЬ');
eq(lastSpoken(), 'На чём катаются?', 'ПОВТОРИТЬ озвучил вопрос повторно');

// Раунд 1: автопереход к следующему заданию БЕЗ нажатия ДАЛЬШЕ
let w4 = $$('.card').find((c) => !c.hasAttribute('data-correct'));
let r4 = $$('.card').find((c) => c.hasAttribute('data-correct'));
await tap(w4, 'упр.4 раунд 1: неверный');
ok(spokenIncludes('Попробуй ещё.'), 'упр.4 раунд 1: «Попробуй ещё»');
await tap(r4, 'упр.4 раунд 1: верный');
ok(r4.classList.contains('correct'), 'упр.4 раунд 1: засчитан');
ok(spokenSome((t) => t.startsWith('Правильно! Молодец!')), 'упр.4 раунд 1: похвала');
await sleep(2700);
eq($('.question').textContent, 'Что нужно снеговику?', 'авто-переход к раунду 2 без нажатий');

// Раунды 2–6 (кнопкой ДАЛЬШЕ — она тоже работает)
for (let round = 2; round <= 6; round += 1) {
  w4 = $$('.card').find((c) => !c.hasAttribute('data-correct'));
  r4 = $$('.card').find((c) => c.hasAttribute('data-correct'));
  await tap(w4, `упр.4 раунд ${round}: неверный`);
  ok(spokenIncludes('Попробуй ещё.'), `упр.4 раунд ${round}: «Попробуй ещё»`);
  await tap(r4, `упр.4 раунд ${round}: верный`);
  ok(r4.classList.contains('correct'), `упр.4 раунд ${round}: засчитан`);
  await tap($('.btn-next'), `упр.4 раунд ${round}: ДАЛЬШЕ`);
}
ok(!!$('.finish'), 'упражнение 4 завершено');
await tap($$('.finish .btn')[2], 'ДАЛЬШЕ → упр. 5');

console.log('\n=== УПРАЖНЕНИЕ 5: ПОМОГИ СНЕГОВИКУ ===');
eq($('#screen-title').textContent, 'Помоги снеговику', 'заголовок');
eq($$('.pool-tile').length, 6, 'шесть деталей в пуле');
ok(spokenIncludes('Давай соберём снеговика!'), '«Давай соберём снеговика!»');
ok(spokenIncludes('Добавь шар.'), 'этап 1: «Добавь шар»');
ok(!$('.part-base').classList.contains('hidden'), 'нижний шар на сцене с самого начала');
ok($('.mid-wrap').classList.contains('hidden'), 'средний шар скрыт до нажатия');
ok($('.head-wrap').classList.contains('hidden'), 'голова скрыта до нажатия');
ok($('.part-hat').classList.contains('hidden'), 'шапка скрыта до нажатия');
ok($('.face-eyes').classList.contains('hidden'), 'глаза скрыты');
ok($('.face-nose').classList.contains('hidden'), 'нос скрыт');
ok($('.body-buttons').classList.contains('hidden'), 'пуговицы скрыты');
ok($$('.pool-tile.hint').length === 1, 'начальный уровень: подсветка текущей детали');

const tileOf = (id) => $$('.pool-tile').find((t) => t.getAttribute('data-part') === id);

// свободное нажатие БЕЗ соблюдения последовательности
await tap(tileOf('hat'), 'свободное нажатие: шапка первой');
ok(!$('.part-hat').classList.contains('hidden'), 'шапка автоматически встала на место');
ok(spokenIncludes('Шапка.'), 'название детали озвучено');
ok(spokenIncludes('Добавь шар.'), 'направляющая инструкция повторена после нажатия не по порядку');

// сборка по порядку
await tap(tileOf('mid'), 'этап: шар');
ok(!$('.mid-wrap').classList.contains('hidden'), 'средний шар встал');
ok(spokenIncludes('Молодец!'), '«Молодец!» после верного этапа');
await tap(tileOf('head'), 'этап: голова');
ok(!$('.head-wrap').classList.contains('hidden'), 'голова встала');
await tap(tileOf('nose'), 'этап: нос');
ok(!$('.face-nose').classList.contains('hidden'), 'морковка встала на лицо');
await tap(tileOf('eyes'), 'этап: глаза');
ok(!$('.face-eyes').classList.contains('hidden'), 'глаза встали');
await tap(tileOf('buttons'), 'этап: пуговицы');
ok(!$('.body-buttons').classList.contains('hidden'), 'пуговицы встали');
eq($$('.pool-tile.used').length, 6, 'все детали использованы');
ok($('.scene').classList.contains('celebrate'), 'снеговик «ожил» (анимация завершения)');
ok(spokenIncludes('Ура! Снеговик готов!'), '«Ура! Снеговик готов!»');
ok(!$('.btn-next').classList.contains('hidden'), 'кнопка ДАЛЬШЕ появилась');

// ЗАНОВО полностью очищает сцену
await tap($$('#controls .btn')[2], 'ЗАНОВО');
eq($$('.pool-tile.used').length, 0, 'ЗАНОВО: детали вернулись в пул');
ok($('.mid-wrap').classList.contains('hidden'), 'ЗАНОВО: сцена очищена');
ok(!$('.scene').classList.contains('celebrate'), 'ЗАНОВО: анимация сброшена');
ok(spokenIncludes('Добавь шар.'), 'ЗАНОВО: инструкция сначала');

// повторная сборка — все шесть деталей
for (const id of ['mid', 'head', 'nose', 'hat', 'eyes', 'buttons']) {
  await tap(tileOf(id), `повторная сборка: ${id}`);
}
ok($('.scene').classList.contains('celebrate'), 'повторная сборка завершена');
await tap($('.btn-next'), 'ДАЛЬШЕ');
ok(!!$('.finish'), 'упражнение 5 завершено');
await tap($$('.finish .btn')[2], 'ДАЛЬШЕ → упр. 6');

console.log('\n=== УПРАЖНЕНИЕ 6: ГДЕ НАХОДИТСЯ? ===');
eq($('#screen-title').textContent, 'Где находится?', 'заголовок');
eq($$('.big-scene').length, 1, 'большая сцена сверху');
eq($$('.card').length, 2, 'два варианта ответа');
for (let round = 1; round <= 4; round += 1) {
  const w = $$('.card').find((c) => !c.hasAttribute('data-correct'));
  const r = $$('.card').find((c) => c.hasAttribute('data-correct'));
  await tap(w, `упр.6 раунд ${round}: неверный`);
  ok(spokenIncludes('Попробуй ещё.'), `упр.6 раунд ${round}: «Попробуй ещё»`);
  await tap(r, `упр.6 раунд ${round}: верный`);
  ok(r.classList.contains('correct'), `упр.6 раунд ${round}: засчитан`);
  ok(spokenSome((t) => t.startsWith('Да!')), `упр.6 раунд ${round}: «Да! …»`);
  await tap($('.btn-next'), `упр.6 раунд ${round}: ДАЛЬШЕ`);
}
ok(!!$('.finish'), 'упражнение 6 завершено');
await tap($$('.finish .btn')[2], 'ДАЛЬШЕ → свободное изучение');

console.log('\n=== СВОБОДНОЕ ИЗУЧЕНИЕ ===');
eq($('#screen-title').textContent, 'Свободное изучение', 'заголовок');
eq($$('.card').length, 7, 'семь картинок');
eq($$('.controls .btn').length, 3, 'без кнопки ДАЛЬШЕ (нет автопереходов)');
const fc = $$('.card')[0];
fc.click();
await sleep(CLICK_DELAY);
ok(spokenIncludes('Санки.'), 'название озвучено при нажатии');
await tap($$('.card')[4], 'карточка «Шапка»');
ok(spokenIncludes('Шапка.'), '«Шапка» озвучена');
await tap($$('#controls .btn')[0], 'ПОВТОРИТЬ');
ok(spokenSome((t) => t.includes('Нажми на картинку')), 'ПОВТОРИТЬ озвучил инструкцию');
await tap($$('#controls .btn')[1], 'ПРОПУСТИТЬ');
eq($('#screen-title').textContent, 'Зимние забавы', 'ПРОПУСТИТЬ вернул в меню');

console.log('\n=== УРОВЕНЬ БАЗОВЫЙ ===');
eq($$('.ex-card .ex-done').length, 6, 'пройденные упражнения отмечены ✅ (6 из 7)');
await tap($$('.diff-btn')[1], 'БАЗОВЫЙ');
eq($('#diff-chip').textContent, 'Базовый', 'чип «Базовый»');
await tap($$('.ex-card')[2], 'открыть упр. 3 на базовом');
eq($$('.card').length, 3, 'базовый: три варианта в «Найди такую же»');
await tap($$('#controls .btn')[1], 'ПРОПУСТИТЬ');
eq($('#screen-title').textContent, 'Что нужно для игры?', 'ПРОПУСТИТЬ ведёт к следующему упражнению');
eq($$('.card').length, 2, 'базовый: в «Что нужно для игры» не больше двух вариантов');
await tap($('#btn-home'), 'кнопка Меню');
await tap($$('.diff-btn')[0], 'вернуть НАЧАЛЬНЫЙ');
eq($('#diff-chip').textContent, 'Начальный', 'уровень снова «Начальный»');

/* ---------- Итог ---------- */
console.log(`\n===============================\nИтого: ${pass} ok, ${fail} fail`);
if (fail > 0) process.exit(1);
console.log('ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ');
