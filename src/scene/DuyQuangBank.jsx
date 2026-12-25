import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BASE_Y,
  ROOMS,
  BOARDROOM_SEATS,
  EMERGENCY_SEATS,
} from '../../shared/bankData';
import {
  createMarbleFloorTexture,
  createWoodFloorTexture,
  createCarpetFloorTexture,
  createDashboardScreenTexture,
  createExchangeRateBoardTexture,
  createWayfindingTexture,
  createArtworkTexture,
  createSignTexture,
} from '../utils/textures';

// Realistic Multi-Layer Potted Indoor Ficus Tree
function IndoorPlant({ position = [0, 0, 0], scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.36, 0.28, 0.68, 16]} />
        <meshStandardMaterial color="#f1ede4" roughness={0.35} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <torusGeometry args={[0.35, 0.025, 8, 20]} />
        <meshStandardMaterial color="#c9a23f" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.65, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.33, 14]} />
        <meshStandardMaterial color="#3b2a1e" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.075, 0.85, 8]} />
        <meshStandardMaterial color="#5c4028" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <sphereGeometry args={[0.42, 12, 10]} />
        <meshStandardMaterial color="#235c36" roughness={0.78} />
      </mesh>
      <mesh position={[-0.24, 1.38, 0.16]} castShadow>
        <sphereGeometry args={[0.28, 10, 10]} />
        <meshStandardMaterial color="#2d6e42" roughness={0.78} />
      </mesh>
      <mesh position={[0.25, 1.42, -0.14]} castShadow>
        <sphereGeometry args={[0.3, 10, 10]} />
        <meshStandardMaterial color="#1d4d2d" roughness={0.78} />
      </mesh>
      <mesh position={[0.06, 1.82, 0.08]} castShadow>
        <sphereGeometry args={[0.26, 10, 10]} />
        <meshStandardMaterial color="#337a49" roughness={0.75} />
      </mesh>
    </group>
  );
}

// Realistic Multi-Function Office Laser Printer / Copier (Máy in)
function OfficePrinter({ position = [0, 0, 0], rotY = 0 }) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Base paper-tray cabinet */}
      <mesh position={[0, 0.44, 0]} castShadow>
        <boxGeometry args={[0.68, 0.88, 0.62]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.42} />
      </mesh>
      {/* Top scanner lid & control panel */}
      <mesh position={[0, 0.94, 0]} castShadow>
        <boxGeometry args={[0.7, 0.12, 0.64]} />
        <meshStandardMaterial color="#334155" roughness={0.35} />
      </mesh>
      <mesh position={[0.22, 0.92, 0.34]} rotation={[-0.4, 0, 0]}>
        <boxGeometry args={[0.22, 0.09, 0.04]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.8} />
      </mesh>
      {/* Paper tray slot */}
      <mesh position={[0, 0.65, 0.32]}>
        <boxGeometry args={[0.42, 0.04, 0.14]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

// Framed Luxury Wall Painting (Tranh treo tường)
function FramedArtwork({ position = [0, 1.55, 0], rotY = 0, variant = 0, w = 2.0, h = 1.2 }) {
  const tex = useMemo(() => createArtworkTexture(variant), [variant]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh castShadow>
        <boxGeometry args={[w + 0.14, h + 0.14, 0.06]} />
        <meshStandardMaterial color="#c9a23f" metalness={0.82} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.036]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} roughness={0.4} />
      </mesh>
    </group>
  );
}

// Architectural Linear Pendant Ceiling Lamp Bar (Đèn trần trang trí dọc viền tường)
function CeilingLedBar({ position = [0, 2.55, 0], width = 4.6, isNight = false }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[width, 0.07, 0.16]} />
        <meshStandardMaterial color="#c9a23f" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[width - 0.16, 0.03, 0.11]} />
        <meshStandardMaterial color="#fffbeb" emissive="#fef08a" emissiveIntensity={isNight ? 2.1 : 0.85} />
      </mesh>
    </group>
  );
}

