import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBuildingWindowTexture,
  createPlazaTexture,
  createRoadTexture,
  createSignTexture,
} from '../utils/textures';
import { ExoticSupercarMesh } from './SupercarModels';

// Choreographed LED Rainbow-Gold & Turquoise Musical Dubai Fountain at (0, 0, 52)
function CentralFountain({ isNight }) {
  const jetsRef = useRef();
  const ringRef = useRef();
  const ledRingRef = useRef();
  const jetCount = 34;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (jetsRef.current) {
      for (let i = 0; i < jetCount; i++) {
        let radius = 5.8;
        let angle = 0;
        let h = 1.6;
        let width = 0.18;
        if (i === 0) {
          // Tall central geyser
          radius = 0;
          h = 5.4 + Math.sin(t * 2.6) * 2.1;
          width = 0.34;
        } else if (i < 13) {
          const idx = i - 1;
          angle = (idx / 12) * Math.PI * 2 + t * 0.32;
          radius = 2.6;
          h = 3.1 + Math.sin(t * 3.5 + idx * 0.52) * 1.5;
          width = 0.23;
        } else {
          const idx = i - 13;
          angle = (idx / 21) * Math.PI * 2 - t * 0.18;
          radius = 5.9;
          h = 1.8 + Math.sin(t * 3.0 + idx * 0.4) * 1.05;
          width = 0.17;
        }
        dummy.position.set(Math.cos(angle) * radius, 0.65 + h * 0.5, Math.sin(angle) * radius);
        dummy.scale.set(width, Math.max(0.45, h), width);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        jetsRef.current.setMatrixAt(i, dummy.matrix);

        // Smooth Dubai cyan -> gold -> aqua LED color wave on jets
        const hue = 0.52 + 0.12 * Math.sin(t * 1.2 + i * 0.25);
        colorObj.setHSL(hue, 0.92, isNight ? 0.68 : 0.72);
        jetsRef.current.setColorAt(i, colorObj);
      }
      jetsRef.current.instanceMatrix.needsUpdate = true;
      if (jetsRef.current.instanceColor) jetsRef.current.instanceColor.needsUpdate = true;
    }
    if (ringRef.current) ringRef.current.rotation.y = t * 0.5;
    if (ledRingRef.current) {
      ledRingRef.current.emissive.setHSL((t * 0.08) % 1, 0.85, 0.52);
    }
  });

  return (
    <group position={[0, 0, 54.4]}>
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <cylinderGeometry args={[8.8, 9.2, 0.28, 40]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[8.8, 0.16, 12, 48]} />
        <meshStandardMaterial ref={ledRingRef} color="#f5d061" emissive="#38bdf8" emissiveIntensity={isNight ? 2.2 : 0.9} />
      </mesh>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[6.8, 7.2, 0.72, 36]} />
        <meshStandardMaterial color="#0f172a" roughness={0.28} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.82, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.4, 36]} />
        <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={isNight ? 1.25 : 0.4} roughness={0.1} metalness={0.35} />
      </mesh>
      <group ref={ringRef} position={[0, 1.3, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.7, 1.4, 1.8, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <torusGeometry args={[1.35, 0.12, 12, 32]} />
          <meshStandardMaterial color="#f5d061" metalness={0.9} roughness={0.15} emissive="#f59e0b" emissiveIntensity={1.1} />
        </mesh>
      </group>
      <instancedMesh ref={jetsRef} args={[null, null, jetCount]}>
        <cylinderGeometry args={[0.18, 0.5, 1, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.82} />
      </instancedMesh>
    </group>
  );
}

// Instanced Dubai Palm Trees & Illuminated Streetlamps
function CityGreeneryAndLights({ isNight }) {
  const trunkRef = useRef();
  const crownRef = useRef();
  const poleRef = useRef();
  const bulbRef = useRef();

  const palmPositions = useMemo(() => {
    const pts = [];
    for (let x = -189; x <= 189; x += 21) {
      if (Math.abs(x) > 18) {
        pts.push([x, 0, 62.5]);
        pts.push([x, 0, 77.5]);
        pts.push([x, 0, -52.5]);
      }
      // Outer Ring Boulevard Palm Avenues (Z = +137/+153 and Z = -127/-143)
      if (Math.abs(x) > 22 && Math.abs(x) < 172 && x % 42 === 0) {
        pts.push([x, 0, 137.5]);
        pts.push([x, 0, 152.5]);
        pts.push([x, 0, -127.5]);
        pts.push([x, 0, -142.5]);
      }
    }
    for (let z = -120; z <= 126; z += 36) {
      pts.push([-137.5, 0, z]);
      pts.push([137.5, 0, z]);
    }
    const parkOffsets = [
      [-112, 78], [-106, 94], [-96, 102], [-80, 102], [-74, 90],
      [-110, 88], [-78, 78], [-100, 72], [-88, 106], [-114, 98],
      [-72, 104], [-94, 110],
    ];
    parkOffsets.forEach(([x, z]) => pts.push([x, 0, z]));
    pts.push([-20, 0, 46], [20, 0, 46], [-20, 0, 56], [20, 0, 56]);
    pts.push([74, 0, -44], [84, 0, -44], [104, 0, -44], [114, 0, -44]);
    pts.push([74, 0, 54], [114, 0, 54], [74, 0, 84], [114, 0, 84]);
    return pts;
  }, []);

  const lampPositions = useMemo(() => {
    const pts = [];
    for (let x = -120; x <= 120; x += 20) {
      pts.push([x, 0, 64.2]);
      pts.push([x, 0, -54.2]);
    }
    for (let z = -42; z <= 48; z += 18) {
      pts.push([-56.0, 0, z]);
      pts.push([56.0, 0, z]);
    }
    return pts;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const frondsPerPalm = 7;
    if (trunkRef.current && crownRef.current) {
      let frondIdx = 0;
      palmPositions.forEach(([x, y, z], i) => {
        const hScale = 0.85 + ((i * 19) % 7) * 0.08;
        dummy.position.set(x, y + 2.6 * hScale, z);
        dummy.scale.set(1, hScale, 1);
        dummy.rotation.set(0, (i * 1.1) % Math.PI, 0);
        dummy.updateMatrix();
        trunkRef.current.setMatrixAt(i, dummy.matrix);

        // 7 realistic arching Dubai Date Palm fronds radiating smoothly around every palm crown!
        for (let f = 0; f < frondsPerPalm; f++) {
          const ang = (f / frondsPerPalm) * Math.PI * 2 + (i % 5) * 0.35;
          const droop = 0.45 + (f % 2) * 0.22;
          const dist = 1.25 * hScale;
          dummy.position.set(
            x + Math.sin(ang) * dist,
            y + (5.25 - (f % 2) * 0.18) * hScale,
            z + Math.cos(ang) * dist
          );
          dummy.rotation.set(droop, ang, 0, 'YXZ');
          dummy.scale.set(0.42 * hScale, 0.11 * hScale, 1.55 * hScale);
          dummy.updateMatrix();
          crownRef.current.setMatrixAt(frondIdx++, dummy.matrix);
        }
      });
      trunkRef.current.instanceMatrix.needsUpdate = true;
      crownRef.current.instanceMatrix.needsUpdate = true;
    }

    if (poleRef.current && bulbRef.current) {
      lampPositions.forEach(([x, y, z], i) => {
        dummy.position.set(x, y + 3.2, z);
        dummy.scale.set(1, 1, 1);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        poleRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, y + 6.5, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bulbRef.current.setMatrixAt(i, dummy.matrix);
      });
      poleRef.current.instanceMatrix.needsUpdate = true;
      bulbRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [palmPositions, lampPositions]);

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[null, null, palmPositions.length]} castShadow>
        <cylinderGeometry args={[0.16, 0.34, 5.4, 8]} />
        <meshStandardMaterial color="#6e4e34" roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={crownRef} args={[null, null, palmPositions.length * 7]} castShadow>
        <sphereGeometry args={[1.0, 8, 6]} />
        <meshStandardMaterial color="#1f6b3b" roughness={0.68} />
      </instancedMesh>
      <instancedMesh ref={poleRef} args={[null, null, lampPositions.length]}>
        <cylinderGeometry args={[0.09, 0.14, 6.4, 6]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
      </instancedMesh>
      <instancedMesh ref={bulbRef} args={[null, null, lampPositions.length]}>
        <sphereGeometry args={[0.35, 8, 8]} />
        <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={isNight ? 2.8 : 0.65} />
      </instancedMesh>
    </group>
  );
}

// 5-Star Sail-Shaped Dubai Hotel with Animated Color-Shifting LED Facade!
function BurjRoyalHotel({ isNight, onSelectLandmark }) {
  const winTex = useMemo(() => createBuildingWindowTexture('gold', isNight), [isNight]);
  const ribRefs = useRef([]);
  const signTex = useMemo(
    () =>
      createSignTexture('BURJ ROYAL 5★ HOTEL', 'DUBAI LUXURY RESORT & SUITES', {
        bg: '#1b1305',
        border: '#f59e0b',
        mainColor: '#fef3c7',
        subColor: '#fbbf24',
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    ribRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const hue = (0.11 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.9 + idx * 0.9))) % 1;
      mat.emissive.setHSL(hue, 0.95, 0.52);
      mat.emissiveIntensity = isNight ? 2.2 : 0.95;
    });
  });

  return (
    <group
      position={[94, 0, -68]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectLandmark && onSelectLandmark('five-star-hotel');
      }}
    >
      <mesh position={[0, 0.7, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[20, 21, 1.4, 32]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.45, 9]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[22, 9]} />
        <meshStandardMaterial color="#06b6d4" emissive="#0284c7" emissiveIntensity={isNight ? 0.95 : 0.3} roughness={0.12} />
      </mesh>
      <mesh position={[0, 18, -2]} castShadow receiveShadow>
        <boxGeometry args={[20, 34, 12]} />
        <meshStandardMaterial map={winTex} metalness={0.65} roughness={0.2} emissive="#f59e0b" emissiveIntensity={isNight ? 0.3 : 0.06} />
      </mesh>
      <mesh position={[0, 38, -2]} castShadow>
        <boxGeometry args={[14, 8, 9]} />
        <meshStandardMaterial map={winTex} metalness={0.7} roughness={0.18} />
      </mesh>
      {/* Animated Color-Shifting LED Sail Ribs */}
      {[-9.6, 0, 9.6].map((rx, idx) => (
        <mesh key={idx} position={[rx, 21, 4.4]} castShadow>
          <boxGeometry args={[0.95, 41, 1.25]} />
          <meshStandardMaterial
            ref={(el) => (ribRefs.current[idx] = el)}
            color="#f5d061"
            metalness={0.85}
            roughness={0.18}
            emissive="#f59e0b"
            emissiveIntensity={1.4}
          />
        </mesh>
      ))}
      <mesh position={[0, 46, -2]}>
        <cylinderGeometry args={[0.35, 1.2, 11, 10]} />
        <meshStandardMaterial color="#f5d061" metalness={0.9} roughness={0.2} emissive="#f59e0b" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[0, 29, 4.7]}>
        <planeGeometry args={[17, 4.2]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
    </group>
  );
}

