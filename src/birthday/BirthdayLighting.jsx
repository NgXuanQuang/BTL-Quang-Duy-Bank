import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Dynamic 3D Stage Lighting & Animated Volumetric Moving-Head Beams
 * Moods: 'welcome' | 'speech' | 'honorary' | 'mu' | 'cake' | 'wishes' | 'finale'
 */
export default function BirthdayLighting({ mood = 'welcome', lightsOn = true }) {
  const beamRefs = useRef([]);
  const muPulseRef = useRef();

  const isMu = mood === 'mu';
  const isCake = mood === 'cake';
  const isHonorary = mood === 'honorary';
  const isFinale = mood === 'finale';

  const primaryBeamColor = isMu
    ? '#ef4444'
    : isHonorary
    ? '#f5d061'
    : isCake
    ? '#fbbf24'
    : isFinale
    ? '#f59e0b'
    : '#fde68a';

  const secondaryBeamColor = isMu
    ? '#dc2626'
    : isHonorary
    ? '#fde68a'
    : isFinale
    ? '#ef4444'
    : '#38bdf8';

  const ambientIntensity = !lightsOn
    ? 0.22
    : isCake
    ? 0.26
    : isHonorary
    ? 0.34
    : isMu
    ? 0.42
    : 0.62;

  const keyIntensity = !lightsOn
    ? 0.25
    : isCake
    ? 0.45
    : isHonorary
    ? 1.15
    : isMu
    ? 1.35
    : 1.55;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    beamRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const speed = isMu ? 2.1 : isFinale ? 1.8 : isCake ? 0.65 : 1.05;
      const amp = isCake ? 0.22 : isMu ? 0.52 : 0.38;
      const dir = idx % 2 === 0 ? 1 : -1;
      grp.rotation.z = dir * (0.24 + Math.sin(t * speed + idx * 1.15) * amp);
      grp.rotation.x = 0.28 + Math.cos(t * speed * 0.8 + idx * 0.9) * 0.2;
    });

    if (muPulseRef.current) {
      muPulseRef.current.intensity = lightsOn
        ? (isMu ? 6.5 + Math.sin(t * 5.2) * 2.4 : isFinale ? 3.5 : 0.8)
        : 0;
    }
  });

  const movingHeads = [
    [-9.5, 7.6, -7.2],
    [-4.8, 7.8, -7.8],
    [0.0, 7.9, -8.0],
    [4.8, 7.8, -7.8],
    [9.5, 7.6, -7.2],
    [-11.2, 7.4, 2.5],
    [11.2, 7.4, 2.5],
  ];

  return (
    <group>
      {/* Ambient & Hemisphere Base Fill */}
      <ambientLight intensity={ambientIntensity} color={isMu ? '#fecaca' : '#fff7ed'} />
      <hemisphereLight
        args={[
          isMu ? '#7f1d1d' : isCake ? '#1e1b4b' : '#dbeafe',
          '#111827',
          lightsOn ? (isCake ? 0.25 : 0.55) : 0.15,
        ]}
      />

      {/* Main Warm Gala Key Directional Light with Soft Shadows */}
      <directionalLight
        position={[12, 24, 18]}
        intensity={keyIntensity}
        color={isMu ? '#fca5a5' : '#fff8e7'}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
      />

      {/* Focused Stage Key & Rim Point Lights */}
      {lightsOn && (
        <>
          <pointLight
            position={[0, 6.8, -2.5]}
            color={isMu ? '#ef4444' : '#fff3c4'}
            intensity={isCake ? 1.4 : isMu ? 5.2 : 4.2}
            distance={28}
          />
          {/* Honorary Plaque Accent Light (Left Wing) */}
          <pointLight
            position={[-12.5, 5.2, -3.5]}
            color="#fde68a"
            intensity={isHonorary ? 6.8 : 2.2}
            distance={18}
          />
          {/* Manchester United Old Trafford Stadium Red Floodlight (Right Wing) */}
          <pointLight
            ref={muPulseRef}
            position={[12.5, 5.6, -3.2]}
            color="#ef4444"
            intensity={isMu ? 6.5 : 1.5}
            distance={22}
          />
          {/* Red Carpet & Audience Warm Fill */}
          <pointLight
            position={[0, 6.4, 9.5]}
            color={isMu ? '#f87171' : '#fef3c7'}
            intensity={isCake ? 0.9 : 3.2}
            distance={30}
          />
        </>
      )}

      {/* Overhead Moving-Head Fixtures + Volumetric Translucent Light Cones */}
      {movingHeads.map((pos, idx) => {
        const beamCol = idx % 2 === 0 ? primaryBeamColor : secondaryBeamColor;
        const beamOpacity = !lightsOn ? 0 : isMu ? 0.2 : isCake ? 0.08 : isFinale ? 0.17 : 0.12;
        return (
          <group key={idx} position={pos}>
            {/* Fixture Yoke Housing */}
            <mesh>
              <cylinderGeometry args={[0.22, 0.26, 0.36, 10]} />
              <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.25} />
            </mesh>
            {/* Swiveling Head + Glowing Lens + Volumetric Beam Cone */}
            <group ref={(el) => (beamRefs.current[idx] = el)}>
              <mesh position={[0, -0.22, 0]}>
                <cylinderGeometry args={[0.17, 0.19, 0.24, 10]} />
                <meshStandardMaterial
                  color="#1e293b"
                  emissive={lightsOn ? beamCol : '#000000'}
                  emissiveIntensity={lightsOn ? 1.8 : 0}
                />
              </mesh>
              {lightsOn && beamOpacity > 0.01 && (
                <mesh position={[0, -4.4, 0]}>
                  <coneGeometry args={[1.65, 8.4, 16, 1, true]} />
                  <meshBasicMaterial
                    color={beamCol}
                    transparent
                    opacity={beamOpacity}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                  />
                </mesh>
              )}
            </group>
          </group>
        );
      })}
    </group>
  );
}
