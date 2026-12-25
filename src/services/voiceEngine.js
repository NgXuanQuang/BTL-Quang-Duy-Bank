// Vietnamese AI Voice Engine with synchronized subtitles, role-based vocal profiles,
// queue management, and Web Audio alert/chime synthesis.

class VoiceEngine {
  constructor() {
    this.enabled = true;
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
    if (!this.enabled || this.volume <= 0.01) return;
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

  playEmergencyAlarm() {
    if (!this.enabled || this.volume <= 0.01) return;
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
