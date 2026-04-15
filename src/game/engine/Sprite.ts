
import { PIXEL_SIZE } from '../constants';

export const PPP = 16;
export const PP1 = 15;

export function loadByString(sprite: string): number[] {
  let i = 0;
  let char = sprite[i];
  const byteArray: number[] = [];
  while (char) {
    let mod = 0x55;
    if (char === '{') {
      char = sprite[++i];
      mod = 0;
    }
    if (char === '~') {
      char = sprite[++i];
      mod = 0xaa;
    }
    byteArray.push(char.charCodeAt(0) + mod - 0x21);
    char = sprite[++i];
  }
  return byteArray;
}

export function convertToByte(d: number[]): Int16Array {
  const bArray = new Int16Array(PPP);
  for (let i = 0; i < d.length; i++) {
    bArray[d[i] >> 4] |= 1 << (PP1 - (d[i] & 0xf));
  }
  return bArray;
}

export class Sprite {
  byteArray: Int16Array;
  data: number[];
  frames: (Int16Array | string)[] = [];
  iFrame = 0;
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  direction = 1;
  landed = 0;
  canDoubleJump = 0;
  color = '#000';
  pixelSize = PIXEL_SIZE;
  width = 0;
  height = 0;
  currentAnimation = '';
  animations: any;
  hp = 1;
  maxHp = 1;
  hitTime = 0;
  faceSprite: number[] = [];
  gravityEnabled = true;

  constructor(code: string, animations?: any) {
    this.data = loadByString(code);
    this.byteArray = convertToByte(this.data);
    this.animations = animations || { i: { kf: code, f: [0] } };
    this.setPixelSize(PIXEL_SIZE);
    this.generateFace();
  }

  setPixelSize(ps: number) {
    this.pixelSize = ps;
    this.width = this.height = ps * 16;
  }

  setHp(hp: number) {
    this.hp = hp;
    this.maxHp = hp;
  }

  generateFace() {
    const FACE_MASK_STR = '{%{&{\'{({){*{+{,{5{6{7{8{9{:{;{<{E{F{G{H{I{J{K{L{U{V{W{X{Y{Z{[{\\{e{f{g{h{i{j{k{l{u!"#$%&\'';
    const faceMaskData = loadByString(FACE_MASK_STR);
    const byteInfo = convertToByte(this.data);
    const byteMask = convertToByte(faceMaskData);
    const data2: number[] = [];
    for (let j = 0; j < PPP; j++) {
      const byteP = byteInfo[j] & byteMask[j];
      for (let i = 0; i < PPP; i++) {
        if (1 << (PP1 - i) & byteP) {
          data2.push(j * PPP + i);
        }
      }
    }
    this.faceSprite = data2;
  }

  rotate() {
    const data2: number[] = [];
    for (let i = 0; i < PPP; i++) {
      for (let j = 0; j < PPP; j++) {
        if (this.byteArray[i] & (1 << (PP1 - j))) {
          data2.push(j * PPP + (PP1 - i));
        }
      }
    }
    this.data = data2;
    this.byteArray = convertToByte(data2);
  }

  addFrame(data: number[]) {
    this.frames.push(convertToByte(data));
    this.iFrame = this.frames.length - 1;
  }

  animate() {
    if (this.frames.length === 0) return;
    if (++this.iFrame >= this.frames.length) {
      this.iFrame = 0;
    }
    const frame = this.frames[this.iFrame];
    if (typeof frame === 'string') {
      this.setAnimation(frame);
      return;
    }
    const data2: number[] = [];
    for (let j = 0; j < PPP; j++) {
      this.byteArray[j] = this.byteArray[j] ^ frame[j];
      for (let i = 0; i < PPP; i++) {
        if (1 << (PP1 - i) & this.byteArray[j]) {
          data2.push(j * PPP + i);
        }
      }
    }
    this.data = data2;
  }

