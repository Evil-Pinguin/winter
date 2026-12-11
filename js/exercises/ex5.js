/** Упражнение 5. «ПОМОГИ СНЕГОВИКУ» — сборка снеговика из деталей. */
import { Voice } from '../audio.js';
import { h, guardClick, mountControls, confetti, later, cancelLater } from '../ui.js';
import { IMG, SNOWMAN_PARTS } from '../data.js';

const INTRO = 'Давай соберём снеговика!';
const DONE_PHRASE = 'Ура! Снеговик готов!';

export default {
  id: 'ex5',
  title: 'Помоги снеговику',
  desc: 'Собери снеговика: шар, голову, нос, шапку…',
  icon: IMG.snowman,

  mount(screen, ctx) {
    const placed = new Set();
    let stageIdx = 0;          // индекс текущей нужной детали
    let finished = false;
    let advTimer = null;

    const stage = h('div', { class: 'stage' });
    screen.append(stage);

    const instrEl = h('p', { class: 'instr' }, `${INTRO} ${SNOWMAN_PARTS[0].instr}`);

    /* ---------- Сцена ---------- */
    const scene = h('div', { class: 'scene' });
    const stack = h('div', { class: 'snowman-stack' });

    const mkImg = (key, alt) => h('img', { src: IMG[key], alt: alt || '', draggable: 'false' });

    // нижний шар — на сцене с самого начала
    const basePart = h('div', { class: 'part part-base', 'data-part': 'base' }, mkImg('snowball', 'Нижний шар'));

    // средний шар + пуговицы
    const buttonsEl = h('div', { class: 'face-part body-buttons hidden', 'data-part': 'buttons' }, mkImg('buttons', 'Пуговицы'));
    const midWrap = h('div', { class: 'part mid-wrap hidden', 'data-part': 'mid' },
      mkImg('snowball', 'Средний шар'),
      buttonsEl
    );

    // голова + глаза + нос + улыбка
    const eyesEl = h('div', { class: 'face-part face-eyes hidden', 'data-part': 'eyes' }, mkImg('eyes', 'Глаза'));
    const noseEl = h('div', { class: 'face-part face-nose hidden', 'data-part': 'nose' }, mkImg('carrot', 'Нос'));
    const smileEl = h('div', { class: 'face-part face-smile' },
      h('svg', { viewBox: '0 0 100 40', xmlns: 'http://www.w3.org/2000/svg' },
        h('path', {
          d: 'M8 8 Q50 38 92 8',
          fill: 'none', stroke: '#2b2b2b', 'stroke-width': '9', 'stroke-linecap': 'round',
        })
      )
    );
    const headWrap = h('div', { class: 'part head-wrap hidden', 'data-part': 'head' },
      mkImg('snowball', 'Голова'),
      eyesEl, noseEl, smileEl
    );

    // шапка
    const hatPart = h('div', { class: 'part part-hat hidden', 'data-part': 'hat' }, mkImg('hat', 'Шапка'));

    stack.append(basePart, midWrap, headWrap, hatPart);
    scene.append(stack);

    /* ---------- Пул деталей ---------- */
    const pool = h('div', { class: 'pool' });
    const tiles = {};
    for (const p of SNOWMAN_PARTS) {
      const tile = h('div', { class: 'pool-tile tappable', role: 'button', tabindex: '0', 'data-part': p.id },
        h('img', { src: IMG[p.img], alt: p.label, draggable: 'false' }),
        h('div', { class: 'label' }, p.label)
      );
      tiles[p.id] = tile;
      pool.append(tile);
    }

    stage.append(instrEl, scene, pool);

    /* ---------- Логика ---------- */
    const partEl = (id) => {
      if (id === 'mid') return midWrap;
      if (id === 'head') return headWrap;
      if (id === 'hat') return hatPart;
      if (id === 'nose') return noseEl;
      if (id === 'eyes') return eyesEl;
      if (id === 'buttons') return buttonsEl;
      return null;
    };

    const currentPart = () => (stageIdx < SNOWMAN_PARTS.length ? SNOWMAN_PARTS[stageIdx] : null);

    function updateInstr() {
      const p = currentPart();
      instrEl.textContent = finished ? DONE_PHRASE : `${INTRO} ${p.instr}`;
    }

    function updateHint() {
      for (const t of Object.values(tiles)) t.classList.remove('hint');
      if (finished || ctx.difficulty !== 'easy') return;
      const p = currentPart();
      if (p && !placed.has(p.id)) tiles[p.id].classList.add('hint');
    }

    function celebrate() {
      finished = true;
      scene.classList.add('celebrate');
      updateInstr();
      updateHint();
      confetti(screen);
      Voice.speak([DONE_PHRASE, 'Молодец!']);
      api.setNextVisible(true);
      // сами переходим к следующему упражнению — кнопку нажимать необязательно
      advTimer = later(() => { advTimer = null; ctx.complete('ex5'); }, 3600);
    }

    function place(part) {
      if (placed.has(part.id)) return;
      placed.add(part.id);

      const tile = tiles[part.id];
      tile.classList.add('used');
      tile.classList.remove('hint');

      const el = partEl(part.id);
      if (el) el.classList.remove('hidden');

      // была ли деталь текущей по направляющей последовательности
      const wasCurrent = SNOWMAN_PARTS[stageIdx] === part;

      // продвигаем направляющую последовательность
      while (stageIdx < SNOWMAN_PARTS.length && placed.has(SNOWMAN_PARTS[stageIdx].id)) {
        stageIdx += 1;
      }

      if (placed.size === SNOWMAN_PARTS.length) {
        celebrate();
        return;
      }

      const cur = currentPart();
      if (wasCurrent) {
        Voice.speak([part.name, 'Молодец!', cur.instr]);
      } else {
        Voice.speak([part.name, cur.instr]);
      }
      updateInstr();
      updateHint();
    }

    let api = null;

    // нажатия в пуле
    for (const p of SNOWMAN_PARTS) {
      guardClick(tiles[p.id], () => {
        if (placed.has(p.id)) return;
        place(p);
      });
    }

    // нажатия на уже размещённые детали — просто называем их
    const speakable = [basePart, midWrap, headWrap, hatPart, eyesEl, noseEl, buttonsEl];
    const speakNames = {
      base: 'Нижний шар.',
      mid: SNOWMAN_PARTS[0].name,
      head: SNOWMAN_PARTS[1].name,
      nose: SNOWMAN_PARTS[2].name,
      hat: SNOWMAN_PARTS[3].name,
      eyes: SNOWMAN_PARTS[4].name,
      buttons: SNOWMAN_PARTS[5].name,
    };
    for (const el of speakable) {
      guardClick(el, (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        const id = el.getAttribute('data-part');
        Voice.speak(speakNames[id] || '');
      });
    }

    updateInstr();
    updateHint();

    api = mountControls(ctx, {
      repeat: () => {
        if (placed.size === 0) Voice.speak([INTRO, SNOWMAN_PARTS[0].instr]);
        else if (finished) Voice.speak(DONE_PHRASE);
        else Voice.speak(currentPart().instr);
      },
      onNext: () => { cancelLater(advTimer); advTimer = null; ctx.complete('ex5'); },
      showNext: false,
      nextLabel: 'ДАЛЬШЕ',
    });

    Voice.speak([INTRO, SNOWMAN_PARTS[0].instr]);
  },
};