// Grand Shopping Mall with Animated Glowing Dome LED Rings
function DubaiGrandMall({ isNight, onSelectLandmark }) {
  const domeRingRef = useRef();
  const mallSign = useMemo(
    () =>
      createSignTexture('DUBAI GRAND MALL', 'TRUNG TÂM THƯƠNG MẠI QUỐC TẾ', {
        bg: '#0a1933',
        border: '#38bdf8',
        mainColor: '#ffffff',
        subColor: '#fbbf24',
      }),
    []
  );
  const winTex = useMemo(() => createBuildingWindowTexture('teal', isNight), [isNight]);

  useFrame(({ clock }) => {
    if (domeRingRef.current) {
      const t = clock.getElapsedTime();
      domeRingRef.current.emissiveIntensity = (isNight ? 1.8 : 0.8) + Math.sin(t * 2.5) * 0.55;
    }
  });

  return (
    <group
      position={[-94, 0, -64]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectLandmark && onSelectLandmark('dubai-mall');
      }}
    >
      <mesh position={[0, 7.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[42, 15, 28]} />
        <meshStandardMaterial map={winTex} metalness={0.55} roughness={0.25} />
      </mesh>
      <mesh position={[0, 15, 0]} castShadow>
        <sphereGeometry args={[12.5, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={isNight ? 0.75 : 0.25} metalness={0.85} roughness={0.12} transparent opacity={0.84} />
      </mesh>
      <mesh position={[0, 15.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[12.6, 0.35, 10, 40]} />
        <meshStandardMaterial ref={domeRingRef} color="#38bdf8" emissive="#22d3ee" emissiveIntensity={1.5} />
      </mesh>
      <mesh position={[0, 14.8, 14.2]}>
        <boxGeometry args={[42.4, 1.1, 0.6]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} emissive="#f59e0b" emissiveIntensity={isNight ? 1.2 : 0.4} />
      </mesh>
      <mesh position={[0, 9.5, 14.35]}>
        <planeGeometry args={[24, 5.5]} />
        <meshBasicMaterial map={mallSign} />
      </mesh>
    </group>
  );
}

// 1-Level Luxury VIP Parking Bay with Neon LED Roof Strips
function VipSmartParking({ isNight, onSelectLandmark }) {
  const parkSign = useMemo(
    () =>
      createSignTexture('P  VIP SMART PARKING', 'KHU ĐỖ XE VIP – DUY QUANG BANK', {
        bg: '#0b1630',
        border: '#38bdf8',
        mainColor: '#38bdf8',
        subColor: '#f8fafc',
        fontSize: 64,
      }),
    []
  );

  return (
    <group
      position={[-82, 0, 20]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectLandmark && onSelectLandmark('vip-parking');
      }}
    >
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <boxGeometry args={[24, 0.4, 32]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} />
      </mesh>
      <mesh position={[0, 4.6, 0]}>
        <boxGeometry args={[23.5, 0.25, 31]} />
        <meshPhysicalMaterial color="#0ea5e9" transparent opacity={0.35} roughness={0.12} metalness={0.4} />
      </mesh>
      <mesh position={[11.8, 4.6, 0]}>
        <boxGeometry args={[0.25, 0.3, 31.2]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={isNight ? 2.0 : 0.85} />
      </mesh>
      {[
        [-10.5, -14], [10.5, -14], [-10.5, 14], [10.5, 14],
      ].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 2.3, pz]} castShadow>
          <cylinderGeometry args={[0.35, 0.4, 4.6, 10]} />
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}
      {[-9, -3, 3, 9].map((cz, ci) => (
        <React.Fragment key={ci}>
          <group position={[-5.2, 0.4, cz]} rotation={[0, Math.PI / 2, 0]}>
            <ExoticSupercarMesh
              color={['#f8fafc', '#0b1220', '#d4af37', '#1d4ed8'][ci % 4]}
              accent={['#0ea5e9', '#d4af37', '#0f172a', '#f5d061'][ci % 4]}
              isNight={isNight}
              headlightsOn={false}
              hasGtWing={ci % 2 === 0}
              scale={0.88}
            />
          </group>
          <group position={[5.2, 0.4, cz]} rotation={[0, -Math.PI / 2, 0]}>
            <ExoticSupercarMesh
              color={['#dc2626', '#f8fafc', '#0284c7', '#eab308'][ci % 4]}
              accent={['#f5d061', '#ef4444', '#f5d061', '#111827'][ci % 4]}
              isNight={isNight}
              headlightsOn={false}
              hasGtWing={ci % 2 === 1}
              scale={0.88}
            />
          </group>
        </React.Fragment>
      ))}
      <mesh position={[12.1, 5.2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[18, 3.8]} />
        <meshBasicMaterial map={parkSign} />
      </mesh>
    </group>
  );
}

// Park & Illuminated Lake
function EmeraldParkAndLake({ isNight, onSelectLandmark }) {
  return (
    <group
      position={[-92, 0, 86]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectLandmark && onSelectLandmark('emerald-park');
      }}
    >
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[48, 0.16, 40]} />
        <meshStandardMaterial color="#166534" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[14, 32]} />
        <meshStandardMaterial color="#0284c7" emissive="#0369a1" emissiveIntensity={isNight ? 0.7 : 0.2} roughness={0.1} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[14.1, 0.16, 8, 40]} />
        <meshStandardMaterial color="#38bdf8" emissive="#22d3ee" emissiveIntensity={isNight ? 1.6 : 0.5} />
      </mesh>
      <mesh position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[28, 0.45, 3.2]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
      </mesh>
    </group>
  );
}

