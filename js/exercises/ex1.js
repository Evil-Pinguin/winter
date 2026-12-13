/** Упражнение 1. «ЧТО ЭТО?» — знакомство с зимними предметами. */
import { Voice } from '../audio.js';
import { h, guardClick, mountControls, later, cancelLater } from '../ui.js';
import { IMG, NAMES, LABELS } from '../data.js';

const ITEMS = ['sled', 'snowman', 'snowball'];
const INSTR = 'Нажми на картинки. Послушай, что это.';

export default {
  id: 'ex1',
  title: 'Что это?',
  desc: 'Санки, снеговик, снежок — знакомство с предметами',
  icon: IMG.sled,

  mount(screen, ctx) {
    const visited = new Set();
    let advTimer = null;

    const stage = h('div', { class: 'stage' });
    stage.append(h('p', { class: 'instr' }, INSTR));

    const grid = h('div', { class: 'cards cards-3' });
    for (const key of ITEMS) {
      const card = h('div', { class: 'card tappable', role: 'button', tabindex: '0' },
        h('img', { src: IMG[key], alt: LABELS[key], draggable: 'false' }),
        h('div', { class: 'label' }, LABELS[key])
      );
      guardClick(card, () => {
        card.classList.add('lifted');
        setTimeout(() => card.classList.remove('lifted'), 1100);
        // при нажатии — только название, без «Это …»
        Voice.speak(NAMES[key]);
        visited.add(key);
        // все три предмета рассмотрены — переходим дальше сами
        if (visited.size === ITEMS.length && !advTimer) {
          advTimer = later(() => { advTimer = null; ctx.complete('ex1'); }, 2000);
        }
      });
      grid.append(card);
    }
    stage.append(grid);
    screen.append(stage);

    Voice.speak(INSTR);

    mountControls(ctx, {
      repeat: () => Voice.speak(INSTR),
      onNext: () => { cancelLater(advTimer); advTimer = null; ctx.complete('ex1'); },
      showNext: true,
      nextLabel: 'ДАЛЬШЕ',
    });
  },
};
