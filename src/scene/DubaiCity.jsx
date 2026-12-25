import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBuildingWindowTexture,
  createPlazaTexture,
  createRoadTexture,
  createSignTexture,
} from '../utils/textures';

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
    for (let x = -126; x <= 126; x += 21) {
      if (Math.abs(x) > 18) {
        pts.push([x, 0, 62.5]);
        pts.push([x, 0, 77.5]);
        pts.push([x, 0, -52.5]);
      }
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
    if (trunkRef.current && crownRef.current) {
      palmPositions.forEach(([x, y, z], i) => {
        const hScale = 0.85 + ((i * 19) % 7) * 0.08;
        dummy.position.set(x, y + 2.6 * hScale, z);
        dummy.scale.set(1, hScale, 1);
        dummy.rotation.set(0, (i * 1.1) % Math.PI, 0);
        dummy.updateMatrix();
        trunkRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, y + 5.2 * hScale, z);
        dummy.scale.set(1.25 * hScale, 0.85 * hScale, 1.25 * hScale);
        dummy.updateMatrix();
        crownRef.current.setMatrixAt(i, dummy.matrix);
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
      <instancedMesh ref={crownRef} args={[null, null, palmPositions.length]} castShadow>
        <coneGeometry args={[2.15, 1.5, 9]} />
        <meshStandardMaterial color="#1f6b3b" roughness={0.8} />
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
          <mesh position={[-5.2, 1.0, cz]} castShadow>
            <boxGeometry args={[4.2, 1.2, 2.0]} />
            <meshStandardMaterial color={['#e2e8f0', '#0f172a', '#d4af37', '#1d4ed8'][ci % 4]} metalness={0.75} roughness={0.22} />
          </mesh>
          <mesh position={[5.2, 1.0, cz]} castShadow>
            <boxGeometry args={[4.2, 1.2, 2.0]} />
            <meshStandardMaterial color={['#111827', '#f8fafc', '#0284c7', '#f59e0b'][ci % 4]} metalness={0.75} roughness={0.22} />
          </mesh>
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

export default function DubaiCity({ timeOfDay, onSelectLandmark, onSelectBuilding }) {
  const isNight = timeOfDay === 'night';
  const plazaTex = useMemo(() => createPlazaTexture(), []);
  const roadTexEW = useMemo(() => {
    const t = createRoadTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(1, 26);
    return t;
  }, []);
  const roadTexNS = useMemo(() => {
    const t = createRoadTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(1, 22);
    return t;
  }, []);

  return (
    <group>
      {/* Modern landscaped urban ground instead of flat sand */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[480, 480]} />
        <meshStandardMaterial color={isNight ? '#0a1220' : '#cfd7df'} roughness={0.92} />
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
          roughness={0.42}
          metalness={0.1}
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
        <meshStandardMaterial color="#273244" roughness={0.75} />
      </mesh>

      {/* Grand Multi-Lane Boulevards */}
      <mesh position={[0, 0.06, 70]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
        <planeGeometry args={[12, 300]} />
        <meshStandardMaterial map={roadTexEW} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.06, -60]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
        <planeGeometry args={[12, 300]} />
        <meshStandardMaterial map={roadTexEW} roughness={0.85} />
      </mesh>
      <mesh position={[-62, 0.07, 6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[11, 260]} />
        <meshStandardMaterial map={roadTexNS} roughness={0.85} />
      </mesh>
      <mesh position={[62, 0.07, 6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[11, 260]} />
        <meshStandardMaterial map={roadTexNS} roughness={0.85} />
      </mesh>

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
