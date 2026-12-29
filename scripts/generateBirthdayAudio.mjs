// Real PCM WAV Music Synthesizer for ĐẠI TIỆC SINH NHẬT 3D – THẦY LÊ TRUNG HIẾU
// Generates 5 real, warm, musical, license-free .wav files into public/audio/birthday/
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUT_DIR = path.join(__dirname, '..', 'public', 'audio', 'birthday');

const SAMPLE_RATE = 22050;

// Musical pitch frequency helper (MIDI note -> Hz)
function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// Warm grand piano additive note
function addPianoNote(buf, startSec, durSec, midi, amp = 0.22) {
  const f = midiToFreq(midi);
  const s0 = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const len = Math.floor((durSec + 0.35) * SAMPLE_RATE);
  for (let i = 0; i < len && s0 + i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.012);
    const decay = Math.exp(-t * (2.2 / Math.max(0.45, durSec)));
    const release = t > durSec ? Math.exp(-(t - durSec) * 9.0) : 1.0;
    const env = attack * decay * release;
    const sig =
      Math.sin(2 * Math.PI * f * t) * 0.62 +
      Math.sin(2 * Math.PI * f * 2 * t) * 0.24 * Math.exp(-t * 3.5) +
      Math.sin(2 * Math.PI * f * 3 * t) * 0.1 * Math.exp(-t * 6.0) +
      Math.sin(2 * Math.PI * f * 4 * t) * 0.04 * Math.exp(-t * 9.0);
    buf[s0 + i] += sig * env * amp;
  }
}

// Sparkling music-box / glockenspiel chime bell
function addBellNote(buf, startSec, durSec, midi, amp = 0.16) {
  const f = midiToFreq(midi);
  const s0 = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const len = Math.floor((durSec + 0.5) * SAMPLE_RATE);
  for (let i = 0; i < len && s0 + i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.005) * Math.exp(-t * 3.8);
    const sig =
      Math.sin(2 * Math.PI * f * t) * 0.72 +
      Math.sin(2 * Math.PI * f * 2.0 * t) * 0.18 * Math.exp(-t * 5) +
      Math.sin(2 * Math.PI * f * 4.02 * t) * 0.1 * Math.exp(-t * 8);
    buf[s0 + i] += sig * env * amp;
  }
}

// Lush warm orchestral strings pad chord
function addStringChord(buf, startSec, durSec, midis, amp = 0.09) {
  const s0 = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const len = Math.floor((durSec + 0.45) * SAMPLE_RATE);
  const freqs = midis.map(midiToFreq);
  for (let i = 0; i < len && s0 + i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.32);
    const release = t > durSec ? Math.exp(-(t - durSec) * 4.2) : 1.0;
    const env = attack * release;
    const vib = 1 + 0.0035 * Math.sin(2 * Math.PI * 5.2 * t);
    let s = 0;
    for (let k = 0; k < freqs.length; k++) {
      const f = freqs[k] * vib;
      s +=
        Math.sin(2 * Math.PI * f * t) * 0.65 +
        Math.sin(2 * Math.PI * f * 2 * t) * 0.22 +
        Math.sin(2 * Math.PI * f * 3 * t) * 0.08;
    }
    buf[s0 + i] += (s / freqs.length) * env * amp;
  }
}

// Noble warm ceremonial brass fanfare tone
function addBrassNote(buf, startSec, durSec, midi, amp = 0.17) {
  const f = midiToFreq(midi);
  const s0 = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const len = Math.floor((durSec + 0.2) * SAMPLE_RATE);
  for (let i = 0; i < len && s0 + i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.07);
    const release = t > durSec ? Math.exp(-(t - durSec) * 10) : 1.0;
    const bright = 0.65 + 0.35 * Math.min(1, t / 0.18);
    const sig =
      Math.sin(2 * Math.PI * f * t) * 0.52 +
      Math.sin(2 * Math.PI * f * 2 * t) * 0.26 * bright +
      Math.sin(2 * Math.PI * f * 3 * t) * 0.14 * bright +
      Math.sin(2 * Math.PI * f * 4 * t) * 0.08 * bright;
    buf[s0 + i] += sig * attack * release * amp;
  }
}

