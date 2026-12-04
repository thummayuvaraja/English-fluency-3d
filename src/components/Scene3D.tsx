import React, { useMemo } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { noise3D } from '@remotion/noise';
import { useThree } from '@react-three/fiber';
import timeline from '../data/timeline.json';
import { PALETTE } from '../theme';
import { getVoiceEnergyAtFrame } from './AudioTrack';
import {
  AiRoleplayMetaphor,
  EnunciationFinaleMetaphor,
  HookMetaphor,
  MicrophoneEchoMetaphor,
  NeuralFluencyMetaphor,
  ShadowingMetaphor,
} from './Metaphors';

const CameraRig: React.FC<{ frame: number; fps: number; segId: number; localFrame: number; energy: number }> = ({
  frame,
  fps,
  segId,
  localFrame,
  energy,
}) => {
  const { camera } = useThree();

  const cutImpulse = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  // Continuous orbital sweep + dolly push per beat
  const baseZ = 5.6 - (segId % 2 === 0 ? 0.35 : 0) - interpolate(cutImpulse, [0, 1], [0.55, 0]);
  const orbitX = Math.sin(frame * 0.014) * 0.85 + (segId % 2 === 0 ? 0.35 : -0.35);
  const orbitY = Math.cos(frame * 0.011) * 0.32 + 0.28 + energy * 0.08;

  camera.position.set(orbitX, orbitY, baseZ);
  camera.lookAt(0, 0, 0);

  return null;
};

const ReactiveStudioField: React.FC<{ frame: number; energy: number }> = ({ frame, energy }) => {
  const particles = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => ({
      id: i,
      baseX: ((i % 6) - 2.5) * 1.35,
      baseY: (Math.floor(i / 6) - 1.5) * 1.4,
      baseZ: -2.2 - (i % 4) * 0.75,
      size: 0.035 + (i % 3) * 0.018,
    }));
  }, []);

  return (
    <group>
      {particles.map((p) => {
        const nx = noise3D('x', p.id * 0.4, frame * 0.012, 0) * 0.35;
        const ny = noise3D('y', p.id * 0.4, frame * 0.012, 10) * 0.35;
        const nz = noise3D('z', p.id * 0.4, frame * 0.012, 20) * 0.25;
        return (
          <mesh
            key={p.id}
            position={[p.baseX + nx, p.baseY + ny, p.baseZ + nz]}
            scale={1 + energy * 0.45}
          >
            <octahedronGeometry args={[p.size, 0]} />
            <meshPhysicalMaterial
              color={p.id % 3 === 0 ? PALETTE.gold : p.id % 2 === 0 ? PALETTE.emerald : PALETTE.coral}
              metalness={0.6}
              roughness={0.2}
              transparent
              opacity={0.55}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export const Scene3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const activeSeg =
    timeline.segments.find(
      (s) => frame >= s.destStartFrame && frame < s.destStartFrame + s.durationInFrames
    ) ?? timeline.segments[timeline.segments.length - 1];

  const segId = activeSeg.id;
  const localFrame = Math.max(0, frame - activeSeg.destStartFrame);
  const energy = getVoiceEnergyAtFrame(frame);

  // Alternate Y offset slightly opposite the text block so 3D centerpiece never collides with words
  const isTopText = segId % 2 === 1;
  const centerpieceY = isTopText ? -0.35 : 0.32;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={1}
      camera={{ fov: 40, near: 0.1, far: 50, position: [0, 0.3, 5.6] }}
    >
      <color attach="background" args={[PALETTE.bgBase]} />
      <fog attach="fog" args={[PALETTE.bgBase, 7.5, 19]} />

      <CameraRig frame={frame} fps={fps} segId={segId} localFrame={localFrame} energy={energy} />

      {/* Studio 3-point lighting + procedural HDRI Lightformers */}
      <ambientLight intensity={0.65} color="#FFFDF7" />
      <directionalLight
        position={[4.5, 6.5, 5]}
        intensity={1.65}
        color="#FFF9EE"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <directionalLight position={[-4, 2, -3]} intensity={0.7} color="#D8EDE5" />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#FFFDF8"
          position={[0, 5, 3]}
          scale={[8, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#D5EAE2"
          position={[-5, 2, 1]}
          scale={[4, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          color="#F7E4B8"
          position={[4, -1, 2]}
          scale={[3, 3, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Audio-reactive floating geometric field */}
      <ReactiveStudioField frame={frame} energy={energy} />

      {/* Active 3D visual metaphor */}
      <group position={[0, centerpieceY, 0]}>
        {segId <= 2 && (
          <HookMetaphor frame={frame} fps={fps} energy={energy} segId={segId} localFrame={localFrame} />
        )}
        {segId >= 3 && segId <= 4 && (
          <AiRoleplayMetaphor frame={frame} fps={fps} energy={energy} segId={segId} localFrame={localFrame} />
        )}
        {segId >= 5 && segId <= 6 && (
          <NeuralFluencyMetaphor frame={frame} fps={fps} energy={energy} segId={segId} localFrame={localFrame} />
        )}
        {segId >= 7 && segId <= 8 && (
          <ShadowingMetaphor frame={frame} fps={fps} energy={energy} segId={segId} localFrame={localFrame} />
        )}
        {segId >= 9 && segId <= 11 && (
          <MicrophoneEchoMetaphor frame={frame} fps={fps} energy={energy} segId={segId} localFrame={localFrame} />
        )}
        {segId === 12 && (
          <EnunciationFinaleMetaphor frame={frame} fps={fps} energy={energy} segId={segId} localFrame={localFrame} />
        )}
      </group>

      {/* Studio floor contact shadow */}
      <ContactShadows
        position={[0, -2.05, 0]}
        opacity={0.34}
        scale={9}
        blur={2.4}
        far={4.5}
        resolution={256}
        frames={1}
        color="#1C222B"
      />

      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.9} intensity={0.32} mipmapBlur />
      </EffectComposer>
    </ThreeCanvas>
  );
};
