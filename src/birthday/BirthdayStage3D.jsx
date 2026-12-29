import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import RealisticHumanMesh from '../scene/RealisticHumanMesh';
import BirthdayCake3D from './BirthdayCake3D';

// Dynamic High-Res Curved LED Backdrop Screen Texture for every phase!
function createLedBackdropTexture(mode) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  // Background gradient per phase
  const bg = ctx.createLinearGradient(0, 0, 1600, 640);
  if (mode === 'mu') {
    bg.addColorStop(0, '#3b0509');
    bg.addColorStop(0.5, '#991b1b');
    bg.addColorStop(1, '#2d0407');
  } else if (mode === 'honorary') {
    bg.addColorStop(0, '#07122a');
    bg.addColorStop(0.5, '#172554');
    bg.addColorStop(1, '#09152f');
  } else if (mode === 'cake') {
    bg.addColorStop(0, '#1e0614');
    bg.addColorStop(0.5, '#6b1224');
    bg.addColorStop(1, '#0f081d');
  } else {
    bg.addColorStop(0, '#090d1c');
    bg.addColorStop(0.45, '#590d18');
    bg.addColorStop(1, '#0b1226');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1600, 640);

  // Decorative Gold Framing Border + Radial Spotlight Glow
  const rad = ctx.createRadialGradient(800, 310, 40, 800, 310, 680);
  rad.addColorStop(0, mode === 'mu' ? 'rgba(239,68,68,0.45)' : 'rgba(245,208,97,0.32)');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 1600, 640);

  ctx.strokeStyle = '#f5d061';
  ctx.lineWidth = 10;
  ctx.strokeRect(26, 26, 1548, 588);
  ctx.strokeStyle = mode === 'mu' ? '#ef4444' : '#38bdf8';
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, 1512, 552);

  // Decorative Corner Stars / Sparks
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 34px Arial';
  ctx.textAlign = 'center';
  [[92, 102], [1508, 102], [92, 560], [1508, 560]].forEach(([x, y]) => ctx.fillText('✦', x, y));

  ctx.textAlign = 'center';
  if (mode === 'honorary') {
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 46px "Segoe UI", Arial, sans-serif';
    ctx.fillText('DUY QUANG BANK TRÂN TRỌNG VINH DANH', 800, 155);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 92px "Segoe UI", Arial, sans-serif';
    ctx.fillText('THẦY LÊ TRUNG HIẾU', 800, 285);

    ctx.fillStyle = '#f5d061';
    ctx.font = 'bold 68px "Segoe UI", Arial, sans-serif';
    ctx.fillText('★  CỔ ĐÔNG DANH DỰ  ★', 800, 398);

    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 44px "Segoe UI", Arial, sans-serif';
    ctx.fillText('TRƯỜNG ĐẠI HỌC ĐẠI NAM', 800, 492);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 24px "Segoe UI", Arial, sans-serif';
    ctx.fillText('(Danh hiệu vinh danh trong mô hình mô phỏng DUY QUANG BANK • 29/12/2026)', 800, 558);
  } else if (mode === 'mu') {
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 104px "Segoe UI", Arial, sans-serif';
    ctx.fillText('MANCHESTER UNITED', 800, 200);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 78px "Segoe UI", Arial, sans-serif';
    ctx.fillText('⚽  RED DEVILS  ⚽', 800, 325);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 74px "Segoe UI", Arial, sans-serif';
    ctx.fillText('HAPPY BIRTHDAY THẦY HIẾU!', 800, 452);

    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
    ctx.fillText('THEATRE OF DREAMS • OLD TRAFFORD TRIBUTE BY DUY QUANG BANK', 800, 538);
  } else if (mode === 'cake') {
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 118px "Segoe UI", Arial, sans-serif';
    ctx.fillText('HAPPY BIRTHDAY', 800, 240);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 84px "Segoe UI", Arial, sans-serif';
    ctx.fillText('THẦY LÊ TRUNG HIẾU', 800, 375);

    ctx.fillStyle = '#fca5a5';
    ctx.font = 'bold 44px "Segoe UI", Arial, sans-serif';
    ctx.fillText('🎂  29 - 12 - 2026  •  DUY QUANG BANK  🎂', 800, 490);
  } else if (mode === 'finale') {
    ctx.fillStyle = '#f5d061';
    ctx.font = 'bold 74px "Segoe UI", Arial, sans-serif';
    ctx.fillText('HAPPY BIRTHDAY THẦY LÊ TRUNG HIẾU', 800, 205);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 50px "Segoe UI", Arial, sans-serif';
    ctx.fillText('CHÚC THẦY MẠNH KHỎE – HẠNH PHÚC – THÀNH CÔNG', 800, 335);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 58px "Segoe UI", Arial, sans-serif';
    ctx.fillText('DUY QUANG BANK TRÂN TRỌNG!', 800, 465);

    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 32px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Giám đốc Nguyễn Xuân Quang & Phó Giám đốc Phạm Minh Duy cùng 30 Nhân sự AI', 800, 548);
  } else {
    // Default / Welcome / Speeches / Staff Wishes
    ctx.fillStyle = '#f5d061';
    ctx.font = 'bold 98px "Segoe UI", Arial, sans-serif';
    ctx.fillText('HAPPY BIRTHDAY', 800, 185);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 92px "Segoe UI", Arial, sans-serif';
    ctx.fillText('THẦY LÊ TRUNG HIẾU', 800, 318);

    ctx.fillStyle = '#fca5a5';
    ctx.font = 'bold 58px "Segoe UI", Arial, sans-serif';
    ctx.fillText('29 - 12 - 2026', 800, 425);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 48px "Segoe UI", Arial, sans-serif';
    ctx.fillText('DUY QUANG BANK  •  GIẢNG VIÊN ĐẠI HỌC ĐẠI NAM', 800, 526);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCertificateTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 768, 1024);
  g.addColorStop(0, '#091633');
  g.addColorStop(0.5, '#132752');
  g.addColorStop(1, '#08132b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 1024);

  ctx.strokeStyle = '#f5d061';
  ctx.lineWidth = 18;
  ctx.strokeRect(28, 28, 712, 968);
  ctx.lineWidth = 4;
  ctx.strokeRect(52, 52, 664, 920);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5d061';
  ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
  ctx.fillText('DUY QUANG BANK', 384, 140);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 28px "Segoe UI", Arial, sans-serif';
  ctx.fillText('TRÂN TRỌNG VINH DANH', 384, 210);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 58px "Segoe UI", Arial, sans-serif';
  ctx.fillText('THẦY LÊ TRUNG HIẾU', 384, 345);

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 48px "Segoe UI", Arial, sans-serif';
  ctx.fillText('CỔ ĐÔNG DANH DỰ', 384, 465);

  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 32px "Segoe UI", Arial, sans-serif';
  ctx.fillText('GIẢNG VIÊN TRƯỜNG ĐẠI HỌC ĐẠI NAM', 384, 550);

  ctx.fillStyle = '#f5d061';
  ctx.font = 'bold 42px Arial';
  ctx.fillText('★  29 / 12 / 2026  ★', 384, 665);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 24px "Segoe UI", Arial, sans-serif';
  ctx.fillText('Giám đốc: Nguyễn Xuân Quang', 384, 785);
  ctx.fillText('Phó Giám đốc: Phạm Minh Duy', 384, 830);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'italic 18px "Segoe UI", Arial, sans-serif';
  ctx.fillText('Danh hiệu vinh danh mô phỏng – Không phải quyền sở hữu cổ phần thực tế', 384, 920);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createJerseyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, 512, 512);
  // White & Gold collar & shoulder stripes
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 32);
  ctx.fillStyle = '#f5d061';
  ctx.fillRect(0, 32, 512, 12);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 44px "Segoe UI", Arial, sans-serif';
  ctx.fillText('THẦY HIẾU', 256, 148);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 190px "Segoe UI", Arial, sans-serif';
  ctx.fillText('29', 256, 355);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 30px "Segoe UI", Arial, sans-serif';
  ctx.fillText('RED DEVILS • DQ BANK', 256, 442);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPhotoBoothTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 768, 512);
  g.addColorStop(0, '#450a0a');
  g.addColorStop(0.5, '#0b1630');
  g.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 512);
  ctx.strokeStyle = '#f5d061';
  ctx.lineWidth = 12;
  ctx.strokeRect(20, 20, 728, 472);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 44px "Segoe UI", Arial, sans-serif';
  ctx.fillText('KHU VỰC CHỤP ẢNH LƯU NIỆM', 384, 118);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 62px "Segoe UI", Arial, sans-serif';
  ctx.fillText('HAPPY BIRTHDAY', 384, 226);
  ctx.fillStyle = '#f5d061';
  ctx.font = 'bold 54px "Segoe UI", Arial, sans-serif';
  ctx.fillText('THẦY LÊ TRUNG HIẾU', 384, 312);
  ctx.fillStyle = '#bae6fd';
  ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
  ctx.fillText('29 - 12 - 2026  •  DUY QUANG BANK', 384, 412);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// High-FPS Instanced 3D Confetti Cannon System (480 fluttering gold/red/white/cyan petals!)
