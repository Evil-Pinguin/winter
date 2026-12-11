/** Каталог изображений и данные заданий. */

export const IMG = {
  sled: 'assets/img/sled.png',
  snowman: 'assets/img/snowman.png',
  snowball: 'assets/img/snowball.png',
  snow: 'assets/img/snow.png',
  carrot: 'assets/img/carrot.png',
  hat: 'assets/img/hat.png',
  hill: 'assets/img/hill.png',
  car: 'assets/img/car.png',
  sand: 'assets/img/sand.png',
  child: 'assets/img/child.png',
  eyes: 'assets/img/eyes.svg',
  buttons: 'assets/img/buttons.svg',
  sceneSledding: 'assets/img/scene_sledding.svg',
  sceneBuild: 'assets/img/scene_build.svg',
  sceneSnowballs: 'assets/img/scene_snowballs.svg',
  sceneHill: 'assets/img/scene_hill.svg',
  sceneChildSled: 'assets/img/scene_child_sled.svg',
};

/** Названия предметов (для озвучки при нажатии). */
export const NAMES = {
  sled: 'Санки.',
  snowman: 'Снеговик.',
  snowball: 'Снежок.',
  snow: 'Снег.',
  carrot: 'Морковка.',
  hat: 'Шапка.',
  hill: 'Горка.',
  car: 'Машинка.',
  sand: 'Песок.',
  child: 'Ребёнок.',
  eyes: 'Глаза.',
  buttons: 'Пуговицы.',
  sceneSledding: 'Катается на санках.',
  sceneBuild: 'Лепит снеговика.',
  sceneSnowballs: 'Играет в снежки.',
};

/** Подписи под картинками. */
export const LABELS = {
  sled: 'Санки',
  snowman: 'Снеговик',
  snowball: 'Снежок',
  snow: 'Снег',
  carrot: 'Морковка',
  hat: 'Шапка',
  hill: 'Горка',
  car: 'Машинка',
  sand: 'Песок',
  child: 'Ребёнок',
  eyes: 'Глаза',
  buttons: 'Пуговицы',
};

/** Упражнение 2 — режим «Знакомство». */
export const EX2_LEARN = [
  { key: 'sceneSledding', label: 'Катается на санках', phrase: 'Катается на санках.' },
  { key: 'sceneBuild', label: 'Лепит снеговика', phrase: 'Лепит снеговика.' },
  { key: 'sceneSnowballs', label: 'Играет в снежки', phrase: 'Играет в снежки.' },
];

/** Упражнение 2 — режим «Выбор»: 6 заданий с чередованием действий. */
export const EX2_ROUNDS = [
  { q: 'sled', qLabel: 'Санки', phrase: 'Кто катается на санках?', correct: 'sceneSledding', wrong: 'sceneBuild', answer: 'Катается!' },
  { q: 'snowman', qLabel: 'Снеговик', phrase: 'Кто лепит снеговика?', correct: 'sceneBuild', wrong: 'sceneSnowballs', answer: 'Лепит!' },
  { q: 'snowball', qLabel: 'Снежок', phrase: 'Кто играет в снежки?', correct: 'sceneSnowballs', wrong: 'sceneSledding', answer: 'Играет!' },
  { q: 'sled', qLabel: 'Санки', phrase: 'Кто катается на санках?', correct: 'sceneSledding', wrong: 'sceneSnowballs', answer: 'Катается!' },
  { q: 'snowman', qLabel: 'Снеговик', phrase: 'Кто лепит снеговика?', correct: 'sceneBuild', wrong: 'sceneSledding', answer: 'Лепит!' },
  { q: 'snowball', qLabel: 'Снежок', phrase: 'Кто играет в снежки?', correct: 'sceneSnowballs', wrong: 'sceneBuild', answer: 'Играет!' },
];

/** Упражнение 3 — «Найди такую же картинку»: 6 раундов. */
export const EX3_ROUNDS = [
  { sample: 'snowman', pool: ['sled', 'hat', 'snowball', 'car'] },
  { sample: 'sled', pool: ['snowball', 'snowman', 'sand', 'carrot'] },
  { sample: 'snowball', pool: ['carrot', 'sled', 'snow', 'hat'] },
  { sample: 'hat', pool: ['snow', 'snowball', 'car', 'sled'] },
  { sample: 'carrot', pool: ['sled', 'snowman', 'sand', 'snowball'] },
  { sample: 'snowman', pool: ['hill', 'sled', 'hat', 'car'] },
];

/** Упражнение 4 — «Что нужно для игры?»: 6 заданий, всегда 2 варианта. */
export const EX4_ROUNDS = [
  { question: 'На чём катаются?', options: ['sled', 'carrot'], correct: 'sled' },
  { question: 'Что нужно снеговику?', options: ['carrot', 'car'], correct: 'carrot' },
  { question: 'Из чего лепят снеговика?', options: ['snow', 'sand'], correct: 'snow' },
  { question: 'Что можно бросать?', options: ['snowball', 'hat'], correct: 'snowball' },
  { question: 'Что надевают на голову?', options: ['hat', 'sled'], correct: 'hat' },
  { question: 'На чём катаются?', options: ['sled', 'car'], correct: 'sled' },
];

/** Упражнение 6 — «Где находится?»: 4 задания. */
export const EX6_ROUNDS = [
  { scene: 'sceneHill', question: 'Покажи снеговика', options: ['snowman', 'sled'], correct: 'snowman', praise: 'Снеговик на горке!' },
  { scene: 'sceneChildSled', question: 'Где ребёнок?', options: ['child', 'snowman'], correct: 'child', praise: 'Ребёнок на санках!' },
  { scene: 'sceneHill', question: 'Где санки?', options: ['sled', 'snowman'], correct: 'sled', praise: 'Санки на снегу!' },
  { scene: 'sceneChildSled', question: 'Покажи санки', options: ['sled', 'snowman'], correct: 'sled', praise: 'Санки на снегу!' },
];

/** Свободное изучение. */
export const FREE_ITEMS = ['sled', 'snowman', 'snowball', 'carrot', 'hat', 'snow', 'hill'];

/** Детали снеговика (упражнение 5), порядок — как в ТЗ. */
export const SNOWMAN_PARTS = [
  { id: 'mid', img: 'snowball', label: 'Шар', name: 'Шар.', instr: 'Добавь шар.' },
  { id: 'head', img: 'snowball', label: 'Голова', name: 'Голова.', instr: 'Добавь голову.' },
  { id: 'nose', img: 'carrot', label: 'Нос', name: 'Нос.', instr: 'Добавь нос.' },
  { id: 'hat', img: 'hat', label: 'Шапка', name: 'Шапка.', instr: 'Надень шапку.' },
  { id: 'eyes', img: 'eyes', label: 'Глаза', name: 'Глаза.', instr: 'Добавь глаза.' },
  { id: 'buttons', img: 'buttons', label: 'Пуговицы', name: 'Пуговицы.', instr: 'Добавь пуговицы.' },
];

/** Порядок упражнений в меню. */
export const ORDER = ['ex1', 'ex2', 'ex3', 'ex4', 'ex5', 'ex6', 'free'];

export function nextId(id) {
  const i = ORDER.indexOf(id);
  if (i === -1) return 'menu';
  return i + 1 < ORDER.length ? ORDER[i + 1] : 'menu';
}