// NEW ADDITIVE VENUE 1: 5-Star Gold Fine Dining Restaurant at (-16, 0, 98)
function GoldRestaurant({ isNight, onSelectLandmark }) {
  const signTex = useMemo(
    () =>
      createSignTexture('GOLD TERRACE 5★', 'NHÀ HÀNG QUỐC TẾ DUBAI FINE DINING', {
        bg: '#1c1205',
        border: '#f5d061',
        mainColor: '#fef3c7',
        subColor: '#fbbf24',
        fontSize: 60,
      }),
    []
  );
  return (
    <group
      position={[-16, 0, 98]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectLandmark && onSelectLandmark('gold-restaurant');
      }}
    >
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <boxGeometry args={[22, 0.5, 16]} />
        <meshStandardMaterial color="#1e293b" roughness={0.35} />
      </mesh>
      <mesh position={[0, 3.2, -1]} castShadow>
        <boxGeometry args={[18, 5.4, 11]} />
        <meshStandardMaterial color="#0b1630" metalness={0.6} roughness={0.25} />
      </mesh>
      <mesh position={[0, 6.0, -1]}>
        <boxGeometry args={[19, 0.45, 12]} />
        <meshStandardMaterial color="#f5d061" emissive="#f59e0b" emissiveIntensity={isNight ? 1.8 : 0.6} />
      </mesh>
      <mesh position={[0, 3.8, 4.6]}>
        <planeGeometry args={[14, 3.2]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
      {/* Outdoor candle-lit dining tables */}
      {[-5.5, 0, 5.5].map((tx, i) => (
        <mesh key={i} position={[tx, 0.9, 6.2]}>
          <cylinderGeometry args={[1.0, 0.7, 0.8, 12]} />
          <meshStandardMaterial color="#f8fafc" emissive="#fde68a" emissiveIntensity={isNight ? 0.45 : 0.1} />
        </mesh>
      ))}
    </group>
  );
}

// NEW ADDITIVE VENUE 2: Staff Wellness Resort & Pool at (16, 0, 98)
function StaffResort({ isNight, onSelectLandmark }) {
  const signTex = useMemo(
    () =>
      createSignTexture('DQ STAFF RESORT', 'KHU NGHỈ DƯỠNG & SPA NHÂN VIÊN', {
        bg: '#06202b',
        border: '#22d3ee',
        mainColor: '#ffffff',
        subColor: '#67e8f9',
        fontSize: 60,
      }),
    []
  );
  return (
    <group
      position={[16, 0, 98]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectLandmark && onSelectLandmark('staff-resort');
      }}
    >
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <boxGeometry args={[22, 0.5, 16]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
      </mesh>
      {/* Turquoise Infinity Spa Pool */}
      <mesh position={[0, 0.55, 3.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 6.8]} />
        <meshStandardMaterial color="#06b6d4" emissive="#22d3ee" emissiveIntensity={isNight ? 1.15 : 0.35} roughness={0.1} />
      </mesh>
      {/* Wellness Villa Pavilion */}
      <mesh position={[0, 2.8, -3.5]} castShadow>
        <boxGeometry args={[17, 4.6, 6.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.25} />
      </mesh>
      <mesh position={[0, 5.3, -3.5]}>
        <boxGeometry args={[18, 0.4, 7.2]} />
        <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={isNight ? 1.8 : 0.5} />
      </mesh>
      <mesh position={[0, 3.2, -0.1]}>
        <planeGeometry args={[13.5, 3.0]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
    </group>
  );
}

// NEW ADDITIVE VENUE 3: Dubai Fun Park with Spinning LED Ferris Wheel at (94, 0, 40)
function DubaiFunPark({ isNight, onSelectLandmark }) {
  const wheelRef = useRef();
  const signTex = useMemo(
    () =>
      createSignTexture('DUBAI FUN PARK', 'KHU VUI CHƠI & VÒNG QUAY LED', {
        bg: '#1e0b36',
        border: '#f59e0b',
        mainColor: '#fde68a',
        subColor: '#38bdf8',
        fontSize: 60,
      }),
    []
  );

  useFrame(({ clock }) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z = clock.getElapsedTime() * 0.38;
    }
  });

  return (
    <group
      position={[94, 0, 40]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectLandmark && onSelectLandmark('dubai-fun-park');
      }}
    >
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <boxGeometry args={[24, 0.4, 18]} />
        <meshStandardMaterial color="#17142b" roughness={0.45} />
      </mesh>
      {/* A-Frame Ferris Wheel Support Legs */}
      <mesh position={[-3.2, 6.8, 0]} rotation={[0, 0, -0.22]}>
        <cylinderGeometry args={[0.35, 0.45, 14, 8]} />
        <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[3.2, 6.8, 0]} rotation={[0, 0, 0.22]}>
        <cylinderGeometry args={[0.35, 0.45, 14, 8]} />
        <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Spinning LED Ferris Wheel */}
      <group ref={wheelRef} position={[0, 12.2, 0]}>
        <mesh>
          <torusGeometry args={[7.4, 0.32, 10, 32]} />
          <meshStandardMaterial color="#38bdf8" emissive="#22d3ee" emissiveIntensity={isNight ? 2.4 : 0.85} />
        </mesh>
        <mesh>
          <torusGeometry args={[4.4, 0.18, 8, 24]} />
          <meshStandardMaterial color="#f5d061" emissive="#f59e0b" emissiveIntensity={isNight ? 2.2 : 0.75} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
          const a = (idx / 8) * Math.PI * 2;
          return (
            <group key={idx} position={[Math.cos(a) * 7.4, Math.sin(a) * 7.4, 0]}>
              <mesh>
                <boxGeometry args={[1.35, 1.35, 1.35]} />
                <meshStandardMaterial
                  color={['#f59e0b', '#38bdf8', '#ec4899', '#22c55e'][idx % 4]}
                  emissive={['#f59e0b', '#38bdf8', '#ec4899', '#22c55e'][idx % 4]}
                  emissiveIntensity={isNight ? 1.5 : 0.4}
                />
              </mesh>
            </group>
          );
        })}
      </group>
      <mesh position={[0, 3.0, 8.6]}>
        <planeGeometry args={[13.5, 3.0]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
    </group>
  );
}

