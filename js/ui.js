/** Общие UI-хелперы: элементы, кнопки управления, обратная связь, конфетти. */
import { Voice } from './audio.js';

/* ---------- Мелкий DOM-хелпер ---------- */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return el;
}

/**
 * Клик с защитой от срабатывания при быстрых повторных нажатиях
 * (300 мс на один и тот же элемент).
 */
export function guardClick(el, fn) {
  let last = 0;
  const handler = (e) => {
    const now = Date.now();
    if (now - last < 300) return;
    last = now;
    fn(e);
  };
  el.addEventListener('click', handler);
  return el;
}

/* ---------- Отложенные переходы (автопереход между заданиями) ---------- */
let pendingTimers = [];

/** Планирует выполнение fn через ms; таймер отменяется при смене экрана. */
export function later(fn, ms) {
  const id = setTimeout(() => {
    pendingTimers = pendingTimers.filter((t) => t !== id);
    fn();
  }, ms);
  pendingTimers.push(id);
  return id;
}

export function cancelLater(id) {
  if (id == null) return;
  clearTimeout(id);
  pendingTimers = pendingTimers.filter((t) => t !== id);
}

export function clearLater() {
  for (const id of pendingTimers) clearTimeout(id);
  pendingTimers = [];
}

/* ---------- Нижняя панель управления ---------- */
/**
 * spec: {
 *   repeat: () => void        — «ПОВТОРИТЬ» (озвучить инструкцию заново)
 *   skip:   () => void        — «ПРОПУСТИТЬ» (по умолчанию — следующее упражнение)
 *   restart:() => void        — «ЗАНОВО» (по умолчанию — перезапуск упражнения)
 *   onNext: () => void        — «ДАЛЬШЕ» (кнопка не рисуется, если не задана)
 *   nextLabel: string
 *   showNext: boolean
 * }
 * Возвращает { setNextVisible(v) }.
 */
export function mountControls(ctx, spec = {}) {
  const box = document.getElementById('controls');
  box.classList.remove('hidden');
  box.innerHTML = '';

  const row = h('div', { class: 'controls-row' });

  const mk = (label, cls, fn) => {
    const b = h('button', { class: 'btn ' + cls, type: 'button' }, label);
    guardClick(b, fn);
    return b;
  };

  row.append(mk('↻ ПОВТОРИТЬ', 'btn-gray', () => {
    if (spec.repeat) spec.repeat();
  }));
  row.append(mk('⏭ ПРОПУСТИТЬ', 'btn-gray', () => {
    Voice.stop();
    if (spec.skip) spec.skip();
    else ctx.go(ctx.nextId());
  }));
  row.append(mk('🔄 ЗАНОВО', 'btn-gray', () => {
    Voice.stop();
    if (spec.restart) spec.restart();
    else ctx.restart();
  }));
  box.append(row);

  let nextBtn = null;
  if (spec.onNext) {
    nextBtn = h(
      'button',
      { class: 'btn btn-green btn-next' + (spec.showNext ? '' : ' hidden'), type: 'button' },
      (spec.nextLabel || 'ДАЛЬШЕ') + ' ▶'
    );
    guardClick(nextBtn, () => { Voice.stop(); spec.onNext(); });
    box.append(nextBtn);
  }

  return {
    setNextVisible(v) {
      if (nextBtn) nextBtn.classList.toggle('hidden', !v);
    },
  };
}

/* ---------- Обратная связь ---------- */
export function correct(card, speakText) {
  card.classList.remove('wrong', 'hint');
  card.classList.add('correct');
  if (speakText) Voice.speak(speakText);
}

/**
 * Мягкая отрицательная обратная связь: без красных крестиков,
 * только покачивание + «Попробуй ещё».
 * На начальном уровне дополнительно подсвечивает правильный ответ.
 */
export function wrong(card, ctx, opts = {}) {
  const { speakText = 'Попробуй ещё.', hint = true, hintEl = null } = opts;
  card.classList.remove('correct', 'hint');
  card.classList.add('wrong');
  setTimeout(() => card.classList.remove('wrong'), 700);
  if (speakText) Voice.speak(speakText);

  if (hint && ctx.difficulty === 'easy') {
    const target = hintEl || (card.parentElement && card.parentElement.querySelector('[data-correct]'));
    if (target) {
      setTimeout(() => {
        target.classList.add('hint');
        setTimeout(() => target.classList.remove('hint'), 2400);
      }, 850);
    }
  }
}

/* ---------- Конфетти ---------- */
export function confetti(host) {
  const box = h('div', { class: 'confetti' });
  const pieces = ['❄️', '⭐', '✨', '🌟', '❄', '⭐'];
  for (let i = 0; i < 20; i++) {
    const p = h('span', { class: 'conf-piece' }, pieces[i % pieces.length]);
    p.style.left = (3 + Math.random() * 94) + '%';
    p.style.animationDuration = (1.5 + Math.random() * 1.4) + 's';
    p.style.animationDelay = (Math.random() * 0.7) + 's';
    box.append(p);
  }
  host.append(box);
  setTimeout(() => box.remove(), 4200);
}

/* ---------- Экран завершения упражнения ---------- */
export function showCompletion(ctx, exId) {
  Voice.stop();

  // отметка о прохождении
  try {
    const done = JSON.parse(localStorage.getItem('winter.done') || '{}');
    done[exId] = true;
    localStorage.setItem('winter.done', JSON.stringify(done));
  } catch (e) { /* ignore */ }

  const screen = document.getElementById('screen');
  const controls = document.getElementById('controls');
  controls.classList.add('hidden');
  controls.innerHTML = '';
  screen.scrollTop = 0;
  screen.innerHTML = '';

  const next = ctx.nextId(exId);

  const finish = h('div', { class: 'finish' },
    h('div', { class: 'finish-star' }, '🏆'),
    h('h1', {}, 'МОЛОДЕЦ!'),
    h('p', {}, 'Ты отлично справился с упражнением!'),
    h('div', { class: 'finish-actions' },
      (() => {
        const b = h('button', { class: 'btn btn-gray', type: 'button' }, '🔄 ЗАНОВО');
        guardClick(b, () => ctx.go(exId));
        return b;
      })(),
      (() => {
        const b = h('button', { class: 'btn btn-gray', type: 'button' }, '🏠 В МЕНЮ');
        guardClick(b, () => ctx.go('menu'));
        return b;
      })(),
      next !== 'menu'
        ? (() => {
            const b = h('button', { class: 'btn btn-green', type: 'button' }, 'ДАЛЬШЕ ▶');
            guardClick(b, () => ctx.go(next));
            return b;
          })()
        : null
    )
  );

  screen.append(finish);
  confetti(screen);
  Voice.speak(['Молодец!', 'Ты справился с упражнением!']);

  // Упражнения идут по очереди: через короткую паузу — само следующее.
  // Кнопки на экране остаются — нажимать их необязательно.
  if (next) later(() => ctx.go(next), 3600);
}
