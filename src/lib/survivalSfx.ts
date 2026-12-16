// Sound effects and background music for the Seoul survival game, synthesised with the Web Audio API
// (no audio files; the three tunes are original). Every sound follows a tap, so browsers allow it.
// The mute choice covers both and is remembered per browser.

const KEY = 'seoul-survival-muted';
let ctx: AudioContext | null = null;
let muted = false;
try {
  muted = typeof window !== 'undefined' && window.localStorage.getItem(KEY) === '1';
} catch {}

export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  try {
    window.localStorage.setItem(KEY, m ? '1' : '0');
  } catch {}
  if (m) stopLoop();
  else if (track) bgm.play(track, true);
}

function audio() {
  if (muted || typeof window === 'undefined') return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** One note: frequency (Hz) sliding to `to`, starting `at` seconds from now. */
function note(
  freq: number,
  dur: number,
  { type = 'sine', vol = 0.12, at = 0, to, start, out }: { type?: OscillatorType; vol?: number; at?: number; to?: number; start?: number; out?: AudioNode } = {},
) {
  const a = audio();
  if (!a) return;
  const t = (start ?? a.currentTime) + at;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(out ?? a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  /** A kiosk / phone button press. */
  tap: () => note(880, 0.06, { type: 'square', vol: 0.05 }),
  /** Right answer: a bright rising arpeggio. */
  good: () => [523, 659, 784, 1047].forEach((f, i) => note(f, 0.16, { type: 'triangle', at: i * 0.07 })),
  /** Wrong answer or wrong button: a low buzz. */
  bad: () => note(196, 0.28, { type: 'sawtooth', vol: 0.07, to: 110 }),
  /** Last seconds of a timer. */
  tick: () => note(1320, 0.04, { type: 'square', vol: 0.04 }),
  /** Phone finds a network. */
  connect: () => note(600, 0.25, { type: 'sine', to: 1400 }),
  /** Signal lost. */
  drop: () => note(900, 0.4, { type: 'sine', to: 200, vol: 0.08 }),
  /** Card goes into the kiosk slot. */
  card: () => note(300, 0.12, { type: 'triangle', to: 180, vol: 0.1 }),
  /** Kiosk "ding-dong" when payment completes. */
  paid: () => {
    note(1319, 0.35, { type: 'sine', vol: 0.12 });
    note(1047, 0.5, { type: 'sine', vol: 0.12, at: 0.28 });
  },
  /** Walking to the next stop. */
  whoosh: () => note(300, 0.35, { type: 'sine', to: 900, vol: 0.05 }),
  /** Ending fanfare; a shorter one for low grades. */
  fanfare: (big: boolean) =>
    (big ? [523, 659, 784, 1047, 784, 1047] : [392, 523, 659]).forEach((f, i) => note(f, 0.22, { type: 'triangle', at: i * 0.12, vol: 0.1 })),
};

// ---------- Background music: three short looping chiptune tunes ----------

export type TrackId = 'night' | 'day' | 'hongdae';

const NOTE: Record<string, number> = {};
['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].forEach((n, i) => {
  for (let o = 1; o <= 6; o++) NOTE[`${n}${o}`] = 440 * 2 ** ((i - 9) / 12 + (o - 4));
});

/** One eighth note per entry; '-' holds the previous note, '.' is a rest. */
interface Tune {
  bpm: number;
  lead: string;
  bass: string;
  leadType: OscillatorType;
  hat: boolean;
}

const TUNES: Record<TrackId, Tune> = {
  // Airport and hotel at night: a calm A-minor arpeggio.
  night: {
    bpm: 84,
    leadType: 'triangle',
    hat: false,
    lead: 'A4 C5 E5 C5 A4 C5 E5 G5 G4 C5 E5 C5 G4 C5 D5 E5 F4 A4 C5 A4 F4 A4 C5 D5 E4 G4 B4 G4 E4 G4 B4 D5',
    bass: 'A2 - - - - - - - C3 - - - - - - - F2 - - - - - - - E2 - - - - - - -',
  },
  // Palace, market and subway by day: a bright C-major pentatonic hop.
  day: {
    bpm: 120,
    leadType: 'square',
    hat: true,
    lead: 'E5 G5 A5 G5 E5 D5 C5 D5 E5 G5 A5 C6 A5 G5 E5 - D5 E5 G5 E5 D5 C5 A4 C5 D5 - E5 - C5 - . .',
    bass: 'C3 . C3 . G2 . G2 . A2 . A2 . E2 . E2 . F2 . F2 . C3 . C3 . G2 . G2 . C3 . C3 .',
  },
  // Hongdae at night: a bouncy G-major groove.
  hongdae: {
    bpm: 132,
    leadType: 'square',
    hat: true,
    lead: 'G5 - D5 G5 A5 - G5 E5 D5 - B4 D5 E5 - D5 . G5 - D5 G5 B5 A5 G5 E5 D5 E5 G5 - - - . .',
    bass: 'G2 G3 G2 G3 G2 G3 G2 G3 E2 E3 E2 E3 E2 E3 E2 E3 C2 C3 C2 C3 C2 C3 C2 C3 D2 D3 D2 D3 D2 D3 D2 D3',
  },
};

const MUSIC_VOL = 0.05;
let track: TrackId | null = null;
let loop: ReturnType<typeof setInterval> | null = null;
let step = 0;
let nextTime = 0;
let musicOut: GainNode | null = null;
let noise: AudioBuffer | null = null;

function stopLoop() {
  if (loop) clearInterval(loop);
  loop = null;
}

/** Length in eighths of the note starting at index i ('-' entries extend it). */
const held = (notes: string[], i: number) => {
  let n = 1;
  while (notes[(i + n) % notes.length] === '-' && n < notes.length) n++;
  return n;
};

function playStep(a: AudioContext, tune: Tune, i: number, t: number, eighth: number) {
  const lead = tune.lead.split(' ');
  const bass = tune.bass.split(' ');
  const out = musicOut!;
  const l = lead[i % lead.length];
  if (NOTE[l]) note(NOTE[l], eighth * held(lead, i % lead.length) * 0.9, { type: tune.leadType, vol: 0.5, start: t, out });
  const b = bass[i % bass.length];
  if (NOTE[b]) note(NOTE[b], eighth * held(bass, i % bass.length) * 0.95, { type: 'triangle', vol: 0.8, start: t, out });
  if (tune.hat && i % 2 === 1) {
    noise ??= (() => {
      const buf = a.createBuffer(1, a.sampleRate * 0.05, a.sampleRate);
      const d = buf.getChannelData(0);
      for (let j = 0; j < d.length; j++) d[j] = (Math.random() * 2 - 1) * (1 - j / d.length);
      return buf;
    })();
    const src = a.createBufferSource();
    const g = a.createGain();
    src.buffer = noise;
    g.gain.value = 0.25;
    src.connect(g).connect(out);
    src.start(t);
  }
}

export const bgm = {
  /** Plays a tune on loop; asking for the one already playing changes nothing. */
  play(id: TrackId, force = false) {
    if (track === id && loop && !force) return;
    track = id;
    stopLoop();
    const a = audio();
    if (!a) return;
    if (!musicOut) {
      musicOut = a.createGain();
      musicOut.gain.value = MUSIC_VOL;
      musicOut.connect(a.destination);
    }
    const tune = TUNES[id];
    const eighth = 60 / tune.bpm / 2;
    step = 0;
    nextTime = a.currentTime + 0.1;
    // Schedule a little ahead of the clock so timer jitter never gaps the music.
    loop = setInterval(() => {
      if (document.hidden) return;
      // Back from a hidden tab: carry on from now instead of replaying the missed notes at once.
      if (nextTime < a.currentTime) nextTime = a.currentTime + 0.05;
      while (nextTime < a.currentTime + 0.15) {
        playStep(a, tune, step, nextTime, eighth);
        nextTime += eighth;
        step++;
      }
    }, 25);
  },
  stop() {
    track = null;
    stopLoop();
  },
};
