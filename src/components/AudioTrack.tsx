import React from 'react';
import { Audio, Sequence, interpolate, staticFile } from 'remotion';
import timeline from '../data/timeline.json';
import analysis from '../data/audio-analysis.json';

type Segment = (typeof timeline.segments)[number];

/**
 * Computes deterministic voiceover energy [0..1] at a given destination frame
 * by mapping the frame back to the trimmed source timestamp in audio-analysis.json.
 */
export function getVoiceEnergyAtFrame(frame: number): number {
  const seg = timeline.segments.find(
    (s) => frame >= s.destStartFrame && frame < s.destStartFrame + s.durationInFrames
  );
  if (!seg) return 0;

  const localSec = (frame - seg.destStartFrame) / timeline.fps;
  const srcSec = seg.srcStartSec + localSec;
  const idx = Math.min(
    analysis.rmsEnvelope50Hz.length - 1,
    Math.max(0, Math.round(srcSec / analysis.rmsStepSeconds))
  );
  const raw = analysis.rmsEnvelope50Hz[idx] ?? 0;
  // Normalize typical speech RMS (~0.015..0.18) to [0..1]
  return Math.min(1, Math.max(0, (raw - 0.01) / 0.14));
}

export const AudioTrack: React.FC = () => {
  const sfxCues: Array<{ frame: number; file: string; volume: number }> = [
    // Hook riser + impact
    { frame: 0, file: 'sfx/riser.wav', volume: 0.28 },
    { frame: 2, file: 'sfx/pop-click.wav', volume: 0.35 },
    { frame: (timeline.segments[1]?.destStartFrame ?? 288) + 15, file: 'sfx/sub-impact.wav', volume: 0.42 },
    // Segment 3: First, role-play
    { frame: timeline.segments[2]?.destStartFrame ?? 438, file: 'sfx/whoosh.wav', volume: 0.34 },
    // Segment 4: AI ChatGPT / Gemini prism
    { frame: timeline.segments[3]?.destStartFrame ?? 602, file: 'sfx/glass-shimmer.wav', volume: 0.32 },
    // Segment 5-6: Neural pathways & fluency
    { frame: timeline.segments[4]?.destStartFrame ?? 762, file: 'sfx/whoosh.wav', volume: 0.3 },
    { frame: (timeline.segments[5]?.destStartFrame ?? 884) + 80, file: 'sfx/glass-shimmer.wav', volume: 0.32 },
    // Segment 7: Second, do shadowing
    { frame: Math.max(0, (timeline.segments[6]?.destStartFrame ?? 1112) - 24), file: 'sfx/riser.wav', volume: 0.26 },
    { frame: timeline.segments[6]?.destStartFrame ?? 1112, file: 'sfx/sub-impact.wav', volume: 0.4 },
    // Segment 8: YouTube creator
    { frame: timeline.segments[7]?.destStartFrame ?? 1186, file: 'sfx/pop-click.wav', volume: 0.35 },
    // Segment 9-10: Repeat line by line
    { frame: timeline.segments[8]?.destStartFrame ?? 1360, file: 'sfx/whoosh.wav', volume: 0.3 },
    { frame: timeline.segments[9]?.destStartFrame ?? 1478, file: 'sfx/pop-click.wav', volume: 0.32 },
    // Segment 11: Retell & record
    { frame: timeline.segments[10]?.destStartFrame ?? 1544, file: 'sfx/whoosh.wav', volume: 0.32 },
    // Segment 12: Vocabulary & enunciation finale
    { frame: timeline.segments[11]?.destStartFrame ?? 1798, file: 'sfx/glass-shimmer.wav', volume: 0.36 },
    { frame: (timeline.segments[11]?.destStartFrame ?? 1798) + 180, file: 'sfx/sub-impact.wav', volume: 0.32 },
  ];

  return (
    <>
      {/* Trimmed, high-retention voiceover segments */}
      {timeline.segments.map((seg: Segment) => (
        <Sequence
          key={`vo-${seg.id}`}
          from={seg.destStartFrame}
          durationInFrames={seg.durationInFrames}
        >
          <Audio
            src={staticFile('audio/voiceover.mp3')}
            startFrom={seg.startFrom}
            endAt={seg.endAt}
            volume={1}
          />
        </Sequence>
      ))}

      {/* Dynamically ducked violin instrumental BGM (10-14% base, ducks to ~7.5% under speech) */}
      <Audio
        src={staticFile('audio/bgm.mp3')}
        volume={(f) => {
          const fadeIn = interpolate(f, [0, 30], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const fadeOut = interpolate(
            f,
            [timeline.totalFrames - 45, timeline.totalFrames],
            [1, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          const energy = getVoiceEnergyAtFrame(f);
          const ducked = interpolate(energy, [0, 0.8], [0.135, 0.075], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return ducked * fadeIn * fadeOut;
        }}
      />

      {/* Synced procedural SFX */}
      {sfxCues.map((cue, idx) => (
        <Sequence key={`sfx-${idx}`} from={cue.frame} durationInFrames={90}>
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}
    </>
  );
};
