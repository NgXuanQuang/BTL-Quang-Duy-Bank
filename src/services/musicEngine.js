// Built-in Web Audio API Dubai Luxury Music Synthesizer for the Entertainment District.
// Zero external MP3 dependencies, strictly NEVER auto-plays without user action.

export const MUSIC_TRACKS = [
  {
    id: 'dubai-sunset',
    title: 'Dubai Sunset Lounge',
    artist: 'DQ Stage AI DJ',
    bpm: 108,
    genre: 'Deep Luxury House',
    chords: [
      [220, 261.63, 329.63, 392.0],
      [174.61, 220, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
      [164.81, 196.0, 246.94, 329.63],
    ],
    arp: [440, 523.25, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25],
    bass: [110, 110, 87.31, 87.31, 98.0, 98.0, 82.41, 98.0],
  },
  {
    id: 'gold-skyline',
    title: 'Gold Skyline Groove',
    artist: 'DQ Stage AI DJ',
    bpm: 120,
    genre: 'Electro Chic',
    chords: [
      [261.63, 311.13, 392.0, 466.16],
      [207.65, 261.63, 311.13, 392.0],
      [233.08, 293.66, 349.23, 466.16],
      [196.0, 233.08, 293.66, 349.23],
    ],
    arp: [523.25, 622.25, 783.99, 698.46, 622.25, 783.99, 932.33, 783.99],
    bass: [130.81, 130.81, 103.83, 103.83, 116.54, 116.54, 98.0, 116.54],
  },
  {
    id: 'burj-pulse',
    title: 'Burj Midnight Pulse',
    artist: 'DQ Stage AI DJ',
    bpm: 126,
    genre: 'Festival Showcase',
    chords: [
      [293.66, 349.23, 440.0, 523.25],
      [233.08, 293.66, 349.23, 440.0],
      [261.63, 329.63, 392.0, 523.25],
      [220.0, 261.63, 329.63, 440.0],
    ],
    arp: [587.33, 698.46, 880.0, 783.99, 698.46, 880.0, 1046.5, 880.0],
    bass: [146.83, 146.83, 116.54, 116.54, 130.81, 130.81, 110.0, 130.81],
  },
  {
    id: 'oasis-gold',
    title: 'Arabian Oasis Gold',
    artist: 'DQ Stage AI DJ',
    bpm: 100,
    genre: 'Dubai VIP Chill',
    chords: [
      [220, 277.18, 329.63, 440],
      [233.08, 293.66, 349.23, 466.16],
      [196.0, 246.94, 293.66, 392.0],
      [220, 277.18, 329.63, 440],
    ],
    arp: [440, 466.16, 554.37, 659.25, 698.46, 659.25, 554.37, 466.16],
    bass: [110, 110, 116.54, 116.54, 98.0, 98.0, 110, 110],
  },
];

class MusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.trackIndex = 0;
    this.volume = 0.5;
    this.step = 0;
    this.timer = null;
    this.lastBeatTime = 0;
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.getState());
    return () => this.listeners.delete(fn);
  }

  emit() {
    const state = this.getState();
    for (const fn of this.listeners) fn(state);
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      trackIndex: this.trackIndex,
      track: MUSIC_TRACKS[this.trackIndex],
      volume: this.volume,
    };
  }

  getBeatLevel() {
    if (!this.isPlaying) return 0;
    const elapsed = (performance.now() - this.lastBeatTime) / 1000;
    return Math.max(0, Math.exp(-elapsed * 6.5));
  }

  _ensureCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.35;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  play() {
    this._ensureCtx();
    if (!this.ctx) return;
    if (this.isPlaying) return;
    this.isPlaying = true;
    this._startLoop();
    this.emit();
  }

  pause() {
    this.isPlaying = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.emit();
  }

  toggle() {
    if (this.isPlaying) this.pause();
    else this.play();
  }

  nextTrack() {
    this.trackIndex = (this.trackIndex + 1) % MUSIC_TRACKS.length;
    this.step = 0;
    if (this.isPlaying) {
      clearInterval(this.timer);
      this._startLoop();
    }
    this.emit();
  }

  prevTrack() {
    this.trackIndex = (this.trackIndex - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    this.step = 0;
    if (this.isPlaying) {
      clearInterval(this.timer);
      this._startLoop();
    }
    this.emit();
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.35, this.ctx.currentTime, 0.05);
    }
    this.emit();
  }

  _startLoop() {
    const track = MUSIC_TRACKS[this.trackIndex];
    const stepMs = (60 / track.bpm / 2) * 1000; // eighth notes
    this._triggerStep();
    this.timer = setInterval(() => this._triggerStep(), stepMs);
  }

  _triggerStep() {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const track = MUSIC_TRACKS[this.trackIndex];
    const now = this.ctx.currentTime;
    const s = this.step % 32;

    // Kick drum on quarter beats
    if (s % 2 === 0) {
      this.lastBeatTime = performance.now();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
      gain.gain.setValueAtTime(0.85, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.23);
    }

    // Soft hi-hat on off-beats
    if (s % 2 === 1) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(6400 + (s % 4) * 350, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    // Lush chord pad on each bar
    if (s % 8 === 0) {
      const chord = track.chords[Math.floor(s / 8) % track.chords.length];
      chord.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 1.65);
      });
    }

    // Bass groove
    const bassFreq = track.bass[s % track.bass.length];
    if (s % 2 === 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);
      osc.frequency.setValueAtTime(bassFreq, now);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.26);
    }

    // Shimmering lead arpeggio
    const arpFreq = track.arp[s % track.arp.length];
    if (s % 4 === 1 || s % 4 === 3) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(arpFreq, now);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    this.step += 1;
  }
}

export const musicEngine = new MusicEngine();
