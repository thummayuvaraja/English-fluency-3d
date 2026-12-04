import fs from 'node:fs';
import path from 'node:path';

const FPS = 60;
const analysis = JSON.parse(fs.readFileSync('src/data/audio-analysis.json', 'utf8'));
const { durationInSeconds, silentParts35, rmsStepSeconds, rmsEnvelope50Hz } = analysis;

// Build 12 audible segments from silentParts35, keeping 0.05s padding on each side
// (which creates a crisp ~0.10s breath gap instead of 0.37-0.48s dead air)
const PAD = 0.05;
const rawSegments = [];
let cursor = 0;
for (const s of silentParts35) {
  const segStart = Math.max(0, cursor === 0 ? 0 : cursor - PAD);
  const segEnd = Math.min(durationInSeconds, s.startInSeconds + PAD);
  if (segEnd > segStart + 0.1) {
    rawSegments.push({ srcStart: segStart, srcEnd: segEnd });
  }
  cursor = s.endInSeconds;
}
// Final segment (trim trailing silence after 38.72s)
const lastStart = Math.max(0, cursor - PAD);
const lastEnd = Math.min(durationInSeconds, 38.78);
if (lastEnd > lastStart + 0.1) {
  rawSegments.push({ srcStart: lastStart, srcEnd: lastEnd });
}

const segmentScripts = [
  'Want to improve your spoken English in the next 30 days? Do these two things,',
  'and watch yourself become 10x better.',
  'First, role-play real-world conversations',
  'with AI— like ChatGPT or Gemini.',
  'It trains your brain to think in English,',
  'and once you think in English, you automatically become fluent in English.',
  'Second, do shadowing.',
  'Pick one video a day from an English creator on YouTube.',
  'Repeat every line right after them,',
  'sentence by sentence.',
  'When it ends, retell the whole thing from memory and record yourself.',
  'That builds your vocabulary and sharpens your enunciation fast.',
];

function countSyllables(word) {
  const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!clean) return 1;
  if (clean === '10x') return 2;
  if (clean === 'ai') return 2;
  if (clean === 'chatgpt') return 3;
  if (clean === 'gemini') return 3;
  if (clean === 'youtube') return 2;
  const groups = clean.match(/[aeiouy]+/g);
  return Math.max(1, groups ? groups.length : 1);
}

// Align words inside a segment using active RMS energy windows
function alignWordsInSegment(words, srcStart, srcEnd, destStartFrame, destDurFrames) {
  const startIdx = Math.floor(srcStart / rmsStepSeconds);
  const endIdx = Math.min(rmsEnvelope50Hz.length - 1, Math.ceil(srcEnd / rmsStepSeconds));
  const envSlice = rmsEnvelope50Hz.slice(startIdx, endIdx + 1);

  // Compute cumulative active energy (thresholded so internal micro-pauses don't stretch words)
  const weights = envSlice.map((v) => (v > 0.012 ? Math.pow(v, 0.5) : 0.05));
  const totalEnergy = weights.reduce((a, b) => a + b, 0);

  const wordSyllables = words.map((w) => countSyllables(w));
  const totalSyllables = wordSyllables.reduce((a, b) => a + b, 0);

  // Map cumulative syllable fraction to cumulative energy fraction
  const result = [];
  let cumSyl = 0;
  for (let i = 0; i < words.length; i++) {
    const startFracTarget = cumSyl / totalSyllables;
    cumSyl += wordSyllables[i];
    const endFracTarget = cumSyl / totalSyllables;

    const findTimeFrac = (targetFrac) => {
      const targetE = targetFrac * totalEnergy;
      let acc = 0;
      for (let k = 0; k < weights.length; k++) {
        acc += weights[k];
        if (acc >= targetE) {
          return k / Math.max(1, weights.length - 1);
        }
      }
      return 1;
    };

    const t0 = findTimeFrac(startFracTarget);
    const t1 = findTimeFrac(endFracTarget);
    const startFrame = destStartFrame + Math.round(t0 * destDurFrames);
    const endFrame = Math.max(
      startFrame + 6,
      destStartFrame + Math.round(t1 * destDurFrames)
    );
    result.push({
      word: words[i],
      startFrame,
      endFrame,
    });
  }
  return result;
}

let destCursorFrame = 0;
const segments = rawSegments.map((seg, idx) => {
  const durSec = seg.srcEnd - seg.srcStart;
  const durationInFrames = Math.round(durSec * FPS);
  const startFrom = Math.round(seg.srcStart * FPS);
  const endAt = Math.round(seg.srcEnd * FPS);
  const text = segmentScripts[idx] || '';
  const words = text.split(/\s+/).filter(Boolean);
  const alignedWords = alignWordsInSegment(
    words,
    seg.srcStart,
    seg.srcEnd,
    destCursorFrame,
    durationInFrames
  );

  const out = {
    id: idx + 1,
    srcStartSec: Number(seg.srcStart.toFixed(3)),
    srcEndSec: Number(seg.srcEnd.toFixed(3)),
    startFrom,
    endAt,
    destStartFrame: destCursorFrame,
    durationInFrames,
    text,
    words: alignedWords,
  };
  destCursorFrame += durationInFrames;
  return out;
});

