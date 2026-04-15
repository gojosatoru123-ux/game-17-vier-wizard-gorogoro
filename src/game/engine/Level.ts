
import { Platform } from './Platform';
import { Sprite } from './Sprite';
import { DIMENSIONS } from '../constants';

type PlatformFunc = (i: number, y: number, m: number, factor: number, xf: number, yf: number) => number;

export const platformFunctions: Record<string, PlatformFunc> = {
  a: (i, y, m, factor, xf, yf) => -y + yf,
  b: (i, y, m, factor, xf, yf) => -y + yf + m * (i - xf),
  c: (i, y, m, factor, xf, yf) => {
    const grad = (i / factor - xf) % (Math.PI * 2);
    return -y + yf + 200 * m * Math.cos(grad);
  },
  d: (i, y, m, factor, xf, yf) => {
    const grad = (i - xf) % (Math.PI * 2);
    return -y + yf + 200 * m * Math.tan(grad);
  },
  e: (i, y, m, factor, xf, yf) => -y + yf - m * (i - xf),
  f: (i, y, m, factor, xf, yf) => {
    const grad = (i - xf) % (Math.PI * 2);
    return -y + yf + 200 * m * Math.sin(grad * grad);
  },
  g: (i, y, m, factor, xf, yf) => {
    return 0.005 * platformFunctions.b(i, y, m, factor, xf, yf) * platformFunctions.c(i, y, m, factor, xf, yf);
  },
  h: (i, y, m, factor, xf, yf) => -y + yf + 0.005 * m * (i - xf - 650) * (i - xf - 650),
  i: (i, y, m, factor, xf, yf) => -y + yf + 800 + 0.005 * m * (i - xf - 400) * (i - xf - 400),
  v: (i, y, m, factor, xf, yf) => platformFunctions.a(i, y, m, factor, xf, yf) * (((i - xf) / factor) % 3 === 0 ? 1 : 1000),
  w: (i, y, m, factor, xf, yf) => platformFunctions.c(i, y, m, factor, xf, yf) * (((i - xf) / factor) % 3 === 0 ? 1 : 1000),
  x: (i, y, m, factor, xf, yf) => platformFunctions.c(i, y, m, factor, xf, yf) * (((i - xf) / factor) % 2 === 1 ? 1000 : 1)
};

export class Level {
  w: number;
  h = 0;
  maxH = 0;
  title: string;
  enemiesVector: any[];
  totalEnemies: number;
  remainingEnemies = 0;
  count = 0;
  factor: number;
  platforms: Platform[] = [];
  backG: (ctx: CanvasRenderingContext2D, vx: number, vy: number) => void;
  nextl: string;
  xAxis = 0;
  yAxis = 0;

  constructor(width: number, enemiesVector: any[], factor: number, plats: (string | number)[], pendiente: number, title: string, backG: any, nextl: string) {
    this.w = width;
    this.enemiesVector = enemiesVector;
    this.totalEnemies = enemiesVector.length;
    this.factor = factor;
    this.title = title;
    this.backG = backG;
    this.nextl = nextl;
    this.generateLevel(plats, pendiente);
  }

  generateLevel(functionArray: (string | number)[], pendiente: number) {
    let xf = 0;
    let yf = 0;
    let currentIteration = 0;
    let functionIndex = 0;
    let currentFunction = functionArray[0] as string;

    for (let i = 0; i <= this.w; i += this.factor) {
      const y = platformFunctions[currentFunction](i, 0, pendiente, this.factor, xf, yf);
      if (Math.abs(y) < 3000) {
        this.h = y < this.h ? y : this.h;
        this.maxH = y > this.maxH ? y : this.maxH;
      }
      this.platforms.push(new Platform(i, y, this.factor));

      if (++currentIteration === functionArray[functionIndex + 1]) {
        currentIteration -= functionArray[functionIndex + 1] as number;
        functionIndex += 2;
        currentFunction = functionArray[functionIndex] as string;
        yf = y;
        xf = i;
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, vx: number, vy: number) {
    this.count++;
    this.backG(ctx, vx, vy);
    const index = Math.max(0, Math.floor(vx / this.factor));
    const limit = Math.min(this.platforms.length - 1, index + 1 + Math.ceil(DIMENSIONS.w / this.factor));
    
    ctx.fillStyle = '#A4A';
    for (let i = index; i <= limit; i++) {
      this.platforms[i].draw(ctx);
    }

    // Enemy count text is handled in HUD now, but keeping it for reference if needed
  }

  onPlayerX(x: number) {
    // This is handled in the main loop now to avoid complexity in the Level class
    // but we can keep it for any level-specific triggers
  }

  collides(sprite: Sprite) {
    const index = Math.max(0, Math.floor(sprite.xi() / this.factor) - 1);
    const limit = Math.min(this.platforms.length - 1, Math.floor(sprite.xf() / this.factor) + 1);
    let landed = false;
    for (let i = index; i <= limit; i++) {
      if (this.platforms[i].collides(sprite)) {
        // Handle landing
        if (!sprite.landed) sprite.setAnimation('i');
        sprite.vy = 0;
        sprite.landed = 1;
        sprite.canDoubleJump = 1;
        sprite.y = this.platforms[i].y - sprite.pixelSize * 16;
        landed = true;
        break;
      }
    }
    if (!landed) {
      sprite.landed = 0;
    }
  }
}
