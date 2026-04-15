
import { Power } from './Power';
import { Sprite } from '../engine/Sprite';

export class ElementalSkill {
  elements: number[];
  charges: number[];
  locks: number[] = [0, 0, 0, 0];
  current: number;
  currentQ: number;

  constructor(types: number[], charge: number) {
    this.elements = types;
    this.charges = types.map(() => charge);
    this.current = this.elements[0];
    this.currentQ = charge;
  }

  power(vy: number, x: number, y: number, direction: number, powers: Power[]) {
    if (this.charges[this.current]-- > 0) {
      const p = new Power(this.current, 2, 10, x, y, direction ? 13 : -13, vy);
      powers.push(p);
      this.updateCurrentQ();
    } else {
      this.charges[this.current] = 0;
      this.updateCurrentQ();
    }
  }

  lock(element: number) {
    this.locks[element] = 1;
  }

  updateCurrentQ() {
    this.currentQ = this.charges[this.current];
  }

  nextElement() {
    this.current++;
    if (this.current > 3) this.current = 0;
  }
}
