
import { Level } from '../engine/Level';
import { Enemy } from '../entities/Enemy';
import { MONSTER_BOOK, MONSTER_MOVES } from './monsterData';
import { Hero } from '../entities/Hero';
import { ELEMENT_COLORS } from '../constants';

export interface LevelDef {
  codeMonsters: string[];
  plats: (string | number)[];
  width: number;
  factor: number;
  pendiente: number;
  title: string;
  nextl: string;
  locks?: number[];
  skill?: number;
  backG: (ctx: CanvasRenderingContext2D, vx: number, vy: number) => void;
}

const snowBack = (ctx: CanvasRenderingContext2D, vx: number, vy: number) => {
  // Particles are handled in the main loop, but we can draw some static background elements here
};

const blackBack = (ctx: CanvasRenderingContext2D, vx: number, vy: number) => {
  ctx.fillStyle = '#002';
  ctx.fillRect(vx, vy, 1024, 720);
};

const greenBack = (ctx: CanvasRenderingContext2D, vx: number, vy: number) => {
  ctx.fillStyle = '#121';
  ctx.fillRect(vx, vy, 1024, 720);
};

const blueBack = (ctx: CanvasRenderingContext2D, vx: number, vy: number) => {
  ctx.fillStyle = '#202';
  ctx.fillRect(vx, vy, 1024, 720);
};

let stormLoop = 0;
const stormBack = (ctx: CanvasRenderingContext2D, vx: number, vy: number) => {
  stormLoop++;
  ctx.fillStyle = '#000';
  if ([220, 221, 224, 225, 228, 229, 230, 231].includes(stormLoop % 240)) {
    ctx.fillStyle = '#555';
  }
  ctx.fillRect(vx, vy, 1024, 720);
};