// Stadium drum stomp / bass thump
function addKickDrum(buf, startSec, amp = 0.3) {
  const s0 = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const len = Math.floor(0.24 * SAMPLE_RATE);
  for (let i = 0; i < len && s0 + i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    const f = 135 * Math.exp(-t * 18) + 46;
    const env = Math.exp(-t * 14);
    buf[s0 + i] += Math.sin(2 * Math.PI * f * t) * env * amp;
  }
}

// Rhythmic stadium crowd clap
function addClap(buf, startSec, amp = 0.16) {
  const s0 = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const len = Math.floor(0.14 * SAMPLE_RATE);
  let seed = (s0 * 2654435761) >>> 0;
  for (let i = 0; i < len && s0 + i < buf.length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const n = (seed / 0xffffffff) * 2 - 1;
    const t = i / SAMPLE_RATE;
    const burst = t < 0.03 ? Math.sin(t * 260) * 0.5 + 0.6 : 1;
    const env = Math.exp(-t * 24) * burst;
    buf[s0 + i] += n * env * amp;
  }
}

// Warm filtered stadium crowd cheering roar bed
function addCrowdCheerBed(buf, totalSec, amp = 0.08) {
  let seed = 19990526;
  let lp1 = 0;
  let lp2 = 0;
  for (let i = 0; i < buf.length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;
    // Band-shaped warm stadium roar (~350Hz..1800Hz)
    lp1 += 0.24 * (white - lp1);
    lp2 += 0.04 * (lp1 - lp2);
    const band = lp1 - lp2;
    const t = i / SAMPLE_RATE;
    const swell = 0.65 + 0.35 * Math.sin(2 * Math.PI * 0.15 * t) + 0.18 * Math.sin(2 * Math.PI * 0.42 * t);
    const fade = Math.min(1, t / 1.5) * Math.min(1, (totalSec - t) / 1.5);
    buf[i] += band * swell * fade * amp;
  }
}

function writeWavFile(filename, floatBuf) {
  // Soft limiter + normalization to -1.5 dBFS
  let peak = 0.001;
  for (let i = 0; i < floatBuf.length; i++) {
    const a = Math.abs(floatBuf[i]);
    if (a > peak) peak = a;
  }
  const scale = 0.84 / peak;
  const numSamples = floatBuf.length;
  const dataSize = numSamples * 2;
  const out = Buffer.alloc(44 + dataSize);

  out.write('RIFF', 0);
  out.writeUInt32LE(36 + dataSize, 4);
  out.write('WAVE', 8);
  out.write('fmt ', 12);
  out.writeUInt32LE(16, 16); // PCM chunk size
  out.writeUInt16LE(1, 20);  // PCM format
  out.writeUInt16LE(1, 22);  // Mono (clean, crisp & compact)
  out.writeUInt32LE(SAMPLE_RATE, 24);
  out.writeUInt32LE(SAMPLE_RATE * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write('data', 36);
  out.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const v = Math.tanh(floatBuf[i] * scale * 1.15);
    const s = Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
    out.writeInt16LE(s, 44 + i * 2);
  }

  const fullPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(fullPath, out);
  console.log(`Generated ${filename} (${(out.length / 1024).toFixed(1)} KB, ${(numSamples / SAMPLE_RATE).toFixed(1)}s)`);
}

