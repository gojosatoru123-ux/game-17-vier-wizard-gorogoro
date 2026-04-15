
import { Sprite } from '../engine/Sprite';

export class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: number;
  life = 100;

  constructor(x: number, y: number, vx: number, vy: number, size: number, color: number) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.size = size;
    this.color = color;
  }

  update() {
    this.x += this.vx;
    this.vy += 0.2;
    this.y += this.vy;
    this.vx *= 0.98;
    return --this.life < 0;
  }

  draw(ctx: CanvasRenderingContext2D) {
    const alpha = this.life / 100;
    ctx.fillStyle = `hsla(${this.color}, 100%, 50%, ${alpha})`;
    ctx.fillRect(this.x, this.y, this.size, this.size);
  }
}

export function createParticles(particles: Particle[], s: Sprite, force: number, vx: number, vy: number, color: number) {
  for (let i = 0; i < s.data.length; i++) {
    const k = s.data[i] & 0xf;
    particles.push(
      new Particle(
        s.x + (s.direction ? k : 15 - k) * s.pixelSize,
        s.y + (s.data[i] >> 4) * s.pixelSize,
        ((s.direction ? k : 15 - k) - 8) * force + vx,
        ((s.data[i] >> 4) - 8) * force + vy - 2,
        s.pixelSize,
        color
      )
    );
  }
}