const totalFrames = destCursorFrame + 30; // +0.5s clean outro tail
const timeline = {
  fps: FPS,
  width: 1080,
  height: 1920,
  totalFrames,
  totalDurationSec: Number((totalFrames / FPS).toFixed(2)),
  segments,
};

fs.writeFileSync('src/data/timeline.json', JSON.stringify(timeline, null, 2));
console.log(
  `Generated src/data/timeline.json: ${segments.length} segments, ${totalFrames} frames (${timeline.totalDurationSec}s @ ${FPS}fps)`
);

// --- Procedural Studio WAV SFX Synthesis (48kHz 16-bit mono) ---
function writeWav(filename, samples, sampleRate = 48000) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM
  buffer.writeUInt16LE(1, 20); // Mono
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join('public/sfx', filename), buffer);
}

const SR = 48000;

// 1. whoosh.wav (0.45s filtered noise sweep + subtle airy sub)
{
  const N = Math.floor(SR * 0.45);
  const out = new Float32Array(N);
  let lp = 0;
  let hpPrev = 0;
  let hpOut = 0;
  for (let i = 0; i < N; i++) {
    const t = i / N;
    const env = Math.sin(Math.PI * t) ** 1.6;
    const noise = Math.random() * 2 - 1;
    // Bandpass-like sweep
    const cutoff = 0.03 + 0.25 * Math.sin(Math.PI * t);
    lp = lp + cutoff * (noise - lp);
    hpOut = 0.92 * (hpOut + lp - hpPrev);
    hpPrev = lp;
    const body = Math.sin(2 * Math.PI * (90 + 180 * t) * (i / SR)) * 0.15;
    out[i] = (hpOut * 1.8 + body) * env * 0.65;
  }
  writeWav('whoosh.wav', out, SR);
}

// 2. sub-impact.wav (0.55s punchy 120Hz -> 38Hz drop + crisp click)
{
  const N = Math.floor(SR * 0.55);
  const out = new Float32Array(N);
  let phase = 0;
  for (let i = 0; i < N; i++) {
    const sec = i / SR;
    const freq = 38 + 110 * Math.exp(-sec * 18);
    phase += (2 * Math.PI * freq) / SR;
    const env = Math.exp(-sec * 6.5) * Math.min(1, sec / 0.004);
    const transient = sec < 0.015 ? (Math.random() * 2 - 1) * Math.exp(-sec * 250) * 0.35 : 0;
    out[i] = (Math.sin(phase) * env * 0.85 + transient) * 0.8;
  }
  writeWav('sub-impact.wav', out, SR);
}

// 3. glass-shimmer.wav (0.85s crystalline harmonic chord shimmer)
{
  const N = Math.floor(SR * 0.85);
  const out = new Float32Array(N);
  const freqs = [1046.5, 1318.5, 1567.98, 2093.0, 2637.02]; // C6 major7 shimmer
  for (let i = 0; i < N; i++) {
    const sec = i / SR;
    const env = Math.exp(-sec * 4.2) * Math.min(1, sec / 0.012);
    let sum = 0;
    for (let f = 0; f < freqs.length; f++) {
      const detune = 1 + 0.0015 * Math.sin(sec * (3 + f));
      sum += Math.sin(2 * Math.PI * freqs[f] * detune * sec) / (f + 1.2);
    }
    out[i] = sum * env * 0.35;
  }
  writeWav('glass-shimmer.wav', out, SR);
}

// 4. pop-click.wav (0.09s crisp tactile UI/kinetic pop)
{
  const N = Math.floor(SR * 0.09);
  const out = new Float32Array(N);
  let phase = 0;
  for (let i = 0; i < N; i++) {
    const sec = i / SR;
    const freq = 320 + 680 * Math.exp(-sec * 95);
    phase += (2 * Math.PI * freq) / SR;
    const env = Math.exp(-sec * 55) * Math.min(1, sec / 0.0015);
    out[i] = Math.sin(phase) * env * 0.6;
  }
  writeWav('pop-click.wav', out, SR);
}

// 5. riser.wav (1.1s tension-building pitch + filtered noise swell for hook & beat transitions)
{
  const N = Math.floor(SR * 1.1);
  const out = new Float32Array(N);
  let phase = 0;
  let lp = 0;
  for (let i = 0; i < N; i++) {
    const t = i / N;
    const env = Math.pow(t, 2.2) * (1 - Math.max(0, (t - 0.94) / 0.06));
    const freq = 110 * Math.pow(4, t);
    phase += (2 * Math.PI * freq) / SR;
    const noise = Math.random() * 2 - 1;
    lp = lp + (0.02 + 0.35 * t) * (noise - lp);
    out[i] = (Math.sin(phase) * 0.35 + lp * 0.85) * env * 0.55;
  }
  writeWav('riser.wav', out, SR);
}

console.log('Synthesized 5 WAV SFX in public/sfx/: whoosh.wav, sub-impact.wav, glass-shimmer.wav, pop-click.wav, riser.wav');
