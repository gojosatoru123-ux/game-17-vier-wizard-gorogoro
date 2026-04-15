
import { Sprite } from './Sprite';

export class Platform {
  x: number;
  y: number;
  width: number;
  collide = 0;

  constructor(x: number, y: number, width: number) {
    this.x = x;
    this.y = y;
    this.width = width;
  }

  collides(sprite: Sprite) {
    const spriteXStart = sprite.xi();
    const spriteXEnd = sprite.xf();
    const currentBottom = sprite.yf();
    const dy = currentBottom - this.y;

    // Check if sprite is horizontally within platform bounds
    const isWithinHorizontal = (
      spriteXStart < this.x + this.width &&
      spriteXEnd > this.x
    );

    if (isWithinHorizontal) {
      // Case 1: Falling onto the platform
      if (sprite.vy >= 0 && currentBottom <= this.y + 5 && (currentBottom + sprite.vy) >= this.y - 5) {
        this.collide = 1;
        return true;
      }
      
      // Case 2: Walking into a slope or stair (Step up)
      // If we are slightly below the platform (up to 16px) and moving down/flat
      if (dy > -2 && dy < 20 && sprite.vy >= 0) {
        this.collide = 1;
        return true;
      }

      // Case 3: Already landed and staying on it
      if (sprite.landed && Math.abs(dy) < 10) {
        this.collide = 1;
        return true;
      }
    }
    this.collide = 0;
    return false;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillRect(this.x, this.y, this.width, 5);
  }
}