// Realistic Ergonomic Leather Swivel Chair
function SwivelChair({ position = [0, 0, 0], rotY = 0, leatherColor = '#1c2434', isExecutive = false }) {
  const backH = isExecutive ? 0.78 : 0.62;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.3, 0.34, 0.05, 5]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.045, 0.05, 0.36, 10]} />
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.46, 0]} castShadow>
        <boxGeometry args={[0.56, 0.09, 0.54]} />
        <meshStandardMaterial color={leatherColor} roughness={0.45} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.48 + backH / 2, -0.24]} rotation={[-0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.54, backH, 0.09]} />
        <meshStandardMaterial color={leatherColor} roughness={0.45} metalness={0.08} />
      </mesh>
      {[-0.29, 0.29].map((ax, i) => (
        <mesh key={i} position={[ax, 0.62, -0.02]}>
          <boxGeometry args={[0.06, 0.05, 0.38]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

// Realistic Tufted Leather Lounge Sofa + Pillows
function LuxurySofa({ position = [0, 0, 0], rotY = 0, width = 3.2, fabricColor = '#1e3252' }) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.28, 1.05]} />
        <meshStandardMaterial color="#2b1e16" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.44, 0.06]} castShadow>
        <boxGeometry args={[width - 0.34, 0.18, 0.86]} />
        <meshStandardMaterial color={fabricColor} roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.72, -0.4]} rotation={[-0.1, 0, 0]} castShadow>
        <boxGeometry args={[width - 0.16, 0.54, 0.22]} />
        <meshStandardMaterial color={fabricColor} roughness={0.62} />
      </mesh>
      {[-width / 2 + 0.12, width / 2 - 0.12].map((ax, i) => (
        <mesh key={i} position={[ax, 0.56, 0]} castShadow>
          <boxGeometry args={[0.22, 0.44, 1.02]} />
          <meshStandardMaterial color={fabricColor} roughness={0.6} />
        </mesh>
      ))}
      {[-width * 0.32, width * 0.32].map((px, i) => (
        <mesh key={i} position={[px, 0.62, -0.18]} rotation={[0.2, i === 0 ? 0.2 : -0.2, 0]}>
          <boxGeometry args={[0.38, 0.32, 0.14]} />
          <meshStandardMaterial color="#e8dcc4" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

// Realistic Banking Workstation Desk (Walnut/Ivory, Dual/Wide Monitor, Keyboard, Lamp, Folders, Mug)
function RealisticOfficeDesk({
  position = [0, 0, 0],
  rotY = 0,
  isExecutive = false,
  highlightGold = false,
  screenMode = 'finance',
}) {
  const screenTex = useMemo(() => createDashboardScreenTexture(screenMode), [screenMode]);
  const deskW = isExecutive ? 3.5 : 2.5;
  const deskD = isExecutive ? 1.45 : 1.08;

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.77, 0]} castShadow receiveShadow>
        <boxGeometry args={[deskW, 0.08, deskD]} />
        <meshStandardMaterial
          color={isExecutive ? '#4a2c18' : '#f3efe8'}
          roughness={isExecutive ? 0.26 : 0.34}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[-deskW / 2 + 0.26, 0.37, 0]} castShadow>
        <boxGeometry args={[0.46, 0.72, deskD - 0.12]} />
        <meshStandardMaterial color={isExecutive ? '#382011' : '#334155'} roughness={0.4} />
      </mesh>
      <mesh position={[deskW / 2 - 0.26, 0.37, 0]} castShadow>
        <boxGeometry args={[0.46, 0.72, deskD - 0.12]} />
        <meshStandardMaterial color={isExecutive ? '#382011' : '#334155'} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.42, deskD * 0.42]} castShadow>
        <boxGeometry args={[deskW - 0.9, 0.62, 0.06]} />
        <meshStandardMaterial color={isExecutive ? '#1a2335' : '#475569'} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.7, deskD * 0.46]}>
        <boxGeometry args={[deskW - 0.3, 0.045, 0.03]} />
        <meshStandardMaterial
          color="#c9a23f"
          metalness={0.88}
          roughness={0.2}
          emissive={highlightGold ? '#f59e0b' : '#000000'}
          emissiveIntensity={highlightGold ? 1.4 : 0}
        />
      </mesh>
      {isExecutive && (
        <mesh position={[deskW / 2 + 0.36, 0.75, -0.55]} castShadow>
          <boxGeometry args={[0.92, 0.07, 1.5]} />
          <meshStandardMaterial color="#4a2c18" roughness={0.28} />
        </mesh>
      )}
      <mesh position={[0, 0.815, -0.1]}>
        <boxGeometry args={[0.96, 0.012, 0.44]} />
        <meshStandardMaterial color="#181e29" roughness={0.7} />
      </mesh>
      <mesh position={[-0.08, 0.83, -0.14]}>
        <boxGeometry args={[0.46, 0.02, 0.16]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0.28, 0.83, -0.14]}>
        <boxGeometry args={[0.08, 0.02, 0.12]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.9, 0.12]}>
        <cylinderGeometry args={[0.035, 0.08, 0.22, 10]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.14, 0.12]} castShadow>
        <boxGeometry args={[isExecutive ? 1.24 : 0.92, 0.48, 0.04]} />
        <meshStandardMaterial color="#0f172a" roughness={0.25} metalness={0.5} />
      </mesh>
      <mesh position={[0, 1.14, 0.095]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[isExecutive ? 1.16 : 0.84, 0.42]} />
        <meshStandardMaterial map={screenTex} emissiveMap={screenTex} emissive="#ffffff" emissiveIntensity={0.48} />
      </mesh>
      {/* Banker's Brass Lamp */}
      <group position={[-deskW * 0.36, 0.81, 0.15]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.1, 0.12, 0.06, 12]} />
          <meshStandardMaterial color="#c9a23f" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.34, 8]} />
          <meshStandardMaterial color="#c9a23f" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.38, 0]}>
          <coneGeometry args={[0.15, 0.12, 14]} />
          <meshStandardMaterial color="#e6c465" emissive="#fef08a" emissiveIntensity={0.65} roughness={0.3} />
        </mesh>
      </group>
      {/* Document Folder & Coffee Mug */}
      <mesh position={[deskW * 0.34, 0.83, 0.12]} rotation={[0, 0.18, 0]}>
        <boxGeometry args={[0.32, 0.04, 0.24]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.6} />
      </mesh>
      <mesh position={[deskW * 0.35, 0.86, -0.22]}>
        <cylinderGeometry args={[0.045, 0.04, 0.09, 10]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} />
      </mesh>
      <SwivelChair
        position={[0, 0, -0.78]}
        rotY={0}
        leatherColor={isExecutive ? '#291a12' : '#1e293b'}
        isExecutive={isExecutive}
      />
      {isExecutive && (
        <>
          <SwivelChair position={[-0.95, 0, 1.3]} rotY={Math.PI} leatherColor="#3b2619" />
          <SwivelChair position={[0.95, 0, 1.3]} rotY={Math.PI} leatherColor="#3b2619" />
        </>
      )}
    </group>
  );
}

// Walnut Filing Cabinet & Document Shelving (Tủ hồ sơ, kệ tài liệu)
function FilingCabinetAndShelf({ position = [0, 0, 0], rotY = 0 }) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <boxGeometry args={[3.4, 1.8, 0.5]} />
        <meshStandardMaterial color="#422615" roughness={0.38} />
      </mesh>
      {/* Open document shelf binders */}
      {[-1.2, -0.65, -0.1, 0.45, 1.0].map((bx, i) => (
        <mesh key={i} position={[bx, 1.28, 0.16]}>
          <boxGeometry args={[0.38, 0.34, 0.24]} />
          <meshStandardMaterial color={['#1e3a8a', '#7c2d12', '#0f766e', '#1e293b', '#b45309'][i]} roughness={0.55} />
        </mesh>
      ))}
      {/* Brass drawer handles on lower cabinets */}
      {[-1.0, 0, 1.0].map((hx, i) => (
        <mesh key={i} position={[hx, 0.55, 0.27]}>
          <boxGeometry args={[0.35, 0.03, 0.03]} />
          <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
        </mesh>
      ))}
      {/* Golden Trophy / Document Tray on top */}
      <mesh position={[0, 1.98, 0]}>
        <cylinderGeometry args={[0.08, 0.14, 0.34, 12]} />
        <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} />
      </mesh>
    </group>
  );
}

