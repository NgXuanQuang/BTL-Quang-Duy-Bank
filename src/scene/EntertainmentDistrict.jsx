import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { createSignTexture } from '../utils/textures';
import { musicEngine } from '../services/musicEngine';

// Tasteful, classy AI Female Stage Performer (articulated dance animation)
function StageDancer({ position, dressColor = '#d4af37', phase = 0, isPlaying }) {
  const rootRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const headRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const beat = musicEngine.getBeatLevel();
    if (!rootRef.current) return;

    if (isPlaying) {
      const w = t * 5.2 + phase;
      rootRef.current.position.y = position[1] + Math.abs(Math.sin(w)) * (0.14 + beat * 0.16);
      rootRef.current.rotation.y = Math.sin(w * 0.5) * 0.55;
      if (leftArmRef.current) {
        leftArmRef.current.rotation.z = 0.65 + Math.sin(w) * 0.75;
        leftArmRef.current.rotation.x = Math.cos(w * 0.5) * 0.4;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.z = -0.65 - Math.cos(w) * 0.75;
        rightArmRef.current.rotation.x = Math.sin(w * 0.5) * 0.4;
      }
      if (leftLegRef.current) leftLegRef.current.rotation.x = Math.sin(w) * 0.35;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.sin(w) * 0.35;
      if (headRef.current) headRef.current.rotation.z = Math.sin(w * 0.5) * 0.14;
    } else {
      // Elegant poised idle
      const idle = t * 1.6 + phase;
      rootRef.current.position.y = position[1] + Math.sin(idle) * 0.02;
      rootRef.current.rotation.y = Math.sin(idle * 0.5) * 0.12;
      if (leftArmRef.current) {
        leftArmRef.current.rotation.z = 0.18;
        leftArmRef.current.rotation.x = 0;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.z = -0.18;
        rightArmRef.current.rotation.x = 0;
      }
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
    }
  });

  return (
    <group ref={rootRef} position={position}>
      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.14, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.06, 0.84, 8]} />
        <meshStandardMaterial color="#f1d0b5" roughness={0.5} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.14, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.06, 0.84, 8]} />
        <meshStandardMaterial color="#f1d0b5" roughness={0.5} />
      </mesh>
      {/* Elegant evening performance gown / skirt */}
      <mesh position={[0, 0.85, 0]} castShadow>
        <coneGeometry args={[0.38, 0.72, 12]} />
        <meshStandardMaterial color={dressColor} metalness={0.55} roughness={0.25} emissive={dressColor} emissiveIntensity={0.18} />
      </mesh>
      {/* Fitted bodice */}
      <mesh position={[0, 1.32, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.17, 0.48, 10]} />
        <meshStandardMaterial color={dressColor} metalness={0.55} roughness={0.25} />
      </mesh>
      {/* Arms */}
      <group ref={leftArmRef} position={[-0.25, 1.48, 0]}>
        <mesh position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.06, 0.05, 0.56, 8]} />
          <meshStandardMaterial color="#f1d0b5" roughness={0.5} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[0.25, 1.48, 0]}>
        <mesh position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.06, 0.05, 0.56, 8]} />
          <meshStandardMaterial color="#f1d0b5" roughness={0.5} />
        </mesh>
      </group>
      {/* Head + long stylized hair */}
      <group ref={headRef} position={[0, 1.74, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.19, 12, 12]} />
          <meshStandardMaterial color="#f1d0b5" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.06, -0.04]}>
          <sphereGeometry args={[0.21, 12, 12]} />
          <meshStandardMaterial color="#1f1612" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.14, -0.13]}>
          <boxGeometry args={[0.28, 0.34, 0.12]} />
          <meshStandardMaterial color="#1f1612" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

