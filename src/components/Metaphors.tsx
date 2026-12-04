import React, { useMemo } from 'react';
import { interpolate, spring } from 'remotion';
import { RoundedBox, Float } from '@react-three/drei';
import { PALETTE } from '../theme';

interface MetaphorProps {
  frame: number;
  fps: number;
  energy: number;
  segId: number;
  localFrame: number;
}

/** 1. Hook (Seg 1-2): Ascending 3D Golden Staircase + Interlocking Precision Gears + Crystal Monolith */
export const HookMetaphor: React.FC<MetaphorProps> = ({ frame, fps, energy, segId, localFrame }) => {
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });
  const stepJump = segId === 2 ? spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 200 } }) : 0;

  const steps = [0, 1, 2, 3, 4, 5];

  return (
    <group scale={interpolate(enter, [0, 1], [0.65, 1]) * (1 + energy * 0.04)} rotation={[0.18, frame * 0.012, 0]}>
      {/* Ascending kinetic 3D staircase */}
      {steps.map((i) => {
        const stepSpring = spring({
          frame: Math.max(0, frame - i * 5),
          fps,
          config: { damping: 14, stiffness: 180 },
        });
        const y = -1.1 + i * 0.36 + (segId === 2 ? stepJump * 0.12 * i : 0);
        const x = -0.95 + i * 0.38;
        const z = -0.3 + i * 0.12;
        return (
          <RoundedBox
            key={i}
            args={[0.56, 0.22, 0.72]}
            radius={0.05}
            smoothness={4}
            position={[x, y * stepSpring, z]}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial
              color={i === 5 ? PALETTE.coral : i % 2 === 0 ? PALETTE.gold : '#FFFFFF'}
              metalness={i === 5 ? 0.25 : 0.75}
              roughness={i === 5 ? 0.2 : 0.22}
              clearcoat={0.9}
              clearcoatRoughness={0.1}
            />
          </RoundedBox>
        );
      })}

      {/* Precision interlocking emerald & gold rings */}
      <group position={[-0.75, 0.75, -0.45]} rotation={[0.4, 0.2, frame * 0.03]}>
        <mesh castShadow>
          <torusGeometry args={[0.58, 0.09, 24, 48]} />
          <meshPhysicalMaterial
            color={PALETTE.emerald}
            metalness={0.45}
            roughness={0.18}
            clearcoat={1}
          />
        </mesh>
      </group>

      {/* Optical glass prism floating at the 10x apex */}
      <Float speed={2} rotationIntensity={0.4} floatIntensity={0.3}>
        <mesh position={[1.0, 1.35, 0.4]} rotation={[frame * 0.02, frame * 0.028, 0.3]} castShadow>
          <octahedronGeometry args={[0.48 + stepJump * 0.14, 0]} />
          <meshPhysicalMaterial
            color="#E8F4F0"
            metalness={0.15}
            roughness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.04}
            ior={1.65}
            reflectivity={1}
            transparent
            opacity={0.8}
          />
        </mesh>
      </Float>
    </group>
  );
};

/** 2. AI Role-Play (Seg 3-4): Dual Resonating Spheres Exchanging Pulses Through a Glass Prism */
export const AiRoleplayMetaphor: React.FC<MetaphorProps> = ({ fps, energy, localFrame, frame }) => {
  const enter = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 170 } });
  const orbitAngle = frame * 0.028;
  const pulsePos = Math.sin(frame * 0.09) * 1.15;

  return (
    <group scale={interpolate(enter, [0, 1], [0.7, 1])}>
      {/* Central refractive glass prism */}
      <mesh rotation={[0.35, frame * 0.02, 0.2]} castShadow>
        <cylinderGeometry args={[0.62, 0.62, 1.35, 3]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          metalness={0.12}
          roughness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.03}
          ior={1.75}
          reflectivity={1}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Human speaker sphere (Warm Ivory & Gold) */}
      <mesh
        position={[Math.cos(orbitAngle) * 1.45, Math.sin(orbitAngle * 0.7) * 0.35, Math.sin(orbitAngle) * 1.45]}
        scale={1 + energy * 0.14}
        castShadow
      >
        <sphereGeometry args={[0.42, 48, 48]} />
        <meshPhysicalMaterial
          color={PALETTE.gold}
          metalness={0.85}
          roughness={0.16}
          clearcoat={1}
        />
      </mesh>

      {/* AI intelligence sphere (Studio Emerald Ceramic) */}
      <mesh
        position={[
          Math.cos(orbitAngle + Math.PI) * 1.45,
          -Math.sin(orbitAngle * 0.7) * 0.35,
          Math.sin(orbitAngle + Math.PI) * 1.45,
        ]}
        scale={1 + energy * 0.12}
        castShadow
      >
        <icosahedronGeometry args={[0.44, 2]} />
        <meshPhysicalMaterial
          color={PALETTE.emerald}
          metalness={0.35}
          roughness={0.14}
          clearcoat={1}
        />
      </mesh>

      {/* Traveling conversational light-pulse */}
      <mesh position={[pulsePos, 0.15 * Math.cos(frame * 0.09), 0]}>
        <sphereGeometry args={[0.14, 24, 24]} />
        <meshStandardMaterial
          color={PALETTE.coral}
          emissive={PALETTE.coral}
          emissiveIntensity={1.6 + energy * 1.4}
          roughness={0.1}
        />
      </mesh>

      {/* Orbital precision ring */}
      <mesh rotation={[Math.PI / 2.3, 0.25, frame * 0.01]}>
        <torusGeometry args={[1.55, 0.025, 16, 96]} />
        <meshPhysicalMaterial color={PALETTE.ink} metalness={0.8} roughness={0.25} />
      </mesh>
    </group>
  );
};