function BirthdayConfettiFX({ burstTrigger = 0 }) {
  const count = 480;
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);
  const activeTimerRef = useRef(0);
  const lastTriggerRef = useRef(0);

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 19.3) % 26) - 13,
        y: 8 + (i % 12) * 0.7,
        z: ((i * 31.7) % 22) - 10,
        vx: (((i * 7) % 10) - 5) * 0.38,
        vy: -1.6 - (i % 6) * 0.42,
        vz: (((i * 11) % 10) - 5) * 0.38,
        rx: i * 0.4,
        ry: i * 0.7,
        col: ['#f5d061', '#ef4444', '#ffffff', '#38bdf8', '#fb923c', '#f43f5e'][i % 6],
      })),
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (burstTrigger !== lastTriggerRef.current) {
      lastTriggerRef.current = burstTrigger;
      activeTimerRef.current = 11.0; // 11 seconds of rich falling confetti per burst!
      particles.forEach((p, i) => {
        const side = i % 2 === 0 ? -7.5 : 7.5;
        p.x = side + (((i * 13) % 10) - 5) * 0.4;
        p.y = 1.6 + (i % 6) * 0.4;
        p.z = -3.0 + (((i * 17) % 10) - 5) * 0.4;
        p.vx = (side < 0 ? 1 : -1) * (2.6 + (i % 7) * 0.55) + (((i * 5) % 10) - 5) * 0.45;
        p.vy = 6.2 + (i % 9) * 0.65;
        p.vz = 1.2 + (((i * 9) % 10) - 5) * 0.65;
      });
    }

    if (!meshRef.current) return;
    if (activeTimerRef.current <= 0) {
      meshRef.current.visible = false;
      return;
    }

    meshRef.current.visible = true;
    activeTimerRef.current -= dt;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      p.vy = Math.max(-2.2, p.vy - 5.2 * dt);
      p.vx *= 0.99;
      p.vz *= 0.99;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < 0.08) {
        p.y = 0.08;
        p.vx *= 0.4;
        p.vz *= 0.4;
      } else {
        p.rx += dt * 4.5;
        p.ry += dt * 3.8;
      }
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rx * 0.5);
      dummy.scale.set(0.18, 0.015, 0.11);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      colorObj.set(p.col);
      meshRef.current.setColorAt(i, colorObj);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} visible={false} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#ffffff" roughness={0.3} metalness={0.35} />
    </instancedMesh>
  );
}