// Server Blade Rack for Phòng IT & Dữ liệu AI
function ServerRack({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[1.1, 2.3, 0.9]} />
        <meshStandardMaterial color="#111827" metalness={0.7} roughness={0.3} />
      </mesh>
      {[0.45, 0.8, 1.15, 1.5, 1.85].map((by, idx) => (
        <group key={idx} position={[0, by, 0.46]}>
          <mesh>
            <boxGeometry args={[0.92, 0.22, 0.04]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[-0.32, 0, 0.03]}>
            <boxGeometry args={[0.08, 0.04, 0.02]} />
            <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.5} />
          </mesh>
          <mesh position={[-0.18, 0, 0.03]}>
            <boxGeometry args={[0.14, 0.04, 0.02]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Glass AI Core for Phòng Dữ liệu AI
function AiGlassCore({ position }) {
  const coreRef = useRef();
  useFrame(({ clock }) => {
    if (coreRef.current) coreRef.current.rotation.y = clock.getElapsedTime() * 0.85;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.72, 0.88, 0.84, 20]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.25} />
      </mesh>
      <mesh ref={coreRef} position={[0, 1.48, 0]}>
        <icosahedronGeometry args={[0.48, 1]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.35} wireframe />
      </mesh>
    </group>
  );
}

// Animated Automatic Glass Sliding Entrance Doors (opens when 3D customer/VIP enters!)
function AutomaticSlidingDoors({ openAmount = 0 }) {
  const leftRef = useRef();
  const rightRef = useRef();
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.08);
    const targetOffset = openAmount ? 2.4 : 0;
    if (leftRef.current) {
      leftRef.current.position.x = THREE.MathUtils.lerp(leftRef.current.position.x, -1.6 - targetOffset, dt * 4);
    }
    if (rightRef.current) {
      rightRef.current.position.x = THREE.MathUtils.lerp(rightRef.current.position.x, 1.6 + targetOffset, dt * 4);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Overhead door sensor header */}
      <mesh position={[0, 3.65, 0]}>
        <boxGeometry args={[8.4, 0.34, 0.35]} />
        <meshStandardMaterial color="#101c33" metalness={0.75} roughness={0.22} />
      </mesh>
      {/* Left Glass Door Leaf */}
      <group ref={leftRef} position={[-1.6, 1.75, 0]}>
        <mesh>
          <boxGeometry args={[3.1, 3.4, 0.08]} />
          <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.36} roughness={0.04} metalness={0.2} />
        </mesh>
        <mesh position={[1.3, 0, 0.08]}>
          <cylinderGeometry args={[0.03, 0.03, 1.1, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
        </mesh>
      </group>
      {/* Right Glass Door Leaf */}
      <group ref={rightRef} position={[1.6, 1.75, 0]}>
        <mesh>
          <boxGeometry args={[3.1, 3.4, 0.08]} />
          <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.36} roughness={0.04} metalness={0.2} />
        </mesh>
        <mesh position={[-1.3, 0, 0.08]}>
          <cylinderGeometry args={[0.03, 0.03, 1.1, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
        </mesh>
      </group>
    </group>
  );
}

// Emergency Room Alert Beacon
function EmergencyLights({ active, position }) {
  const lightRef = useRef();
  const stripRef = useRef();
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pulse = active ? 0.5 + 0.5 * Math.sin(t * 8) : 0;
    if (stripRef.current) stripRef.current.emissiveIntensity = active ? 0.9 + pulse * 2.4 : 0.25;
    if (lightRef.current) lightRef.current.intensity = active ? 2.4 + pulse * 4.0 : 0;
  });
  return (
    <group position={position}>
      <mesh position={[0, 2.58, -5.2]}>
        <boxGeometry args={[12.5, 0.1, 0.14]} />
        <meshStandardMaterial ref={stripRef} color="#dc2626" emissive="#ef4444" emissiveIntensity={0.25} />
      </mesh>
      <pointLight ref={lightRef} position={[0, 2.5, 0]} color="#ef4444" distance={18} intensity={0} />
    </group>
  );
}

// Detailed Individual Room (ALL 28 Rooms with Rich Deco & Zero Empty Boxes!)
function BankRoom({
  room,
  roomIndex,
  isSelected,
  isZoneHighlighted,
  emergencyAlert,
  payrollActive,
  isNight,
  showInterior,
  woodTex,
  carpetTex,
  marbleTileTex,
  boardScreenTex,
  emergencyScreenTex,
  exchangeBoardTex,
  onSelectRoom,
}) {
  const plaqueTex = useMemo(() => {
    return createSignTexture(room.name.toUpperCase(), room.code, {
      width: 768,
      height: 152,
      bg: room.type === 'emergency' ? '#2c0b0e' : '#0b1933',
      border: room.type === 'executive' || room.type === 'vip' ? '#d4af37' : '#94a3b8',
      mainColor: '#f8fafc',
      subColor: room.type === 'executive' ? '#f5d061' : '#7dd3fc',
      fontSize: 38,
      subFontSize: 24,
    });
  }, [room]);

  const wallH = 2.5;
  const isWoodRoom = ['executive', 'vip', 'meeting'].includes(room.type);
  const isTechRoom = ['server', 'ai', 'emergency'].includes(room.type);
  const isMarbleRoom = ['reception', 'tellers', 'atm', 'waiting', 'security', 'advisory'].includes(room.type);

  return (
    <group
      position={[room.x, BASE_Y, room.z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectRoom && onSelectRoom(room);
      }}
    >
      {/* Realistic Floor Material per Room Type */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[room.w - 0.18, 0.05, room.d - 0.18]} />
        <meshStandardMaterial
          map={isWoodRoom ? woodTex : isMarbleRoom ? marbleTileTex : carpetTex}
          color={
            isSelected
              ? '#bae6fd'
              : isTechRoom
              ? '#334155'
              : isWoodRoom
              ? '#ffffff'
              : isMarbleRoom
              ? '#faf7f0'
              : '#dfe6ef'
          }
          roughness={isMarbleRoom ? 0.18 : isWoodRoom ? 0.32 : 0.78}
          metalness={isMarbleRoom ? 0.12 : 0.04}
          emissive={isSelected ? '#0284c7' : isZoneHighlighted ? room.accent : '#000000'}
          emissiveIntensity={isSelected ? 0.32 : isZoneHighlighted ? 0.1 : 0}
        />
      </mesh>

      {/* Architectural Plaster Back Wall + Walnut Baseboard + Brass Cornice + Ceiling LED Bar */}
      <mesh position={[0, wallH / 2, -room.d / 2 + 0.08]} castShadow receiveShadow>
        <boxGeometry args={[room.w - 0.16, wallH, 0.14]} />
        <meshStandardMaterial
          color={room.type === 'emergency' ? '#242936' : room.type === 'executive' ? '#ece6da' : '#f1ede4'}
          roughness={0.72}
        />
      </mesh>
      <mesh position={[0, 0.14, -room.d / 2 + 0.16]}>
        <boxGeometry args={[room.w - 0.2, 0.16, 0.03]} />
        <meshStandardMaterial color="#4a2e1b" roughness={0.4} />
      </mesh>
      <CeilingLedBar
        position={[0, wallH + 0.04, -room.d / 2 + 0.28]}
        width={Math.min(room.w - 1.2, 8.5)}
        isNight={isNight}
      />

      {/* Side Glass Office Partitions */}
      {[-room.w / 2 + 0.08, room.w / 2 - 0.08].map((sx, idx) => (
        <group key={idx} position={[sx, 0, 0]}>
          <mesh position={[0, wallH / 2, 0]}>
            <boxGeometry args={[0.08, wallH, room.d - 0.24]} />
            <meshPhysicalMaterial color="#dbeafe" transparent opacity={0.24} roughness={0.08} metalness={0.18} />
          </mesh>
          <mesh position={[0, wallH, 0]}>
            <boxGeometry args={[0.12, 0.06, room.d - 0.2]} />
            <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Front Glass Wall with Open Doorway */}
      {!isMarbleRoom && (
        <group position={[0, 0, room.d / 2 - 0.08]}>
          <mesh position={[-room.w * 0.35, wallH / 2, 0]}>
            <boxGeometry args={[room.w * 0.28, wallH, 0.08]} />
            <meshPhysicalMaterial color="#dbeafe" transparent opacity={0.26} roughness={0.08} metalness={0.2} />
          </mesh>
          <mesh position={[room.w * 0.35, wallH / 2, 0]}>
            <boxGeometry args={[room.w * 0.28, wallH, 0.08]} />
            <meshPhysicalMaterial color="#dbeafe" transparent opacity={0.26} roughness={0.08} metalness={0.2} />
          </mesh>
          <mesh position={[-room.w * 0.21, wallH / 2, 0]}>
            <boxGeometry args={[0.08, wallH, 0.12]} />
            <meshStandardMaterial color="#c9a23f" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[room.w * 0.21, wallH / 2, 0]}>
            <boxGeometry args={[0.08, wallH, 0.12]} />
            <meshStandardMaterial color="#c9a23f" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* Architectural Room Plaque */}
      <mesh position={[0, wallH + 0.48, -room.d / 2 + 0.16]}>
        <planeGeometry args={[Math.min(room.w - 0.8, 5.8), 1.0]} />
        <meshBasicMaterial map={plaqueTex} side={2} />
      </mesh>

      {/* === ULTRA-DETAILED INTERIOR FURNITURE (toggled by showInterior) === */}
      {showInterior && (
        <group>
          {room.type === 'reception' && (
            <group>
              {/* Grand Calacatta Marble & Walnut Reception Counter */}
              <mesh position={[0, 0.58, -0.5]} castShadow receiveShadow>
                <boxGeometry args={[12.5, 1.12, 1.5]} />
                <meshStandardMaterial map={marbleTileTex} color="#fcfaf5" roughness={0.18} metalness={0.12} />
              </mesh>
              <mesh position={[0, 0.52, 0.28]}>
                <boxGeometry args={[11.8, 0.86, 0.06]} />
                <meshStandardMaterial color="#4a2c18" roughness={0.38} />
              </mesh>
              <mesh position={[0, 0.14, 0.3]}>
                <boxGeometry args={[11.8, 0.06, 0.05]} />
                <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={1.25} />
              </mesh>
              <SwivelChair position={[-2.2, 0, -1.45]} rotY={0} />
              <SwivelChair position={[2.2, 0, -1.45]} rotY={0} />
              {/* LIVE ELECTRONIC EXCHANGE RATE & INTEREST RATE BOARD (Bảng tỷ giá / lãi suất!) */}
              <mesh position={[0, 1.52, -5.32]}>
                <boxGeometry args={[7.4, 2.0, 0.12]} />
                <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.22} />
              </mesh>
              <mesh position={[0, 1.52, -5.24]}>
                <planeGeometry args={[7.1, 1.85]} />
                <meshStandardMaterial map={exchangeBoardTex} emissiveMap={exchangeBoardTex} emissive="#ffffff" emissiveIntensity={0.62} />
              </mesh>
              {/* Digital Queue Kiosks + Luxury Plants + Guest Lounge Chairs */}
              {[-9.5, 9.5].map((px, i) => (
                <group key={i} position={[px, 0, 1.6]}>
                  <mesh position={[0, 0.95, 0]} castShadow>
                    <boxGeometry args={[0.78, 1.9, 0.36]} />
                    <meshStandardMaterial color="#0f1f3d" metalness={0.6} roughness={0.25} />
                  </mesh>
                  <mesh position={[0, 1.25, 0.2]}>
                    <planeGeometry args={[0.6, 0.94]} />
                    <meshStandardMaterial map={boardScreenTex} emissiveMap={boardScreenTex} emissive="#ffffff" emissiveIntensity={0.48} />
                  </mesh>
                </group>
              ))}
              <IndoorPlant position={[-11.8, 0, -4.0]} scale={1.15} />
              <IndoorPlant position={[11.8, 0, -4.0]} scale={1.15} />
            </group>
          )}

          {room.type === 'tellers' && (
            <group>
              {/* Long 5-Station Banking Teller Counter with Glass Dividers */}
              <mesh position={[0, 0.58, -0.4]} castShadow receiveShadow>
                <boxGeometry args={[24.0, 1.12, 1.4]} />
                <meshStandardMaterial color="#f5f1e8" roughness={0.22} metalness={0.1} />
              </mesh>
              <mesh position={[0, 0.52, 0.34]}>
                <boxGeometry args={[23.4, 0.88, 0.06]} />
                <meshStandardMaterial color="#422615" roughness={0.4} />
              </mesh>
              <mesh position={[0, 1.48, 0.28]}>
                <boxGeometry args={[23.6, 0.72, 0.06]} />
                <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.32} roughness={0.05} metalness={0.2} />
              </mesh>
              {[-9.2, -4.6, 0, 4.6, 9.2].map((tx, idx) => (
                <group key={idx} position={[tx, 0, 0]}>
                  <mesh position={[0, 1.42, -0.42]}>
                    <boxGeometry args={[0.8, 0.44, 0.05]} />
                    <meshStandardMaterial color="#0f172a" />
                  </mesh>
                  <mesh position={[0, 1.42, -0.45]} rotation={[0, Math.PI, 0]}>
                    <planeGeometry args={[0.74, 0.38]} />
                    <meshStandardMaterial map={boardScreenTex} emissiveMap={boardScreenTex} emissive="#ffffff" emissiveIntensity={0.45} />
                  </mesh>
                  <mesh position={[2.25, 1.5, 0.28]}>
                    <cylinderGeometry args={[0.035, 0.035, 0.78, 8]} />
                    <meshStandardMaterial color="#c9a23f" metalness={0.9} roughness={0.18} />
                  </mesh>
                  <SwivelChair position={[0, 0, -1.35]} rotY={0} />
                  <SwivelChair position={[0, 0, 1.6]} rotY={Math.PI} leatherColor="#1e3252" />
                  <mesh position={[0, 0.44, 3.4]}>
                    <cylinderGeometry args={[0.04, 0.14, 0.88, 12]} />
                    <meshStandardMaterial color="#c9a23f" metalness={0.9} roughness={0.2} />
                  </mesh>
                </group>
              ))}
              <OfficePrinter position={[-13.5, 0, -4.2]} rotY={0} />
              <FilingCabinetAndShelf position={[11.2, 0, -4.9]} rotY={0} />
              <FramedArtwork position={[-6.0, 1.6, -5.42]} variant={0} w={3.2} h={1.3} />
              <FramedArtwork position={[4.5, 1.6, -5.42]} variant={1} w={3.2} h={1.3} />
            </group>
          )}

          {room.type === 'advisory' && (
            <group>
              {/* Dual Financial Advisory & Customer Care Stations */}
              <RealisticOfficeDesk position={[-5.8, 0, -0.4]} rotY={0} isExecutive screenMode="finance" />
              <RealisticOfficeDesk position={[5.8, 0, -0.4]} rotY={0} isExecutive screenMode="finance" />
              <FilingCabinetAndShelf position={[-6.0, 0, -4.9]} />
              <FilingCabinetAndShelf position={[6.0, 0, -4.9]} />
              <OfficePrinter position={[0, 0, -4.7]} />
              <FramedArtwork position={[0, 1.62, -5.42]} variant={2} w={2.8} h={1.25} />
              <IndoorPlant position={[-11.8, 0, -4.0]} scale={1.0} />
              <IndoorPlant position={[11.8, 0, -4.0]} scale={1.0} />
            </group>
          )}

          {room.type === 'atm' && (
            <group>
              {[-9.6, -5.8, -2.0, 1.8, 5.6, 9.4].map((ax, i) => (
                <group key={i} position={[ax, 0, -3.4]}>
                  <mesh position={[0, 1.1, 0]} castShadow>
                    <boxGeometry args={[1.25, 2.2, 0.92]} />
                    <meshStandardMaterial color="#0f203d" metalness={0.55} roughness={0.25} />
                  </mesh>
                  <mesh position={[0, 1.3, 0.47]}>
                    <boxGeometry args={[0.96, 1.08, 0.05]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.2} />
                  </mesh>
                  <mesh position={[0, 1.45, 0.51]}>
                    <planeGeometry args={[0.76, 0.5]} />
                    <meshStandardMaterial map={boardScreenTex} emissiveMap={boardScreenTex} emissive="#38bdf8" emissiveIntensity={0.65} />
                  </mesh>
                  <mesh position={[0.28, 0.98, 0.51]}>
                    <boxGeometry args={[0.15, 0.04, 0.02]} />
                    <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.6} />
                  </mesh>
                </group>
              ))}
              <LuxurySofa position={[0, 0, 2.8]} rotY={Math.PI} width={5.2} fabricColor="#1c355e" />
              <IndoorPlant position={[-12.2, 0, 3.2]} scale={1.0} />
              <IndoorPlant position={[12.2, 0, 3.2]} scale={1.0} />
            </group>
          )}

          {room.type === 'waiting' && (
            <group>
              <LuxurySofa position={[-3.6, 0, -2.0]} rotY={0} width={4.2} fabricColor="#1c355e" />
              <LuxurySofa position={[3.6, 0, -2.0]} rotY={0} width={4.2} fabricColor="#1c355e" />
              <LuxurySofa position={[-3.6, 0, 2.4]} rotY={Math.PI} width={4.2} fabricColor="#1c355e" />
              <LuxurySofa position={[3.6, 0, 2.4]} rotY={Math.PI} width={4.2} fabricColor="#1c355e" />
              {[-3.6, 3.6].map((tx, i) => (
                <group key={i} position={[tx, 0, 0.2]}>
                  <mesh position={[0, 0.4, 0]} castShadow>
                    <boxGeometry args={[2.4, 0.08, 1.05]} />
                    <meshStandardMaterial map={marbleTileTex} color="#faf7f0" roughness={0.18} />
                  </mesh>
                  <mesh position={[0, 0.2, 0]}>
                    <boxGeometry args={[2.1, 0.36, 0.78]} />
                    <meshStandardMaterial color="#c9a23f" metalness={0.85} roughness={0.22} wireframe />
                  </mesh>
                </group>
              ))}
              <FramedArtwork position={[0, 1.6, -5.42]} variant={0} w={3.4} h={1.35} />
              <IndoorPlant position={[-6.8, 0, -4.0]} scale={1.0} />
              <IndoorPlant position={[6.8, 0, -4.0]} scale={1.0} />
            </group>
          )}

          {room.type === 'vip' && (
            <group>
              <mesh position={[0, 0.06, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[room.w - 2.6, room.d - 2.6]} />
                <meshStandardMaterial color="#e5dcc8" roughness={0.9} />
              </mesh>
              <RealisticOfficeDesk position={[0, 0, -1.2]} rotY={0} isExecutive screenMode="executive" />
              <LuxurySofa position={[-room.w * 0.24, 0, 3.0]} rotY={Math.PI} width={3.6} fabricColor="#5c2c16" />
              <LuxurySofa position={[room.w * 0.24, 0, 3.0]} rotY={Math.PI} width={3.6} fabricColor="#5c2c16" />
              <FilingCabinetAndShelf position={[room.w * 0.32, 0, -4.9]} />
              <FramedArtwork position={[0, 1.62, -room.d / 2 + 0.18]} variant={2} w={3.0} h={1.3} />
              <IndoorPlant position={[-room.w / 2 + 1.2, 0, -4.0]} scale={1.1} />
              <IndoorPlant position={[room.w / 2 - 1.2, 0, 3.6]} scale={1.0} />
            </group>
          )}

          {room.type === 'accounting' && (
            <group>
              <RealisticOfficeDesk position={[-2.5, 0, -0.3]} rotY={0} highlightGold={payrollActive} screenMode="payroll" />
              <RealisticOfficeDesk position={[2.5, 0, -0.3]} rotY={0} highlightGold={payrollActive} screenMode="payroll" />
              <FilingCabinetAndShelf position={[-2.2, 0, -4.8]} />
              <OfficePrinter position={[3.2, 0, -4.6]} />
              <FramedArtwork position={[0, 1.62, -5.32]} variant={1} w={2.4} h={1.15} />
              <IndoorPlant position={[-4.8, 0, 3.6]} scale={0.9} />
              {payrollActive && <pointLight position={[0, 3.4, 0]} color="#fde68a" intensity={4.5} distance={14} />}
            </group>
          )}

          {room.type === 'training' && (
            <group>
              {/* Classroom Projector Screen + Instructor Desk + 4 Training Desks */}
              <mesh position={[0, 1.52, -5.08]}>
                <planeGeometry args={[5.4, 1.55]} />
                <meshStandardMaterial map={boardScreenTex} emissiveMap={boardScreenTex} emissive="#ffffff" emissiveIntensity={0.48} />
              </mesh>
              <RealisticOfficeDesk position={[0, 0, -2.5]} rotY={0} screenMode="finance" />
              {[-2.4, 2.4].map((tx, i) => (
                <group key={i} position={[tx, 0, 1.8]}>
                  <mesh position={[0, 0.74, 0]} castShadow>
                    <boxGeometry args={[2.8, 0.07, 0.9]} />
                    <meshStandardMaterial color="#f3efe8" roughness={0.35} />
                  </mesh>
                  <SwivelChair position={[-0.7, 0, 0.75]} rotY={Math.PI} />
                  <SwivelChair position={[0.7, 0, 0.75]} rotY={Math.PI} />
                </group>
              ))}
              <IndoorPlant position={[-4.2, 0, -4.0]} scale={0.9} />
            </group>
          )}

          {room.type === 'server' && (
            <group>
              <RealisticOfficeDesk position={[0, 0, 1.3]} rotY={0} screenMode="finance" />
              {[-3.2, -1.6, 0, 1.6, 3.2].map((rx, i) => (
                <ServerRack key={i} position={[rx, 0, -3.9]} />
              ))}
              <OfficePrinter position={[3.8, 0, 2.6]} />
            </group>
          )}

          {room.type === 'ai' && (
            <group>
              <RealisticOfficeDesk position={[0, 0, 1.9]} rotY={0} screenMode="finance" />
              <AiGlassCore position={[0, 0, -1.7]} />
              <ServerRack position={[-3.4, 0, -3.9]} />
              <ServerRack position={[3.4, 0, -3.9]} />
            </group>
          )}

          {room.type === 'executive' && (
            <group>
              <mesh position={[0, 0.06, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[room.w - 2.0, room.d - 2.2]} />
                <meshStandardMaterial color="#e8dfd0" roughness={0.88} />
              </mesh>
              <RealisticOfficeDesk position={[0, 0, 0.6]} rotY={0} isExecutive screenMode="executive" />
              <FilingCabinetAndShelf position={[-2.6, 0, -5.0]} />
              <OfficePrinter position={[4.2, 0, -4.8]} />
              <mesh position={[1.4, 1.65, -5.45]}>
                <planeGeometry args={[4.4, 1.4]} />
                <meshStandardMaterial map={boardScreenTex} emissiveMap={boardScreenTex} emissive="#ffffff" emissiveIntensity={0.45} />
              </mesh>
              <LuxurySofa position={[0, 0, 4.0]} rotY={Math.PI} width={4.2} fabricColor="#1e293b" />
              <IndoorPlant position={[-room.w / 2 + 1.1, 0, -4.2]} scale={1.15} />
              <IndoorPlant position={[room.w / 2 - 1.1, 0, 4.0]} scale={1.0} />
            </group>
          )}

          {room.type === 'meeting' && (
            <group>
              <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[10.8, 8.6]} />
                <meshStandardMaterial color="#e2dacb" roughness={0.88} />
              </mesh>
              <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
                <boxGeometry args={[4.5, 0.12, 6.2]} />
                <meshStandardMaterial color="#452715" roughness={0.22} metalness={0.12} />
              </mesh>
              <mesh position={[0, 0.85, 0]}>
                <boxGeometry args={[1.2, 0.03, 4.5]} />
                <meshStandardMaterial color="#c9a23f" metalness={0.85} roughness={0.2} />
              </mesh>
              {BOARDROOM_SEATS.map((s, idx) => (
                <SwivelChair
                  key={idx}
                  position={[s.x - room.x, 0, s.z - room.z]}
                  rotY={s.rotY}
                  leatherColor={idx === 0 ? '#3f2414' : '#1e293b'}
                  isExecutive={idx === 0}
                />
              ))}
              <mesh position={[0, 1.5, -5.45]}>
                <boxGeometry args={[7.2, 1.9, 0.1]} />
                <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.25} />
              </mesh>
              <mesh position={[0, 1.5, -5.38]}>
                <planeGeometry args={[6.9, 1.7]} />
                <meshStandardMaterial map={boardScreenTex} emissiveMap={boardScreenTex} emissive="#ffffff" emissiveIntensity={0.5} />
              </mesh>
              <IndoorPlant position={[-6.4, 0, -4.2]} scale={1.05} />
              <IndoorPlant position={[6.4, 0, -4.2]} scale={1.05} />
            </group>
          )}

          {room.type === 'emergency' && (
            <group>
              <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
                <boxGeometry args={[4.4, 0.12, 5.8]} />
                <meshStandardMaterial color="#1f2532" metalness={0.45} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.85, 0]}>
                <boxGeometry args={[1.0, 0.03, 4.2]} />
                <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={emergencyAlert ? 2.2 : 0.45} />
              </mesh>
              {EMERGENCY_SEATS.map((s, idx) => (
                <SwivelChair
                  key={idx}
                  position={[s.x - room.x, 0, s.z - room.z]}
                  rotY={s.rotY}
                  leatherColor={idx === 0 ? '#451212' : '#181c24'}
                  isExecutive={idx === 0}
                />
              ))}
              <mesh position={[0, 1.5, -5.45]}>
                <boxGeometry args={[7.0, 1.9, 0.1]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0, 1.5, -5.38]}>
                <planeGeometry args={[6.7, 1.7]} />
                <meshStandardMaterial
                  map={emergencyScreenTex}
                  emissiveMap={emergencyScreenTex}
                  emissive="#ffffff"
                  emissiveIntensity={emergencyAlert ? 0.85 : 0.48}
                />
              </mesh>
              <EmergencyLights active={emergencyAlert} position={[0, 0, 0]} />
            </group>
          )}

          {room.type === 'command' && (
            <group>
              {/* Multi-Screen NOC Command Center Wall + Twin Operator Desks */}
              <mesh position={[0, 1.52, -room.d / 2 + 0.22]}>
                <planeGeometry args={[Math.min(room.w - 2.4, 8.8), 1.75]} />
                <meshStandardMaterial map={boardScreenTex} emissiveMap={boardScreenTex} emissive="#ffffff" emissiveIntensity={0.55} />
              </mesh>
              <RealisticOfficeDesk position={[-2.6, 0, 0.4]} rotY={0} screenMode="executive" />
              <RealisticOfficeDesk position={[2.6, 0, 0.4]} rotY={0} screenMode="finance" />
              <OfficePrinter position={[room.w / 2 - 1.3, 0, -3.8]} />
              <IndoorPlant position={[-room.w / 2 + 1.1, 0, -3.8]} scale={0.95} />
            </group>
          )}

          {(room.type === 'office' || room.type === 'security') && (
            <group>
              <RealisticOfficeDesk position={[0, 0, -0.3]} rotY={0} screenMode="finance" />
              <FilingCabinetAndShelf position={[-1.6, 0, -room.d / 2 + 0.65]} />
              <OfficePrinter position={[room.w / 2 - 1.4, 0, -room.d / 2 + 0.85]} />
              <FramedArtwork position={[1.4, 1.6, -room.d / 2 + 0.18]} variant={roomIndex} w={2.1} h={1.15} />
              <IndoorPlant position={[-room.w / 2 + 1.0, 0, room.d / 2 - 1.4]} scale={0.9} />
            </group>
          )}
        </group>
      )}
    </group>
  );
}

