---
name: viral-3d-director
description: Master directing skill for building high-retention, studio-grade 3D Remotion reels with automated audio silence removal, procedural SFX, PBR 3D visual metaphors, reactive 60fps camera/backgrounds, and minimal theme-matched typography.
---

# Viral 3D Director

Activate this skill whenever the user asks to build a reel or short-form 3D video in this Remotion project. Every rule below is **mandatory**—do not skip any step or fall back to flat 2D shortcuts.

## 1. Automatic Audio Pacing & Silence Removal

Before building any visual composition:
1. Run a Node script using `getSilentParts()` from `@remotion/renderer` on `public/audio/voiceover.mp3` with:
   - `noiseThresholdInDecibels: -35`
   - `minDurationInSeconds: 0.35`
2. Compute the inverse (audible) segments from the detected silent intervals.
3. Automatically trim and stitch the audible segments together using Remotion `<Sequence>` trims (`from`, `durationInFrames`, and `startFrom` / `endAt` on `<Audio>`) so the voiceover has tight, high-retention pacing with zero dead air.
4. Layer `public/audio/bgm.mp3` underneath and duck its volume to **10–14%** (`volume={0.10}` to `0.14`, or dynamically ducked within that range during speech).

## 2. Procedural & Local Sound Design

1. Check `public/sfx/`. If it is empty or missing any core effect, run a quick Node or Python script to synthesize crisp, studio-grade WAV sound effects in `public/sfx/`:
   - `whoosh.wav` (filtered noise sweep for camera moves and transitions)
   - `sub-impact.wav` (low-end punchy sine/pitch-drop for heavy 3D hits and beat drops)
   - `glass-shimmer.wav` (harmonic high-frequency chime/shimmer for prism/glass reveals)
   - `pop-click.wav` (tight transient click/pop for kinetic text and micro-accents)
2. Place `<Audio>` tags inside `<Sequence>` blocks synced precisely to every 3D object entrance, morph, and camera cut.

## 3. 100% Realistic 3D Visual Metaphors (Zero Flat 2D)

- **Never** use flat 2D boxes, emoji icons, or generic purple/blue gradients.
- Every concept in the script must be represented by a **3D sculptural metaphor** built with `@remotion/three` (`<ThreeCanvas>`) and `@react-three/drei` (e.g., interlocking golden gears, glass prisms refracting light, glowing neural pathways, shattering stone blocks, kinetic 3D staircases).
- Use **PBR materials** (`MeshPhysicalMaterial` with `clearcoat`, `metalness`, `roughness`, `transmission`/`ior` where appropriate).
- Light every scene with `<Environment>` HDRI lighting, volumetric `<fog>` / depth cues, and `@react-three/postprocessing` (`<EffectComposer>` with `<Bloom>` and `<DepthOfField>`).

## 4. Cinematic Camera & Animated Backgrounds

- **Never** keep the camera or background still.
- Drive continuous **60fps** spring-physics camera dolly zooms, orbital sweeps, and focal shifts synced to beat timings.
- Build reactive 3D particle/shader backgrounds driven by `@remotion/noise` and modulated in real time by the voiceover's volume envelope via `useAudioData` + `visualizeAudio` from `@remotion/media-utils`.

## 5. Dynamic Theme-Matched Typography

- Pick a curated **2-font pairing** from `@remotion/google-fonts` tailored to the script's mood:
  - Display / kinetic headers (e.g., *Syne* or *Plus Jakarta Sans*)
  - Accents / technical labels (e.g., *JetBrains Mono* or *DM Sans*)
- Define a custom **4-color studio palette** matched to the story's tone (no generic purple/blue defaults).
- Keep on-screen text minimal—**2–4 punchy words per beat**—so the 3D visual metaphor dominates the frame.
