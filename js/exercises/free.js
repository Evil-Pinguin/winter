/** Дополнительный режим. «СВОБОДНОЕ ИЗУЧЕНИЕ» — без вопросов и оценок. */
import { Voice } from '../audio.js';
import { h, guardClick, mountControls } from '../ui.js';
import { IMG, NAMES, LABELS, FREE_ITEMS } from '../data.js';

const INSTR = 'Нажми на картинку, чтобы услышать название.';

export default {
  id: 'free',
  title: 'Свободное изучение',
  desc: 'Самостоятельное рассматривание картинок',
  icon: IMG.hill,

  mount(screen, ctx) {
    const stage = h('div', { class: 'stage' });
    stage.append(h('p', { class: 'instr' }, INSTR));

    const grid = h('div', { class: 'cards cards-free' });
    for (const key of FREE_ITEMS) {
      const card = h('div', { class: 'card tappable', role: 'button', tabindex: '0' },
        h('img', { src: IMG[key], alt: LABELS[key], draggable: 'false' }),
        h('div', { class: 'label' }, LABELS[key])
      );
      guardClick(card, () => {
        card.classList.add('lifted');
        setTimeout(() => card.classList.remove('lifted'), 1100);
        Voice.speak(NAMES[key]);
      });
      grid.append(card);
    }
    stage.append(grid);
    screen.append(stage);

    Voice.speak(INSTR);

    mountControls(ctx, {
      repeat: () => Voice.speak(INSTR),
      // «ЗАНОВО» очищает подсветки, «ПРОПУСТИТЬ» ведёт в меню (это последний экран)
      restart: () => ctx.go('free'),
    });
  },
};