// Architectural Corridor Wayfinding Signposts & Subtle Warm Cove LEDs
function ArchitecturalBankDeco({ isNight }) {
  const wayfindingTex = useMemo(() => createWayfindingTexture(), []);
  return (
    <group>
      {/* Recessed Warm Champagne LED Strip under Marble Plinth */}
      <mesh position={[0, 0.18, 37.6]}>
        <boxGeometry args={[95.6, 0.08, 0.14]} />
        <meshStandardMaterial color="#fde68a" emissive="#f5b942" emissiveIntensity={isNight ? 1.2 : 0.35} />
      </mesh>
      <mesh position={[0, 0.18, -39.6]}>
        <boxGeometry args={[95.6, 0.08, 0.14]} />
        <meshStandardMaterial color="#fde68a" emissive="#f5b942" emissiveIntensity={isNight ? 1.0 : 0.3} />
      </mesh>

      {/* Inlaid Brushed Brass Corridor Divider Strips */}
      {[19.8, 4.7, -9.8, -23.6].map((z, idx) => (
        <mesh key={idx} position={[0, BASE_Y + 0.035, z]}>
          <boxGeometry args={[89.5, 0.025, 0.16]} />
          <meshStandardMaterial
            color="#c9a23f"
            metalness={0.88}
            roughness={0.22}
            emissive="#f5d061"
            emissiveIntensity={isNight ? 0.45 : 0.1}
          />
        </mesh>
      ))}

      {/* Corridor Directional Wayfinding Totems (Biển chỉ dẫn hành lang) */}
      {[
        [-18.0, 19.8],
        [18.0, 19.8],
        [0, 4.7],
        [0, -9.8],
      ].map(([wx, wz], idx) => (
        <group key={idx} position={[wx, BASE_Y, wz]}>
          <mesh position={[0, 1.05, 0]} castShadow>
            <boxGeometry args={[0.92, 2.05, 0.2]} />
            <meshStandardMaterial color="#0b1830" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.15, 0.11]}>
            <planeGeometry args={[0.8, 1.35]} />
            <meshBasicMaterial map={wayfindingTex} />
          </mesh>
          <mesh position={[0, 1.15, -0.11]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.8, 1.35]} />
            <meshBasicMaterial map={wayfindingTex} />
          </mesh>
        </group>
      ))}

      {/* Lush Architectural Planters along Grand Marble Concourse */}
      {[-38, -20, 20, 38].map((px, i) => (
        <IndoorPlant key={i} position={[px, BASE_Y, 4.7]} scale={1.12} />
      ))}

      {/* Warm 3200K Luxury Interior Architectural Lighting */}
      <pointLight position={[-30, 12, 20]} color="#fff7e6" intensity={3.2} distance={72} decay={1.6} />
      <pointLight position={[30, 12, 20]} color="#fff7e6" intensity={3.2} distance={72} decay={1.6} />
      <pointLight position={[-30, 12, -16]} color="#fff4dc" intensity={3.2} distance={72} decay={1.6} />
      <pointLight position={[30, 12, -16]} color="#fff4dc" intensity={3.2} distance={72} decay={1.6} />
      <pointLight position={[0, 14, 4]} color="#ffffff" intensity={2.8} distance={80} decay={1.6} />
    </group>
  );
}

