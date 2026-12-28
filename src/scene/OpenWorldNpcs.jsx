import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { BASE_Y } from '../../shared/bankData';
import RealisticHumanMesh from './RealisticHumanMesh';

function lerpAngle(current, target, alpha) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

// Outdoor City Pedestrians strolling sidewalks, crosswalks, DQ Coffee, Dubai Mart & Bank Plaza
const OUTDOOR_NPC_ROUTES = [
  {
    id: 'npc-out-1',
    name: 'Trần Minh Khôi',
    role: 'Cư dân • Dạo phố Dubai',
    status: 'Đang đi bộ',
    suit: '#1e3a5f',
    trouser: '#0f172a',
    hair: '#18181b',
    skin: '#e8c3a5',
    speed: 1.7,
    waypoints: [[-48, 62.6], [-18, 62.6], [18, 62.6], [48, 62.6], [48, 77.6], [18, 77.6], [-18, 77.6], [-48, 77.6]],
  },
  {
    id: 'npc-out-2',
    name: 'Nguyễn Lan Anh',
    role: 'Khách Quán Cà Phê DQ Coffee',
    status: 'Đang tới quán cà phê',
    suit: '#7c2d12',
    trouser: '#1e293b',
    hair: '#271a12',
    skin: '#f0cbb0',
    speed: 1.55,
    waypoints: [[28, 77.8], [38, 82.0], [42, 82.0], [38, 77.8], [16, 77.8]],
  },
  {
    id: 'npc-out-3',
    name: 'Lê Quốc Bảo',
    role: 'Khách Cửa hàng Tiện lợi 24/7',
    status: 'Mua sắm tiện lợi',
    suit: '#0f766e',
    trouser: '#1e293b',
    hair: '#111827',
    skin: '#e2b997',
    speed: 1.65,
    waypoints: [[-26, 77.8], [-42, 82.0], [-45, 81.0], [-36, 77.8], [-16, 77.8]],
  },
  {
    id: 'npc-out-4',
    name: 'Phạm Thu Hà',
    role: 'Khách tham quan Quảng trường',
    status: 'Ngắm đài phun nước',
    suit: '#4c1d95',
    trouser: '#1f2937',
    hair: '#18181b',
    skin: '#eec8ad',
    speed: 1.45,
    waypoints: [[-13, 52], [-12, 60], [12, 60], [13, 52], [11, 45], [-11, 45]],
  },
  {
    id: 'npc-out-5',
    name: 'Hoàng Gia Kiệt',
    role: 'Doanh nhân • Hướng vào DQ Bank',
    status: 'Đi tới ngân hàng',
    suit: '#111827',
    trouser: '#0f172a',
    hair: '#1f2937',
    skin: '#e6c0a0',
    speed: 1.8,
    waypoints: [[54.5, 48], [26, 48], [8, 45], [0, 39.5], [14, 48], [54.5, 22], [54.5, 48]],
  },
  {
    id: 'npc-out-6',
    name: 'Vũ Ngọc Diệp',
    role: 'Chuyên viên Tài chính Đối tác',
    status: 'Dạo vỉa hè phía Tây',
    suit: '#0369a1',
    trouser: '#1e293b',
    hair: '#291c14',
    skin: '#edd0b8',
    speed: 1.6,
    waypoints: [[-54.8, 56], [-54.8, 12], [-54.8, -32], [-54.8, 12]],
  },
  {
    id: 'npc-out-7',
    name: 'Đặng Thành Long',
    role: 'Cư dân Khu Văn phòng Đông',
    status: 'Đi bộ thể dục',
    suit: '#334155',
    trouser: '#0f172a',
    hair: '#18181b',
    skin: '#ddb592',
    speed: 2.1,
    waypoints: [[54.8, -36], [54.8, 8], [54.8, 56], [54.8, 8]],
  },
  {
    id: 'npc-out-8',
    name: 'Bùi Phương Linh',
    role: 'Du khách Dubai Smart City',
    status: 'Tham quan đại lộ',
    suit: '#9d174d',
    trouser: '#1e293b',
    hair: '#1c1917',
    skin: '#f0cdb2',
    speed: 1.5,
    waypoints: [[44, 62.6], [8, 62.6], [0, 70], [0, 77.6], [30, 77.6], [44, 77.6], [44, 62.6]],
  },
  {
    id: 'npc-out-9',
    name: 'Ngô Đức Thịnh',
    role: 'Nhân viên Giao nhận Đối tác',
    status: 'Đang di chuyển',
    suit: '#1d4ed8',
    trouser: '#1e293b',
    hair: '#18181b',
    skin: '#e0b796',
    speed: 1.85,
    waypoints: [[-44, -52.5], [0, -52.5], [44, -52.5], [0, -52.5]],
  },
  {
    id: 'npc-out-10',
    name: 'Phan Hải Yến',
    role: 'Khách VIP ghé DQ Coffee',
    status: 'Trò chuyện ngoài trời',
    suit: '#065f46',
    trouser: '#0f172a',
    hair: '#18181b',
    skin: '#ecc7ac',
    speed: 1.5,
    waypoints: [[33, 83.2], [39, 83.2], [43, 83.2], [37, 81.5]],
  },
];

