import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const voPath = path.resolve('public/audio/voiceover.mp3');

function detectSilences(thresholdDb, minDur) {
  const ffOut = execSync(
    `ffmpeg -i "${voPath}" -af "silencedetect=noise=${thresholdDb}dB:d=${minDur}" -f null - 2>&1`,
    { encoding: 'utf8' }
  );
  const silences = [];
  let curStart = null;
  for (const line of ffOut.split('\n')) {
    const mStart = line.match(/silence_start:\s*([0-9.]+)/);
    const mEnd = line.match(/silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/);
    if (mStart) curStart = parseFloat(mStart[1]);
    if (mEnd) {
      silences.push({
        startInSeconds: curStart ?? 0,
        endInSeconds: parseFloat(mEnd[1]),
        durationInSeconds: parseFloat(mEnd[2]),
      });
      curStart = null;
    }
  }
  return silences;
}

function getDuration() {
  const out = execSync(
    `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${voPath}"`,
    { encoding: 'utf8' }
  );
  return parseFloat(out.trim());
}

function getRmsEnvelope(stepSec = 0.02) {
  // Decode to 16kHz mono signed 16-bit PCM in memory
  const buf = execSync(
    `ffmpeg -i "${voPath}" -f s16le -ac 1 -ar 16000 -v error -`,
    { maxBuffer: 50 * 1024 * 1024 }
  );
  const samplesPerStep = Math.floor(16000 * stepSec);
  const totalSamples = Math.floor(buf.length / 2);
  const envelope = [];
  for (let i = 0; i < totalSamples; i += samplesPerStep) {
    let sumSq = 0;
    const end = Math.min(i + samplesPerStep, totalSamples);
    const count = end - i;
    for (let j = i; j < end; j++) {
      const sample = buf.readInt16LE(j * 2) / 32768;
      sumSq += sample * sample;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, count));
    envelope.push(Number(rms.toFixed(4)));
  }
  return envelope;
}

const durationInSeconds = getDuration();
const silentParts35 = detectSilences(-35, 0.35);
const silentParts22 = detectSilences(-35, 0.22);
const rmsEnvelope50Hz = getRmsEnvelope(0.02); // 50Hz (20ms) RMS envelope

console.log('Duration (s):', durationInSeconds);
console.log('Silences (-35dB, >=0.35s):', JSON.stringify(silentParts35, null, 2));
console.log('Silences (-35dB, >=0.22s):', JSON.stringify(silentParts22, null, 2));
console.log('RMS envelope frames (20ms):', rmsEnvelope50Hz.length);

fs.mkdirSync('src/data', { recursive: true });
fs.writeFileSync(
  'src/data/audio-analysis.json',
  JSON.stringify(
    {
      durationInSeconds,
      silentParts35,
      silentParts22,
      rmsStepSeconds: 0.02,
      rmsEnvelope50Hz,
    },
    null,
    2
  )
);
