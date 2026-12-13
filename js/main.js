/** Главный модуль: меню, роутер экранов, PECS-панель, уровень сложности. */
import { Voice } from './audio.js';
import { h, guardClick, showCompletion, clearLater } from './ui.js';
import { ORDER, nextId } from './data.js';

import ex1 from './exercises/ex1.js';
import ex2 from './exercises/ex2.js';
import ex3 from './exercises/ex3.js';
import ex4 from './exercises/ex4.js';
import ex5 from './exercises/ex5.js';
import ex6 from './exercises/ex6.js';
import free from './exercises/free.js';

const MODULES = { ex1, ex2, ex3, ex4, ex5, ex6, free };

const DIFF_NAMES = { easy: 'Начальный', basic: 'Базовый' };

let current = 'menu';
let difficulty = 'easy';
try {
  const saved = localStorage.getItem('winter.diff');
  if (saved === 'easy' || saved === 'basic') difficulty = saved;
} catch (e) { /* ignore */ }

/* ---------- Контекст для экранов ---------- */
const ctx = {
  get difficulty() { return difficulty; },
  get current() { return current; },
  go,
  restart: () => go(current),
  nextId: (id) => nextId(id || current),
  complete: (id) => showCompletion(ctx, id || current),
  speak: (t) => Voice.speak(t),
  stop: () => Voice.stop(),
};

/* ---------- PECS-панель ---------- */
const PECS = [
  { label: 'Смотри', icon: 'assets/img/pecs_look.png' },
  { label: 'Слушай', icon: 'assets/img/pecs_listen.png' },
  { label: 'Нажми', icon: 'assets/img/pecs_tap.png' },
  { label: 'Молодец', icon: 'assets/img/pecs_great.png' },
];

function renderPecs() {
  const box = document.getElementById('pecs');
  box.innerHTML = '';
  for (const item of PECS) {
    const b = h('button', { type: 'button', 'aria-label': item.label },
      h('img', { class: 'pecs-img', src: item.icon, alt: '', draggable: 'false' }),
      h('span', {}, item.label)
    );
    guardClick(b, () => Voice.speak(item.label + '.'));
    box.append(b);
  }
}

/* ---------- Меню ---------- */
function getDone() {
  try { return JSON.parse(localStorage.getItem('winter.done') || '{}'); }
  catch (e) { return {}; }
}

function renderMenu() {
  const screen = document.getElementById('screen');
  screen.innerHTML = '';
  screen.scrollTop = 0;

  const done = getDone();

  const menu = h('div', { class: 'menu' },
    h('div', { class: 'menu-hero' },
      h('h1', {}, '❄️ ЗИМНИЕ ЗАБАВЫ'),
      h('p', {}, 'Интерактивные упражнения: зимние предметы и развлечения'),
      (() => {
        const b = h('button', { class: 'btn btn-green btn-start', type: 'button' }, 'НАЧАТЬ ▶');
        guardClick(b, () => go('ex1'));
        return b;
      })()
    ),

    h('div', { class: 'diff-toggle' },
      (() => {
        const b = h('button', { class: 'diff-btn' + (difficulty === 'easy' ? ' active' : ''), type: 'button' }, 'НАЧАЛЬНЫЙ');
        guardClick(b, () => setDifficulty('easy'));
        return b;
      })(),
      (() => {
        const b = h('button', { class: 'diff-btn basic-active' + (difficulty === 'basic' ? ' active' : ''), type: 'button' }, 'БАЗОВЫЙ');
        guardClick(b, () => setDifficulty('basic'));
        return b;
      })()
    ),

    h('div', { class: 'menu-choose' }, 'Или выбери упражнение:'),

    h('div', { class: 'ex-list' },
      ORDER.map((id) => {
        const m = MODULES[id];
        const card = h('button', { class: 'ex-card', type: 'button' },
          h('img', { class: 'ex-thumb', src: m.icon, alt: '', draggable: 'false' }),
          h('div', { class: 'ex-body' },
            h('div', { class: 'ex-title' }, m.title),
            h('div', { class: 'ex-desc' }, m.desc)
          ),
          done[id] ? h('div', { class: 'ex-done' }, '✅') : null
        );
        guardClick(card, () => go(id));
        return card;
      })
    )
  );

  screen.append(menu);
}

function setDifficulty(d) {
  if (difficulty === d) return;
  difficulty = d;
  try { localStorage.setItem('winter.diff', d); } catch (e) { /* ignore */ }
  updateChip();
  Voice.speak(d === 'easy' ? 'Начальный уровень.' : 'Базовый уровень.');
  if (current === 'menu') renderMenu();
}

function updateChip() {
  const chip = document.getElementById('diff-chip');
  chip.textContent = DIFF_NAMES[difficulty];
  chip.classList.toggle('basic', difficulty === 'basic');
}

/* ---------- Роутер ---------- */
function go(id) {
  Voice.stop();
  clearLater();
  current = id;

  const screen = document.getElementById('screen');
  const controls = document.getElementById('controls');
  const title = document.getElementById('screen-title');
  const home = document.getElementById('btn-home');

  screen.innerHTML = '';
  screen.scrollTop = 0;
  controls.innerHTML = '';
  controls.classList.add('hidden');

  home.classList.toggle('hidden', id === 'menu');

  if (id === 'menu') {
    title.textContent = 'Зимние забавы';
    renderMenu();
    return;
  }

  const mod = MODULES[id];
  if (!mod) { renderMenu(); return; }
  title.textContent = mod.title;
  mod.mount(screen, ctx);
}

/* ---------- Запуск ---------- */
function boot() {
  Voice.init();
  renderPecs();
  updateChip();

  const home = document.getElementById('btn-home');
  guardClick(home, () => go('menu'));

  // разбудить синтез речи первым касанием
  document.addEventListener('pointerdown', () => Voice.init(), { once: true, passive: true });

  go('menu');
}

boot();
