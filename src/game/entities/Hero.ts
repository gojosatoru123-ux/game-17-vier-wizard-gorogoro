
import { Sprite } from '../engine/Sprite';
import { ElementalSkill } from './ElementalSkill';
import { ELEMENT_COLORS, PIXEL_SIZE } from '../constants';
import { Particle, createParticles } from './Particle';

const HERO_SPRITE = '{H{I{X{Y"#$134ACEQSVacdsu~.~1~=~@~M~P~]~^~`~a';
const HERO_POWER = '{I{J{Y{Z"#$134ACERSVcdsu~.~0~=~?~M~O~]~^~_~`';
const HERO_RUN = '{Y{Z{i{j"#$134ACDESVWbcdqru~)~*~+~0~9~A~Q~a~b';
const HERO_JUMP = '{Z{[{g{h{i{j{k!#$134ACESTcesu~-~0~=~?~L~O~\\~_';

const HERO_ANIMATIONS = {
  i: { kf: HERO_SPRITE, f: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1] },
  p: { kf: HERO_POWER, f: [2, 3, 3, 2, 0, -1] },
  r: { kf: HERO_RUN, f: [0, 4, 0, 5, 0, 5, 0, 4, 0] },
  j: { kf: HERO_JUMP, f: [0] }
};

export class Hero {
  sprite: Sprite;
  incColor = 0;
  down = 0;
  up = 0;
  del = false;
  maxhp = 31;
  coldown = 16;
  currentColor = 0;
  skills: ElementalSkill;

  constructor() {
    this.sprite = new Sprite(HERO_SPRITE, HERO_ANIMATIONS);
    this.sprite.setPixelSize(5);
    this.skills = new ElementalSkill([0, 1, 2, 3], 99);
    this.reset();
  }

  reset() {
    this.del = false;
    this.sprite.setHp(this.maxhp);
    this.skills = new ElementalSkill([0, 1, 2, 3], 99);
    this.coldown = 16;
    this.currentColor = ELEMENT_COLORS[this.skills.current];
    this.sprite.color = `hsl(${this.currentColor}, 100%, 50%)`;
    this.sprite.x = 100;
    this.sprite.y = -300;
    this.sprite.vx = 0;
    this.sprite.vy = 0;
    this.sprite.landed = 0;
    this.sprite.gravityEnabled = true;
  }

  lock(locks: number[]) {
    locks.forEach(l => this.skills.lock(l));
  }

  nextSkill(skill: number, index: number): number {
    let next = skill + index;
    if (next > 3) next = 0;
    else if (next < 0) next = 3;
    
    if (this.skills.locks[next]) {
      return this.nextSkill(next, index);
    }
    return next;
  }

  selectSkill(index: number) {
    this.skills.current = index;
    this.skills.updateCurrentQ();
  }

  next() {
    this.selectSkill(this.nextSkill(this.skills.current, 1));
    this.incColor = 5;
  }

  prev() {
    this.selectSkill(this.nextSkill(this.skills.current, -1));
    this.incColor = -5;
  }

  power(powers: any[]) {
    if (this.coldown <= 0) {
      this.sprite.setAnimation('p');
      let vy = 0;
      if (this.down) vy = 7;
      if (this.up) vy = -7;
      this.skills.power(vy, this.sprite.x + 8 * 3, this.sprite.y, this.sprite.direction, powers);
      this.coldown = 16;
    }
  }

  update() {
    this.currentColor += this.incColor;
    if (this.currentColor < 0) this.currentColor = 355;
    if (this.currentColor > 355) this.currentColor = 5;
    
    const targetColor = ELEMENT_COLORS[this.skills.current];
    if (Math.abs(this.currentColor - targetColor) > 2) {
      this.sprite.color = `hsl(${this.currentColor}, 100%, 50%)`;
    } else {
      this.currentColor = targetColor;
      this.sprite.color = `hsl(${this.currentColor}, 100%, 50%)`;
      this.incColor = 0;
    }
    
    if (--this.coldown < 0) this.coldown = 0;
  }

  hit(type: number, damage: number, direction: number, particles: Particle[]) {
    const matrix = [
      [0, 4, 2, 1],
      [1, 0, 4, 2],
      [2, 1, 0, 4],
      [4, 2, 1, 0]
    ];
    const totalDamage = (matrix[type][this.skills.current] * damage) / 2;
    if (this.sprite.hit(totalDamage) && !this.del) {
      this.del = true;
      createParticles(particles, this.sprite, damage, 0, 0, this.currentColor);
    }
  }

  charge(type: number, quantity: number) {
    if (type === 4) {
      this.sprite.hp += quantity;
      if (this.sprite.hp > this.maxhp) this.sprite.hp = this.maxhp;
    } else {
      this.skills.charges[type] += quantity;
      if (this.skills.charges[type] > 99) this.skills.charges[type] = 99;
    }
  }
}