// ============================================================================
// TRACK 1: NHẠC ĐÓN KHÁCH SANG TRỌNG (36s Loopable Luxury Gala Piano & Strings)
// ============================================================================
function buildWelcomeGala() {
  const dur = 36;
  const buf = new Float32Array(dur * SAMPLE_RATE);
  const chords = [
    { bass: 48, notes: [60, 64, 67, 71] }, // Cmaj7
    { bass: 45, notes: [57, 60, 64, 67] }, // Am7
    { bass: 41, notes: [57, 60, 65, 69] }, // Fmaj7
    { bass: 43, notes: [59, 62, 67, 71] }, // G6
  ];
  const mel = [76, 79, 83, 79, 76, 74, 72, 74, 76, 79, 81, 79, 74, 76, 79, 74];
  const barLen = 2.25;
  for (let bar = 0; bar < 16; bar++) {
    const ch = chords[bar % 4];
    const t0 = bar * barLen;
    addStringChord(buf, t0, barLen - 0.1, ch.notes, 0.12);
    addPianoNote(buf, t0, 1.8, ch.bass, 0.24);
    // Flowing gala arpeggio
    ch.notes.forEach((n, idx) => {
      addPianoNote(buf, t0 + idx * 0.48, 0.75, n, 0.15);
    });
    // Sparkling high chime melody
    const mNote = mel[bar % mel.length];
    addBellNote(buf, t0 + 0.24, 0.9, mNote, 0.13);
    addBellNote(buf, t0 + 1.2, 0.85, mNote + (bar % 2 === 0 ? 4 : -2), 0.11);
  }
  writeWavFile('01_welcome_gala.wav', buf);
}

// ============================================================================
// TRACK 2: HAPPY BIRTHDAY TO YOU (32s Authentic Joyful F-Major Orchestra & Bells)
// ============================================================================
function buildHappyBirthday() {
  const dur = 32;
  const buf = new Float32Array(dur * SAMPLE_RATE);
  const beat = 0.48; // joyful festive waltz tempo (125 BPM)

  // Classic Happy Birthday melody in F Major (C4=60, D4=62, E4=64, F4=65, G4=67, A4=69, Bb4=70, C5=72, D5=74, F5=77)
  const melody = [
    // Phrase 1: Happy Birthday to You (C C D C F E)
    [60, 0.75], [60, 0.25], [62, 1.0], [60, 1.0], [65, 1.0], [64, 2.0],
    // Phrase 2: Happy Birthday to You (C C D C G F)
    [60, 0.75], [60, 0.25], [62, 1.0], [60, 1.0], [67, 1.0], [65, 2.0],
    // Phrase 3: Happy Birthday Dear Thầy Hiếu (C C C5 A F E D)
    [60, 0.75], [60, 0.25], [72, 1.0], [69, 1.0], [65, 1.0], [64, 1.0], [62, 1.8],
    // Phrase 4: Happy Birthday to You! (Bb Bb A F G F)
    [70, 0.75], [70, 0.25], [69, 1.0], [65, 1.0], [67, 1.0], [65, 2.5],
  ];

  // Accompanying waltz chord progression per phrase
  const phraseChords = [
    { at: 1.0, dur: 3.0, bass: 41, chord: [53, 57, 60] }, // F
    { at: 4.0, dur: 2.0, bass: 48, chord: [55, 60, 64] }, // C7
    { at: 7.0, dur: 3.0, bass: 48, chord: [55, 60, 64] }, // C
    { at: 10.0, dur: 2.0, bass: 41, chord: [53, 57, 60] }, // F
    { at: 13.0, dur: 3.0, bass: 41, chord: [53, 57, 60] }, // F
    { at: 16.0, dur: 2.8, bass: 46, chord: [58, 62, 65] }, // Bb
    { at: 19.8, dur: 2.0, bass: 41, chord: [53, 57, 60] }, // F
    { at: 21.8, dur: 1.0, bass: 48, chord: [55, 60, 64] }, // C
    { at: 22.8, dur: 3.2, bass: 41, chord: [53, 57, 60, 65] }, // F final
  ];

  // Play 2 joyful verses back-to-back (Verse 1: Piano + Music Box; Verse 2: Full Gala Orchestra + Octave Bells!)
  [0.6, 15.6].forEach((offsetSec, verse) => {
    let cursor = 0;
    for (const [midi, beats] of melody) {
      const t = offsetSec + cursor * beat;
      const d = beats * beat;
      addPianoNote(buf, t, d, midi, 0.25);
      addBellNote(buf, t, d * 0.9, midi + 12, verse === 1 ? 0.2 : 0.14);
      if (verse === 1) {
        addBrassNote(buf, t, d * 0.85, midi, 0.08);
      }
      cursor += beats;
    }
    for (const c of phraseChords) {
      const t = offsetSec + c.at * beat;
      const d = c.dur * beat;
      addStringChord(buf, t, d, c.chord, verse === 1 ? 0.14 : 0.09);
      addPianoNote(buf, t, Math.min(1.1, d), c.bass, 0.22);
      // Light waltz 2-3 piano chord pulse
      if (c.dur >= 2.5) {
        c.chord.forEach((cn) => {
          addPianoNote(buf, t + beat, 0.35, cn, 0.09);
          addPianoNote(buf, t + beat * 2, 0.35, cn, 0.08);
        });
      }
    }
  });

  // Grand sparkling final Fmaj9 celebration chord!
  [41, 53, 57, 60, 65, 69, 72, 77].forEach((n, i) => {
    addBellNote(buf, 29.0 + i * 0.09, 2.4, n, 0.14);
  });
  addStringChord(buf, 28.8, 2.8, [53, 57, 60, 65, 69], 0.16);
  writeWavFile('02_happy_birthday.wav', buf);
}