  setAnimation(name: string) {
    if (this.currentAnimation === name || !this.animations[name]) return;
    this.currentAnimation = name;
    this.frames = [];
    const anim = this.animations[name];
    this.byteArray = convertToByte(loadByString(anim.kf));
    const framesData = [
      '', // 0 neutral
      '~A~>~0tqfUD2{i{h~@~=~1udVE1$#"{I{H', // 1 idle
      'B65VREA', // 2 power
      '~@~>tD2(\'&%{m{j{i~?~=udB651"{J{I', // 3 power
      '~_~P~O~J~;~:~,tUB~b~a~Q~9~+~*~)uqWEA', // 4 run
      '~`~M~?~>~=~/T2{k{[~P~J~A~;~:~0~,rdbVB1"{i{Y', // 5 run
      '~k~j~Lo_N>~i~Y~Im]M=.', // 6 monster 1
      '~p~n~m~l~`~]~\\~P~M~=~0~$pi`YOG?92({m{g{^{U{N{J{E{9{4{%~t~s~k~j~b~[~Z~R~K~J~;~%njb^[NKA>;/+!{p{k{`{[{O{K{H{;{8{*', // 7 monster 2
      '~o~_~O~N~?~>~#hXPA@8\'{l{]{M~a~Q~L~A~<~$oi_ZYOJ?:*{o{_{N', // 8 monster 2
      '~/~.~-uqecaTR', // 9 skull 1
      '~?~>~=~0~,usqdb', // 10 skull 2
      '~O~N~M~@~<~0~.~,tr', // 11 skull 3
      '~`~_~^~]~P~O~N~M~b~a~Z~Y~R~Q~J~I~B~A~2~1', // 12 minion 1
      '~^~N~>~.s{j{i{[{X~a~]~\\~Q~M~L~<~0~,uTR{J{I{;{8', // 13 elemental
      '~o~n~m~^~\\~O~M~>~=~.~-pF6{3~q~p~k~`~[~P~L~?~<~/~,soVG{U', // 14 wizard
      '~]~Na`5%{2~o~l~^~\\~O~M~.p_UF6{V', // 15 wizard
      '~Y~X~:~+X9(~k~j~i~h~$~#8', // 16 earth boss
      '~d~c~B~1N-{s~t~s~r~q~@nm.', // 17 earth boss
      '.{r2{u{d{c{b', // 18 last master
      '{>{3{.{#', // 19 grand master
      '{Y{X{J{G{l{e{9{8{*{\'', // 20
      '{\\{U', // 21
      '{9{8{*{\'{Y{X{M{J{G{D', // 22
      '{>{3', // 23
      '{Y{X{J{G{-{${9{8{.{*{\'{#', // 24
      '{<{5', // 25
      '{\\{U{9{8{*{\'{Y{X{J{G', // 26
      '{l{e{M{D{<{5{-{$' // 27
    ];

    for (let j = 0; j < anim.f.length; j++) {
      const idx = anim.f[j];
      if (idx === -1) {
        this.iFrame = this.frames.length;
        this.frames.push('i');
        continue;
      }
      this.addFrame(loadByString(framesData[idx]));
    }
  }

  jump() {
    if (this.landed || this.canDoubleJump) {
      this.vy = -this.pixelSize * 3;
      if (this.vy < -20) this.vy = -20;
      if (!this.landed) this.canDoubleJump = 0;
      this.landed = 0;
      this.setAnimation('j');
    }
  }

  left() {
    if (this.vx > 0) this.vx *= 0.5;
    this.vx -= 0.5; // Increased acceleration
    if (this.landed) this.setAnimation('r');
    if (this.vx < -this.pixelSize * 2.5) this.vx = -this.pixelSize * 2.5;
    this.direction = 0;
  }

  right() {
    if (this.vx < 0) this.vx *= 0.5;
    this.vx += 0.5; // Increased acceleration
    if (this.landed) this.setAnimation('r');
    if (this.vx > this.pixelSize * 2.5) this.vx = this.pixelSize * 2.5;
    this.direction = 1;
  }

  stopX() {
    if (this.vx !== 0) {
      this.vx = 0;
      this.setAnimation('i');
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.hitTime > 0) {
      this.hitTime--;
      ctx.fillStyle = '#fff';
    } else {
      ctx.fillStyle = this.color;
    }

    for (let i = 0; i < this.data.length; i++) {
      const k = this.data[i] & 0xf;
      const x = this.x + (this.direction ? k : 15 - k) * this.pixelSize;
      const y = this.y + (this.data[i] >> 4) * this.pixelSize;
      ctx.fillRect(x, y, this.pixelSize, this.pixelSize);
    }

    // Draw Health Bar
    if (this.hp < this.maxHp && this.hp > 0) {
      const barW = this.pixelSize * 12;
      const barH = this.pixelSize;
      const bx = this.x + this.pixelSize * 2;
      const by = this.y - this.pixelSize * 2;
      
      ctx.fillStyle = '#000';
      ctx.fillRect(bx, by, barW, barH);
      
      ctx.fillStyle = '#f00';
      ctx.fillRect(bx, by, (this.hp / this.maxHp) * barW, barH);
    }
  }

  drawFace(ctx: CanvasRenderingContext2D, posx: number, posy: number, size: number = 9) {
    ctx.fillStyle = this.color;
    for (let i = 0; i < this.faceSprite.length; i++) {
      const k = this.faceSprite[i] & 0xf;
      const x = posx + (this.direction ? k : 15 - k) * size;
      const y = posy + (this.faceSprite[i] >> 4) * size;
      ctx.fillRect(x, y, size, size);
    }
  }

  xi() { return this.x + this.pixelSize * 2; }
  xf() { return this.x + this.pixelSize * 14; }
  yi() { return this.y + this.pixelSize * 1; }
  yil() { return this.y + this.pixelSize * 12; }
  yf() { return this.y + this.pixelSize * 16; }

  bounds() {
    return {
      left: this.xi(),
      right: this.xf(),
      top: this.yi(),
      bottom: this.yf(),
    };
  }

  hit(damage: number) {
    this.hp -= damage;
    this.hitTime = 5;
    if (this.hp < 0) this.hp = 0;
    return this.hp === 0;
  }
}