// Animated Floating Helium Balloons (rise gently into the rafters during Part 6!)
function FloatingBalloons({ rise = false }) {
  const groupRefs = useRef([]);
  const balloons = useMemo(
    () => [
      { x: -10.5, y: 2.8, z: -5.2, col: '#dc2626' },
      { x: -9.8, y: 3.4, z: -4.8, col: '#f5d061' },
      { x: -11.2, y: 3.1, z: -4.4, col: '#ffffff' },
      { x: 10.5, y: 2.8, z: -5.2, col: '#dc2626' },
      { x: 9.8, y: 3.4, z: -4.8, col: '#f5d061' },
      { x: 11.2, y: 3.1, z: -4.4, col: '#ffffff' },
      { x: -7.5, y: 3.2, z: 3.5, col: '#ef4444' },
      { x: -8.1, y: 3.8, z: 4.1, col: '#fbbf24' },
      { x: 7.5, y: 3.2, z: 3.5, col: '#ef4444' },
      { x: 8.1, y: 3.8, z: 4.1, col: '#fbbf24' },
      { x: -5.2, y: 3.5, z: 11.0, col: '#dc2626' },
      { x: 5.2, y: 3.5, z: 11.0, col: '#f5d061' },
      { x: -13.8, y: 3.0, z: 6.2, col: '#ffffff' },
      { x: 13.8, y: 3.0, z: 6.2, col: '#dc2626' },
      { x: -3.2, y: 4.2, z: -6.5, col: '#f5d061' },
      { x: 3.2, y: 4.2, z: -6.5, col: '#ef4444' },
    ],
    []
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.08);
    balloons.forEach((b, i) => {
      const grp = groupRefs.current[i];
      if (!grp) return;
      const targetY = (rise ? b.y + 3.4 : b.y) + Math.sin(t * 1.4 + i) * 0.22;
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, targetY, dt * 1.6);
      grp.rotation.z = Math.sin(t * 1.2 + i) * 0.08;
    });
  });

  return (
    <group>
      {balloons.map((b, i) => (
        <group key={i} ref={(el) => (groupRefs.current[i] = el)} position={[b.x, b.y, b.z]}>
          <mesh scale={[0.85, 1.12, 0.85]} castShadow>
            <sphereGeometry args={[0.36, 14, 14]} />
            <meshPhysicalMaterial color={b.col} roughness={0.14} metalness={0.22} clearcoat={1.0} />
          </mesh>
          <mesh position={[0, -0.95, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 1.3, 4]} />
            <meshBasicMaterial color="#e2e8f0" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Sculpted 3D Old Trafford Miniature Stadium + Framed MU #29 Jersey + Rotating Match Ball (Right Wing!)
function ManchesterUnitedZone3D({ active = false }) {
  const ballRef = useRef();
  const jerseyTex = useMemo(() => createJerseyTexture(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ballRef.current) {
      ballRef.current.rotation.y = t * 1.3;
      ballRef.current.position.y = 2.05 + Math.sin(t * 2.4) * 0.14;
    }
  });

  return (
    <group position={[12.8, 0, -2.5]} rotation={[0, -0.42, 0]}>
      {/* Red-Black-Gold Illuminated Exhibition Platform */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.2, 0.4, 5.6]} />
        <meshStandardMaterial color="#18070a" roughness={0.28} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[7.35, 0.06, 5.75]} />
        <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={active ? 2.6 : 0.9} />
      </mesh>

      {/* === 3D OLD TRAFFORD MINIATURE STADIUM DIORAMA === */}
      <group position={[-0.9, 0.46, 0.1]}>
        {/* Emerald Pitch */}
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[3.4, 0.12, 2.3]} />
          <meshStandardMaterial color="#15803d" roughness={0.82} />
        </mesh>
        {/* Crisp White Center Circle & Pitch Touchlines */}
        <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.32, 0.36, 24]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <boxGeometry args={[0.04, 0.01, 2.1]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        {/* Mini Goalposts Left & Right */}
        {[-1.55, 1.55].map((gx, gi) => (
          <mesh key={gi} position={[gx, 0.22, 0]}>
            <boxGeometry args={[0.14, 0.2, 0.56]} />
            <meshStandardMaterial color="#ffffff" wireframe />
          </mesh>
        ))}
        {/* 4 Red-Roofed Old Trafford Tiered Grandstands */}
        {[
          { pos: [0, 0.55, -1.52], args: [4.2, 1.0, 0.72] },
          { pos: [0, 0.55, 1.52], args: [4.2, 1.0, 0.72] },
          { pos: [-2.12, 0.52, 0], args: [0.76, 0.94, 3.0] },
          { pos: [2.12, 0.52, 0], args: [0.76, 0.94, 3.0] },
        ].map((st, si) => (
          <group key={si} position={st.pos}>
            <mesh castShadow>
              <boxGeometry args={st.args} />
              <meshStandardMaterial color="#991b1b" roughness={0.4} metalness={0.22} />
            </mesh>
            {/* Signature White & Red Cantilevered Roof */}
            <mesh position={[0, st.args[1] / 2 + 0.08, 0]}>
              <boxGeometry args={[st.args[0] + 0.16, 0.12, st.args[2] + 0.24]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.3} />
            </mesh>
            <mesh position={[0, st.args[1] / 2 + 0.15, 0]}>
              <boxGeometry args={[st.args[0] + 0.18, 0.04, st.args[2] + 0.26]} />
              <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={active ? 2.2 : 0.7} />
            </mesh>
          </group>
        ))}
        {/* 4 Corner Stadium Floodlight Masts */}
        {[
          [-2.35, -1.75], [2.35, -1.75], [-2.35, 1.75], [2.35, 1.75],
        ].map(([fx, fz], fi) => (
          <group key={fi} position={[fx, 0, fz]}>
            <mesh position={[0, 1.25, 0]}>
              <cylinderGeometry args={[0.04, 0.06, 2.5, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} />
            </mesh>
            <mesh position={[0, 2.52, 0]}>
              <boxGeometry args={[0.38, 0.22, 0.16]} />
              <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={active ? 3.2 : 1.1} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === ILLUMINATED COMMEMORATIVE MU #29 THẦY HIẾU JERSEY DISPLAY CASE === */}
      <group position={[2.45, 0.42, -0.35]}>
        <mesh position={[0, 1.4, 0]} castShadow>
          <boxGeometry args={[1.45, 2.6, 0.28]} />
          <meshStandardMaterial color="#140608" metalness={0.6} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.4, 0.15]}>
          <planeGeometry args={[1.22, 1.88]} />
          <meshStandardMaterial map={jerseyTex} emissiveMap={jerseyTex} emissive="#ffffff" emissiveIntensity={active ? 0.55 : 0.22} />
        </mesh>
        {/* Gold Trophy Ring & Spinning Match Soccer Ball */}
        <mesh ref={ballRef} position={[0, 2.05, 1.15]} castShadow>
          <icosahedronGeometry args={[0.32, 1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.24} metalness={0.12} />
        </mesh>
      </group>
    </group>
  );
}

// Sculpted 3D Honorary Shareholder Plaque Monument (Left Wing!)
function HonoraryMonument3D({ active = false }) {
  const certTex = useMemo(() => createCertificateTexture(), []);
  return (
    <group position={[-12.6, 0, -2.5]} rotation={[0, 0.42, 0]}>
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.48, 3.2]} />
        <meshStandardMaterial color="#0b1630" metalness={0.45} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[4.55, 0.06, 3.35]} />
        <meshStandardMaterial color="#f5d061" emissive="#fbbf24" emissiveIntensity={active ? 2.4 : 0.85} />
      </mesh>
      {/* Marble & Gold Certificate Monolith */}
      <mesh position={[0, 2.45, -0.3]} castShadow>
        <boxGeometry args={[2.95, 3.9, 0.34]} />
        <meshStandardMaterial color="#0b1630" metalness={0.7} roughness={0.2} />
      </mesh>
      <mesh position={[0, 2.45, -0.12]}>
        <planeGeometry args={[2.68, 3.58]} />
        <meshStandardMaterial map={certTex} emissiveMap={certTex} emissive="#ffffff" emissiveIntensity={active ? 0.65 : 0.28} />
      </mesh>
      {/* Brushed-Gold Decorative Crown Pediment */}
      <mesh position={[0, 4.5, -0.3]}>
        <boxGeometry args={[3.2, 0.18, 0.42]} />
        <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} emissive="#f59e0b" emissiveIntensity={active ? 1.8 : 0.5} />
      </mesh>
    </group>
  );
}