// ============================================================================
// TRACK 3: NHẠC VINH DANH CỔ ĐÔNG DANH DỰ (34s Noble Ceremonial Fanfare)
// ============================================================================
function buildHonoraryFanfare() {
  const dur = 34;
  const buf = new Float32Array(dur * SAMPLE_RATE);
  const fanfare = [
    // Noble ceremonial brass + strings theme in D Major
    { t: 0.4, d: 3.2, bass: 38, chord: [50, 54, 57, 62], lead: [62, 66, 69, 74] }, // D
    { t: 3.8, d: 3.2, bass: 45, chord: [57, 61, 64, 69], lead: [73, 69, 71, 73] }, // A
    { t: 7.2, d: 3.2, bass: 47, chord: [54, 59, 62, 66], lead: [74, 71, 69, 66] }, // Bm
    { t: 10.6, d: 3.2, bass: 43, chord: [55, 59, 62, 67], lead: [67, 71, 74, 78] }, // G
    { t: 14.0, d: 3.2, bass: 38, chord: [50, 54, 57, 62], lead: [74, 76, 78, 81] }, // D
    { t: 17.4, d: 3.2, bass: 43, chord: [55, 59, 62, 67], lead: [79, 78, 74, 71] }, // G
    { t: 20.8, d: 3.2, bass: 45, chord: [57, 61, 64, 69], lead: [73, 74, 76, 73] }, // A7
    { t: 24.2, d: 4.0, bass: 38, chord: [50, 54, 57, 62, 66], lead: [74, 78, 81, 86] }, // Triumphant D
    { t: 28.5, d: 4.8, bass: 38, chord: [50, 54, 57, 62, 69], lead: [86, 81, 78, 74] }, // Warm sustain
  ];
  fanfare.forEach((sec) => {
    addStringChord(buf, sec.t, sec.d, sec.chord, 0.16);
    addPianoNote(buf, sec.t, sec.d, sec.bass, 0.24);
    addBrassNote(buf, sec.t, sec.d * 0.85, sec.chord[0] + 12, 0.11);
    sec.lead.forEach((ln, idx) => {
      const lt = sec.t + idx * (sec.d / 4.2);
      addBrassNote(buf, lt, 0.72, ln, 0.14);
      addBellNote(buf, lt + 0.04, 0.8, ln, 0.1);
    });
  });
  writeWavFile('03_honorary_fanfare.wav', buf);
}