// Autonomous Living Indoor Ambient Bank Customers (inside the 1-floor lobby so the bank always feels alive!)
const INDOOR_AMBIENT_NPCS = [
  {
    id: 'npc-in-1',
    name: 'Khách hàng: Đỗ Minh Tuấn',
    role: 'Đang ngồi chờ đến lượt',
    status: 'Ngồi sảnh chờ',
    suit: '#1e3a8a',
    trouser: '#111827',
    hair: '#18181b',
    skin: '#e5be9e',
    staticPose: 'sit-wait',
    pos: [-25.1, BASE_Y, 25.7],
    rotY: 0,
  },
  {
    id: 'npc-in-2',
    name: 'Khách hàng: Lê Thu Trang',
    role: 'Đang sử dụng Máy ATM 24/7',
    status: 'Giao dịch ATM',
    suit: '#0f766e',
    trouser: '#1e293b',
    hair: '#241711',
    skin: '#efd0b6',
    staticPose: 'speak',
    pos: [28.7, BASE_Y, 25.1],
    rotY: Math.PI,
  },
  {
    id: 'npc-in-3',
    name: 'Khách hàng: Nguyễn Quốc Anh',
    role: 'Tham quan Đại sảnh DUY QUANG BANK',
    status: 'Đang di chuyển',
    suit: '#374151',
    trouser: '#111827',
    hair: '#18181b',
    skin: '#e2b997',
    speed: 1.4,
    indoor: true,
    waypoints: [[-10, 20.0], [10, 20.0], [12, 29.8], [-11, 29.8]],
  },
  {
    id: 'npc-in-4',
    name: 'Khách VIP: Trần Bảo Châu',
    role: 'Khách Phòng VIP (VIP-105)',
    status: 'Đang trao đổi',
    suit: '#713f12',
    trouser: '#1c1917',
    hair: '#18181b',
    skin: '#edd0b8',
    staticPose: 'sit-wait',
    pos: [-37.2, BASE_Y, 15.1],
    rotY: Math.PI,
  },
];

