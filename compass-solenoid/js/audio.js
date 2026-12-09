window.CS = window.CS || {};

CS.Audio = {
  ctx: null,
  enabled: true,

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  },

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  },

  _tone({ freq = 440, endFreq = null, duration = 0.14, type = 'sine', gain = 0.12, delay = 0 }) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const vol = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.015);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  },

  playJump() {
    this._tone({ freq: 240, endFreq: 540, duration: 0.14, type: 'triangle', gain: 0.1 });
  },

  playLand() {
    this._tone({ freq: 130, endFreq: 65, duration: 0.07, type: 'sine', gain: 0.08 });
  },

  playCrystal() {
    this._tone({ freq: 660, endFreq: 990, duration: 0.1, type: 'sine', gain: 0.1 });
    this._tone({ freq: 990, endFreq: 1320, duration: 0.14, type: 'triangle', gain: 0.09, delay: 0.06 });
  },

  playPulse() {
    this._tone({ freq: 180, endFreq: 760, duration: 0.22, type: 'sawtooth', gain: 0.08 });
    this._tone({ freq: 520, endFreq: 140, duration: 0.28, type: 'sine', gain: 0.11, delay: 0.04 });
  },

  playPinLock() {
    this._tone({ freq: 440, endFreq: 880, duration: 0.09, type: 'square', gain: 0.07 });
    this._tone({ freq: 880, endFreq: 1180, duration: 0.16, type: 'triangle', gain: 0.1, delay: 0.08 });
  },

  playGateOpen() {
    this._tone({ freq: 330, endFreq: 440, duration: 0.12, type: 'triangle', gain: 0.1 });
    this._tone({ freq: 440, endFreq: 660, duration: 0.14, type: 'triangle', gain: 0.1, delay: 0.1 });
    this._tone({ freq: 660, endFreq: 990, duration: 0.22, type: 'sine', gain: 0.12, delay: 0.2 });
  },

  playHit() {
    this._tone({ freq: 190, endFreq: 55, duration: 0.24, type: 'sawtooth', gain: 0.14 });
  },

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this._tone({ freq: f, duration: 0.22, type: 'triangle', gain: 0.11, delay: idx * 0.09 });
    });
  }
};