// Banquet Guest Table (White Linen, Gold Rim, Floral Bowl, Champagne Glasses)
function GalaBanquetTable({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.45, 1.56, 0.84, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[1.48, 1.48, 0.04, 24]} />
        <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Center Red-Gold Rose Centerpiece */}
      <mesh position={[0, 0.96, 0]}>
        <cylinderGeometry args={[0.16, 0.11, 0.18, 12]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.16} />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <sphereGeometry args={[0.24, 10, 10]} />
        <meshStandardMaterial color="#dc2626" roughness={0.6} />
      </mesh>
      {/* 4 Champagne Flutes */}
      {[0, 1.57, 3.14, 4.71].map((ang, i) => (
        <mesh key={i} position={[Math.cos(ang) * 0.92, 0.98, Math.sin(ang) * 0.92]}>
          <cylinderGeometry args={[0.04, 0.025, 0.22, 8]} />
          <meshPhysicalMaterial color="#fef3c7" transparent opacity={0.78} roughness={0.08} />
        </mesh>
      ))}
    </group>
  );
}

// Wrapped Luxury Gift Box with Satin Cross Ribbon & Bow
function GiftBox({ position = [0, 0, 0], size = [0.68, 0.54, 0.68], color = '#b91c1c', ribbon = '#f5d061', rotY = 0 }) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.42} metalness={0.15} />
      </mesh>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w + 0.02, h + 0.02, 0.1]} />
        <meshStandardMaterial color={ribbon} metalness={0.75} roughness={0.22} />
      </mesh>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[0.1, h + 0.02, d + 0.02]} />
        <meshStandardMaterial color={ribbon} metalness={0.75} roughness={0.22} />
      </mesh>
      <mesh position={[0, h + 0.06, 0]}>
        <torusGeometry args={[0.11, 0.032, 6, 12]} />
        <meshStandardMaterial color={ribbon} metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

