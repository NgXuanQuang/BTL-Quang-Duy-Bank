// Vietnamese AI Voice Engine with synchronized subtitles, role-based vocal profiles,
// queue management, and Web Audio alert/chime synthesis.

class VoiceEngine {
  constructor() {
    this.enabled = true;
    this.sfxEnabled = true;
    this.volume = 0.85;
    this.queue = [];
    this.isSpeaking = false;
    this.currentSubtitle = null;
    this.listeners = new Set();
    this.voices = [];
    this.fallbackTimer = null;
    this.audioCtx = null;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        this.voices = window.speechSynthesis.getVoices() || [];
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.currentSubtitle);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) {
      fn(this.currentSubtitle);
    }
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
    if (!this.enabled) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }

  setSfxEnabled(val) {
    this.sfxEnabled = Boolean(val);
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
  }

  getAudioContext() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.audioCtx = new Ctx();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  playTone(freq = 660, duration = 0.16, type = 'sine', gainScale = 0.12) {
    if (!this.sfxEnabled || this.volume <= 0.01) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(gainScale * this.volume, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration + 0.02);
    } catch {
      // ignore audio context block before user gesture
    }
  }

  playChime() {
    this.playTone(587.33, 0.18, 'triangle', 0.1);
    setTimeout(() => this.playTone(880, 0.25, 'triangle', 0.1), 110);
  }

  // Pneumatic automatic glass door swoosh sound
  playDoorSlide() {
    if (!this.sfxEnabled || this.volume <= 0.01) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.42);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.35;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(620, now);
      filter.frequency.exponentialRampToValueAtTime(1450, now + 0.2);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.42);
      filter.Q.value = 2.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11 * this.volume, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.41);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.42);

      // Subtle door sensor confirmation chime
      this.playTone(1046.5, 0.12, 'sine', 0.06);
    } catch {
      // ignore
    }
  }

  // Queue ticket machine touchscreen beep + thermal print chime
  playTicketBeep() {
    this.playTone(987.77, 0.09, 'sine', 0.1);
    setTimeout(() => this.playTone(1318.51, 0.14, 'triangle', 0.11), 95);
    setTimeout(() => this.playTone(1567.98, 0.16, 'sine', 0.09), 210);
  }

  // ATM keypad / card feedback
  playAtmBeep() {
    this.playTone(1174.66, 0.07, 'square', 0.05);
  }

  // Subtle futuristic HUD [E] interaction pop
  playInteractPop() {
    this.playTone(740, 0.08, 'sine', 0.08);
    setTimeout(() => this.playTone(987, 0.11, 'sine', 0.07), 55);
  }

  // Sitting / standing cushion subtle click
  playChairSit() {
    this.playTone(260, 0.1, 'triangle', 0.07);
    setTimeout(() => this.playTone(340, 0.09, 'sine', 0.05), 70);
  }

  // Transaction success warm luxury chord
  playSuccessFanfare() {
    this.playTone(523.25, 0.22, 'triangle', 0.09);
    setTimeout(() => this.playTone(659.25, 0.24, 'triangle', 0.09), 110);
    setTimeout(() => this.playTone(783.99, 0.28, 'triangle', 0.1), 220);
    setTimeout(() => this.playTone(1046.5, 0.42, 'sine', 0.11), 340);
  }

  // Luxury V12 / Electric Vehicle Engine Ignition SFX
  playEngineStart() {
    this.playTone(110, 0.22, 'sawtooth', 0.08);
    setTimeout(() => this.playTone(165, 0.24, 'triangle', 0.09), 140);
    setTimeout(() => this.playTone(220, 0.26, 'sine', 0.07), 280);
  }

  // Realistic Dual-Tone City Car Horn SFX ([H] key while driving)
  playHorn() {
    this.playTone(415, 0.26, 'sawtooth', 0.08);
    this.playTone(523, 0.26, 'sawtooth', 0.07);
  }

  // Soft Footstep / Jump Landing SFX
  playJump() {
    this.playTone(210, 0.11, 'sine', 0.06);
    setTimeout(() => this.playTone(310, 0.1, 'sine', 0.05), 60);
  }

  playEmergencyAlarm() {
    if (!this.sfxEnabled || this.volume <= 0.01) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        const start = now + i * 0.48;
        osc.frequency.setValueAtTime(520, start);
        osc.frequency.linearRampToValueAtTime(860, start + 0.22);
        osc.frequency.linearRampToValueAtTime(520, start + 0.42);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.14 * this.volume, start + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.44);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.45);
      }
    } catch {
      // ignore
    }
  }

  pickVietnameseVoice(pitch = 1.0) {
    if (!this.voices.length && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.voices = window.speechSynthesis.getVoices() || [];
    }
    const viVoices = this.voices.filter(
      (v) => v.lang && v.lang.toLowerCase().startsWith('vi')
    );
    if (viVoices.length === 0) return null;
    if (viVoices.length === 1) return viVoices[0];
    // Differentiate male/deeper vs lighter role voices when multiple vi-VN voices exist
    const idx = pitch < 0.95 ? 0 : 1;
    return viVoices[idx % viVoices.length];
  }

  stopAll() {
    this.queue = [];
    this.isSpeaking = false;
    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.currentSubtitle = null;
    this.emit();
  }

  speak({
    speaker = 'Trợ lý AI DUY QUANG BANK',
    role = 'Hệ thống AI',
    employeeId = null,
    text = '',
    pitch = 1.0,
    rate = 1.0,
    accent = '#38bdf8',
    priority = false,
    onStart = null,
    onEnd = null,
  }) {
    if (!text) {
      if (onEnd) onEnd();
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const item = {
        speaker,
        role,
        employeeId,
        text,
        pitch,
        rate,
        accent,
        onStart,
        onEnd: () => {
          if (onEnd) onEnd();
          resolve();
        },
      };
      if (priority) {
        this.stopAll();
      }
      this.queue.push(item);
      if (!this.isSpeaking) {
        this._processNext();
      }
    });
  }

  _processNext() {
    if (this.queue.length === 0) {
      this.isSpeaking = false;
      this.currentSubtitle = null;
      this.emit();
      return;
    }

    const item = this.queue.shift();
    this.isSpeaking = true;
    this.currentSubtitle = {
      speaker: item.speaker,
      role: item.role,
      employeeId: item.employeeId,
      text: item.text,
      accent: item.accent,
      active: true,
    };
    this.emit();
    if (item.onStart) item.onStart();

    const estimatedMs = Math.max(2400, Math.min(9500, item.text.length * 64));
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (this.fallbackTimer) {
        clearTimeout(this.fallbackTimer);
        this.fallbackTimer = null;
      }
      item.onEnd();
      setTimeout(() => this._processNext(), 240);
    };

    // Always set a safety timer so meetings/workflows never stall even if browser TTS hangs
    this.fallbackTimer = setTimeout(finish, estimatedMs + 2800);

    const canSpeak =
      this.enabled &&
      this.volume > 0.01 &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window;

    if (!canSpeak) {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = setTimeout(finish, Math.min(estimatedMs, 3800));
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(item.text);
      utter.lang = 'vi-VN';
      const voice = this.pickVietnameseVoice(item.pitch);
      if (voice) utter.voice = voice;
      utter.pitch = Math.max(0.6, Math.min(1.5, item.pitch || 1.0));
      utter.rate = Math.max(0.75, Math.min(1.3, item.rate || 1.0));
      utter.volume = this.volume;

      utter.onend = finish;
      utter.onerror = () => {
        // Fallback to timed subtitle display if speech engine fails
        clearTimeout(this.fallbackTimer);
        this.fallbackTimer = setTimeout(finish, Math.min(estimatedMs, 3600));
      };
      window.speechSynthesis.speak(utter);
    } catch {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = setTimeout(finish, Math.min(estimatedMs, 3600));
    }
  }
}

export const voiceEngine = new VoiceEngine();
export default voiceEngine;
