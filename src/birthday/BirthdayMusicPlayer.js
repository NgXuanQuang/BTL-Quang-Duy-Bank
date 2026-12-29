// Real HTML5 Audio Music Player + Event SFX Synthesizer for ĐẠI TIỆC SINH NHẬT 3D – THẦY LÊ TRUNG HIẾU
// Uses 5 genuine PCM WAV music tracks in /audio/birthday/ with full Play/Pause/Stop/Next/Prev/Seek/Volume/Mute
// Automatically ducks background music gently when Vietnamese AI Voice speaks so audio NEVER clashes!

export const BIRTHDAY_TRACKS = [
  {
    id: 'welcome',
    index: 0,
    title: 'Nhạc Đón Khách Sang Trọng (Gala Piano)',
    subtitle: 'DUY QUANG BANK Gala Instrumental',
    src: './audio/birthday/01_welcome_gala.wav',
    durationSec: 36,
    mood: 'welcome',
  },
  {
    id: 'happy-birthday',
    index: 1,
    title: 'Happy Birthday To You – Thầy Lê Trung Hiếu',
    subtitle: 'Gala Orchestra & Music Box',
    src: './audio/birthday/02_happy_birthday.wav',
    durationSec: 32,
    mood: 'cake',
  },
  {
    id: 'honorary',
    index: 2,
    title: 'Nhạc Vinh Danh Cổ Đông Danh Dự',
    subtitle: 'Ceremonial Brass & Strings Fanfare',
    src: './audio/birthday/03_honorary_fanfare.wav',
    durationSec: 34,
    mood: 'honorary',
  },
  {
    id: 'manchester-united',
    index: 3,
    title: 'Không Khí Old Trafford – Red Devils Anthem',
    subtitle: 'Stadium Cheer & Red Devils Beat',
    src: './audio/birthday/04_manchester_united.wav',
    durationSec: 34,
    mood: 'mu',
  },
  {
    id: 'finale',
    index: 4,
    title: 'Nhạc Kết Thúc Ấm Áp – Tri Ân Thầy Hiếu',
    subtitle: 'Warm Piano & Celebration Chimes',
    src: './audio/birthday/05_warm_finale.wav',
    durationSec: 34,
    mood: 'finale',
  },
];