// ============================================================================
// MAIN 3D BIRTHDAY GALA ARENA (Built cleanly on the 1-floor DUY QUANG BANK level!)
// ============================================================================
export default function BirthdayStage3D({
  ledMode = 'welcome', // 'welcome' | 'honorary' | 'mu' | 'cake' | 'finale'
  phaseIndex = 0,
  lightsOn = true,
  cakeVisible = true,
  litCandles = 12,
  candlesBlown = false,
  cakeCut = false,
  balloonsRising = false,
  confettiBurst = 0,
  activeSpeakerId = null, // 'honoree' | 'exec-1' | 'exec-2' | 'emp-01'..'emp-30'
  employees = [],
  onClickCake,
  onSelectGuest,
}) {
  const ledTex = useMemo(() => createLedBackdropTexture(ledMode), [ledMode]);
  const photoTex = useMemo(() => createPhotoBoothTexture(), []);

  // Curved LED Backdrop Screen Geometry (Arc radius = 14m, height = 5.4m)
  const curvedScreenGeom = useMemo(() => {
    const g = new THREE.CylinderGeometry(13.5, 13.5, 5.4, 48, 1, true, Math.PI * 0.72, Math.PI * 0.56);
    // Flip normals inward so texture renders facing the audience (+Z)!
    g.scale(-1, 1, 1);
    return g;
  }, []);

  // Arrange all 30 named AI staff around the red carpet & gala banquet rows (facing the stage!)
  const staffGuests = useMemo(() => {
    const nonExec = employees.filter((e) => !e.isExecutive).slice(0, 30);
    return nonExec.map((emp, idx) => {
      const side = idx % 2 === 0 ? -1 : 1;
      const sideIdx = Math.floor(idx / 2); // 0..14
      const row = Math.floor(sideIdx / 5); // 0, 1, 2
      const col = sideIdx % 5; // 0..4
      const x = side * (3.6 + col * 2.45);
      const z = 5.6 + row * 3.1 + (col % 2) * 0.45;
      const rotY = Math.atan2(-x, -3.5 - z);
      return { emp, x, z, rotY };
    });
  }, [employees]);

  const isMu = ledMode === 'mu';
  const isStaffCheering = phaseIndex === 5 || phaseIndex === 7; // Part 6 (Happy Birthday) & Part 8 (Finale)

  return (
    <group>
      {/* === 1. SINGLE-FLOOR DUY QUANG BANK GRAND MARBLE GALA FLOOR (Y = 0) === */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
        <planeGeometry args={[64, 52]} />
        <meshStandardMaterial color="#111827" roughness={0.22} metalness={0.25} />
      </mesh>
      {/* Reflective Marble Perimeter Walkways + Illuminated Gold Floor Border */}
      <mesh position={[0, 0.015, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[21.5, 22.1, 64]} />
        <meshStandardMaterial color="#f5d061" emissive="#fbbf24" emissiveIntensity={lightsOn ? 1.2 : 0.2} />
      </mesh>
      {/* Architectural Glass Perimeter Hall Walls & Gold Columns (keeping 1-floor bank continuity!) */}
      {[-28, 28].map((wx, wi) => (
        <group key={wi} position={[wx, 0, 2]}>
          <mesh position={[0, 4.8, 0]}>
            <boxGeometry args={[0.25, 9.6, 48]} />
            <meshPhysicalMaterial color="#1e3a5f" transparent opacity={0.26} roughness={0.08} metalness={0.5} />
          </mesh>
          {[-18, -6, 6, 18].map((cz, ci) => (
            <mesh key={ci} position={[0, 4.8, cz]}>
              <cylinderGeometry args={[0.32, 0.36, 9.6, 12]} />
              <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
            </mesh>
          ))}
        </group>
      ))}

      {/* === 2. GRAND RED CARPET AISLE WITH VELVET STANCHIONS & ROSE BOUQUETS === */}
      <mesh position={[0, 0.025, 8.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.4, 19.5]} />
        <meshStandardMaterial color="#991b1b" roughness={0.78} />
      </mesh>
      {[-2.25, 2.25].map((rx, ri) => (
        <group key={ri}>
          <mesh position={[rx, 0.032, 8.2]}>
            <boxGeometry args={[0.12, 0.02, 19.5]} />
            <meshStandardMaterial color="#f5d061" emissive="#fbbf24" emissiveIntensity={lightsOn ? 1.5 : 0.25} />
          </mesh>
          {[3.6, 7.2, 10.8, 14.4].map((rz, rzi) => (
            <group key={rzi} position={[rx * 1.12, 0, rz]}>
              <mesh position={[0, 0.5, 0]} castShadow>
                <cylinderGeometry args={[0.045, 0.06, 1.0, 10]} />
                <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} />
              </mesh>
              <mesh position={[0, 1.06, 0]}>
                <sphereGeometry args={[0.18, 10, 10]} />
                <meshStandardMaterial color={rzi % 2 === 0 ? '#dc2626' : '#fef3c7'} roughness={0.55} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* === 3. SCULPTED CURVED RED-BLACK-GOLD CENTER GALA STAGE === */}
      <group position={[0, 0, -4.2]}>
        {/* Lower Curved Black Piano-Gloss Tier */}
        <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[9.2, 9.6, 0.52, 48]} />
          <meshPhysicalMaterial color="#0b0f1a" roughness={0.14} metalness={0.45} clearcoat={1.0} />
        </mesh>
        {/* Main Ruby-Red Velvet Upper Stage Deck */}
        <mesh position={[0, 0.54, 0]} receiveShadow>
          <cylinderGeometry args={[8.5, 8.7, 0.16, 48]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.52} />
        </mesh>
        {/* Glowing Gold Stage Perimeter Rim LEDs */}
        <mesh position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[8.68, 0.09, 10, 56]} />
          <meshStandardMaterial
            color="#f5d061"
            emissive={isMu ? '#ef4444' : '#fbbf24'}
            emissiveIntensity={lightsOn ? 2.2 : 0.35}
          />
        </mesh>
        <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[9.45, 0.07, 10, 56]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={lightsOn ? 1.8 : 0.25} />
        </mesh>
        {/* Curved Front Center Stage Steps */}
        {[0, 1].map((si) => (
          <mesh key={si} position={[0, 0.14 + si * 0.24, 9.2 - si * 0.55]} castShadow receiveShadow>
            <boxGeometry args={[4.4 - si * 0.4, 0.24, 0.65]} />
            <meshStandardMaterial color={si === 0 ? '#991b1b' : '#111827'} roughness={0.35} />
          </mesh>
        ))}

        {/* === CURVED PANORAMIC BACKDROP LED SCREEN === */}
        <group position={[0, 3.65, 5.1]}>
          <mesh geometry={curvedScreenGeom}>
            <meshStandardMaterial
              map={ledTex}
              emissiveMap={ledTex}
              emissive="#ffffff"
              emissiveIntensity={lightsOn ? 0.92 : 0.35}
              roughness={0.2}
            />
          </mesh>
          {/* Curved Gold Top & Bottom Screen Frame Trusses */}
          {[-2.76, 2.76].map((fy, fi) => (
            <mesh key={fi} position={[0, fy, 0]} rotation={[0, Math.PI * 0.72, 0]}>
              <cylinderGeometry args={[13.65, 13.65, 0.16, 48, 1, true, 0, Math.PI * 0.56]} />
              <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} />
            </mesh>
          ))}
        </group>

        {/* Overhead Concert Lighting Truss Arch */}
        <mesh position={[0, 7.85, -3.5]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 22, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.22} />
        </mesh>
        {[-10.8, 10.8].map((tx, ti) => (
          <mesh key={ti} position={[tx, 3.9, -3.5]}>
            <cylinderGeometry args={[0.16, 0.2, 7.8, 12]} />
            <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}

        {/* Dual Line-Array Concert Speaker Stacks + Subwoofers (Left & Right Wings) */}
        {[-9.6, 9.6].map((sx, si) => (
          <group key={si} position={[sx, 0, -1.6]} rotation={[0, si === 0 ? 0.3 : -0.3, 0]}>
            <mesh position={[0, 0.85, 0]} castShadow>
              <boxGeometry args={[1.6, 1.7, 1.3]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.35} />
            </mesh>
            {[2.2, 3.1, 4.0].map((sy, syi) => (
              <group key={syi} position={[0, sy, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[1.35, 0.78, 0.96]} />
                  <meshStandardMaterial color="#181f2e" roughness={0.45} metalness={0.4} />
                </mesh>
                <mesh position={[0, 0, 0.5]}>
                  <ringGeometry args={[0.2, 0.27, 18]} />
                  <meshStandardMaterial
                    color={isMu ? '#ef4444' : '#f5d061'}
                    emissive={isMu ? '#ef4444' : '#fbbf24'}
                    emissiveIntensity={lightsOn ? 1.8 : 0.2}
                  />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        {/* Floral Rose & Gold Garland Clusters along Stage Front */}
        {[-6.5, -4.2, 4.2, 6.5].map((fx, fi) => (
          <group key={fi} position={[fx, 0.65, 5.2]}>
            <mesh>
              <sphereGeometry args={[0.42, 10, 10]} />
              <meshStandardMaterial color="#dc2626" roughness={0.62} />
            </mesh>
            <mesh position={[0.26, 0.14, 0.1]}>
              <sphereGeometry args={[0.26, 8, 8]} />
              <meshStandardMaterial color="#fef08a" roughness={0.55} />
            </mesh>
          </group>
        ))}

        {/* Wrapped Birthday Gift Boxes clustered gracefully on stage wings */}
        <GiftBox position={[-5.4, 0.62, 2.2]} size={[0.92, 0.72, 0.92]} color="#b91c1c" ribbon="#f5d061" rotY={0.3} />
        <GiftBox position={[-4.5, 0.62, 3.0]} size={[0.64, 0.54, 0.64]} color="#0b1630" ribbon="#f5d061" rotY={-0.25} />
        <GiftBox position={[-5.2, 1.34, 2.25]} size={[0.52, 0.44, 0.52]} color="#d4af37" ribbon="#dc2626" rotY={0.55} />
        <GiftBox position={[5.4, 0.62, 2.2]} size={[0.88, 0.68, 0.88]} color="#991b1b" ribbon="#ffffff" rotY={-0.35} />
        <GiftBox position={[4.5, 0.62, 3.05]} size={[0.62, 0.52, 0.62]} color="#1e3a5f" ribbon="#f5d061" rotY={0.2} />

        {/* === VIP EXECUTIVE PODIUMS + HONOREE THẦY LÊ TRUNG HIẾU, GIÁM ĐỐC & PHÓ GIÁM ĐỐC === */}
        {/* Thầy Lê Trung Hiếu (Honoree Center-Stage!) */}
        <group
          position={[0, 0.62, -1.6]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectGuest && onSelectGuest({ name: 'Thầy Lê Trung Hiếu', role: 'Giảng viên ĐH Đại Nam • Cổ Đông Danh Dự' });
          }}
        >
          <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.5, 0.68, 28]} />
            <meshBasicMaterial color="#f5d061" side={2} />
          </mesh>
          <RealisticHumanMesh
            suitColor="#111827"
            trouserColor="#0b0f1a"
            shirtColor="#ffffff"
            tieColor="#dc2626"
            skinTone="#ecc8ac"
            hairColor="#18181b"
            hairStyle={0}
            hasGlasses
            isExecutive
            showTie
            pose={activeSpeakerId === 'honoree' || phaseIndex >= 5 ? 'wave' : 'idle'}
            seed={1.1}
          />
          <Html position={[0, 2.22, 0]} center zIndexRange={[14, 0]}>
            <div className="bday-3d-tag honoree">
              <span>👑 THẦY LÊ TRUNG HIẾU</span>
              <small>Cổ Đông Danh Dự • ĐH Đại Nam</small>
            </div>
          </Html>
        </group>

        {/* Giám đốc Nguyễn Xuân Quang (Stage Left Executive Podium) */}
        <group position={[-3.3, 0.62, 0.6]} rotation={[0, 0.25, 0]}>
          {/* Luxury Speaking Podium */}
          <mesh position={[0, 0.55, 0.68]} castShadow>
            <boxGeometry args={[0.72, 1.1, 0.45]} />
            <meshStandardMaterial color="#0b1630" metalness={0.65} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.12, 0.68]}>
            <boxGeometry args={[0.78, 0.06, 0.5]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.16} />
          </mesh>
          <RealisticHumanMesh
            suitColor="#0b1630"
            trouserColor="#0f172a"
            shirtColor="#f8fafc"
            tieColor="#d4af37"
            skinTone="#e8c3a5"
            hairColor="#111827"
            hairStyle={0}
            hasGlasses
            isExecutive
            showTie
            pose={activeSpeakerId === 'exec-1' ? 'speak' : isStaffCheering ? 'wave' : 'idle'}
            seed={2.4}
          />
          <Html position={[0, 2.18, 0]} center zIndexRange={[12, 0]}>
            <div className={`bday-3d-tag exec ${activeSpeakerId === 'exec-1' ? 'speaking' : ''}`}>
              <span>Nguyễn Xuân Quang</span>
              <small>Giám đốc DUY QUANG BANK</small>
            </div>
          </Html>
        </group>

        {/* Phó Giám đốc Phạm Minh Duy (Stage Right Executive Podium) */}
        <group position={[3.3, 0.62, 0.6]} rotation={[0, -0.25, 0]}>
          <mesh position={[0, 0.55, 0.68]} castShadow>
            <boxGeometry args={[0.72, 1.1, 0.45]} />
            <meshStandardMaterial color="#0b1630" metalness={0.65} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.12, 0.68]}>
            <boxGeometry args={[0.78, 0.06, 0.5]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.85} roughness={0.18} />
          </mesh>
          <RealisticHumanMesh
            suitColor="#102542"
            trouserColor="#0f172a"
            shirtColor="#f8fafc"
            tieColor="#38bdf8"
            skinTone="#e6bf9e"
            hairColor="#18181b"
            hairStyle={2}
            hasGlasses
            isExecutive
            showTie
            pose={activeSpeakerId === 'exec-2' ? 'speak' : isStaffCheering ? 'wave' : 'idle'}
            seed={3.8}
          />
          <Html position={[0, 2.18, 0]} center zIndexRange={[12, 0]}>
            <div className={`bday-3d-tag exec ${activeSpeakerId === 'exec-2' ? 'speaking' : ''}`}>
              <span>Phạm Minh Duy</span>
              <small>Phó Giám đốc DUY QUANG BANK</small>
            </div>
          </Html>
        </group>
      </group>

      {/* === 4. MULTI-TIER 3D BIRTHDAY CAKE ON CENTER STAGE PEDESTAL === */}
      <BirthdayCake3D
        position={[0, 1.38, -2.0]}
        visible={cakeVisible}
        litCount={litCandles}
        candlesBlown={candlesBlown}
        cakeCut={cakeCut}
        onClickCake={onClickCake}
      />

      {/* === 5. HONORARY SHAREHOLDER MONUMENT (LEFT WING) & MANCHESTER UNITED ZONE (RIGHT WING) === */}
      <HonoraryMonument3D active={ledMode === 'honorary'} />
      <ManchesterUnitedZone3D active={isMu} />

      {/* === 6. VIP PHOTO BOOTH BACKDROP ZONE (Front-Left Marble Area) === */}
      <group position={[-15.2, 0, 9.5]} rotation={[0, 0.62, 0]}>
        <mesh position={[0, 2.0, 0]} castShadow>
          <boxGeometry args={[6.4, 4.0, 0.24]} />
          <meshStandardMaterial color="#0b1630" metalness={0.6} roughness={0.28} />
        </mesh>
        <mesh position={[0, 2.0, 0.14]}>
          <planeGeometry args={[6.0, 3.65]} />
          <meshStandardMaterial map={photoTex} emissiveMap={photoTex} emissive="#ffffff" emissiveIntensity={0.42} />
        </mesh>
        {/* LED Selfie Ring Light on Tripod */}
        <group position={[1.8, 0, 2.4]}>
          <mesh position={[0, 1.0, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 2.0, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.85} />
          </mesh>
          <mesh position={[0, 2.1, 0]}>
            <torusGeometry args={[0.32, 0.035, 8, 24]} />
            <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={lightsOn ? 2.6 : 0.3} />
          </mesh>
        </group>
      </group>

      {/* === 7. LUXURY GALA BANQUET TABLES === */}
      {[
        [-8.2, 0, 16.5],
        [8.2, 0, 16.5],
        [-14.6, 0, 15.2],
        [14.6, 0, 15.2],
      ].map((pos, idx) => (
        <GalaBanquetTable key={idx} position={pos} />
      ))}

      {/* === 8. ALL 30 NAMED AI STAFF CELEBRATING & DELIVERING SEQUENTIAL WISHES! === */}
      {staffGuests.map(({ emp, x, z, rotY }, idx) => {
        const isWishing = activeSpeakerId === emp.id;
        return (
          <group
            key={emp.id}
            position={[isWishing ? x * 0.72 : x, 0, isWishing ? z - 1.2 : z]}
            rotation={[0, rotY, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectGuest && onSelectGuest(emp);
            }}
          >
            {isWishing && (
              <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.45, 0.65, 24]} />
                <meshBasicMaterial color="#f5d061" side={2} />
              </mesh>
            )}
            <RealisticHumanMesh
              suitColor={emp.suitColor || '#1b2b44'}
              trouserColor="#111827"
              shirtColor="#f8fafc"
              tieColor={emp.tieColor || '#d4af37'}
              skinTone={emp.skinTone || '#e8c3a5'}
              hairColor={emp.hairColor || '#18181b'}
              hairStyle={idx % 4}
              showTie
              pose={isWishing ? 'wave' : isStaffCheering ? 'wave' : 'idle'}
              seed={idx * 0.91}
            />
            {isWishing && (
              <Html position={[0, 2.2, 0]} center zIndexRange={[15, 0]}>
                <div className="bday-3d-tag speaking">
                  <span>🎤 {emp.name}</span>
                  <small>{emp.department}</small>
                </div>
              </Html>
            )}
          </group>
        );
      })}

      {/* === 9. FLOATING HELIUM BALLOONS & INSTANCED 3D CONFETTI CANNONS === */}
      <FloatingBalloons rise={balloonsRising} />
      <BirthdayConfettiFX burstTrigger={confettiBurst} />
    </group>
  );
}