// ============================================================================
// TRACK 4: KHÔNG KHÍ MANCHESTER UNITED / OLD TRAFFORD (34s Anthem + Stadium Cheer)
// ============================================================================
function buildManchesterUnitedAnthem() {
  const dur = 34;
  const buf = new Float32Array(dur * SAMPLE_RATE);

  // Authentic warm Old Trafford crowd roaring & chanting ambience!
  addCrowdCheerBed(buf, dur, 0.18);

  const beat = 0.5; // 120 BPM driving stadium stomp-stomp-clap rhythm!
  const totalBeats = Math.floor((dur - 1.5) / beat);

  // Stadium Drum Stomp-Stomp-Clap Anthem Beat
  for (let b = 0; b < totalBeats; b++) {
    const t = 0.5 + b * beat;
    const mod = b % 4;
    if (mod === 0) {
      addKickDrum(buf, t, 0.34);
      addKickDrum(buf, t + beat * 0.5, 0.28);
    } else if (mod === 1) {
      addClap(buf, t, 0.2);
    } else if (mod === 2) {
      addKickDrum(buf, t, 0.34);
      addKickDrum(buf, t + beat * 0.5, 0.26);
    } else {
      addClap(buf, t, 0.22);
      addClap(buf, t + beat * 0.5, 0.12);
    }
  }

  // Triumphant Original Football Stadium Brass Anthem (G Major -> C -> D -> G)
  const anthemBars = [
    { bass: 43, chord: [55, 59, 62], riff: [[67, 0], [71, 1], [74, 2], [74, 2.5], [71, 3]] },
    { bass: 48, chord: [60, 64, 67], riff: [[72, 0], [76, 1], [79, 2], [76, 3]] },
    { bass: 50, chord: [62, 66, 69], riff: [[74, 0], [78, 1], [81, 2], [78, 3]] },
    { bass: 43, chord: [55, 59, 62, 67], riff: [[79, 0], [79, 1], [74, 2], [79, 3]] },
  ];
  for (let bar = 0; bar < 16; bar++) {
    const ab = anthemBars[bar % 4];
    const t0 = 0.5 + bar * 4 * beat;
    addStringChord(buf, t0, 4 * beat, ab.chord, 0.12);
    addBrassNote(buf, t0, 3.6 * beat, ab.bass + 12, 0.14);
    ab.riff.forEach(([note, off]) => {
      addBrassNote(buf, t0 + off * beat, 0.44, note, 0.18);
    });
  }
  writeWavFile('04_manchester_united.wav', buf);
}

// ============================================================================
// TRACK 5: NHẠC KẾT THÚC ẤM ÁP – TRI ÂN THẦY HIẾU (34s Heartfelt Piano Finale)
// ============================================================================
function buildWarmFinale() {
  const dur = 34;
  const buf = new Float32Array(dur * SAMPLE_RATE);
  const prog = [
    { bass: 48, chord: [60, 64, 67, 72], mel: [72, 76, 79, 84] }, // C
    { bass: 43, chord: [59, 62, 67, 71], mel: [83, 79, 76, 74] }, // G
    { bass: 45, chord: [57, 60, 64, 69], mel: [76, 79, 81, 79] }, // Am
    { bass: 41, chord: [57, 60, 65, 69], mel: [77, 76, 72, 74] }, // F
  ];
  const barLen = 2.6;
  for (let bar = 0; bar < 12; bar++) {
    const p = prog[bar % 4];
    const t0 = 0.4 + bar * barLen;
    addStringChord(buf, t0, barLen - 0.1, p.chord, 0.14);
    addPianoNote(buf, t0, 2.2, p.bass, 0.22);
    p.chord.forEach((cn, i) => addPianoNote(buf, t0 + i * 0.55, 0.85, cn, 0.13));
    p.mel.forEach((mn, i) => {
      addPianoNote(buf, t0 + i * 0.62, 0.78, mn, 0.18);
      if (i % 2 === 0) addBellNote(buf, t0 + i * 0.62, 1.1, mn, 0.1);
    });
  }
  // Warm resolving Cmaj9 final chord
  addStringChord(buf, 31.4, 2.4, [48, 60, 64, 67, 71, 74], 0.18);
  [60, 64, 67, 72, 76, 79].forEach((n, i) => addBellNote(buf, 31.5 + i * 0.1, 2.2, n, 0.13));
  writeWavFile('05_warm_finale.wav', buf);
}

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}
buildWelcomeGala();
buildHappyBirthday();
buildHonoraryFanfare();
buildManchesterUnitedAnthem();
buildWarmFinale();
console.log('ALL 5 REAL BIRTHDAY AUDIO WAV FILES GENERATED SUCCESSFULLY!');