// Surrounding Dubai Glass Skyscrapers with Animated Vertical & Crown LED Light Shows!
function DubaiSkyline({ isNight, onSelectBuilding }) {
  const texBlue = useMemo(() => createBuildingWindowTexture('blue', isNight), [isNight]);
  const texGold = useMemo(() => createBuildingWindowTexture('gold', isNight), [isNight]);
  const texTeal = useMemo(() => createBuildingWindowTexture('teal', isNight), [isNight]);
  const texSilver = useMemo(() => createBuildingWindowTexture('silver', isNight), [isNight]);

  const ledMaterialsRef = useRef([]);
  const beaconMatRef = useRef();

  const billboard1 = useMemo(
    () =>
      createSignTexture('DUY QUANG BANK 3D', 'NGÂN HÀNG THÔNG MINH HÀNG ĐẦU DUBAI', {
        bg: '#061229',
        border: '#d4af37',
        mainColor: '#fde68a',
        subColor: '#38bdf8',
      }),
    []
  );
  const billboard2 = useMemo(
    () =>
      createSignTexture('AI SMART FINANCE 24/7', 'DỊCH VỤ XE SANG ĐƯA ĐÓN VIP MIỄN PHÍ', {
        bg: '#071a2f',
        border: '#38bdf8',
        mainColor: '#ffffff',
        subColor: '#fbbf24',
      }),
    []
  );

  const towers = useMemo(
    () => [
      { id: 'sky-1', name: 'Tháp Tài chính Horizon', x: -42, z: -86, w: 15, d: 14, h: 44, style: 'spire', variant: 'blue', ledHue: 0.54 },
      { id: 'sky-2', name: 'Tháp Pha lê Emirates', x: -16, z: -90, w: 15, d: 14, h: 40, style: 'stepped', variant: 'gold', ledHue: 0.12 },
      { id: 'sky-3', name: 'Tháp Công nghệ Quantum', x: 16, z: -90, w: 15, d: 14, h: 43, style: 'spire', variant: 'teal', ledHue: 0.5 },
      { id: 'sky-4', name: 'Tháp Đôi Marina', x: 42, z: -86, w: 15, d: 14, h: 38, style: 'flat', variant: 'silver', ledHue: 0.6 },
      { id: 'sky-5', name: 'Tháp Ngọc lục bảo', x: -128, z: -78, w: 16, d: 16, h: 36, style: 'stepped', variant: 'teal', ledHue: 0.45 },
      { id: 'sky-6', name: 'Tháp Hoàng kim Plaza', x: 128, z: -76, w: 16, d: 16, h: 41, style: 'spire', variant: 'gold', ledHue: 0.11 },

      { id: 'sky-7', name: 'Trung tâm Chứng khoán Dubai', x: 84, z: -18, w: 16, d: 16, h: 38, style: 'stepped', variant: 'blue', ledHue: 0.56 },
      { id: 'sky-8', name: 'Tháp Kính Ánh Dương', x: 112, z: -20, w: 15, d: 15, h: 44, style: 'spire', variant: 'gold', ledHue: 0.12 },
      { id: 'sky-9', name: 'Tháp FinTech Tower', x: 84, z: 16, w: 15, d: 14, h: 33, style: 'flat', variant: 'teal', ledHue: 0.48 },
      { id: 'sky-10', name: 'Tháp Diamond Heights', x: 114, z: 14, w: 16, d: 16, h: 39, style: 'stepped', variant: 'silver', ledHue: 0.72 },

      { id: 'sky-11', name: 'Tháp Thương mại Sapphire', x: -84, z: -18, w: 16, d: 16, h: 37, style: 'spire', variant: 'blue', ledHue: 0.55 },
      { id: 'sky-12', name: 'Tháp Oasis Corporate', x: -114, z: -16, w: 16, d: 15, h: 42, style: 'stepped', variant: 'gold', ledHue: 0.13 },
      { id: 'sky-13', name: 'Tháp Blue Ocean', x: -114, z: 20, w: 16, d: 16, h: 35, style: 'flat', variant: 'teal', ledHue: 0.51 },

      { id: 'sky-14', name: 'Cao ốc SkyGate West', x: -42, z: 100, w: 15, d: 14, h: 25, style: 'flat', variant: 'silver', ledHue: 0.58 },
      { id: 'sky-15', name: 'Cao ốc SkyGate East', x: 42, z: 100, w: 15, d: 14, h: 27, style: 'stepped', variant: 'blue', ledHue: 0.53 },
      { id: 'sky-16', name: 'Tháp Cảng Biển Dubai', x: 132, z: 92, w: 16, d: 16, h: 34, style: 'spire', variant: 'gold', ledHue: 0.11 },
      { id: 'sky-17', name: 'Tháp Công viên Xanh', x: -132, z: 92, w: 15, d: 15, h: 30, style: 'flat', variant: 'teal', ledHue: 0.46 },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    ledMaterialsRef.current.forEach((mat, idx) => {
      if (!mat) return;
      const baseHue = towers[idx]?.ledHue ?? 0.54;
      const wave = 0.5 + 0.5 * Math.sin(t * 1.9 + idx * 0.75);
      mat.emissive.setHSL((baseHue + wave * 0.08) % 1, 0.92, 0.54);
      mat.emissiveIntensity = (isNight ? 1.65 : 0.72) + wave * (isNight ? 1.4 : 0.55);
    });
    if (beaconMatRef.current) {
      const blink = Math.sin(t * 4.5) > 0.2 ? 3.0 : 0.35;
      beaconMatRef.current.emissiveIntensity = blink;
    }
  });

  const texMap = { blue: texBlue, gold: texGold, teal: texTeal, silver: texSilver };

  return (
    <group>
      {towers.map((t, idx) => {
        const tex = texMap[t.variant];
        const trimColor = t.variant === 'gold' ? '#f5d061' : '#38bdf8';
        return (
          <group
            key={t.id}
            position={[t.x, 0, t.z]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectBuilding && onSelectBuilding(t);
            }}
          >
            {/* Main Glass Tower */}
            <mesh position={[0, t.h / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[t.w, t.h, t.d]} />
              <meshStandardMaterial
                map={tex}
                metalness={0.68}
                roughness={0.2}
                emissive={t.variant === 'gold' ? '#78350f' : '#0c4a6e'}
                emissiveIntensity={isNight ? 0.45 : 0.08}
              />
            </mesh>

            {/* Animated Vertical Corner Neon LED Strips (Left & Right Front Edges!) */}
            {[-t.w / 2 - 0.08, t.w / 2 + 0.08].map((lx, li) => (
              <mesh key={li} position={[lx, t.h / 2, t.d / 2 + 0.08]}>
                <boxGeometry args={[0.36, t.h - 1.2, 0.36]} />
                <meshStandardMaterial
                  ref={li === 0 ? (el) => (ledMaterialsRef.current[idx] = el) : undefined}
                  color={trimColor}
                  emissive={trimColor}
                  emissiveIntensity={isNight ? 2.2 : 0.85}
                />
              </mesh>
            ))}

            {/* Animated Horizontal Mid-Facade & Crown LED Bands */}
            <mesh position={[0, t.h * 0.55, 0]}>
              <boxGeometry args={[t.w + 0.34, 0.42, t.d + 0.34]} />
              <meshStandardMaterial color={trimColor} emissive={trimColor} emissiveIntensity={isNight ? 2.0 : 0.65} />
            </mesh>
            <mesh position={[0, t.h - 0.4, 0]}>
              <boxGeometry args={[t.w + 0.42, 0.78, t.d + 0.42]} />
              <meshStandardMaterial color={trimColor} emissive={trimColor} emissiveIntensity={isNight ? 2.4 : 0.85} />
            </mesh>

            {t.style !== 'flat' && (
              <mesh position={[0, t.h + 3, 0]} castShadow>
                <boxGeometry args={[t.w * 0.68, 6, t.d * 0.68]} />
                <meshStandardMaterial map={tex} metalness={0.75} roughness={0.18} />
              </mesh>
            )}
            {t.style === 'spire' && (
              <group>
                <mesh position={[0, t.h + 10.5, 0]}>
                  <coneGeometry args={[1.4, 9.5, 8]} />
                  <meshStandardMaterial color={trimColor} metalness={0.9} roughness={0.15} emissive={trimColor} emissiveIntensity={isNight ? 1.4 : 0.4} />
                </mesh>
                {/* Blinking Aviation LED Beacon atop Spire */}
                <mesh position={[0, t.h + 15.5, 0]}>
                  <sphereGeometry args={[0.45, 10, 10]} />
                  <meshStandardMaterial
                    ref={idx === 0 ? beaconMatRef : undefined}
                    color="#fecaca"
                    emissive="#ef4444"
                    emissiveIntensity={2.5}
                  />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Roadside Luxury Digital Billboards with Glowing Neon Frames */}
      {[
        { pos: [34, 0, 78], rot: -0.35, tex: billboard1, col: '#f5d061' },
        { pos: [-34, 0, 78], rot: 0.35, tex: billboard2, col: '#38bdf8' },
      ].map((b, i) => (
        <group key={i} position={b.pos} rotation={[0, b.rot, 0]}>
          <mesh position={[0, 4.5, 0]}>
            <cylinderGeometry args={[0.4, 0.55, 9, 8]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 9.8, 0]}>
            <boxGeometry args={[14.0, 4.5, 0.6]} />
            <meshStandardMaterial color={b.col} emissive={b.col} emissiveIntensity={isNight ? 1.5 : 0.45} />
          </mesh>
          <mesh position={[0, 9.8, 0.35]}>
            <planeGeometry args={[13.2, 3.7]} />
            <meshBasicMaterial map={b.tex} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Open-World Urban Street Life: Sidewalks, Crosswalks, Working 3-Color Traffic Lights,
// Road Signs, Flower Beds, DQ Coffee & Bistro, Dubai Mart 24/7 & Modern Residential Villas
function OpenWorldUrbanDistrict({ isNight, isRain }) {
  const redRefs = useRef([]);
  const yellowRefs = useRef([]);
  const greenRefs = useRef([]);

  const cafeSignTex = useMemo(
    () =>
      createSignTexture('DQ COFFEE & BISTRO', 'ESPRESSO • PASTRY • OPEN 24/7', {
        width: 768,
        height: 180,
        bg: '#23150d',
        border: '#f5d061',
        mainColor: '#fef3c7',
        subColor: '#fbbf24',
        fontSize: 54,
        subFontSize: 26,
      }),
    []
  );
  const martSignTex = useMemo(
    () =>
      createSignTexture('DUBAI MART 24/7', 'CỬA HÀNG TIỆN LỢI • MINI SUPERMARKET', {
        width: 768,
        height: 180,
        bg: '#08203e',
        border: '#38bdf8',
        mainColor: '#ffffff',
        subColor: '#7dd3fc',
        fontSize: 54,
        subFontSize: 24,
      }),
    []
  );
  const signBankTex = useMemo(
    () =>
      createSignTexture('← DUY QUANG BANK', 'BÃI ĐỖ XE • LỐI VÀO CHÍNH', {
        width: 512,
        height: 160,
        bg: '#0b1933',
        border: '#f5d061',
        mainColor: '#fde68a',
        subColor: '#bae6fd',
        fontSize: 40,
        subFontSize: 22,
      }),
    []
  );

  // Realistic 14-second 3-color traffic light cycle across all 4 intersections!
  useFrame(({ clock }) => {
    const cycle = clock.getElapsedTime() % 14;
    const isGreen = cycle < 6.5;
    const isYellow = cycle >= 6.5 && cycle < 8.5;
    const isRed = cycle >= 8.5;

    for (let i = 0; i < 4; i++) {
      const alt = i % 2 === 1;
      const gOn = alt ? isRed : isGreen;
      const yOn = isYellow;
      const rOn = alt ? isGreen : isRed;
      if (redRefs.current[i]) redRefs.current[i].emissiveIntensity = rOn ? 2.8 : 0.08;
      if (yellowRefs.current[i]) yellowRefs.current[i].emissiveIntensity = yOn ? 2.8 : 0.08;
      if (greenRefs.current[i]) greenRefs.current[i].emissiveIntensity = gOn ? 2.8 : 0.08;
    }
  });

  const intersections = [
    { pos: [-55.4, 0, 63.2], rotY: 0 },
    { pos: [55.4, 0, 63.2], rotY: Math.PI },
    { pos: [-55.4, 0, -53.2], rotY: 0 },
    { pos: [55.4, 0, -53.2], rotY: Math.PI },
  ];

  const crosswalks = [
    { pos: [0, 0.08, 70], rotY: 0, count: 6 },
    { pos: [-54, 0.08, 70], rotY: 0, count: 6 },
    { pos: [54, 0.08, 70], rotY: 0, count: 6 },
    { pos: [-62, 0.08, 62.5], rotY: Math.PI / 2, count: 5 },
    { pos: [62, 0.08, 62.5], rotY: Math.PI / 2, count: 5 },
    { pos: [-62, 0.08, 77.5], rotY: Math.PI / 2, count: 5 },
    { pos: [62, 0.08, 77.5], rotY: Math.PI / 2, count: 5 },
  ];

  return (
    <group>
      {/* 1. RAISED PEDESTRIAN SIDEWALKS (Vỉa hè đi bộ dọc các đại lộ chính) */}
      {[
        { pos: [0, 0.11, 62.6], args: [108, 0.12, 2.8] },
        { pos: [0, 0.11, 77.6], args: [130, 0.12, 3.0] },
        { pos: [0, 0.11, -52.5], args: [108, 0.12, 2.8] },
        { pos: [-54.8, 0.11, 6], args: [2.8, 0.12, 114] },
        { pos: [54.8, 0.11, 6], args: [2.8, 0.12, 114] },
      ].map((sw, i) => (
        <mesh key={i} position={sw.pos} receiveShadow>
          <boxGeometry args={sw.args} />
          <meshStandardMaterial color={isNight ? '#334155' : '#e2e8f0'} roughness={isRain ? 0.18 : 0.72} />
        </mesh>
      ))}

      {/* 2. CRISP WHITE ZEBRA CROSSWALKS (Vạch kẻ đường cho người đi bộ) */}
      {crosswalks.map((cw, ci) => (
        <group key={ci} position={cw.pos} rotation={[0, cw.rotY, 0]}>
          {Array.from({ length: cw.count }).map((_, si) => (
            <mesh key={si} position={[0, 0.01, (si - (cw.count - 1) / 2) * 1.45]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[3.4, 0.65]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 3. WORKING 3-COLOR ANIMATED TRAFFIC LIGHTS (Đèn giao thông xanh–vàng–đỏ) */}
      {intersections.map((tl, idx) => (
        <group key={idx} position={tl.pos} rotation={[0, tl.rotY, 0]}>
          <mesh position={[0, 2.8, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.16, 5.6, 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.78} roughness={0.28} />
          </mesh>
          <mesh position={[0, 5.4, 1.4]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.09, 2.8, 8]} />
            <meshStandardMaterial color="#1e293b" metalness={0.78} roughness={0.28} />
          </mesh>
          <mesh position={[0, 5.2, 2.4]} castShadow>
            <boxGeometry args={[0.42, 1.35, 0.36]} />
            <meshStandardMaterial color="#0f172a" roughness={0.35} />
          </mesh>
          <mesh position={[0.22, 5.58, 2.4]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial ref={(el) => (redRefs.current[idx] = el)} color="#ef4444" emissive="#ef4444" emissiveIntensity={0.2} />
          </mesh>
          <mesh position={[0.22, 5.2, 2.4]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial ref={(el) => (yellowRefs.current[idx] = el)} color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.2} />
          </mesh>
          <mesh position={[0.22, 4.82, 2.4]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial ref={(el) => (greenRefs.current[idx] = el)} color="#22c55e" emissive="#22c55e" emissiveIntensity={2.5} />
          </mesh>
        </group>
      ))}

      {/* 4. ROAD SIGNS & COLORFUL FLOWER PLANTER BEDS (Biển báo & Bồn hoa) */}
      {[
        { pos: [26, 0, 62.6], rotY: 0 },
        { pos: [-26, 0, 62.6], rotY: 0 },
      ].map((sg, i) => (
        <group key={i} position={sg.pos} rotation={[0, sg.rotY, 0]}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.08, 3.6, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 3.4, 0]}>
            <boxGeometry args={[2.8, 0.9, 0.1]} />
            <meshStandardMaterial color="#0b1830" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh position={[0, 3.4, 0.06]}>
            <planeGeometry args={[2.65, 0.78]} />
            <meshBasicMaterial map={signBankTex} />
          </mesh>
        </group>
      ))}

      {[
        [-36, 62.4], [-14, 62.4], [14, 62.4], [36, 62.4],
        [-36, 46.2], [36, 46.2],
      ].map(([fx, fz], i) => (
        <group key={i} position={[fx, 0.14, fz]}>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 0.44, 1.3]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.46, 0]}>
            <boxGeometry args={[4.0, 0.18, 0.95]} />
            <meshStandardMaterial color="#1f6b3b" roughness={0.88} />
          </mesh>
          {[-1.4, -0.6, 0.2, 1.0, 1.5].map((bx, bi) => (
            <mesh key={bi} position={[bx, 0.62, ((bi % 2) - 0.5) * 0.35]}>
              <sphereGeometry args={[0.16, 8, 8]} />
              <meshStandardMaterial color={['#f43f5e', '#fbbf24', '#ec4899', '#f97316', '#facc15'][(i + bi) % 5]} roughness={0.65} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 5. DQ COFFEE & BISTRO (Quán cà phê hiện đại kính + mái hiên + bàn dù ngoài trời) */}
      <group position={[39, 0, 88]}>
        <mesh position={[0, 0.1, 0]} receiveShadow>
          <boxGeometry args={[18, 0.2, 15]} />
          <meshStandardMaterial color="#e7e2d7" roughness={0.5} />
        </mesh>
        {/* Main Café Architecture */}
        <mesh position={[0, 2.5, 2.2]} castShadow receiveShadow>
          <boxGeometry args={[14.4, 4.8, 8.2]} />
          <meshStandardMaterial color="#3b2619" roughness={0.48} />
        </mesh>
        {/* Panoramic Café Glass Storefront */}
        <mesh position={[0, 2.1, -1.95]}>
          <boxGeometry args={[12.8, 3.8, 0.16]} />
          <meshPhysicalMaterial color="#fef3c7" transparent opacity={0.42} roughness={0.08} metalness={0.2} />
        </mesh>
        {/* Warm Café Interior Counter Glow */}
        <mesh position={[0, 1.1, 0.4]}>
          <boxGeometry args={[9.5, 1.2, 1.4]} />
          <meshStandardMaterial color="#784c28" roughness={0.35} />
        </mesh>
        {/* Cantilevered Gold-Trimmed Café Canopy & Sign */}
        <mesh position={[0, 4.95, -2.5]} castShadow>
          <boxGeometry args={[15.4, 0.4, 3.6]} />
          <meshStandardMaterial color="#1e130c" roughness={0.4} />
        </mesh>
        <mesh position={[0, 5.85, -3.9]}>
          <boxGeometry args={[11.2, 1.9, 0.24]} />
          <meshStandardMaterial color="#23150d" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, 5.85, -4.04]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[10.8, 1.72]} />
          <meshBasicMaterial map={cafeSignTex} />
        </mesh>
        {/* 3 Outdoor Café Patio Umbrella Tables */}
        {[-4.8, 0, 4.8].map((tx, i) => (
          <group key={i} position={[tx, 0.2, -4.6]}>
            <mesh position={[0, 0.78, 0]} castShadow>
              <cylinderGeometry args={[0.72, 0.72, 0.08, 16]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
            <mesh position={[0, 1.25, 0]}>
              <cylinderGeometry args={[0.04, 0.05, 2.5, 8]} />
              <meshStandardMaterial color="#c9a23f" metalness={0.85} />
            </mesh>
            <mesh position={[0, 2.55, 0]} castShadow>
              <coneGeometry args={[1.65, 0.65, 12]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#b45309' : '#0f294a'} roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 6. DUBAI MART 24/7 (Cửa hàng tiện lợi hiện đại có kính, kệ hàng & quầy thu ngân) */}
      <group position={[-42, 0, 88]}>
        <mesh position={[0, 0.1, 0]} receiveShadow>
          <boxGeometry args={[19, 0.2, 15]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
        </mesh>
        <mesh position={[0, 2.6, 2.0]} castShadow receiveShadow>
          <boxGeometry args={[16.2, 5.0, 9.2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        {/* Bright Convenience Store Glass Front + Visible Interior Product Shelves */}
        <mesh position={[0, 2.1, -2.65]}>
          <boxGeometry args={[14.4, 3.9, 0.16]} />
          <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.35} roughness={0.06} metalness={0.2} />
        </mesh>
        {[-4.2, 0, 4.2].map((sx, i) => (
          <mesh key={i} position={[sx, 1.35, 1.8]}>
            <boxGeometry args={[2.2, 2.3, 4.2]} />
            <meshStandardMaterial color={['#0ea5e9', '#f59e0b', '#10b981'][i]} roughness={0.55} />
          </mesh>
        ))}
        {/* Illuminated Cyan Roof Fascia & DUBAI MART 24/7 Sign */}
        <mesh position={[0, 5.2, -2.8]} castShadow>
          <boxGeometry args={[17.2, 0.45, 2.8]} />
          <meshStandardMaterial color="#08203e" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[0, 5.0, -4.22]}>
          <boxGeometry args={[17.0, 0.14, 0.1]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={isNight ? 2.2 : 0.8} />
        </mesh>
        <mesh position={[0, 6.05, -3.9]}>
          <boxGeometry args={[12.2, 1.9, 0.24]} />
          <meshStandardMaterial color="#08203e" />
        </mesh>
        <mesh position={[0, 6.05, -4.04]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[11.8, 1.72]} />
          <meshBasicMaterial map={martSignTex} />
        </mesh>
      </group>

      {/* 7. MODERN DUBAI RESIDENTIAL VILLAS & OFFICES (Khu nhà dân & văn phòng kiến trúc riêng) */}
      {[
        { pos: [-88, 0, -14], rotY: Math.PI / 2, accent: '#d4af37', tint: '#f8fafc' },
        { pos: [-88, 0, -34], rotY: Math.PI / 2, accent: '#38bdf8', tint: '#f1f5f9' },
        { pos: [88, 0, -14], rotY: -Math.PI / 2, accent: '#10b981', tint: '#f8fafc' },
        { pos: [88, 0, -34], rotY: -Math.PI / 2, accent: '#f59e0b', tint: '#f3efe8' },
      ].map((v, i) => (
        <group key={i} position={v.pos} rotation={[0, v.rotY, 0]}>
          <mesh position={[0, 0.12, 0]} receiveShadow>
            <boxGeometry args={[16, 0.24, 15]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
          </mesh>
          {/* Ground Floor Volume */}
          <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[13.2, 4.2, 11.4]} />
            <meshStandardMaterial color={v.tint} roughness={0.38} />
          </mesh>
          {/* Upper Cantilevered Balcony Floor */}
          <mesh position={[0.6, 5.9, 0.8]} castShadow receiveShadow>
            <boxGeometry args={[11.8, 3.6, 10.6]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.34} />
          </mesh>
          {/* Panoramic Dark-Frame Glass Windows & Front Door */}
          <mesh position={[0, 2.0, 5.75]}>
            <boxGeometry args={[2.2, 3.4, 0.14]} />
            <meshStandardMaterial color="#3b2619" roughness={0.35} />
          </mesh>
          {[-4.2, 4.2].map((wx, wi) => (
            <mesh key={wi} position={[wx, 2.3, 5.76]}>
              <boxGeometry args={[3.2, 2.4, 0.12]} />
              <meshPhysicalMaterial color="#1e3a5f" roughness={0.08} metalness={0.75} />
            </mesh>
          ))}
          <mesh position={[0.6, 6.0, 6.14]}>
            <boxGeometry args={[9.4, 2.3, 0.12]} />
            <meshPhysicalMaterial color="#1e3a5f" roughness={0.08} metalness={0.78} />
          </mesh>
          {/* Architectural Roof Accent Trim */}
          <mesh position={[0.6, 7.8, 0.8]}>
            <boxGeometry args={[12.4, 0.22, 11.2]} />
            <meshStandardMaterial color={v.accent} metalness={0.8} roughness={0.22} emissive={v.accent} emissiveIntensity={isNight ? 1.1 : 0.15} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ============================================================================
// EXPANDED DUBAI METROPOLIS: Burj DQ Spire, Twin Financial Towers, Dubai Marina
// Canal + Luxury Yachts, Dubai Opera Dome & Animated LED Gateway Arches!
// ============================================================================
function ExpandedDubaiMetropolis({ isNight }) {
  const skybridgeLedRef = useRef();
  const spireRingRef = useRef();
  const gatewayLedRef = useRef();
  const winTex = useMemo(() => createBuildingWindowTexture('#0ea5e9', '#fde68a'), []);
  const goldWinTex = useMemo(() => createBuildingWindowTexture('#d4af37', '#38bdf8'), []);
  const operaSignTex = useMemo(
    () =>
      createSignTexture('DUBAI OPERA & ART DOME', 'DQ CULTURAL WATERFRONT', {
        bg: '#081734',
        border: '#f5d061',
        mainColor: '#fef3c7',
        subColor: '#7dd3fc',
        fontSize: 44,
        subFontSize: 22,
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (skybridgeLedRef.current) {
      skybridgeLedRef.current.emissive.setHSL(0.55 + Math.sin(t * 0.7) * 0.08, 0.92, 0.55);
      skybridgeLedRef.current.emissiveIntensity = isNight ? 2.4 : 0.85;
    }
    if (spireRingRef.current) {
      spireRingRef.current.emissive.setHSL(0.12 + Math.sin(t * 0.9) * 0.04, 0.95, 0.55);
      spireRingRef.current.emissiveIntensity = isNight ? 2.8 : 0.95;
    }
    if (gatewayLedRef.current) {
      gatewayLedRef.current.emissive.setHSL((0.52 + Math.sin(t * 0.55) * 0.18 + 1) % 1, 0.9, 0.55);
      gatewayLedRef.current.emissiveIntensity = isNight ? 2.3 : 0.75;
    }
  });

  return (
    <group>
      {/* 1. BURJ DQ MEGATALL ICONIC SPIRE (145m Tall Tiered Dubai Landmark at [182, 0, -152]) */}
      <group position={[182, 0, -152]}>
        <mesh position={[0, 4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[20, 23, 8, 8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.22} />
        </mesh>
        {[
          { y: 24, h: 34, r: 14.5 },
          { y: 54, h: 30, r: 11.2 },
          { y: 80, h: 26, r: 8.2 },
          { y: 103, h: 22, r: 5.4 },
          { y: 122, h: 18, r: 3.0 },
        ].map((tier, idx) => (
          <group key={idx} position={[0, tier.y, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[tier.r * 0.92, tier.r, tier.h, 8]} />
              <meshPhysicalMaterial
                map={idx % 2 === 0 ? winTex : goldWinTex}
                metalness={0.82}
                roughness={0.14}
                clearcoat={0.9}
                emissive={isNight ? '#1e3a5f' : '#0b1830'}
                emissiveIntensity={isNight ? 0.55 : 0.08}
              />
            </mesh>
            <mesh position={[0, tier.h / 2 - 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[tier.r * 0.96, 0.35, 10, 32]} />
              <meshStandardMaterial
                ref={idx === 2 ? spireRingRef : undefined}
                color="#f5d061"
                emissive="#f59e0b"
                emissiveIntensity={isNight ? 2.4 : 0.7}
              />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 140, 0]}>
          <cylinderGeometry args={[0.18, 1.4, 22, 10]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[0, 151.5, 0]}>
          <sphereGeometry args={[0.7, 10, 10]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={3.2} />
        </mesh>
      </group>

      {/* 2. DQ FINANCIAL DISTRICT TWIN TOWERS + ILLUMINATED SKYBRIDGE ([176, 0, 22] & [176, 0, -24]) */}
      <group position={[176, 0, -1]}>
        {[-23, 23].map((tz, ti) => (
          <group key={ti} position={[0, 0, tz]}>
            <mesh position={[0, 36, 0]} castShadow receiveShadow>
              <boxGeometry args={[22, 72, 22]} />
              <meshPhysicalMaterial
                map={ti === 0 ? winTex : goldWinTex}
                metalness={0.8}
                roughness={0.16}
                clearcoat={0.85}
                emissive={isNight ? '#0e294b' : '#091529'}
                emissiveIntensity={isNight ? 0.55 : 0.08}
              />
            </mesh>
            {[
              [-11.2, -11.2], [11.2, -11.2], [-11.2, 11.2], [11.2, 11.2],
            ].map(([lx, lz], li) => (
              <mesh key={li} position={[lx, 36, lz]}>
                <boxGeometry args={[0.45, 72, 0.45]} />
                <meshStandardMaterial
                  color={ti === 0 ? '#38bdf8' : '#f5d061'}
                  emissive={ti === 0 ? '#0ea5e9' : '#f59e0b'}
                  emissiveIntensity={isNight ? 2.2 : 0.6}
                />
              </mesh>
            ))}
            <mesh position={[0, 73.6, 0]}>
              <boxGeometry args={[23.2, 2.8, 23.2]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.35} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 44, 0]} castShadow>
          <boxGeometry args={[10, 5.2, 25]} />
          <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.58} metalness={0.75} roughness={0.08} />
        </mesh>
        <mesh position={[-5.2, 41.4, 0]}>
          <boxGeometry args={[0.45, 0.5, 25.4]} />
          <meshStandardMaterial ref={skybridgeLedRef} color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={2.0} />
        </mesh>
        <mesh position={[5.2, 41.4, 0]}>
          <boxGeometry args={[0.45, 0.5, 25.4]} />
          <meshStandardMaterial color="#f5d061" emissive="#f59e0b" emissiveIntensity={isNight ? 2.2 : 0.65} />
        </mesh>
      </group>

      {/* 3. DUBAI MARINA WATERFRONT CANAL, ARCHED LED BRIDGE & 3 LUXURY WHITE YACHTS ([-156, 0, 152]) */}
      <group position={[-156, 0, 152]}>
        <mesh position={[0, 0.16, 0]} receiveShadow>
          <boxGeometry args={[92, 0.32, 46]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[82, 36]} />
          <meshPhysicalMaterial
            color="#0284c7"
            emissive="#0369a1"
            emissiveIntensity={isNight ? 0.95 : 0.25}
            roughness={0.08}
            metalness={0.4}
            clearcoat={1.0}
          />
        </mesh>
        {[-18.2, 18.2].map((mz, mi) => (
          <mesh key={mi} position={[0, 0.38, mz]}>
            <boxGeometry args={[82.4, 0.12, 0.22]} />
            <meshStandardMaterial color="#38bdf8" emissive="#22d3ee" emissiveIntensity={isNight ? 2.4 : 0.7} />
          </mesh>
        ))}
        <group position={[0, 0.4, 0]}>
          <mesh position={[0, 4.2, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[18.5, 0.55, 10, 32, Math.PI]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.35} />
          </mesh>
          <mesh position={[0, 4.2, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[19.1, 0.18, 8, 32, Math.PI]} />
            <meshStandardMaterial color="#f5d061" emissive="#fbbf24" emissiveIntensity={isNight ? 2.4 : 0.8} />
          </mesh>
          <mesh position={[0, 2.6, 0]} castShadow>
            <boxGeometry args={[4.4, 0.35, 39]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
          </mesh>
        </group>
        {[-26, -14, 24].map((yx, yi) => (
          <group key={yi} position={[yx, 0.52, yi === 2 ? -6 : 6]} rotation={[0, yi === 2 ? 0.2 : -0.15, 0]}>
            <mesh position={[0, 0.5, 0]} castShadow>
              <boxGeometry args={[4.2, 1.0, 12.6]} />
              <meshPhysicalMaterial color="#ffffff" roughness={0.14} metalness={0.22} clearcoat={1.0} />
            </mesh>
            <mesh position={[0, 0.52, 7.2]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[2.1, 2.8, 4]} />
              <meshPhysicalMaterial color="#ffffff" roughness={0.14} clearcoat={1.0} />
            </mesh>
            <mesh position={[0, 1.48, -0.8]} castShadow>
              <boxGeometry args={[3.2, 1.1, 6.8]} />
              <meshPhysicalMaterial color="#0b1830" metalness={0.88} roughness={0.08} clearcoat={1.0} />
            </mesh>
            <mesh position={[0, 0.95, 0]}>
              <boxGeometry args={[4.3, 0.12, 12.4]} />
              <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[4.4, 0.08, 12.2]} />
              <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={isNight ? 2.2 : 0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4. DUBAI OPERA & CULTURAL DOME PAVILION ([158, 0, 148]) */}
      <group position={[158, 0, 148]}>
        <mesh position={[0, 0.3, 0]} receiveShadow>
          <cylinderGeometry args={[28, 30, 0.6, 36]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.64, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[21, 26.5, 36]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={isNight ? 1.4 : 0.35} roughness={0.1} />
        </mesh>
        <mesh position={[0, 1.2, 0]} castShadow scale={[1.1, 0.72, 1.0]}>
          <sphereGeometry args={[19, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
          <meshPhysicalMaterial color="#f8fafc" metalness={0.35} roughness={0.2} clearcoat={0.95} />
        </mesh>
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((ang, ai) => (
          <mesh key={ai} position={[0, 1.3, 0]} rotation={[0, ang, 0]} scale={[1.12, 0.74, 1.0]}>
            <torusGeometry args={[19.1, 0.32, 8, 32, Math.PI]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} emissive="#f59e0b" emissiveIntensity={isNight ? 1.8 : 0.45} />
          </mesh>
        ))}
        <mesh position={[0, 5.2, -22.5]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[14, 3.2]} />
          <meshBasicMaterial map={operaSignTex} />
        </mesh>
      </group>

      {/* 5. ILLUMINATED DUBAI BOULEVARD LED GATEWAY ARCHES spanning main avenues! */}
      {[
        { pos: [0, 0, 70], rotY: Math.PI / 2, span: 15.5 },
        { pos: [-62, 0, 42], rotY: 0, span: 14.5 },
        { pos: [62, 0, 42], rotY: 0, span: 14.5 },
        { pos: [0, 0, 145], rotY: Math.PI / 2, span: 15.5 },
      ].map((arch, idx) => (
        <group key={idx} position={arch.pos} rotation={[0, arch.rotY, 0]}>
          {[-arch.span / 2, arch.span / 2].map((ax, ai) => (
            <mesh key={ai} position={[ax, 5.2, 0]} castShadow>
              <boxGeometry args={[0.9, 10.4, 1.1]} />
              <meshStandardMaterial color="#f8fafc" metalness={0.35} roughness={0.22} />
            </mesh>
          ))}
          <mesh position={[0, 10.4, 0]} castShadow>
            <boxGeometry args={[arch.span + 1.2, 0.9, 1.2]} />
            <meshStandardMaterial color="#0b1830" metalness={0.75} roughness={0.22} />
          </mesh>
          <mesh position={[0, 9.85, 0]}>
            <boxGeometry args={[arch.span + 0.6, 0.24, 1.32]} />
            <meshStandardMaterial
              ref={idx === 0 ? gatewayLedRef : undefined}
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={isNight ? 2.4 : 0.75}
            />
          </mesh>
          <mesh position={[0, 10.95, 0]}>
            <boxGeometry args={[arch.span + 1.0, 0.16, 1.28]} />
            <meshStandardMaterial color="#f5d061" emissive="#fbbf24" emissiveIntensity={isNight ? 2.2 : 0.6} />
          </mesh>
        </group>
      ))}

      {/* 6. EXPANDED OUTER RING SKYLINE TOWERS (360-degree Dubai Metropolis Horizon!) */}
      {[
        { pos: [-176, 0, -25], w: 22, d: 22, h: 66, col: '#0ea5e9', led: '#38bdf8' },
        { pos: [-176, 0, -78], w: 24, d: 20, h: 82, col: '#d4af37', led: '#f5d061' },
        { pos: [-174, 0, -145], w: 26, d: 24, h: 94, col: '#6366f1', led: '#38bdf8' },
        { pos: [-92, 0, -168], w: 24, d: 20, h: 74, col: '#14b8a6', led: '#2dd4bf' },
        { pos: [0, 0, -172], w: 30, d: 22, h: 88, col: '#d4af37', led: '#f5d061' },
        { pos: [92, 0, -168], w: 24, d: 20, h: 78, col: '#38bdf8', led: '#38bdf8' },
        { pos: [0, 0, 180], w: 32, d: 22, h: 64, col: '#0284c7', led: '#f5d061' },
        { pos: [88, 0, 178], w: 22, d: 20, h: 58, col: '#f59e0b', led: '#fbbf24' },
        { pos: [-84, 0, 178], w: 22, d: 20, h: 62, col: '#0ea5e9', led: '#22d3ee' },
      ].map((b, idx) => (
        <group key={idx} position={b.pos}>
          <mesh position={[0, b.h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshPhysicalMaterial
              map={idx % 2 === 0 ? winTex : goldWinTex}
              metalness={0.78}
              roughness={0.18}
              emissive={isNight ? '#0e2444' : '#081326'}
              emissiveIntensity={isNight ? 0.5 : 0.08}
            />
          </mesh>
          <mesh position={[0, b.h + 5, 0]}>
            <boxGeometry args={[b.w * 0.68, 10, b.d * 0.68]} />
            <meshPhysicalMaterial map={goldWinTex} metalness={0.82} roughness={0.15} />
          </mesh>
          <mesh position={[0, b.h + 0.3, 0]}>
            <boxGeometry args={[b.w + 0.6, 0.55, b.d + 0.6]} />
            <meshStandardMaterial color={b.led} emissive={b.led} emissiveIntensity={isNight ? 2.2 : 0.55} />
          </mesh>
          <mesh position={[0, b.h + 10.3, 0]}>
            <boxGeometry args={[b.w * 0.72, 0.45, b.d * 0.72]} />
            <meshStandardMaterial color={b.col} emissive={b.col} emissiveIntensity={isNight ? 2.4 : 0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function DubaiCity({ timeOfDay, weather = 'sunny', onSelectLandmark, onSelectBuilding }) {
  const isNight = timeOfDay === 'night' || timeOfDay === 'evening';
  const isRain = weather === 'rain';
  const plazaTex = useMemo(() => createPlazaTexture(), []);
  const roadTexEW = useMemo(() => {
    const t = createRoadTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(1, 34);
    return t;
  }, []);
  const roadTexNS = useMemo(() => {
    const t = createRoadTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(1, 30);
    return t;
  }, []);

  return (
    <group>
      {/* Massive 720m x 720m Landscaped Dubai Metropolis Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[720, 720]} />
        <meshStandardMaterial color={isNight ? '#0a1220' : '#cfd7df'} roughness={isRain ? 0.28 : 0.92} />
      </mesh>

      {/* Lush Manicured Emerald Park Buffers framing the Bank Plaza */}
      {[
        { pos: [0, 0.02, -48], args: [110, 0.06, 11] },
        { pos: [-53, 0.02, 8], args: [8, 0.06, 108] },
        { pos: [53, 0.02, 8], args: [8, 0.06, 108] },
      ].map((lawn, idx) => (
        <mesh key={idx} position={lawn.pos} receiveShadow>
          <boxGeometry args={lawn.args} />
          <meshStandardMaterial color={isNight ? '#0f3622' : '#256c3d'} roughness={0.9} />
        </mesh>
      ))}

      <mesh position={[0, 0.03, 12]} receiveShadow>
        <boxGeometry args={[112, 0.08, 114]} />
        <meshStandardMaterial
          map={plazaTex}
          color={isNight ? '#94a3b8' : '#f4f6f9'}
          roughness={isRain ? 0.14 : 0.42}
          metalness={isRain ? 0.35 : 0.1}
        />
      </mesh>

      {/* Glowing Plaza Perimeter LED Border */}
      <mesh position={[0, 0.09, 69]}>
        <boxGeometry args={[112, 0.06, 0.25]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={isNight ? 1.8 : 0.5} />
      </mesh>

      {/* VIP Portico Driveway (Cleanly positioned between Mirror Reflecting Pools and Musical Fountain!) */}
      <mesh position={[0, 0.08, 42.0]} receiveShadow>
        <boxGeometry args={[124, 0.06, 5.0]} />
        <meshStandardMaterial color="#273244" roughness={isRain ? 0.18 : 0.75} metalness={isRain ? 0.25 : 0.05} />
      </mesh>

      {/* Inner Grand Multi-Lane Boulevards (extended across the full 420m road network!) */}
      <mesh position={[0, 0.06, 70]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
        <planeGeometry args={[12, 420]} />
        <meshStandardMaterial map={roadTexEW} roughness={isRain ? 0.2 : 0.85} />
      </mesh>
      <mesh position={[0, 0.06, -60]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
        <planeGeometry args={[12, 420]} />
        <meshStandardMaterial map={roadTexEW} roughness={isRain ? 0.2 : 0.85} />
      </mesh>
      <mesh position={[-62, 0.07, 6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[11, 360]} />
        <meshStandardMaterial map={roadTexNS} roughness={isRain ? 0.2 : 0.85} />
      </mesh>
      <mesh position={[62, 0.07, 6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[11, 360]} />
        <meshStandardMaterial map={roadTexNS} roughness={isRain ? 0.2 : 0.85} />
      </mesh>

      {/* Outer Ring Grand Highway Boulevards (Z = +145, Z = -135, X = -145, X = +145) */}
      <mesh position={[0, 0.055, 145]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
        <planeGeometry args={[12, 440]} />
        <meshStandardMaterial map={roadTexEW} roughness={isRain ? 0.2 : 0.85} />
      </mesh>
      <mesh position={[0, 0.055, -135]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
        <planeGeometry args={[12, 440]} />
        <meshStandardMaterial map={roadTexEW} roughness={isRain ? 0.2 : 0.85} />
      </mesh>
      <mesh position={[-145, 0.065, 5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 360]} />
        <meshStandardMaterial map={roadTexNS} roughness={isRain ? 0.2 : 0.85} />
      </mesh>
      <mesh position={[145, 0.065, 5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 360]} />
        <meshStandardMaterial map={roadTexNS} roughness={isRain ? 0.2 : 0.85} />
      </mesh>

      <OpenWorldUrbanDistrict isNight={isNight} isRain={isRain} />
      <ExpandedDubaiMetropolis isNight={isNight} />
      <CentralFountain isNight={isNight} />
      <BurjRoyalHotel isNight={isNight} onSelectLandmark={onSelectLandmark} />
      <DubaiGrandMall isNight={isNight} onSelectLandmark={onSelectLandmark} />
      <VipSmartParking isNight={isNight} onSelectLandmark={onSelectLandmark} />
      <EmeraldParkAndLake isNight={isNight} onSelectLandmark={onSelectLandmark} />
      <GoldRestaurant isNight={isNight} onSelectLandmark={onSelectLandmark} />
      <StaffResort isNight={isNight} onSelectLandmark={onSelectLandmark} />
      <DubaiFunPark isNight={isNight} onSelectLandmark={onSelectLandmark} />
      <DubaiSkyline isNight={isNight} onSelectBuilding={onSelectBuilding} />
      <CityGreeneryAndLights isNight={isNight} />
    </group>
  );
}
