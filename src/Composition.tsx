import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Scene3D } from './components/Scene3D';
import { KineticEditorialText } from './components/KineticEditorialText';
import { AudioTrack } from './components/AudioTrack';
import { PALETTE } from './theme';

export const EnglishFluencyReel: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.bgBase,
        backgroundImage: `radial-gradient(circle at 50% 42%, #FAF8F3 0%, ${PALETTE.bgBase} 58%, ${PALETTE.bgWarm} 100%)`,
      }}
    >
      {/* 3D Studio World (PBR Sculptural Metaphors + Continuous 60fps Camera) */}
      <AbsoluteFill>
        <Scene3D />
      </AbsoluteFill>

      {/* Subtle architectural editorial grid overlay */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          backgroundImage: `radial-gradient(${PALETTE.gridLine} 1.5px, transparent 1.5px)`,
          backgroundSize: '44px 44px',
          opacity: 0.75,
        }}
      />

      {/* Every-word kinetic editorial typography */}
      <KineticEditorialText />

      {/* Silence-trimmed voiceover + dynamically ducked BGM + synced procedural SFX */}
      <AudioTrack />
    </AbsoluteFill>
  );
};
