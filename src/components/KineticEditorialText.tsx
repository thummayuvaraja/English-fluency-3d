import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import timeline from '../data/timeline.json';
import { FONTS, PALETTE } from '../theme';

const EMPHASIS_CORAL = new Set([
  '30',
  'days?',
  '10x',
  'better.',
  'ai—',
  'chatgpt',
  'gemini.',
  'shadowing.',
  'youtube.',
  'fast.',
]);

const EMPHASIS_EMERALD = new Set([
  'improve',
  'english',
  'english,',
  'english.',
  'first,',
  'role-play',
  'real-world',
  'conversations',
  'brain',
  'think',
  'fluent',
  'second,',
  'repeat',
  'sentence',
  'memory',
  'record',
  'vocabulary',
  'enunciation',
]);

function getChapterLabel(segId: number): string {
  if (segId <= 2) return '30-DAY FLUENCY SYSTEM';
  if (segId <= 6) return 'METHOD 01 · AI ROLE-PLAY';
  if (segId <= 10) return 'METHOD 02 · SHADOWING';
  return 'MEMORY & ENUNCIATION';
}

export const KineticEditorialText: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeSeg =
    timeline.segments.find(
      (s) => frame >= s.destStartFrame && frame < s.destStartFrame + s.durationInFrames
    ) ?? timeline.segments[timeline.segments.length - 1];

  // Split long segments into 2-4 word micro-beats based on current frame
  const words = activeSeg.words;
  const activeWordIdx = Math.max(
    0,
    words.findIndex((w, i) => {
      const next = words[i + 1];
      return frame >= w.startFrame && (!next || frame < next.startFrame);
    })
  );

  // Show a rolling window of up to 6 words around the current spoken phrase
  // so every spoken word appears on screen without crowding the 3D centerpiece.
  const WINDOW = 6;
  const chunkIndex = Math.floor(activeWordIdx / WINDOW);
  const visibleWords = words.slice(chunkIndex * WINDOW, (chunkIndex + 1) * WINDOW);

  const segEnter = spring({
    frame: frame - activeSeg.destStartFrame,
    fps,
    config: { damping: 16, stiffness: 190 },
  });

  const isTopLayout = activeSeg.id % 2 === 1;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        padding: '130px 76px 170px',
        justifyContent: 'space-between',
      }}
    >
      {/* Top minimal editorial header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: FONTS.body,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: '0.18em',
          color: PALETTE.inkMuted,
          textTransform: 'uppercase',
        }}
      >
        <span>{getChapterLabel(activeSeg.id)}</span>
        <span style={{ color: PALETTE.emerald }}>
          {String(activeSeg.id).padStart(2, '0')} / {String(timeline.segments.length).padStart(2, '0')}
        </span>
      </div>

      {/* Main kinetic editorial typography block (alternates upper/lower third around 3D focal) */}
      <div
        style={{
          marginTop: isTopLayout ? 36 : 'auto',
          marginBottom: isTopLayout ? 'auto' : 28,
          transform: `translateY(${interpolate(segEnter, [0, 1], [24, 0])}px)`,
          opacity: interpolate(segEnter, [0, 1], [0, 1]),
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'baseline',
          columnGap: 20,
          rowGap: 12,
          textAlign: 'center',
        }}
      >
        {visibleWords.map((w, idx) => {
          const clean = w.word.toLowerCase();
          const isCoral = EMPHASIS_CORAL.has(clean);
          const isEmerald = EMPHASIS_EMERALD.has(clean);
          const isPast = frame >= w.endFrame;
          const isCurrent = frame >= w.startFrame && frame < w.endFrame;
          const hasAppeared = frame >= w.startFrame - 4;

          const pop = spring({
            frame: Math.max(0, frame - (w.startFrame - 4)),
            fps,
            config: { damping: 13, stiffness: 260, mass: 0.7 },
          });

          const color = isCoral
            ? PALETTE.coral
            : isEmerald
              ? PALETTE.emerald
              : PALETTE.ink;

          const useSerifItalic = isCoral || isEmerald;

          return (
            <span
              key={`${activeSeg.id}-${chunkIndex}-${idx}-${w.word}`}
              style={{
                display: 'inline-block',
                fontFamily: useSerifItalic ? FONTS.editorial : FONTS.display,
                fontStyle: useSerifItalic ? 'italic' : 'normal',
                fontWeight: useSerifItalic ? 400 : 800,
                fontSize: useSerifItalic ? 88 : 68,
                lineHeight: 1.06,
                letterSpacing: useSerifItalic ? '-0.01em' : '-0.03em',
                color,
                opacity: hasAppeared
                  ? isPast
                    ? 0.72
                    : 1
                  : 0.14,
                transform: `translateY(${interpolate(pop, [0, 1], [18, 0])}px) scale(${
                  isCurrent ? 1.06 : 1
                })`,
                textShadow: isCurrent
                  ? '0 10px 28px rgba(20, 24, 31, 0.12)'
                  : '0 4px 12px rgba(20, 24, 31, 0.06)',
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>

      {/* Subtle bottom progress hairline */}
      <div
        style={{
          width: '100%',
          height: 4,
          backgroundColor: 'rgba(20, 24, 31, 0.1)',
          borderRadius: 999,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${Math.min(100, (frame / timeline.totalFrames) * 100)}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${PALETTE.emerald}, ${PALETTE.coral})`,
            borderRadius: 999,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