class BirthdayMusicPlayerEngine {
  constructor() {
    this.audio = typeof window !== 'undefined' ? new Audio() : null;
    if (this.audio) {
      this.audio.preload = 'metadata';
      this.audio.loop = true;
    }
    this.trackIndex = 0;
    this.isPlaying = false;
    this.volume = 0.65;
    this.muted = false;
    this.ducked = false; // lowered gently while AI Voice speaks
    this.currentTime = 0;
    this.duration = BIRTHDAY_TRACKS[0].durationSec;
    this.error = null;
    this.listeners = new Set();
    this.audioCtx = null;

    if (this.audio) {
      this.audio.src = BIRTHDAY_TRACKS[0].src;
      this.applyGain();

      this.audio.addEventListener('timeupdate', () => {
        this.currentTime = this.audio.currentTime || 0;
        if (Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
          this.duration = this.audio.duration;
        }
        this.emit();
      });
      this.audio.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
          this.duration = this.audio.duration;
        }
        this.emit();
      });
      this.audio.addEventListener('play', () => {
        this.isPlaying = true;
        this.error = null;
        this.emit();
      });
      this.audio.addEventListener('pause', () => {
        this.isPlaying = false;
        this.emit();
      });
      this.audio.addEventListener('error', () => {
        this.error = 'Không thể tải tệp âm thanh sự kiện';
        this.isPlaying = false;
        this.emit();
      });
    }
  }

  getState() {
    const track = BIRTHDAY_TRACKS[this.trackIndex] || BIRTHDAY_TRACKS[0];
    return {
      track,
      trackIndex: this.trackIndex,
      tracks: BIRTHDAY_TRACKS,
      isPlaying: this.isPlaying,
      volume: this.volume,
      muted: this.muted,
      ducked: this.ducked,
      currentTime: this.currentTime,
      duration: this.duration || track.durationSec,
      error: this.error,
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.getState());
    return () => this.listeners.delete(fn);
  }

  emit() {
    const st = this.getState();
    for (const fn of this.listeners) fn(st);
  }

  applyGain() {
    if (!this.audio) return;
    if (this.muted) {
      this.audio.volume = 0;
    } else {
      const mult = this.ducked ? 0.28 : 1.0;
      this.audio.volume = Math.max(0, Math.min(1, this.volume * mult));
    }
  }

  setDucked(val) {
    this.ducked = Boolean(val);
    this.applyGain();
    this.emit();
  }

  selectTrack(indexOrId, autoPlay = false) {
    let idx = 0;
    if (typeof indexOrId === 'number') {
      idx = ((indexOrId % BIRTHDAY_TRACKS.length) + BIRTHDAY_TRACKS.length) % BIRTHDAY_TRACKS.length;
    } else {
      const found = BIRTHDAY_TRACKS.findIndex((t) => t.id === indexOrId);
      idx = found >= 0 ? found : 0;
    }

    const track = BIRTHDAY_TRACKS[idx];
    const cleanRel = track.src.replace(/^\.\//, '');
    const changed = idx !== this.trackIndex || !this.audio?.src?.endsWith(cleanRel);
    this.trackIndex = idx;
    this.duration = track.durationSec;

    if (this.audio) {
      if (changed) {
        this.audio.pause();
        this.audio.src = track.src;
        this.audio.currentTime = 0;
        this.currentTime = 0;
        this.audio.load();
      }
      this.applyGain();
      if (autoPlay) {
        this.play();
      }
    }
    this.emit();
  }

  async play() {
    if (!this.audio) return false;
    this.applyGain();
    try {
      await this.audio.play();
      this.isPlaying = true;
      this.error = null;
      this.emit();
      return true;
    } catch {
      // Browser autoplay policy requires a user click first; keep state clean without throwing
      this.isPlaying = false;
      this.emit();
      return false;
    }
  }

  pause() {
    if (!this.audio) return;
    this.audio.pause();
    this.isPlaying = false;
    this.emit();
  }

  stop() {
    if (!this.audio) return;
    this.audio.pause();
    this.audio.currentTime = 0;
    this.currentTime = 0;
    this.isPlaying = false;
    this.emit();
  }

  next(autoPlay = true) {
    this.selectTrack(this.trackIndex + 1, autoPlay);
  }

  prev(autoPlay = true) {
    this.selectTrack(this.trackIndex - 1, autoPlay);
  }

  seek(sec) {
    if (!this.audio) return;
    const clamped = Math.max(0, Math.min(this.duration || 34, Number(sec) || 0));
    this.audio.currentTime = clamped;
    this.currentTime = clamped;
    this.emit();
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.volume > 0 && this.muted) this.muted = false;
    this.applyGain();
    this.emit();
  }

  toggleMute() {
    this.muted = !this.muted;
    this.applyGain();
    this.emit();
  }

  setMuted(val) {
    this.muted = Boolean(val);
    this.applyGain();
    this.emit();
  }

  // Dedicated Celebration Web Audio SFX (Confetti Cannon, Candle Spark, Blow Out Whoosh, Cake Slice)
  getCtx() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.audioCtx = new Ctx();
    }
    if (this.audioCtx?.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  playConfettiPop() {
    if (this.muted) return;
    try {
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Crisp champagne/confetti cannon pop
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.14);
      g.gain.setValueAtTime(0.28 * this.volume, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
      // Shimmering celebration sparkle notes
      [1046.5, 1318.5, 1567.98, 2093].forEach((freq, i) => {
        const s = ctx.createOscillator();
        const sg = ctx.createGain();
        s.type = 'sine';
        s.frequency.setValueAtTime(freq, now + 0.05 + i * 0.06);
        sg.gain.setValueAtTime(0.09 * this.volume, now + 0.05 + i * 0.06);
        sg.gain.exponentialRampToValueAtTime(0.0005, now + 0.35 + i * 0.06);
        s.connect(sg);
        sg.connect(ctx.destination);
        s.start(now + 0.05 + i * 0.06);
        s.stop(now + 0.38 + i * 0.06);
      });
    } catch {
      // ignore
    }
  }

  playBlowCandles() {
    if (this.muted) return;
    try {
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.75);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.linearRampToValueAtTime(980, now + 0.25);
      filter.frequency.exponentialRampToValueAtTime(280, now + 0.72);
      filter.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18 * this.volume, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.74);
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.75);
    } catch {
      // ignore
    }
  }

  playCandleSpark() {
    if (this.muted) return;
    try {
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      [659.25, 880, 1174.66].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        g.gain.setValueAtTime(0.09 * this.volume, now + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.28 + i * 0.07);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + 0.3 + i * 0.07);
      });
    } catch {
      // ignore
    }
  }
}

export const birthdayMusicPlayer = new BirthdayMusicPlayerEngine();

export function formatAudioTime(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
