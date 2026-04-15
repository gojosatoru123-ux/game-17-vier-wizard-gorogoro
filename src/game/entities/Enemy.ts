
import { Sprite } from '../engine/Sprite';
import { ElementalSkill } from './ElementalSkill';
import { Power } from './Power';
import { Booster } from './Booster';
import { Particle, createParticles } from './Particle';
import { ELEMENT_COLORS, ELEMENT_NAMES, MONSTER_NAMES, ELEMENTAL_MATRIX } from '../constants';
import { MONSTER_SPRITES, MONSTER_ANIMATIONS } from '../levels/monsterData';

export class Enemy {
  name: string;
  damage: number;
  color: number;
  monsterCode: string;
  sprite: Sprite;
  skills: ElementalSkill;
  maxhp: number;
  coldown: number;
  maxColdown: number;
  triggerType: number;
  ghostTime = 100;
  del = false;
  actionpipe: string;
  actionIndex = 0;

  constructor(nameCode: string, type: number, x: number, vx: number, actionpipe: string, hp: number, pixelSize: number, coldown: number, triggerType: number) {
    this.name = ELEMENT_NAMES[type] + ' ' + MONSTER_NAMES[Number(nameCode)];
    this.damage = parseInt(nameCode) + 1;
    this.color = ELEMENT_COLORS[type];
    this.monsterCode = ELEMENT_NAMES[type][0] + nameCode;
    
    const spriteCode = MONSTER_SPRITES[this.monsterCode] || MONSTER_SPRITES.A0;
    const animations = MONSTER_ANIMATIONS[this.monsterCode] || MONSTER_ANIMATIONS.B0;
    
    this.sprite = new Sprite(spriteCode, animations);
    this.sprite.color = `hsl(${this.color}, 100%, 50%)`;
    this.sprite.setAnimation('i');
    this.sprite.setPixelSize(pixelSize);
    this.sprite.x = x;
    this.sprite.y = -720;
    this.sprite.vx = vx || pixelSize * 2.2;
    
    this.skills = new ElementalSkill([type], 99);
    this.maxhp = hp;
    this.sprite.setHp(hp);
    this.coldown = coldown;
    this.maxColdown = coldown;
    this.triggerType = triggerType || 2;
    this.actionpipe = this.parseActionPipe(actionpipe || 'f60taw20');
  }

  parseActionPipe(pipe: string): string {
    let newPipe = '';
    for (let i = 0; i < pipe.length; i++) {
      const action = pipe[i];
      const nextPart = pipe.substring(i + 1);
      const match = nextPart.match(/^\d+/);
      if (!match) {
        newPipe += action;
        continue;
      }
      const times = parseInt(match[0]);
      i += match[0].length;
      for (let j = 0; j < times; j++) {
        newPipe += action;
      }
    }
    return newPipe;
  }

  update(heroX: number, heroY: number, heroDirection: number, enemypowers: Power[], maxH: number = 400) {
    const action = this.actionpipe[this.actionIndex];
    this.executeAction(action, heroX, heroY, enemypowers);
    
    if (++this.actionIndex >= this.actionpipe.length) this.actionIndex = 0;
    
    if (--this.coldown < 0) this.coldown = 0;
    if (this.sprite.y > maxH + 1000) this.del = true;
  }

  executeAction(action: string, heroX: number, heroY: number, enemypowers: Power[]) {
    switch (action) {
      case 'f': this.sprite.direction ? this.sprite.right() : this.sprite.left(); break;
      case 't': this.sprite.direction = this.sprite.direction ? 0 : 1; break;
      case 'j': this.sprite.jump(); break;
      case 'a': this.attack(heroX, heroY, enemypowers); break;
      case 's': this.sprite.vx = 0; break;
      case 'w': break;
      case 'l': if (!this.sprite.landed) this.actionIndex--; break;
      case 'd': 
        if (!this.sprite.landed) {
          this.actionIndex--;
          this.sprite.direction ? this.sprite.right() : this.sprite.left();
        } else {
          this.sprite.vx = 0;
        }
        break;
      case 'g': // follow
        this.sprite.direction = this.sprite.x < heroX ? 1 : 0;
        this.sprite.direction ? this.sprite.right() : this.sprite.left();
        break;
      case 'r': // away
        this.sprite.direction = this.sprite.x > heroX ? 1 : 0;
        this.sprite.direction ? this.sprite.right() : this.sprite.left();
        break;
      case 'h': // fly (no gravity)
        this.sprite.gravityEnabled = false;
        this.sprite.vy = 0;
        break;
      case 'u': this.sprite.y -= 3; this.sprite.gravityEnabled = false; this.sprite.vy = 0; break;
      case 'n': this.sprite.y += 3; this.sprite.gravityEnabled = false; this.sprite.vy = 0; break;
      case 'k': this.sprite.y -= 3; this.sprite.direction ? this.sprite.right() : this.sprite.left(); this.sprite.gravityEnabled = false; this.sprite.vy = 0; break;
      case 'm': this.sprite.y += 3; this.sprite.direction ? this.sprite.right() : this.sprite.left(); this.sprite.gravityEnabled = false; this.sprite.vy = 0; break;
      case 'z':
        this.skills.nextElement();
        this.color = ELEMENT_COLORS[this.skills.current];
        this.sprite.color = `hsl(${this.color}, 100%, 50%)`;
        break;
    }
  }

  attack(heroX: number, heroY: number, enemypowers: Power[]) {
    if (this.coldown <= 0) {
      this.sprite.setAnimation('p');
      const dx = heroX - this.sprite.x;
      const dy = heroY - this.sprite.y;
      const h = Math.sqrt(dx * dx + dy * dy);
      const vx = (dx / h) * 3;
      const vy = (dy / h) * 3;
      
      const power = new Power(this.skills.current, this.sprite.pixelSize / 3, this.damage, this.sprite.x + 8 * 3, this.sprite.y, vx, vy);
      enemypowers.push(power);
      this.coldown = this.maxColdown;
    }
  }

  hit(type: number, damage: number, direction: number, particles: Particle[], boosters: Booster[]) {
    const totalDamage = (ELEMENTAL_MATRIX[type][this.skills.current] * damage) / 2;
    this.sprite.x += (direction ? 1 : -1) * totalDamage * (10 - this.damage);
    
    if (this.sprite.hit(totalDamage) && !this.del) {
      this.del = true;
      createParticles(particles, this.sprite, damage, 0, 0, this.color);
      this.dropBooster(boosters);
    }
  }

  dropBooster(boosters: Booster[]) {
    if (this.triggerType === 0) {
      boosters.push(new Booster(this.skills.current, this.maxhp, this.sprite.x, this.sprite.y));
    } else if (this.triggerType === 1) {
      boosters.push(new Booster(4, this.maxhp, this.sprite.x, this.sprite.y));
    } else if (this.triggerType === 2) {
      if (Math.random() < 0.1) {
        boosters.push(new Booster(4, this.maxhp, this.sprite.x, this.sprite.y));
      } else {
        boosters.push(new Booster(this.skills.current, this.maxhp, this.sprite.x, this.sprite.y));
      }
    }
  }
}