/** 3. Think & Become Fluent (Seg 5-6): Glowing 3D Neural Lattice Converging into a Torus-Knot */
export const NeuralFluencyMetaphor: React.FC<MetaphorProps> = ({ frame, fps, energy, segId, localFrame }) => {
  const enter = spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 170 } });
  const isFluent = segId === 6;

  const nodes = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i < 14; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 14);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.25;
      pts.push([
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      ]);
    }
    return pts;
  }, []);

  return (
    <group
      scale={interpolate(enter, [0, 1], [0.75, 1])}
      rotation={[frame * 0.012, frame * 0.018, 0]}
    >
      {/* Core sculptural torus-knot representing unified thought-to-speech flow */}
      <mesh scale={isFluent ? 1 + energy * 0.1 : 0.72} castShadow>
        <torusKnotGeometry args={[0.65, 0.16, 128, 24, 2, 3]} />
        <meshPhysicalMaterial
          color={isFluent ? PALETTE.emerald : PALETTE.gold}
          metalness={0.7}
          roughness={0.15}
          clearcoat={1}
        />
      </mesh>

      {/* Surrounding neural synaptic nodes */}
      {nodes.map((pos, idx) => {
        const pulse = 1 + Math.sin(frame * 0.12 + idx) * 0.18 + energy * 0.2;
        return (
          <mesh key={idx} position={pos} scale={pulse} castShadow>
            <sphereGeometry args={[0.11, 20, 20]} />
            <meshStandardMaterial
              color={idx % 3 === 0 ? PALETTE.coral : PALETTE.emeraldLight}
              emissive={idx % 3 === 0 ? PALETTE.coral : PALETTE.emerald}
              emissiveIntensity={0.8 + energy * 1.2}
              roughness={0.2}
              metalness={0.4}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/** 4. Shadowing & YouTube Creator (Seg 7-8): Sculptural Play Prism + Mirrored 3D Soundwaves */
export const ShadowingMetaphor: React.FC<MetaphorProps> = ({ frame, fps, energy, localFrame }) => {
  const enter = spring({ frame: localFrame, fps, config: { damping: 13, stiffness: 190 } });
  const bars = [-4, -3, -2, -1, 0, 1, 2, 3, 4];

  return (
    <group scale={interpolate(enter, [0, 1], [0.7, 1])} rotation={[0.12, Math.sin(frame * 0.02) * 0.25, 0]}>
      {/* Central 3D Play Prism (Extruded Rounded Triangle look via 3-sided cylinder) */}
      <mesh rotation={[Math.PI / 2, 0, -Math.PI / 2]} scale={1 + energy * 0.08} castShadow>
        <cylinderGeometry args={[0.72, 0.72, 0.34, 3]} />
        <meshPhysicalMaterial
          color={PALETTE.coral}
          metalness={0.25}
          roughness={0.14}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Mirrored 3D waveform pillars reacting in lockstep (shadowing) */}
      {bars.map((b, idx) => {
        const wave = Math.abs(Math.sin(frame * 0.14 + b * 0.65)) * (0.45 + energy * 0.9);
        const h = 0.25 + wave;
        return (
          <group key={idx}>
            <RoundedBox
              args={[0.14, h, 0.14]}
              radius={0.04}
              position={[b * 0.28, 1.05 + h * 0.25, -0.25]}
              castShadow
            >
              <meshPhysicalMaterial color={PALETTE.emerald} metalness={0.4} roughness={0.2} clearcoat={0.8} />
            </RoundedBox>
            <RoundedBox
              args={[0.14, h, 0.14]}
              radius={0.04}
              position={[b * 0.28, -1.05 - h * 0.25, 0.25]}
              castShadow
            >
              <meshPhysicalMaterial color={PALETTE.gold} metalness={0.75} roughness={0.2} clearcoat={0.8} />
            </RoundedBox>
          </group>
        );
      })}
    </group>
  );
};

/** 5. Repeat & Record (Seg 9-11): Brushed-Brass 3D Studio Condenser Mic + Acoustic Glass Rings */
export const MicrophoneEchoMetaphor: React.FC<MetaphorProps> = ({ frame, fps, energy, localFrame }) => {
  const enter = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 175 } });
  const rings = [0, 1, 2];

  return (
    <group scale={interpolate(enter, [0, 1], [0.75, 1])} rotation={[0.1, frame * 0.015, 0]}>
      {/* Studio Mic Capsule */}
      <mesh position={[0, 0.35, 0]} castShadow>
        <capsuleGeometry args={[0.36, 0.55, 16, 32]} />
        <meshPhysicalMaterial
          color={PALETTE.gold}
          metalness={0.9}
          roughness={0.2}
          clearcoat={0.8}
        />
      </mesh>

      {/* Obsidian Mic Body & Stand */}
      <mesh position={[0, -0.35, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.22, 0.72, 32]} />
        <meshPhysicalMaterial color={PALETTE.ink} metalness={0.6} roughness={0.28} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, -0.82, 0]} castShadow>
        <cylinderGeometry args={[0.58, 0.65, 0.12, 48]} />
        <meshPhysicalMaterial color={PALETTE.ink} metalness={0.7} roughness={0.25} />
      </mesh>

      {/* Expanding acoustic glass rings */}
      {rings.map((r) => {
        const phase = ((frame * 0.022 + r * 0.33) % 1);
        const radius = 0.75 + phase * 1.35;
        const thickness = (1 - phase) * 0.045 + energy * 0.015;
        return (
          <mesh key={r} position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius, Math.max(0.01, thickness), 16, 64]} />
            <meshPhysicalMaterial
              color={r % 2 === 0 ? PALETTE.emerald : PALETTE.coral}
              metalness={0.3}
              roughness={0.1}
              transparent
              opacity={1 - phase * 0.85}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/** 6. Finale (Seg 12): Faceted Optical Glass Diamond + Precision Gold Tuning Arcs */
export const EnunciationFinaleMetaphor: React.FC<MetaphorProps> = ({ frame, fps, energy, localFrame }) => {
  const enter = spring({ frame: localFrame, fps, config: { damping: 12, stiffness: 180 } });

  return (
    <group scale={interpolate(enter, [0, 1], [0.65, 1]) * (1 + energy * 0.06)}>
      {/* Faceted Optical Glass Diamond */}
      <mesh rotation={[frame * 0.015, frame * 0.025, 0.25]} castShadow>
        <octahedronGeometry args={[0.92, 0]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          metalness={0.15}
          roughness={0.03}
          clearcoat={1}
          clearcoatRoughness={0.02}
          ior={1.85}
          reflectivity={1}
          transparent
          opacity={0.76}
        />
      </mesh>

      {/* Inner emerald core */}
      <mesh rotation={[-frame * 0.02, frame * 0.03, 0]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshPhysicalMaterial
          color={PALETTE.emerald}
          metalness={0.65}
          roughness={0.12}
          clearcoat={1}
        />
      </mesh>

      {/* Precision tuning rings */}
      <mesh rotation={[0.6, frame * 0.022, 0.4]} castShadow>
        <torusGeometry args={[1.38, 0.045, 24, 96]} />
        <meshPhysicalMaterial color={PALETTE.gold} metalness={0.92} roughness={0.14} />
      </mesh>
      <mesh rotation={[-0.6, -frame * 0.018, 1.1]} castShadow>
        <torusGeometry args={[1.62, 0.03, 24, 96]} />
        <meshPhysicalMaterial color={PALETTE.coral} metalness={0.5} roughness={0.18} clearcoat={1} />
      </mesh>
    </group>
  );
};
