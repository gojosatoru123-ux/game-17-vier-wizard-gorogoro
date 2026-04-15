
class SoundManager {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, volume: number, slide: number = 0) {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (slide !== 0) {
      osc.frequency.exponentialRampToValueAtTime(freq + slide, this.ctx.currentTime + duration);
    }

    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playJump() {
    this.playTone(150, 'triangle', 0.2, 0.1, 400);
  }

  playShoot() {
    this.playTone(800, 'square', 0.1, 0.05, -600);
  }

  playHit() {
    this.playTone(100, 'sawtooth', 0.1, 0.2, -50);
  }

  playEnemyDie() {
    this.playTone(60, 'sawtooth', 0.3, 0.2, -40);
  }

  playWin() {
    const now = this.ctx?.currentTime || 0;
    [440, 554, 659, 880].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 'triangle', 0.4, 0.1, 10), i * 150);
    });
  }

  playPowerUp() {
    this.playTone(400, 'sine', 0.3, 0.1, 600);
  }
}

export const sounds = new SoundManager();
