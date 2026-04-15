
export const PIXEL_SIZE = 4;
export const DIMENSIONS = { w: 1024, h: 720 };
export const VIEWPORT_OFFSET_Y = 250;

export const ELEMENT_COLORS = [55, 205, 115, 25, 99]; // HSL hues
export const BASIC_COLORS = ['#ffff00', '#0099ff', '#11ff00', '#ff6600', '#800080']; // Air, Water, Earth, Fire, Health

export const ELEMENT_NAMES = ['Air', 'Water', 'Earth', 'Fire'];
export const MONSTER_NAMES = ['Minion', 'Elemental', 'Monster', 'Wizard', 'Master', 'Grand Master', 'Gran Elemental'];

export const ELEMENTAL_MATRIX = [
  [0.5, 4, 2, 1], // Air vs [Air, Water, Earth, Fire]
  [1, 0.5, 4, 2], // Water vs ...
  [2, 1, 0.5, 4], // Earth vs ...
  [4, 2, 1, 0.5]  // Fire vs ...
];

export enum GameState {
  INTRO = 'intro',
  PLAYING = 'playing',
  PAUSED = 'paused',
  DEAD = 'dead',
  WON = 'won'
}

export enum Direction {
  LEFT = 0,
  RIGHT = 1
}
