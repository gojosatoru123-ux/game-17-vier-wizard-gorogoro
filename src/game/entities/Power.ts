
import { Sprite } from '../engine/Sprite';
import { ELEMENT_COLORS, BASIC_COLORS } from '../constants';
import { createParticles, Particle } from './Particle';

const FIRE_SPRITE = '{f{g{h{i{u!$%056?@ABFORV`bcefostu~,';

export class Power {
  type: number;
  sprite: Sprite;
  outside = false;
  color: number;
  damage: number;
  del = false;

  constructor(type: number, pixelSize: number, damage: number, x: number, y: number, vx: number, vy: number) {
    this.type = type;
    this.sprite = new Sprite(FIRE_SPRITE);
    this.color = ELEMENT_COLORS[type];
    this.sprite.color = BASIC_COLORS[type];
    this.sprite.x = x;
    this.sprite.y = y;
    this.sprite.setPixelSize(pixelSize);
    this.sprite.vx = vx;
    this.sprite.vy = vy;
    this.sprite.direction = vx > 0 ? 1 : 0;
    this.damage = damage;
  }

  update(levelWidth: number) {
    this.sprite.x += this.sprite.vx;
    this.sprite.y += this.sprite.vy;
    this.outside = this.sprite.x > levelWidth || this.sprite.x < -10;
  }

  animate() {
    this.sprite.rotate();
  }

  checkCollision(targetBounds: any) {
    const r1 = this.sprite.bounds();
    const r2 = targetBounds;
    return !(r2.left > r1.right || r2.right < r1.left || r2.top > r1.bottom || r2.bottom < r1.top);
  }

  onHit(particles: Particle[]) {
    this.del = true;
    createParticles(particles, this.sprite, 2, this.sprite.vx / 2, -3, this.color);
  }
}