export const LEVELS: Record<string, LevelDef> = {
  level1: {
    codeMonsters: ['a3b4', 'a3b9', 'a3b12', 'a3b15', 'a1b24', 'a1b27', 'a1b30', 'a1b35'],
    plats: ['a', 10, 'b', 20, 'a', 10, 'b', 7, 'a', 15, 'w', 15, 'a', 15, 'b', 15, 'a', 30],
    width: 3700,
    factor: 28,
    pendiente: -0.1,
    title: 'The Beginning',
    nextl: 'boss1',
    locks: [0, 2],
    skill: 1,
    backG: (ctx, vx, vy) => {
      ctx.fillStyle = '#fff';
      ctx.font = '20px monospace';
      ctx.fillText('press S to shoot', 200, -300);
      ctx.fillText('press -> to move forward', 600, -200);
      ctx.fillText('Press D to change element', 2600, -220);
      ctx.fillText('press SPACE to jump', 1800, -300);
      ctx.fillText('You must destroy all enemies', 3400, -320);
    }
  },
  boss1: {
    codeMonsters: ['x1n4'],
    plats: ['c', 70],
    width: 1024,
    factor: 20,
    pendiente: -0.05,
    title: 'Fire Skeleton',
    nextl: 'level2',
    locks: [0, 2],
    skill: 1,
    backG: (ctx, vx, vy) => {
      ctx.fillStyle = '#fff';
      ctx.font = '30px monospace';
      ctx.fillText('BOSS!', 400, -350);
    }
  },
  level2: {
    codeMonsters: ['a0b4', 'a2b9', 'a2b12', 'a0b15', 'a2b18', 'a0b27', 'a2c30', 'a0c35', 'a2c40', 'a0c45'],
    plats: ['a', 20, 'b', 15, 'a', 20, 'b', 15, 'a', 7, 'v', 21, 'a', 10, 'b', 22, 'a', 100],
    width: 4800,
    factor: 27,
    pendiente: -0.3,
    title: 'The Gate',
    nextl: 'boss2',
    locks: [1, 3],
    skill: 2,
    backG: (ctx, vx, vy) => {
      ctx.fillStyle = '#fff';
      ctx.font = '20px monospace';
      ctx.fillText('With the VIER stone you can control the elements', 400, -350);
      ctx.fillText('Press A to change to previous element', 1600, -240);
      ctx.fillText('Press SPACE two times for double jump', 2600, -380);
      ctx.fillText('Enemies drop charges for energy', 4200, -240);
    }
  },
  boss2: {
    codeMonsters: ['x2m4'],
    plats: ['c', 30],
    width: 1024,
    factor: 37,
    pendiente: -0.05,
    title: 'Fire Dragon',
    nextl: 'level3',
    locks: [1, 3],
    skill: 2,
    backG: (ctx, vx, vy) => {
      ctx.fillStyle = '#fff';
      ctx.font = '20px monospace';
      ctx.fillText('Press up arrow to shoot flying enemies', 400, -350);
    }
  },
  level3: {
    codeMonsters: ['b1b4', 'b1a9', 'b2a12', 'b2a15', 'b3m20', 'b3m25', 'b0m35', 'b0m40', 'c1a47', 'c2a55', 'b2a70', 'c3b80'],
    plats: ['a', 6, 'f', 6, 'a', 5, 'b', 5, 'a', 5, 'b', 5, 'x', 8, 'c', 9, 'a', 9],
    width: 8400,
    factor: 149,
    pendiente: -0.5,
    title: 'Air Palace',
    nextl: 'boss3',
    backG: (ctx, vx, vy) => {
      ctx.fillStyle = '#fff';
      ctx.font = '20px monospace';
      ctx.fillText('Elements are balanced', 400, -350);
      ctx.fillText('Press Enter to pause', 7650, -1000);
    }
  },
  boss3: {
    codeMonsters: ['x3m4'],
    plats: ['c', 2, 'x', 24, 'c', 2],
    width: 1024,
    factor: 50,
    pendiente: -0.1,
    title: 'Air Master',
    nextl: 'level4',
    backG: blackBack
  },
  level4: {
    codeMonsters: ['d3m4', 'd2m12', 'd2m20', 'd0m22', 'b2a28', 'b2a31', 'b2a32', 'b0m44', 'b3m50', 'a1c58', 'a3c60', 'a1c58', 'a3c60', 'c2b70', 'c2a75', 'd3d91', 'd1d95', 'd3d99'],
    plats: ['a', 4, 'g', 30, 'a', 15, 'b', 25, 'a', 15, 'b', 20, 'w', 18, 'a', 20, 'e', 20, 'x', 10, 'd', 20, 'a', 50, 'v', 18, 'e', 10, 'a', 20, 'e', 30, 'a', 49],
    width: 10024,
    factor: 27,
    pendiente: -0.55,
    title: 'Earth Palace',
    nextl: 'boss4',
    backG: greenBack
  },
  boss4: {
    codeMonsters: ['x4o4'],
    plats: ['h', 100],
    width: 1350,
    factor: 50,
    pendiente: -0.01,
    title: 'Earth Master',
    nextl: 'level5',
    backG: greenBack
  },
  level5: {
    codeMonsters: ['b1b4', 'e1e19', 'e3e24', 'f1b30', 'f3b32', 'd3m40', 'd1m44', 'd0m48', 'd2m56', 'e0a67', 'e3a70', 'e1a73'],
    plats: ['a', 4, 'f', 5, 'v', 9, 'a', 3, 'b', 3, 'h', 3, 'e', 3, 'a', 4, 'v', 6, 'a', 6],
    width: 7650,
    factor: 170,
    pendiente: -0.5,
    title: 'Water & Fire Mountains',
    nextl: 'boss5',
    backG: blueBack
  },
  boss5: {
    codeMonsters: ['x5p5', 'x6q7'],
    plats: ['b', 14, 'a', 12, 'e', 14],
    width: 1330,
    factor: 35,
    pendiente: -0.1,
    title: 'Water & Fire Masters',
    nextl: 'level6',
    backG: blueBack
  },
  level6: {
    codeMonsters: ['b2a10', 'b2a12', 'b2a14', 'a0f25', 'a2f26', 'a2f27', 'a0f28', 'b1b38', 'b3e40', 'c0b68', 'c2b70', 'd1a106', 'd3m108', 'f0f110', 'f2f11', 'd3m113', 'd1a115'],
    plats: ['a', 60, 'b', 60, 'a', 60, 'c', 30, 'a', 60, 'd', 20, 'a', 60, 'f', 60, 'a', 60, 'b', 20, 'i', 30, 'a', 20, 'v', 60, 'a', 60, 'v', 33, 'a', 99],
    width: 12000,
    factor: 16,
    pendiente: -0.8,
    title: 'Grand Master Palace',
    nextl: 'boss6a',
    backG: stormBack
  },
  boss6a: {
    codeMonsters: ['x7z4'],
    width: 1200,
    plats: ['a', 2],
    factor: 700,
    pendiente: 1,
    title: 'Grand Master',
    nextl: 'boss6b',
    backG: stormBack
  },
  boss6b: {
    codeMonsters: ['z1r6', 'z2r6', 'z3r6', 'z4r6'],
    width: 1800,
    plats: ['a', 3],
    factor: 700,
    pendiente: 1,
    title: 'Element\'s Avatar challenge',
    nextl: 'ends',
    backG: stormBack
  },
  ends: {
    codeMonsters: [],
    width: 1800,
    plats: ['a', 3],
    factor: 700,
    pendiente: 1,
    title: 'Grand master mode',
    nextl: 'ends',
    backG: (ctx, vx, vy) => {
      ctx.fillStyle = '#fff';
      ctx.font = '30px monospace';
      ctx.fillText('Congratulations! you beat the Game!', vx + 400, vy + 350);
      ctx.fillText('==Thanks for playing==', vx + 600, vy + 550);
    }
  }
};

export function generateMonster(code: string, hp: number, actionpipe: string, x: number): Enemy {
  const nameCode = code[0];
  const type = parseInt(code[1]);
  const vx = parseInt(code[2], 16);
  const pSize = parseInt(code[5]) + 4;
  const coldown = parseInt(code[6], 16) * 3;
  const triggerType = parseInt(code[7]);

  return new Enemy(nameCode, type, x * 100, vx, actionpipe, hp, pSize, coldown, triggerType);
}

export function createLevel(levelId: string, hero: Hero): Level {
  const def = LEVELS[levelId];
  const enemies: Enemy[] = [];
  
  def.codeMonsters.forEach(cm => {
    const type = cm[0] + cm[1];
    const moves = cm[2];
    const hp = parseInt(cm.substring(3));
    enemies.push(generateMonster(MONSTER_BOOK[type], hp, MONSTER_MOVES[moves], hp)); // Using hp as x for now, original code was a bit weird here
  });

  // Re-distribute enemies along the level width for better gameplay
  enemies.forEach((e, i) => {
    e.sprite.x = (i + 1) * (def.width / (enemies.length + 1));
  });

  if (def.locks) hero.lock(def.locks);
  if (def.skill !== undefined) {
    hero.selectSkill(def.skill);
    hero.currentColor = ELEMENT_COLORS[hero.skills.current];
    hero.sprite.color = `hsl(${hero.currentColor}, 100%, 50%)`;
  }

  return new Level(def.width, enemies, def.factor, def.plats, def.pendiente, def.title, def.backG, def.nextl);
}