export default function DuyQuangBank({
  timeOfDay,
  viewMode,
  isolatedFloor,
  selectedRoomId,
  emergencyAlert,
  payrollActive,
  showInterior = true,
  doorsOpen = false,
  onSelectRoom,
  onSelectBank,
}) {
  const isNight = timeOfDay === 'night';
  const showGlassRoof = viewMode === 'exterior';

  const marbleFloorTex = useMemo(() => {
    const t = createMarbleFloorTexture('#f4f0e6').clone();
    t.needsUpdate = true;
    t.repeat.set(18, 14);
    return t;
  }, []);
  const marbleTileTex = useMemo(() => createMarbleFloorTexture('#f7f4ec'), []);
  const woodTex = useMemo(() => createWoodFloorTexture('#593a24'), []);
  const carpetTex = useMemo(() => createCarpetFloorTexture('#cfd8e3', '#becad8'), []);
  const boardScreenTex = useMemo(() => createDashboardScreenTexture('executive'), []);
  const emergencyScreenTex = useMemo(() => createDashboardScreenTexture('emergency'), []);
  const exchangeBoardTex = useMemo(() => createExchangeRateBoardTexture(), []);

  const mainBannerTex = useMemo(
    () =>
      createSignTexture('DUY QUANG BANK  •  NGÂN HÀNG THÔNG MINH', 'FLAGSHIP HEADQUARTERS • 1 MẶT SÀN 28 PHÒNG BAN DUBAI', {
        width: 1536,
        height: 210,
        bg: '#09152b',
        border: '#d4af37',
        mainColor: '#f8fafc',
        subColor: '#f5d061',
        fontSize: 54,
        subFontSize: 28,
      }),
    []
  );

  const crestTex = useMemo(
    () =>
      createSignTexture('DQ BANK', 'DUY QUANG SMART BANKING', {
        width: 768,
        height: 220,
        bg: '#0b1830',
        border: '#e0b94b',
        mainColor: '#fde68a',
        subColor: '#93c5fd',
        fontSize: 108,
        subFontSize: 32,
      }),
    []
  );

  return (
    <group position={[0, 0, 0]}>
      {/* === EXPANDED 1-FLOOR LUXURY MARBLE PLINTH (95.5m x 77.2m) === */}
      <mesh position={[0, 0.1, -1.0]} receiveShadow>
        <boxGeometry args={[95.5, 0.2, 77.2]} />
        <meshStandardMaterial color="#dcd5c5" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.28, -1.0]} receiveShadow castShadow>
        <boxGeometry args={[92.8, 0.26, 74.8]} />
        <meshStandardMaterial map={marbleFloorTex} roughness={0.18} metalness={0.12} />
      </mesh>

      {/* Low Limestone Architectural Parapet + Large Glass Facade */}
      {[
        { pos: [-46.2, 0.85, -1.0], args: [0.35, 0.85, 74.4] },
        { pos: [46.2, 0.85, -1.0], args: [0.35, 0.85, 74.4] },
        { pos: [0, 0.85, -38.2], args: [92.6, 0.85, 0.35] },
        { pos: [-26.2, 0.85, 36.2], args: [40.2, 0.85, 0.35] },
        { pos: [26.2, 0.85, 36.2], args: [40.2, 0.85, 0.35] },
      ].map((p, i) => (
        <mesh key={i} position={p.pos} castShadow receiveShadow>
          <boxGeometry args={p.args} />
          <meshStandardMaterial color="#ece6d8" roughness={0.45} />
        </mesh>
      ))}

      {/* Large Crystal Glass Perimeter Walls */}
      <mesh position={[-46.2, 2.6, -1.0]}>
        <boxGeometry args={[0.12, 2.65, 74.0]} />
        <meshPhysicalMaterial color="#dbeafe" transparent opacity={0.22} roughness={0.05} metalness={0.15} />
      </mesh>
      <mesh position={[46.2, 2.6, -1.0]}>
        <boxGeometry args={[0.12, 2.65, 74.0]} />
        <meshPhysicalMaterial color="#dbeafe" transparent opacity={0.22} roughness={0.05} metalness={0.15} />
      </mesh>
      <mesh position={[0, 2.6, -38.2]}>
        <boxGeometry args={[92.2, 2.65, 0.12]} />
        <meshPhysicalMaterial color="#dbeafe" transparent opacity={0.24} roughness={0.05} metalness={0.15} />
      </mesh>
      {/* Front Flanking Glass Curtain Panels */}
      <mesh position={[-26.2, 2.6, 36.2]}>
        <boxGeometry args={[40.0, 2.65, 0.12]} />
        <meshPhysicalMaterial color="#dbeafe" transparent opacity={0.24} roughness={0.05} metalness={0.15} />
      </mesh>
      <mesh position={[26.2, 2.6, 36.2]}>
        <boxGeometry args={[40.0, 2.65, 0.12]} />
        <meshPhysicalMaterial color="#dbeafe" transparent opacity={0.24} roughness={0.05} metalness={0.15} />
      </mesh>

      {/* Fluted Travertine Architectural Colonnade */}
      {[-46.2, -31, -15.5, 15.5, 31, 46.2].map((cx, i) => (
        <React.Fragment key={i}>
          <mesh position={[cx, 2.15, -38.2]} castShadow>
            <cylinderGeometry args={[0.38, 0.44, 3.9, 16]} />
            <meshStandardMaterial color="#f2ede2" roughness={0.38} />
          </mesh>
          <mesh position={[cx, 2.15, 36.2]} castShadow>
            <cylinderGeometry args={[0.38, 0.44, 3.9, 16]} />
            <meshStandardMaterial color="#f2ede2" roughness={0.38} />
          </mesh>
          <mesh position={[cx, 3.98, 36.2]}>
            <cylinderGeometry args={[0.48, 0.42, 0.16, 16]} />
            <meshStandardMaterial color="#c9a23f" metalness={0.85} roughness={0.2} emissive="#f5b942" emissiveIntensity={isNight ? 0.65 : 0.12} />
          </mesh>
        </React.Fragment>
      ))}

      {/* === GRAND FLAGSHIP ENTRANCE WITH AUTOMATIC SLIDING GLASS DOORS & GLOWING DQ BANK === */}
      <group
        position={[0, 0.4, 36.2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectBank && onSelectBank();
        }}
      >
        <AutomaticSlidingDoors openAmount={doorsOpen ? 1 : 0} />

        <mesh position={[0, -0.15, 2.2]} receiveShadow>
          <boxGeometry args={[18, 0.22, 3.2]} />
          <meshStandardMaterial color="#ece6d8" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.03, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.8, 6.2]} />
          <meshStandardMaterial color="#0f2347" roughness={0.78} />
        </mesh>

        {[-12.2, -6.2, 6.2, 12.2].map((px, idx) => (
          <group key={idx} position={[px, 0, 2.0]}>
            <mesh position={[0, 2.35, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.5, 4.7, 18]} />
              <meshStandardMaterial color="#f5f0e6" roughness={0.32} />
            </mesh>
            <mesh position={[0, 4.6, 0]}>
              <cylinderGeometry args={[0.56, 0.46, 0.2, 18]} />
              <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
            </mesh>
          </group>
        ))}

        {/* Slim Cantilevered Entrance Canopy + Glowing LED Trim */}
        <mesh position={[0, 4.88, 1.0]} castShadow>
          <boxGeometry args={[28.0, 0.56, 4.8]} />
          <meshStandardMaterial color="#101c33" metalness={0.65} roughness={0.25} />
        </mesh>
        <mesh position={[0, 4.58, 3.35]}>
          <boxGeometry args={[27.6, 0.09, 0.1]} />
          <meshStandardMaterial color="#fde68a" emissive="#f5b942" emissiveIntensity={isNight ? 1.6 : 0.45} />
        </mesh>

        {/* Main Illuminated Fascia Sign */}
        <mesh position={[0, 5.82, 3.42]}>
          <planeGeometry args={[25.5, 2.55]} />
          <meshBasicMaterial map={mainBannerTex} />
        </mesh>

        {/* Prestigious Glowing DQ BANK Emblem Crest on North Wall */}
        <group position={[0, 5.9, -74.4]}>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[19.6, 4.8, 0.9]} />
            <meshStandardMaterial color="#0b1630" metalness={0.75} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0, 0.48]}>
            <planeGeometry args={[18.8, 4.3]} />
            <meshBasicMaterial map={crestTex} />
          </mesh>
          <mesh position={[0, 0, -0.48]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[18.8, 4.3]} />
            <meshBasicMaterial map={crestTex} />
          </mesh>
        </group>

        <IndoorPlant position={[-14.2, 0, 2.4]} scale={1.25} />
        <IndoorPlant position={[14.2, 0, 2.4]} scale={1.25} />
      </group>

      {/* Corridor Wayfinding Totems, Cove LEDs & Warm Interior Lighting */}
      <ArchitecturalBankDeco isNight={isNight} />

      {/* ALL 28 SPACIOUS REALISTIC ROOMS ON 1 SINGLE FLOOR */}
      {ROOMS.map((room, idx) => (
        <BankRoom
          key={room.id}
          room={room}
          roomIndex={idx}
          isSelected={selectedRoomId === room.id}
          isZoneHighlighted={isolatedFloor === room.floor}
          emergencyAlert={emergencyAlert && room.id === 'f4-emergency'}
          payrollActive={payrollActive && room.id === 'f2-accounting'}
          isNight={isNight}
          showInterior={showInterior}
          woodTex={woodTex}
          carpetTex={carpetTex}
          marbleTileTex={marbleTileTex}
          boardScreenTex={boardScreenTex}
          emergencyScreenTex={emergencyScreenTex}
          exchangeBoardTex={exchangeBoardTex}
          onSelectRoom={onSelectRoom}
        />
      ))}

      {/* DECORATIVE LED ARCHITECTURAL ROOF CANOPY (Ẩn/Hiện mái nhà!) */}
      {showGlassRoof && (
        <group position={[0, 4.85, -1.0]}>
          <mesh>
            <boxGeometry args={[92.8, 0.3, 74.8]} />
            <meshPhysicalMaterial color="#e0f2fe" metalness={0.22} roughness={0.06} transparent opacity={0.3} />
          </mesh>
          {[-34, -17, 0, 17, 34].map((rx, i) => (
            <group key={i} position={[rx, 0.22, 0]}>
              <mesh>
                <boxGeometry args={[0.5, 0.32, 74.8]} />
                <meshStandardMaterial color="#c9a23f" metalness={0.88} roughness={0.2} />
              </mesh>
              <mesh position={[0, -0.18, 0]}>
                <boxGeometry args={[0.22, 0.06, 74.0]} />
                <meshStandardMaterial color="#fffbeb" emissive="#fde68a" emissiveIntensity={isNight ? 1.8 : 0.6} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}