function WalkingNpc({ npc, index, playerPosRef, onSelectNpc }) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const startPt = npc.waypoints ? npc.waypoints[0] : [npc.pos[0], npc.pos[2]];
  const groundY = npc.indoor || npc.staticPose ? BASE_Y : 0.14;

  const posRef = useRef(new THREE.Vector3(startPt[0], groundY, startPt[1]));
  const rotRef = useRef(npc.rotY || 0);
  const wpIndexRef = useRef(1);
  const pauseTimerRef = useRef(0);
  const animRef = useRef({ pose: npc.staticPose || 'walk', walkPhase: index * 1.4 });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.08);
    if (!groupRef.current) return;

    if (npc.staticPose) {
      groupRef.current.position.set(npc.pos[0], npc.pos[1], npc.pos[2]);
      groupRef.current.rotation.y = npc.rotY || 0;
      animRef.current.pose = npc.staticPose;
      return;
    }

    const wps = npc.waypoints;
    if (!wps || wps.length < 2) return;

    // Gentle player avoidance pause when player walks right in front of an NPC
    if (playerPosRef?.current) {
      const pDist = Math.hypot(
        posRef.current.x - playerPosRef.current.x,
        posRef.current.z - playerPosRef.current.z
      );
      if (pDist < 1.75) {
        const lookAtPlayer = Math.atan2(
          playerPosRef.current.x - posRef.current.x,
          playerPosRef.current.z - posRef.current.z
        );
        rotRef.current = lerpAngle(rotRef.current, lookAtPlayer, Math.min(1, dt * 6));
        animRef.current.pose = 'wave';
        groupRef.current.rotation.y = rotRef.current;
        return;
      }
    }

    if (pauseTimerRef.current > 0) {
      pauseTimerRef.current -= dt;
      animRef.current.pose = index % 2 === 0 ? 'idle' : 'speak';
      return;
    }

    const target = wps[wpIndexRef.current % wps.length];
    const dx = target[0] - posRef.current.x;
    const dz = target[1] - posRef.current.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.35) {
      wpIndexRef.current = (wpIndexRef.current + 1) % wps.length;
      pauseTimerRef.current = 1.2 + (index % 3) * 0.9;
      animRef.current.pose = 'idle';
    } else {
      const step = Math.min(dist, (npc.speed || 1.6) * dt);
      posRef.current.x += (dx / dist) * step;
      posRef.current.z += (dz / dist) * step;
      const heading = Math.atan2(dx, dz);
      rotRef.current = lerpAngle(rotRef.current, heading, Math.min(1, dt * 7));
      animRef.current.pose = 'walk';
      animRef.current.walkPhase += dt * 6.5;
    }

    groupRef.current.position.copy(posRef.current);
    groupRef.current.rotation.y = rotRef.current;
  });

  return (
    <group
      ref={groupRef}
      position={[startPt[0], groundY, startPt[1]]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectNpc && onSelectNpc(npc);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <RealisticHumanMesh
        suitColor={npc.suit}
        trouserColor={npc.trouser}
        shirtColor="#f8fafc"
        tieColor="#38bdf8"
        skinTone={npc.skin}
        hairColor={npc.hair}
        hairStyle={index % 4}
        showTie={false}
        animRef={animRef}
        seed={index * 2.1 + 5}
      />

      {hovered && (
        <Html position={[0, 2.12, 0]} center zIndexRange={[10, 0]}>
          <div className="char-tag">
            <span className="char-dot" style={{ background: '#38bdf8' }} />
            <div className="char-tag-text">
              <div className="char-tag-name">{npc.name}</div>
              <div className="char-tag-role">{npc.role}</div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

export default function OpenWorldNpcs({
  graphicsQuality = 'high',
  playerPosRef,
  onSelectNpc,
}) {
  const outdoorCount = graphicsQuality === 'low' ? 4 : graphicsQuality === 'medium' ? 7 : OUTDOOR_NPC_ROUTES.length;
  const outdoorList = useMemo(() => OUTDOOR_NPC_ROUTES.slice(0, outdoorCount), [outdoorCount]);

  return (
    <group>
      {outdoorList.map((npc, i) => (
        <WalkingNpc key={npc.id} npc={npc} index={i} playerPosRef={playerPosRef} onSelectNpc={onSelectNpc} />
      ))}
      {INDOOR_AMBIENT_NPCS.map((npc, i) => (
        <WalkingNpc
          key={npc.id}
          npc={npc}
          index={i + 20}
          playerPosRef={playerPosRef}
          onSelectNpc={onSelectNpc}
        />
      ))}
    </group>
  );
}