export default function EntertainmentDistrict({
  timeOfDay,
  musicState,
  stageEffectsEnabled,
  honorEvent,
  onSelectLandmark,
}) {
  const isNight = timeOfDay === 'night';
  const beamLeftRef = useRef();
  const beamRightRef = useRef();
  const ledWallRef = useRef();
  const djRef = useRef();

  const stageSign = useMemo(
    () =>
      honorEvent
        ? createSignTexture(
            `VINH DANH: ${honorEvent.employeeName.toUpperCase()}`,
            `${honorEvent.awardTitle} • DUY QUANG BANK`,
            {
              bg: '#2b1a04',
              border: '#fde047',
              mainColor: '#fef08a',
              subColor: '#ffffff',
              fontSize: 56,
              subFontSize: 28,
            }
          )
        : createSignTexture('DUBAI LUXURY STAGE', 'KHU GIẢI TRÍ & BIỂU DIỄN NGHỆ THUẬT', {
            bg: '#14082b',
            border: '#f59e0b',
            mainColor: '#fef3c7',
            subColor: '#38bdf8',
          }),
    [honorEvent]
  );

  const barSign = useMemo(
    () =>
      createSignTexture('ZERO-ALCOHOL LOUNGE', 'QUẦY ĐỒ UỐNG KHÔNG CỒN • MOCKTAIL', {
        bg: '#082032',
        border: '#22d3ee',
        mainColor: '#ffffff',
        subColor: '#38bdf8',
        fontSize: 58,
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const beat = musicEngine.getBeatLevel();
    const active = stageEffectsEnabled;

    if (beamLeftRef.current) {
      beamLeftRef.current.rotation.z = Math.sin(t * (musicState.isPlaying ? 2.4 : 0.7)) * 0.45;
      beamLeftRef.current.visible = active;
    }
    if (beamRightRef.current) {
      beamRightRef.current.rotation.z = -Math.sin(t * (musicState.isPlaying ? 2.4 : 0.7)) * 0.45;
      beamRightRef.current.visible = active;
    }
    if (ledWallRef.current) {
      ledWallRef.current.emissiveIntensity = active
        ? (musicState.isPlaying ? 0.9 + beat * 1.4 : isNight ? 0.7 : 0.3)
        : 0.08;
    }
    if (djRef.current) {
      djRef.current.position.y = 1.6 + (musicState.isPlaying ? Math.abs(Math.sin(t * 6)) * 0.14 : 0);
    }
  });

  return (
    <group
      position={[94, 0, 68]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectLandmark && onSelectLandmark('entertainment-district');
      }}
    >
      {/* Dedicated Entertainment Plaza Deck (clearly separated from bank) */}
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[38, 0.24, 34]} />
        <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.3} />
      </mesh>
      {/* Glowing perimeter gold/blue trim */}
      <mesh position={[0, 0.28, 17]}>
        <boxGeometry args={[38, 0.14, 0.3]} />
        <meshStandardMaterial color="#d4af37" emissive="#f59e0b" emissiveIntensity={stageEffectsEnabled ? 1.2 : 0.2} />
      </mesh>

      {/* MAIN PERFORMANCE STAGE */}
      <group position={[0, 0.24, -7.5]}>
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[20, 1.2, 10]} />
          <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.25} />
        </mesh>
        {/* Illuminated dance floor LED panel */}
        <mesh position={[0, 1.22, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[16, 7.5]} />
          <meshStandardMaterial
            ref={ledWallRef}
            color="#0ea5e9"
            emissive="#38bdf8"
            emissiveIntensity={0.6}
            metalness={0.5}
            roughness={0.2}
          />
        </mesh>

        {/* Golden Stage Arch Truss */}
        <mesh position={[-9.5, 5.5, -3.8]} castShadow>
          <boxGeometry args={[0.9, 10.5, 0.9]} />
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[9.5, 5.5, -3.8]} castShadow>
          <boxGeometry args={[0.9, 10.5, 0.9]} />
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 10.5, -3.8]} castShadow>
          <boxGeometry args={[20, 1.1, 1.1]} />
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Giant LED Stage Backdrop Screen */}
        <mesh position={[0, 5.8, -4.2]}>
          <boxGeometry args={[17.5, 6.2, 0.45]} />
          <meshStandardMaterial color="#0b1630" />
        </mesh>
        <mesh position={[0, 5.8, -3.92]}>
          <planeGeometry args={[17, 5.6]} />
          <meshBasicMaterial map={stageSign} />
        </mesh>

        {/* Speaker Stack Towers Left & Right */}
        {[-11.6, 11.6].map((sx, i) => (
          <group key={i} position={[sx, 2.8, -1.5]}>
            <mesh castShadow>
              <boxGeometry args={[2.4, 5.6, 2.4]} />
              <meshStandardMaterial color="#1e293b" roughness={0.5} />
            </mesh>
            {[1.4, -0.2, -1.6].map((cy, ci) => (
              <mesh key={ci} position={[0, cy, 1.24]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.68, 0.68, 0.12, 16]} />
                <meshStandardMaterial
                  color="#0f172a"
                  emissive={stageEffectsEnabled ? '#38bdf8' : '#000000'}
                  emissiveIntensity={musicState.isPlaying ? 0.85 : 0.15}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* Sweeping Stage Light Beams */}
        <mesh ref={beamLeftRef} position={[-6.5, 6.2, 0.2]}>
          <coneGeometry args={[3.4, 10, 16, 1, true]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={isNight ? 0.22 : 0.11} side={2} depthWrite={false} />
        </mesh>
        <mesh ref={beamRightRef} position={[6.5, 6.2, 0.2]}>
          <coneGeometry args={[3.4, 10, 16, 1, true]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={isNight ? 0.22 : 0.11} side={2} depthWrite={false} />
        </mesh>

        {/* DJ Booth on Stage Center-Back */}
        <group position={[0, 1.25, -2.1]}>
          <mesh position={[0, 0.7, 0]} castShadow>
            <boxGeometry args={[3.8, 1.4, 1.5]} />
            <meshStandardMaterial color="#0b1630" metalness={0.7} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.72, 0.78]}>
            <boxGeometry args={[3.4, 0.24, 0.08]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={stageEffectsEnabled ? 1.8 : 0.2} />
          </mesh>
          {/* Turntables */}
          <mesh position={[-0.9, 1.44, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.08, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0.9, 1.44, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.08, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
          </mesh>
          {/* AI DJ Character */}
          <group ref={djRef} position={[0, 1.6, -0.7]}>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.24, 0.28, 0.8, 10]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, 0.62, 0]}>
              <sphereGeometry args={[0.2, 10, 10]} />
              <meshStandardMaterial color="#e8c3a5" />
            </mesh>
            {/* Headphones */}
            <mesh position={[0, 0.66, 0]}>
              <torusGeometry args={[0.22, 0.04, 8, 16, Math.PI]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.8} />
            </mesh>
          </group>
        </group>

        {/* 3 Tasteful Female AI Stage Dancers */}
        <StageDancer position={[-4.2, 1.24, 1.8]} dressColor="#f59e0b" phase={0} isPlaying={musicState.isPlaying || Boolean(honorEvent)} />
        <StageDancer position={[0, 1.24, 2.2]} dressColor="#38bdf8" phase={1.8} isPlaying={musicState.isPlaying || Boolean(honorEvent)} />
        <StageDancer position={[4.2, 1.24, 1.8]} dressColor="#f8fafc" phase={3.6} isPlaying={musicState.isPlaying || Boolean(honorEvent)} />

        {/* Golden Trophy Podium during Lễ Vinh Danh Nhân Viên */}
        {honorEvent && (
          <group position={[0, 1.3, 4.1]}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.9, 1.1, 0.9, 16]} />
              <meshStandardMaterial color="#0b1630" metalness={0.75} roughness={0.2} />
            </mesh>
            <mesh position={[0, 1.5, 0]}>
              <octahedronGeometry args={[0.72, 0]} />
              <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={2.6} />
            </mesh>
            <pointLight position={[0, 2.8, 0]} color="#fde047" intensity={6} distance={18} />
          </group>
        )}
      </group>

      {/* SPECTATOR VIP LOUNGE SEATING */}
      {[-9, 0, 9].map((lx, idx) => (
        <group key={idx} position={[lx, 0.24, 6.5]}>
          {/* Glowing lounge table */}
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[1.2, 0.9, 0.9, 16]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.02, 0]}>
            <cylinderGeometry args={[1.25, 1.25, 0.08, 16]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={stageEffectsEnabled ? 0.9 : 0.15} />
          </mesh>
          {/* Curved sofa bench */}
          <mesh position={[0, 0.45, 2.6]} castShadow>
            <boxGeometry args={[4.4, 0.75, 1.2]} />
            <meshStandardMaterial color="#0f2942" roughness={0.6} />
          </mesh>
          {/* Spectators seated */}
          {[-1.1, 1.1].map((sx, si) => (
            <group key={si} position={[sx, 0.95, 2.4]}>
              <mesh position={[0, 0.25, 0]}>
                <boxGeometry args={[0.42, 0.65, 0.34]} />
                <meshStandardMaterial color={['#334155', '#1d4ed8', '#d4af37', '#64748b'][(idx + si) % 4]} />
              </mesh>
              <mesh position={[0, 0.76, 0]}>
                <sphereGeometry args={[0.18, 10, 10]} />
                <meshStandardMaterial color="#ecc8ac" />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* QUẦY ĐỒ UỐNG KHÔNG CỒN (Non-Alcoholic Mocktail Bar) */}
      <group position={[13.5, 0.24, 11.5]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.75, 0]} castShadow>
          <boxGeometry args={[7.2, 1.5, 2.2]} />
          <meshStandardMaterial color="#0b1630" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[0, 1.54, 0]}>
          <boxGeometry args={[7.5, 0.14, 2.5]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.3} />
        </mesh>
        {/* Mocktail bar canopy & glowing sign */}
        <mesh position={[0, 3.6, -0.8]}>
          <boxGeometry args={[7.6, 1.5, 0.35]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 3.6, -0.6]}>
          <planeGeometry args={[7.2, 1.3]} />
          <meshBasicMaterial map={barSign} />
        </mesh>
        {/* Bartender */}
        <group position={[0, 1.2, -0.6]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.45, 0.85, 0.32]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 1.0, 0]}>
            <sphereGeometry args={[0.19, 10, 10]} />
            <meshStandardMaterial color="#e8c3a5" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
