
import { Sprite } from '../engine/Sprite';
import { ELEMENT_COLORS, BASIC_COLORS } from '../constants';
import { createParticles, Particle } from './Particle';

const BOOSTER_SPRITE = 'ABCDEQSUabcdequ~,~0~<~@~L~P~\\~]~^~_~`';

export class Booster {
  type: number;
  quantity: number;
  sprite: Sprite;
  color: number;
  times = 256;
  del = false;

  constructor(type: number, quantity: number, x: number, y: number) {
    this.type = type;
    this.quantity = quantity;
    this.sprite = new Sprite(BOOSTER_SPRITE);
    this.color = ELEMENT_COLORS[type];
    this.sprite.color = BASIC_COLORS[type];
    this.sprite.x = x;
    this.sprite.y = y;
    this.sprite.vy = 0.5;
  }

  update(loop: number) {
    let cond = loop % 32 === 0;
    if (!this.sprite.landed) {
      this.sprite.y += this.sprite.vy;
    } else {
      this.del = this.times-- === 0;
      cond = loop % Math.max(1, Math.floor(this.times / 16)) === 0;
    }
    this.sprite.color = cond ? '#fff' : BASIC_COLORS[this.type];
  }

  checkCollision(heroBounds: any) {
    const r1 = this.sprite.bounds();
    const r2 = heroBounds;
    return !(r2.left > r1.right || r2.right < r1.left || r2.top > r1.bottom || r2.bottom < r1.top);
  }

  onCollect(particles: Particle[]) {
    this.del = true;
    createParticles(particles, this.sprite, 0, 0, -4, this.color);
  }
}
