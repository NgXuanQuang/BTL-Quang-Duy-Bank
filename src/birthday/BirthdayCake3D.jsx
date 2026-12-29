import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createCakeRibbonTexture(mainText, subText, bgColor = '#991b1b', textColor = '#fef3c7') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 180;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 1024, 0);
  g.addColorStop(0, '#7f1d1d');
  g.addColorStop(0.5, bgColor);
  g.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 180);

  // Gold top & bottom piping borders
  ctx.fillStyle = '#f5d061';
  ctx.fillRect(0, 6, 1024, 10);
  ctx.fillRect(0, 164, 1024, 10);

  ctx.textAlign = 'center';
  ctx.fillStyle = textColor;
  ctx.font = 'bold 54px "Segoe UI", Arial, sans-serif';
  ctx.fillText(mainText, 512, 86);

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
  ctx.fillText(subText, 512, 138);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createSoccerBallTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#111827';
  const spots = [
    [32, 32], [96, 28], [160, 32], [224, 28],
    [64, 72], [128, 72], [192, 72], [10, 72],
    [32, 108], [96, 106], [160, 108], [224, 106],
  ];
  spots.forEach(([x, y]) => {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      const px = x + Math.cos(a) * 14;
      const py = y + Math.sin(a) * 14;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Multi-Tier Sculpted 3D Birthday Cake for THẦY LÊ TRUNG HIẾU
 * - 3 frosted cream tiers, ruby-red Manchester United piping beads, gold accents, THẦY LÊ TRUNG HIẾU & DQ BANK plaques
 * - Mini 3D Soccer Ball topper
 * - 12 animated sequential candles with organic flickering flames, post-blow smoke wisps & animated golden knife + cut slice!
 */
export default function BirthdayCake3D({
  position = [0, 0.72, -1.6],
  visible = true,
  litCount = 12, // 0..12 sequential ignition!
  candlesBlown = false,
  cakeCut = false,
  onClickCake,
}) {
  const cakeGroupRef = useRef();
  const ballRef = useRef();
  const flameRefs = useRef([]);
  const smokeRefs = useRef([]);
  const knifeRef = useRef();
  const sliceRef = useRef();
  const candleLightRef = useRef();

  const appearRef = useRef(0.05);
  const cutAnimRef = useRef(0);
  const smokeAgeRef = useRef(0);
  const wasBlownRef = useRef(false);

  const nameBandTex = useMemo(
    () => createCakeRibbonTexture('THẦY LÊ TRUNG HIẾU', '★ HAPPY BIRTHDAY 29 - 12 - 2026 ★', '#b91c1c'),
    []
  );
  const bankBandTex = useMemo(
    () => createCakeRibbonTexture('DUY QUANG BANK • DQ BANK', 'MANCHESTER UNITED • RED DEVILS EDITION', '#991b1b'),
    []
  );
  const soccerTex = useMemo(() => createSoccerBallTexture(), []);

  // 12 Candles positioned cleanly in 2 balanced rings (8 on Tier 2 ledge, 4 on Tier 3 crown)
  const candles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      arr.push({ x: Math.cos(ang) * 0.74, y: 1.06, z: Math.sin(ang) * 0.74, color: i % 2 === 0 ? '#dc2626' : '#f5d061' });
    }
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      arr.push({ x: Math.cos(ang) * 0.42, y: 1.56, z: Math.sin(ang) * 0.42, color: i % 2 === 0 ? '#f8fafc' : '#ef4444' });
    }
    return arr;
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.08);
    const t = clock.getElapsedTime();

    // Smooth cake reveal pop-in
    appearRef.current = THREE.MathUtils.lerp(appearRef.current, visible ? 1 : 0.01, Math.min(1, dt * 4.5));
    if (cakeGroupRef.current) {
      cakeGroupRef.current.scale.setScalar(appearRef.current);
      cakeGroupRef.current.rotation.y = Math.sin(t * 0.25) * 0.14;
    }

    // Gentle soccer ball topper rotation
    if (ballRef.current) {
      ballRef.current.rotation.y = t * 0.9;
      ballRef.current.rotation.x = Math.sin(t * 0.6) * 0.25;
    }

    // Track smoke burst duration right after blowing candles!
    if (candlesBlown && !wasBlownRef.current) {
      smokeAgeRef.current = 0.01;
    }
    wasBlownRef.current = candlesBlown;
    if (candlesBlown && smokeAgeRef.current > 0) {
      smokeAgeRef.current = Math.min(6.5, smokeAgeRef.current + dt);
    } else if (!candlesBlown) {
      smokeAgeRef.current = 0;
    }

    // Animate organic flickering flames & rising post-blow smoke wisps
    let activeLit = 0;
    candles.forEach((_, i) => {
      const isLit = !candlesBlown && i < litCount;
      if (isLit) activeLit += 1;

      const fMesh = flameRefs.current[i];
      if (fMesh) {
        fMesh.visible = isLit;
        if (isLit) {
          const flick = 0.88 + Math.sin(t * 14 + i * 2.1) * 0.16 + Math.cos(t * 23 + i) * 0.08;
          fMesh.scale.set(0.9 + (flick - 0.9) * 0.4, flick * 1.15, 0.9);
          fMesh.rotation.z = Math.sin(t * 9 + i * 1.7) * 0.16;
        }
      }

      const sMesh = smokeRefs.current[i];
      if (sMesh) {
        const showSmoke = candlesBlown && smokeAgeRef.current > 0 && smokeAgeRef.current < 5.5;
        sMesh.visible = showSmoke;
        if (showSmoke) {
          const age = smokeAgeRef.current;
          sMesh.position.y = 0.34 + age * 0.22 + Math.sin(t * 3 + i) * 0.02;
          sMesh.position.x = Math.sin(t * 2.2 + i * 1.3) * 0.05 * age;
          const sc = 0.6 + age * 0.35;
          sMesh.scale.set(sc, sc * 1.4, sc);
          sMesh.material.opacity = Math.max(0, 0.48 * (1 - age / 5.5));
        }
      }
    });

    if (candleLightRef.current) {
      const targetInt = activeLit > 0 ? 1.8 + (activeLit / 12) * 3.4 + Math.sin(t * 11) * 0.25 : 0;
      candleLightRef.current.intensity = THREE.MathUtils.lerp(candleLightRef.current.intensity, targetInt, dt * 8);
    }

    // Smooth ceremonial cake-cutting knife + sliding 3D cake slice onto gold-rimmed dessert plate!
    cutAnimRef.current = THREE.MathUtils.lerp(cutAnimRef.current, cakeCut ? 1 : 0, Math.min(1, dt * 2.8));
    if (knifeRef.current) {
      knifeRef.current.visible = cutAnimRef.current > 0.02;
      const k = cutAnimRef.current;
      knifeRef.current.position.set(
        0.55 - Math.sin(Math.min(1, k * 1.6) * Math.PI) * 0.18,
        1.75 - Math.min(1, k * 1.8) * 0.85,
        0.72 + (k > 0.6 ? (k - 0.6) * 0.8 : 0)
      );
      knifeRef.current.rotation.z = -0.35 - Math.min(1, k * 1.5) * 0.32;
    }
    if (sliceRef.current) {
      sliceRef.current.visible = cutAnimRef.current > 0.25;
      const sl = Math.max(0, (cutAnimRef.current - 0.25) / 0.75);
      sliceRef.current.position.set(0.32 + sl * 1.18, 0.28 - sl * 0.14, 0.85 + sl * 0.52);
      sliceRef.current.rotation.y = 0.45 + sl * 0.25;
    }
  });

  // Pipe frosting pearl bead circles
  const tier1Beads = useMemo(() => Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2), []);
  const tier2Beads = useMemo(() => Array.from({ length: 18 }, (_, i) => (i / 18) * Math.PI * 2), []);
  const tier3Beads = useMemo(() => Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2), []);

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClickCake && onClickCake();
      }}
    >
      {/* Luxury Round Marble & Brushed-Gold Cake Pedestal Table */}
      <mesh position={[0, -0.38, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.62, 1.72, 0.76, 36]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.12} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[1.68, 1.68, 0.07, 36]} />
        <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} />
      </mesh>
      {/* Red Velvet Banquet Table Drape Band */}
      <mesh position={[0, -0.42, 0]}>
        <cylinderGeometry args={[1.65, 1.76, 0.56, 36]} />
        <meshStandardMaterial color="#991b1b" roughness={0.75} />
      </mesh>
      <mesh position={[0, -0.74, 0]}>
        <cylinderGeometry args={[1.78, 1.78, 0.06, 36]} />
        <meshStandardMaterial color="#f5d061" emissive="#fbbf24" emissiveIntensity={0.85} />
      </mesh>

      {/* Porcelain Gold-Rimmed Dessert Plate ready to receive cut cake slice! */}
      <group position={[1.48, 0.04, 1.32]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[0.38, 0.3, 0.04, 20]} />
          <meshStandardMaterial color="#ffffff" roughness={0.14} />
        </mesh>
        <mesh position={[0, 0.022, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.36, 0.015, 8, 24]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.16} />
        </mesh>
      </group>

      {/* === ANIMATED MULTI-TIER SCULPTED 3D BIRTHDAY CAKE === */}
      <group ref={cakeGroupRef} position={[0, 0.03, 0]}>
        {/* Gold Cake Board Base */}
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.24, 1.28, 0.08, 36]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
        </mesh>

        {/* TIER 1 (Bottom Grand Cream Tier + DQ BANK / MU Red Ribbon) */}
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.12, 1.14, 0.54, 36]} />
          <meshPhysicalMaterial color="#fffdf9" roughness={0.34} clearcoat={0.22} />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[1.145, 1.145, 0.24, 36, 1, true]} />
          <meshStandardMaterial map={bankBandTex} roughness={0.35} />
        </mesh>
        {/* Red Piping Frosting Beads around Tier 1 */}
        {tier1Beads.map((ang, i) => (
          <mesh key={`t1-${i}`} position={[Math.cos(ang) * 1.12, 0.61, Math.sin(ang) * 1.12]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#dc2626' : '#f5d061'} roughness={0.32} metalness={i % 2 === 0 ? 0.05 : 0.7} />
          </mesh>
        ))}

        {/* TIER 2 (Middle Cream Tier + THẦY LÊ TRUNG HIẾU Ribbon) */}
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.84, 0.86, 0.48, 36]} />
          <meshPhysicalMaterial color="#fffaf2" roughness={0.32} clearcoat={0.25} />
        </mesh>
        <mesh position={[0, 0.84, 0]}>
          <cylinderGeometry args={[0.866, 0.866, 0.24, 36, 1, true]} />
          <meshStandardMaterial map={nameBandTex} roughness={0.32} />
        </mesh>
        {tier2Beads.map((ang, i) => (
          <mesh key={`t2-${i}`} position={[Math.cos(ang) * 0.84, 1.09, Math.sin(ang) * 0.84]}>
            <sphereGeometry args={[0.048, 8, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#dc2626' : '#f5d061'} roughness={0.32} metalness={i % 2 === 0 ? 0.05 : 0.72} />
          </mesh>
        ))}

        {/* TIER 3 (Top Crown Tier + Red Velvet Drip + Gold Rim) */}
        <mesh position={[0, 1.32, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.58, 0.46, 32]} />
          <meshPhysicalMaterial color="#fffdf9" roughness={0.3} clearcoat={0.28} />
        </mesh>
        <mesh position={[0, 1.54, 0]}>
          <cylinderGeometry args={[0.57, 0.57, 0.06, 32]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.26} />
        </mesh>
        {tier3Beads.map((ang, i) => (
          <mesh key={`t3-${i}`} position={[Math.cos(ang) * 0.56, 1.56, Math.sin(ang) * 0.56]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#f5d061" metalness={0.85} roughness={0.2} />
          </mesh>
        ))}

        {/* MINI 3D SOCCER BALL TOPPER ON GOLD TROPHY PEDESTAL (Manchester United Tribute!) */}
        <group position={[0, 1.58, 0]}>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.16, 0.22, 0.12, 18]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} />
          </mesh>
          <mesh ref={ballRef} position={[0, 0.28, 0]} castShadow>
            <sphereGeometry args={[0.21, 20, 18]} />
            <meshStandardMaterial map={soccerTex} roughness={0.26} metalness={0.08} />
          </mesh>
          {/* Red-Gold Ring Halo around Topper */}
          <mesh position={[0, 0.28, 0]} rotation={[0.4, 0, 0]}>
            <torusGeometry args={[0.28, 0.018, 8, 28]} />
            <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.85} />
          </mesh>
        </group>

        {/* 12 SEQUENTIAL LIT CANDLES WITH FLICKERING FLAMES & POST-BLOW SMOKE WISPS */}
        {candles.map((c, i) => (
          <group key={i} position={[c.x, c.y, c.z]}>
            {/* Wax Candle Stick */}
            <mesh position={[0, 0.14, 0]} castShadow>
              <cylinderGeometry args={[0.028, 0.03, 0.28, 10]} />
              <meshStandardMaterial color={c.color} roughness={0.4} />
            </mesh>
            {/* Wick */}
            <mesh position={[0, 0.295, 0]}>
              <cylinderGeometry args={[0.005, 0.005, 0.035, 6]} />
              <meshStandardMaterial color="#18181b" />
            </mesh>
            {/* Flickering Dual-Layer Flame */}
            <group ref={(el) => (flameRefs.current[i] = el)} position={[0, 0.34, 0]}>
              <mesh scale={[0.75, 1.55, 0.75]}>
                <sphereGeometry args={[0.036, 8, 8]} />
                <meshBasicMaterial color="#fb923c" />
              </mesh>
              <mesh position={[0, -0.01, 0]} scale={[0.45, 1.05, 0.45]}>
                <sphereGeometry args={[0.026, 8, 8]} />
                <meshBasicMaterial color="#fef9c3" />
              </mesh>
            </group>
            {/* Subtle Rising Smoke Wisp when Blown Out */}
            <mesh ref={(el) => (smokeRefs.current[i] = el)} position={[0, 0.34, 0]} visible={false}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshBasicMaterial color="#cbd5e1" transparent opacity={0.42} depthWrite={false} />
            </mesh>
          </group>
        ))}

        {/* Warm Candlelight Glow */}
        <pointLight ref={candleLightRef} position={[0, 1.9, 0.3]} color="#ffb74d" intensity={3.8} distance={9} />
      </group>

      {/* Ceremonial Golden Cake-Cutting Knife (animates cleanly when CẮT BÁNH is pressed!) */}
      <group ref={knifeRef} position={[0.55, 1.75, 0.72]} visible={false}>
        <mesh position={[0, 0, 0.28]}>
          <boxGeometry args={[0.045, 0.06, 0.28]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} />
        </mesh>
        <mesh position={[0, -0.01, -0.18]}>
          <boxGeometry args={[0.014, 0.085, 0.64]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.95} roughness={0.08} />
        </mesh>
      </group>

      {/* Sculpted Triangular Layered Red-Velvet & Cream Cake Slice sliding onto dessert plate! */}
      <group ref={sliceRef} position={[0.32, 0.28, 0.85]} visible={false}>
        <mesh castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.38, 3]} />
          <meshStandardMaterial color="#991b1b" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.265, 0.265, 0.07, 3]} />
          <meshStandardMaterial color="#fffbeb" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.268, 0.268, 0.05, 3]} />
          <meshStandardMaterial color="#fffdf9" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial color="#dc2626" roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}
