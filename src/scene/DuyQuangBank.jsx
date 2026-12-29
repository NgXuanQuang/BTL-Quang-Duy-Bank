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
  createBankFacadeTexture,
  createHelipadTexture,
  createWoodSlatTexture,
  createWaterRippleTexture,
} from '../utils/textures';
import { ExoticSupercarMesh } from './SupercarModels';

// Lush Multi-Leaf Architectural Potted Tropical Palm / Ficus Plant
function IndoorPlant({ position = [0, 0, 0], scale = 1 }) {
  const leafAngles = [0, 0.85, 1.7, 2.55, 3.4, 4.25, 5.1, 5.95];
  return (
    <group position={position} scale={scale}>
      {/* Sculpted Ceramic Tapered Planter Pot */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.27, 0.68, 20]} />
        <meshStandardMaterial color="#f5f3ee" roughness={0.28} metalness={0.08} />
      </mesh>
      {/* Brushed Brass Accent Collar */}
      <mesh position={[0, 0.67, 0]}>
        <torusGeometry args={[0.37, 0.024, 10, 24]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
      </mesh>
      {/* Decorative Dark Soil & White River Pebbles */}
      <mesh position={[0, 0.65, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 16]} />
        <meshStandardMaterial color="#2f2218" roughness={0.95} />
      </mesh>
      {/* Twin Natural Organic Wood Stems */}
      <mesh position={[-0.04, 1.06, 0.02]} rotation={[0.05, 0, 0.06]} castShadow>
        <cylinderGeometry args={[0.036, 0.062, 0.92, 8]} />
        <meshStandardMaterial color="#5c4028" roughness={0.9} />
      </mesh>
      <mesh position={[0.06, 1.0, -0.03]} rotation={[-0.06, 0, -0.07]} castShadow>
        <cylinderGeometry args={[0.03, 0.05, 0.82, 8]} />
        <meshStandardMaterial color="#4e3621" roughness={0.9} />
      </mesh>
      {/* Radiating Botanical Curved Leaf Fronds */}
      {leafAngles.map((ang, i) => (
        <group key={i} position={[0, 1.44 + (i % 3) * 0.14, 0]} rotation={[0, ang, 0]}>
          <mesh position={[0, 0.05, 0.32]} rotation={[0.45 + (i % 2) * 0.2, 0, 0]} scale={[0.55, 0.14, 1.65]} castShadow>
            <sphereGeometry args={[0.24, 10, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#1f5e36' : '#2d7a47'} roughness={0.62} />
          </mesh>
        </group>
      ))}
      {/* Soft Crown Foliage Cluster */}
      <mesh position={[0, 1.72, 0]} scale={[1.1, 0.72, 1.1]} castShadow>
        <sphereGeometry args={[0.26, 12, 10]} />
        <meshStandardMaterial color="#2c7544" roughness={0.65} />
      </mesh>
    </group>
  );
}

// Sculptural Modern Champagne-Gold Ring Chandelier for Lobby, Atrium & Boardroom
function ModernRingChandelier({ position = [0, 3.9, 0], radius = 2.2, isNight = false }) {
  return (
    <group position={position}>
      {/* Suspension Cables */}
      {[0, 2.09, 4.18].map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * radius * 0.95, 0.25, Math.sin(a) * radius * 0.95]}>
          <cylinderGeometry args={[0.012, 0.012, 0.5, 6]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}
      {/* Outer Brushed Gold Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[radius, 0.06, 12, 48]} />
        <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} />
      </mesh>
      {/* Glowing Warm Diffuser Underside */}
      <mesh position={[0, -0.055, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.036, 10, 48]} />
        <meshStandardMaterial color="#fffbeb" emissive="#fde68a" emissiveIntensity={isNight ? 2.2 : 1.05} />
      </mesh>
      {/* Inner Tiered Accent Ring */}
      <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.58, 0.045, 10, 36]} />
        <meshStandardMaterial color="#e5c158" metalness={0.9} roughness={0.18} emissive="#fef08a" emissiveIntensity={isNight ? 1.5 : 0.65} />
      </mesh>
    </group>
  );
}

// Standing Warm Brass Architectural Floor Lamp
function StandingFloorLamp({ position = [0, 0, 0], isNight = false }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.24, 0.26, 0.06, 16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.028, 1.84, 10]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
      </mesh>
      <mesh position={[0, 1.88, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.28, 0.36, 18, 1, true]} />
        <meshStandardMaterial color="#faf5e8" emissive="#fef08a" emissiveIntensity={isNight ? 1.6 : 0.55} roughness={0.65} side={2} />
      </mesh>
    </group>
  );
}

// Crystal Orchid Floral Vase for Reception & VIP Tables
function OrchidVase({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.12, 0.28, 14]} />
        <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.7} roughness={0.08} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.34, 0]} rotation={[0.14, 0, 0.12]}>
        <cylinderGeometry args={[0.01, 0.014, 0.36, 6]} />
        <meshStandardMaterial color="#2d6e42" roughness={0.7} />
      </mesh>
      {[
        [0.05, 0.48, 0.04],
        [-0.04, 0.44, -0.02],
        [0.08, 0.42, -0.03],
        [0.0, 0.53, 0.05],
      ].map((p, i) => (
        <mesh key={i} position={p} scale={[1.2, 0.9, 0.6]}>
          <sphereGeometry args={[0.048, 8, 8]} />
          <meshStandardMaterial color={i === 3 ? '#fef3c7' : '#ffffff'} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

// Velvet Queue Stanchion Pair (Brushed Gold Posts + Draped Navy Velvet Rope)
function QueueStanchions({ position = [0, 0, 0], width = 4.2 }) {
  return (
    <group position={position}>
      {[-width / 2, width / 2].map((sx, i) => (
        <group key={i} position={[sx, 0, 0]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.16, 0.18, 0.06, 14]} />
            <meshStandardMaterial color="#c9a23f" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.026, 0.03, 0.88, 10]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshStandardMaterial color="#f5d061" metalness={0.92} roughness={0.15} />
          </mesh>
        </group>
      ))}
      {/* Navy Velvet Barrier Rope */}
      <mesh position={[0, 0.78, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, width - 0.12, 10]} />
        <meshStandardMaterial color="#102a5c" roughness={0.85} />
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
      {/* Realistic Ergonomic 5-Caster Star Base */}
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.3, 0.34, 0.045, 5]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.2} />
      </mesh>
      {[0, 1, 2, 3, 4].map((ci) => {
        const ang = (ci * Math.PI * 2) / 5;
        return (
          <mesh key={ci} position={[Math.cos(ang) * 0.28, 0.025, Math.sin(ang) * 0.28]}>
            <sphereGeometry args={[0.026, 6, 6]} />
            <meshStandardMaterial color="#0f172a" roughness={0.55} />
          </mesh>
        );
      })}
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

// Realistic Tufted Leather Lounge Sofa with Brass Legs, Cushions & Silk Pillows
function LuxurySofa({ position = [0, 0, 0], rotY = 0, width = 3.2, fabricColor = '#1e3252' }) {
  const segW = (width - 0.5) / 3;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Tapered Brushed Brass Feet */}
      {[
        [-width / 2 + 0.14, 0.07, 0.42],
        [width / 2 - 0.14, 0.07, 0.42],
        [-width / 2 + 0.14, 0.07, -0.42],
        [width / 2 - 0.14, 0.07, -0.42],
      ].map((lp, i) => (
        <mesh key={i} position={lp}>
          <cylinderGeometry args={[0.025, 0.018, 0.14, 8]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
        </mesh>
      ))}
      {/* Sculpted Walnut Plinth Base */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.18, 1.04]} />
        <meshStandardMaterial color="#342217" roughness={0.4} />
      </mesh>
      {/* 3 Plush Segmented Seat Cushions */}
      {[-segW, 0, segW].map((cx, i) => (
        <mesh key={i} position={[cx, 0.41, 0.06]} castShadow>
          <boxGeometry args={[segW - 0.04, 0.2, 0.84]} />
          <meshStandardMaterial color={fabricColor} roughness={0.58} />
        </mesh>
      ))}
      {/* Angled Plush Backrest */}
      <mesh position={[0, 0.72, -0.4]} rotation={[-0.12, 0, 0]} castShadow>
        <boxGeometry args={[width - 0.16, 0.56, 0.22]} />
        <meshStandardMaterial color={fabricColor} roughness={0.58} />
      </mesh>
      {/* Sculpted Armrests */}
      {[-width / 2 + 0.12, width / 2 - 0.12].map((ax, i) => (
        <mesh key={i} position={[ax, 0.54, 0]} castShadow>
          <boxGeometry args={[0.22, 0.46, 1.02]} />
          <meshStandardMaterial color={fabricColor} roughness={0.56} />
        </mesh>
      ))}
      {/* Contrasting Champagne Silk Throw Pillows */}
      {[-width * 0.34, width * 0.34].map((px, i) => (
        <mesh key={i} position={[px, 0.62, -0.18]} rotation={[0.24, i === 0 ? 0.25 : -0.25, i === 0 ? -0.08 : 0.08]}>
          <boxGeometry args={[0.38, 0.34, 0.13]} />
          <meshStandardMaterial color="#efe3cc" roughness={0.75} />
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
      {/* Secondary Angled Banking Analytics Monitor & Executive IP Desk Phone */}
      <group position={[deskW * 0.31, 1.09, 0.08]} rotation={[0, -0.35, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.58, 0.34, 0.035]} />
          <meshStandardMaterial color="#0f172a" roughness={0.25} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, -0.02]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.52, 0.29]} />
          <meshStandardMaterial map={screenTex} emissiveMap={screenTex} emissive="#7dd3fc" emissiveIntensity={0.42} />
        </mesh>
      </group>
      <mesh position={[-deskW * 0.28, 0.84, -0.18]} rotation={[0, 0.28, 0]}>
        <boxGeometry args={[0.18, 0.055, 0.16]} />
        <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.4} />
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
  woodSlatTex,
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
  const isPassThroughRoom = ['f2-credit', 'f2-risk', 'f3-recruitment', 'f3-legal'].includes(room.id);

  // Reception & Tellers have narrowed central feature back walls so wide open marble portals flank both sides!
  const backWallW =
    room.type === 'reception'
      ? 10.6
      : room.type === 'tellers'
      ? 23.6
      : room.w - 0.16;

  // Overhead directional archway sign texture for the two grand portals leading from Reception -> Quầy Giao dịch!
  const tellerPortalTex = useMemo(() => {
    if (room.type !== 'reception') return null;
    return createSignTexture('LỐI VÀO QUẦY GIAO DỊCH', 'TELLER HALL • PHÒNG VIP • TƯ VẤN ↑', {
      width: 640,
      height: 120,
      bg: '#081734',
      border: '#d4af37',
      mainColor: '#fef08a',
      subColor: '#7dd3fc',
      fontSize: 36,
      subFontSize: 20,
    });
  }, [room.type]);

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

      {/* Sleek Modern Architectural Back Wall (with Open Portals on Reception/Tellers & Pass-Through Archways!) */}
      {isPassThroughRoom ? (
        <group position={[0, 0, -room.d / 2 + 0.08]}>
          {/* Left & Right Wall Segments flanking a wide 3.6m Open Archway to the next corridor! */}
          {(() => {
            const segW = (room.w - 0.16 - 3.6) / 2;
            const offsetX = 1.8 + segW / 2;
            return (
              <>
                <mesh position={[-offsetX, wallH / 2, 0]} castShadow receiveShadow>
                  <boxGeometry args={[segW, wallH, 0.14]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.55} />
                </mesh>
                <mesh position={[offsetX, wallH / 2, 0]} castShadow receiveShadow>
                  <boxGeometry args={[segW, wallH, 0.14]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.55} />
                </mesh>
                {/* Brushed-Gold Archway Jamb Pillars */}
                <mesh position={[-1.8, wallH / 2, 0]}>
                  <boxGeometry args={[0.1, wallH, 0.2]} />
                  <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
                </mesh>
                <mesh position={[1.8, wallH / 2, 0]}>
                  <boxGeometry args={[0.1, wallH, 0.2]} />
                  <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
                </mesh>
                <mesh position={[0, wallH + 0.06, 0]}>
                  <boxGeometry args={[3.76, 0.12, 0.22]} />
                  <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
                </mesh>
              </>
            );
          })()}
        </group>
      ) : (
        <>
          <mesh position={[0, wallH / 2, -room.d / 2 + 0.08]} castShadow receiveShadow>
            <boxGeometry args={[backWallW, wallH, 0.14]} />
            <meshStandardMaterial
              color={room.type === 'emergency' ? '#1e2536' : '#f8fafc'}
              roughness={0.55}
            />
          </mesh>
          {/* Architectural Fluted Warm Oak Wood-Slat Accent Panel behind center of wall */}
          {room.type !== 'emergency' && (
            <mesh position={[0, wallH / 2, -room.d / 2 + 0.16]}>
              <boxGeometry args={[Math.min(backWallW * 0.48, 5.2), wallH - 0.3, 0.05]} />
              <meshStandardMaterial map={woodSlatTex} roughness={0.42} />
            </mesh>
          )}
          <mesh position={[0, 0.11, -room.d / 2 + 0.16]}>
            <boxGeometry args={[backWallW - 0.06, 0.12, 0.03]} />
            <meshStandardMaterial color="#c9a23f" metalness={0.82} roughness={0.22} />
          </mesh>
        </>
      )}

      {/* GRAND ILLUMINATED PORTAL ARCHWAYS flanking Sảnh Lễ Tân -> Quầy Giao Dịch (Left & Right 8.4m Wide!) */}
      {room.type === 'reception' && (
        <group position={[0, 0, -room.d / 2 + 0.08]}>
          {[-9.5, 9.5].map((px, pi) => (
            <group key={pi} position={[px, 0, 0]}>
              {/* Overhead Architectural Portal Sign (player walks freely underneath!) */}
              <mesh position={[0, 2.75, 0]}>
                <boxGeometry args={[5.4, 0.72, 0.16]} />
                <meshStandardMaterial color="#0b1933" metalness={0.75} roughness={0.22} />
              </mesh>
              <mesh position={[0, 2.75, 0.09]}>
                <planeGeometry args={[5.15, 0.62]} />
                <meshBasicMaterial map={tellerPortalTex} />
              </mesh>
              <mesh position={[0, 2.75, -0.09]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[5.15, 0.62]} />
                <meshBasicMaterial map={tellerPortalTex} />
              </mesh>
              {/* Glowing Champagne-Gold Floor Guide Strip into Quầy Giao Dịch */}
              <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[2.8, 3.6]} />
                <meshStandardMaterial
                  color="#f5d061"
                  emissive="#fbbf24"
                  emissiveIntensity={isNight ? 0.65 : 0.22}
                  transparent
                  opacity={0.32}
                />
              </mesh>
            </group>
          ))}
          {/* Sleek Gold Framing Pillars at ends of Central Feature Wall */}
          {[-5.35, 5.35].map((gx, gi) => (
            <mesh key={gi} position={[gx, wallH / 2, 0]}>
              <boxGeometry args={[0.16, wallH + 0.15, 0.24]} />
              <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
            </mesh>
          ))}
        </group>
      )}

      <CeilingLedBar
        position={[0, wallH + 0.04, -room.d / 2 + 0.24]}
        width={Math.min(backWallW - 0.8, 8.8)}
        isNight={isNight}
      />

      {/* Side Glass Partitions (Open concourse for Reception & Tellers; half-depth on front concourse rooms so walking sideways is effortless!) */}
      {room.type !== 'reception' &&
        room.type !== 'tellers' &&
        [-room.w / 2 + 0.08, room.w / 2 - 0.08].map((sx, idx) => {
          const sideD = isMarbleRoom ? 4.2 : room.d - 0.24;
          const sideZ = isMarbleRoom ? -room.d / 2 + sideD / 2 + 0.14 : 0;
          return (
            <group key={idx} position={[sx, 0, sideZ]}>
              <mesh position={[0, wallH / 2, 0]}>
                <boxGeometry args={[0.06, wallH, sideD]} />
                <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.22} roughness={0.04} metalness={0.18} />
              </mesh>
              <mesh position={[0, wallH, 0]}>
                <boxGeometry args={[0.08, 0.04, sideD + 0.04]} />
                <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.22} />
              </mesh>
            </group>
          );
        })}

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
              {/* Fluted Vertical Brass Accent Strips across Reception Front */}
              {[-4.5, -2.25, 0, 2.25, 4.5].map((bx, bi) => (
                <mesh key={bi} position={[bx, 0.52, 0.32]}>
                  <boxGeometry args={[0.04, 0.84, 0.03]} />
                  <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
                </mesh>
              ))}
              {/* Dual Curved Reception Monitors, Crystal Orchid Vase, Desk Phone & Brochure Rack */}
              {[-2.4, 2.4].map((mx, mi) => (
                <group key={mi} position={[mx, 1.15, -0.55]}>
                  <mesh position={[0, 0.08, 0]}>
                    <cylinderGeometry args={[0.03, 0.06, 0.16, 8]} />
                    <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.22} />
                  </mesh>
                  <mesh position={[0, 0.28, 0]} castShadow>
                    <boxGeometry args={[0.82, 0.42, 0.04]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.22} metalness={0.5} />
                  </mesh>
                  <mesh position={[0, 0.28, -0.025]} rotation={[0, Math.PI, 0]}>
                    <planeGeometry args={[0.76, 0.36]} />
                    <meshStandardMaterial map={boardScreenTex} emissiveMap={boardScreenTex} emissive="#ffffff" emissiveIntensity={0.45} />
                  </mesh>
                </group>
              ))}
              <OrchidVase position={[0, 1.14, -0.15]} />
              <OrchidVase position={[-5.1, 1.14, -0.1]} />
              <OrchidVase position={[5.1, 1.14, -0.1]} />
              {/* Acrylic Desk Nameplate & Brochure Stand */}
              <mesh position={[0, 1.2, 0.12]} rotation={[-0.25, 0, 0]}>
                <boxGeometry args={[0.75, 0.14, 0.04]} />
                <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.18} />
              </mesh>
              <ModernRingChandelier position={[0, 3.65, 0.2]} radius={2.4} isNight={isNight} />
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
              <IndoorPlant position={[-4.8, 0, -4.6]} scale={1.1} />
              <IndoorPlant position={[4.8, 0, -4.6]} scale={1.1} />
            </group>
          )}

          {room.type === 'tellers' && (
            <group>
              {/* Long 5-Station Banking Teller Counter with Glass Dividers & Glowing LED Under-Kick Strip */}
              <mesh position={[0, 0.58, -0.4]} castShadow receiveShadow>
                <boxGeometry args={[24.0, 1.12, 1.4]} />
                <meshStandardMaterial color="#f5f1e8" roughness={0.22} metalness={0.1} />
              </mesh>
              <mesh position={[0, 0.52, 0.34]}>
                <boxGeometry args={[23.4, 0.88, 0.06]} />
                <meshStandardMaterial color="#422615" roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.12, 0.38]}>
                <boxGeometry args={[23.4, 0.065, 0.05]} />
                <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={isNight ? 2.2 : 0.95} />
              </mesh>
              {/* Overhead Illuminated Live Queue Status LED Board above Quầy Giao Dịch */}
              <group position={[0, 2.72, 0.32]}>
                <mesh>
                  <boxGeometry args={[8.8, 0.62, 0.14]} />
                  <meshStandardMaterial color="#081734" metalness={0.78} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0, 0.08]}>
                  <planeGeometry args={[8.4, 0.48]} />
                  <meshStandardMaterial map={boardScreenTex} emissiveMap={boardScreenTex} emissive="#7dd3fc" emissiveIntensity={0.85} />
                </mesh>
                <mesh position={[0, -0.34, 0]}>
                  <boxGeometry args={[8.85, 0.05, 0.16]} />
                  <meshStandardMaterial color="#f5d061" emissive="#fbbf24" emissiveIntensity={isNight ? 2.0 : 0.75} />
                </mesh>
              </group>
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
                  {/* Biometric eKYC Pod, POS Card Terminal & Bill Counter on Each Teller Station */}
                  <mesh position={[-0.68, 1.2, 0.06]}>
                    <boxGeometry args={[0.18, 0.14, 0.22]} />
                    <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.5} />
                  </mesh>
                  <mesh position={[-0.68, 1.28, 0.06]}>
                    <boxGeometry args={[0.12, 0.02, 0.14]} />
                    <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.1} />
                  </mesh>
                  <mesh position={[0.68, 1.22, -0.05]} castShadow>
                    <boxGeometry args={[0.28, 0.18, 0.24]} />
                    <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
                  </mesh>
                  {idx !== 2 && <QueueStanchions position={[0, 0, 3.45]} width={3.7} />}
                </group>
              ))}
              <OfficePrinter position={[-10.6, 0, -4.7]} rotY={0} />
              <FilingCabinetAndShelf position={[9.8, 0, -4.9]} rotY={0} />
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
                  {/* Glossy Banking Magazines, Espresso Cup & Mini Floral Accent on Coffee Table */}
                  <mesh position={[-0.55, 0.46, 0.05]} rotation={[0, 0.18, 0]}>
                    <boxGeometry args={[0.38, 0.03, 0.28]} />
                    <meshStandardMaterial color="#1e3a8a" roughness={0.35} />
                  </mesh>
                  <mesh position={[0.52, 0.49, -0.08]}>
                    <cylinderGeometry args={[0.045, 0.038, 0.09, 10]} />
                    <meshStandardMaterial color="#ffffff" roughness={0.18} />
                  </mesh>
                  <OrchidVase position={[0, 0.44, 0]} />
                </group>
              ))}
              <StandingFloorLamp position={[-6.8, 0, 3.6]} isNight={isNight} />
              <StandingFloorLamp position={[6.8, 0, 3.6]} isNight={isNight} />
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
              {/* Conference Laptops, Crystal Water Glasses & Microphones around Boardroom Table */}
              {[-1.55, 1.55].map((mx, mi) =>
                [-1.8, -0.6, 0.6, 1.8].map((mz, zi) => (
                  <group key={`${mi}-${zi}`} position={[mx, 0.85, mz]}>
                    <mesh position={[0, 0.015, 0]}>
                      <boxGeometry args={[0.32, 0.02, 0.24]} />
                      <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.22} />
                    </mesh>
                    <mesh position={[mi === 0 ? -0.14 : 0.14, 0.12, 0]} rotation={[0, 0, mi === 0 ? -0.22 : 0.22]}>
                      <boxGeometry args={[0.02, 0.22, 0.24]} />
                      <meshStandardMaterial color="#0f172a" roughness={0.2} />
                    </mesh>
                    <mesh position={[mi === 0 ? 0.24 : -0.24, 0.055, 0.12]}>
                      <cylinderGeometry args={[0.03, 0.025, 0.09, 10]} />
                      <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.65} roughness={0.08} />
                    </mesh>
                  </group>
                ))
              )}
              <ModernRingChandelier position={[0, 3.65, 0]} radius={2.2} isNight={isNight} />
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
              <FilingCabinetAndShelf
                position={[isPassThroughRoom ? -room.w / 2 + 1.55 : -1.6, 0, -room.d / 2 + 0.65]}
              />
              <OfficePrinter position={[room.w / 2 - 1.4, 0, -room.d / 2 + 0.85]} />
              {!isPassThroughRoom && (
                <FramedArtwork position={[1.4, 1.6, -room.d / 2 + 0.18]} variant={roomIndex} w={2.1} h={1.15} />
              )}
              <IndoorPlant position={[-room.w / 2 + 1.0, 0, room.d / 2 - 1.4]} scale={0.9} />
            </group>
          )}
        </group>
      )}
    </group>
  );
}

// Architectural Corridor Wayfinding Signposts, Illuminated Process Walkways & Dynamic Flowing Floor LEDs!
function ArchitecturalBankDeco({ isNight }) {
  const wayfindingTex = useMemo(() => createWayfindingTexture(), []);
  const ledRunnerRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colObj = useMemo(() => new THREE.Color(), []);

  // Exact Glowing Marble Process Walkway Path Nodes (Entrance -> Reception -> Kiosk -> Waiting -> Left Portal -> Tellers -> Right Portal -> Exit + Corridors!)
  const ledNodes = useMemo(() => {
    const pts = [];
    const addLine = (x1, z1, x2, z2, count, lane = 'gold') => {
      for (let i = 0; i < count; i++) {
        const u = i / Math.max(1, count - 1);
        pts.push({
          x: x1 + (x2 - x1) * u,
          z: z1 + (z2 - z1) * u,
          lane,
          idx: pts.length,
        });
      }
    };
    // 1. Main Entrance -> Reception Lobby
    addLine(0, 35.6, 0, 30.2, 6, 'gold');
    // 2. Reception -> Queue Kiosk -> Waiting Lounge
    addLine(-1.5, 30.0, -17.5, 30.0, 10, 'cyan');
    // 3. Left Grand Portal Walkway straight into Corridor 1 -> Teller Counter 01!
    addLine(-8.0, 29.2, -8.0, 19.8, 7, 'gold');
    addLine(-7.4, 19.8, 0.0, 19.8, 6, 'gold');
    addLine(0.0, 19.4, 0.0, 15.8, 4, 'gold');
    // 4. Right Grand Portal Return & Advisory Walkway (Tellers -> Right Portal -> Main Exit)
    addLine(1.0, 19.8, 10.8, 19.8, 7, 'cyan');
    addLine(10.8, 20.2, 10.8, 31.2, 7, 'cyan');
    addLine(10.2, 31.6, 0.6, 34.4, 6, 'cyan');
    // 5. North-South Executive & Operations Walkways past Tellers -> Central Fountain
    addLine(-14.0, 18.8, -14.0, 5.2, 8, 'gold');
    addLine(14.0, 18.8, 14.0, 5.2, 8, 'gold');
    return pts;
  }, []);

  useFrame(({ clock }) => {
    if (!ledRunnerRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < ledNodes.length; i++) {
      const n = ledNodes[i];
      const wave = 0.55 + 0.45 * Math.sin(t * 4.2 - i * 0.45);
      dummy.position.set(n.x, BASE_Y + 0.048, n.z);
      dummy.scale.set(0.24 + wave * 0.08, 0.025, 0.24 + wave * 0.08);
      dummy.rotation.set(0, Math.PI / 4, 0);
      dummy.updateMatrix();
      ledRunnerRef.current.setMatrixAt(i, dummy.matrix);
      if (n.lane === 'gold') {
        colObj.setHSL(0.12, 0.95, isNight ? 0.56 + wave * 0.22 : 0.48 + wave * 0.2);
      } else {
        colObj.setHSL(0.54, 0.95, isNight ? 0.55 + wave * 0.25 : 0.48 + wave * 0.2);
      }
      ledRunnerRef.current.setColorAt(i, colObj);
    }
    ledRunnerRef.current.instanceMatrix.needsUpdate = true;
    if (ledRunnerRef.current.instanceColor) ledRunnerRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      {/* Animated Flowing Gold & Cyan Process-Guide Floor LEDs (guiding every customer step clearly!) */}
      <instancedMesh ref={ledRunnerRef} args={[null, null, ledNodes.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ffffff" />
      </instancedMesh>

      {/* Luxury Royal-Navy & Gold-Bordered Welcome Runner Carpet from Main Entrance into Sảnh Lễ Tân */}
      <mesh position={[0, BASE_Y + 0.032, 33.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.4, 6.2]} />
        <meshStandardMaterial color="#0c2044" roughness={0.78} />
      </mesh>
      {[-2.25, 2.25].map((cx, ci) => (
        <mesh key={ci} position={[cx, BASE_Y + 0.036, 33.4]}>
          <boxGeometry args={[0.1, 0.02, 6.25]} />
          <meshStandardMaterial color="#f5d061" emissive="#fbbf24" emissiveIntensity={isNight ? 1.8 : 0.65} />
        </mesh>
      ))}

      {/* Sculpted Smart Biometric Welcome Archway Gate inside Main Entrance (Z = 33.5) */}
      <group position={[0, BASE_Y, 33.5]}>
        {[-2.4, 2.4].map((ax, ai) => (
          <group key={ai} position={[ax, 0, 0]}>
            <mesh position={[0, 1.35, 0]} castShadow>
              <boxGeometry args={[0.24, 2.7, 0.36]} />
              <meshStandardMaterial color="#0b1830" metalness={0.82} roughness={0.2} />
            </mesh>
            <mesh position={[ai === 0 ? 0.13 : -0.13, 1.35, 0]}>
              <boxGeometry args={[0.04, 2.45, 0.12]} />
              <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={isNight ? 2.4 : 1.0} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 2.76, 0]}>
          <boxGeometry args={[5.1, 0.18, 0.42]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} emissive="#f59e0b" emissiveIntensity={isNight ? 1.6 : 0.45} />
        </mesh>
      </group>

      {/* Suspended Illuminated Golden Halo Chandeliers crowning Corridor 1 & Central Concourse! */}
      {[-16, 0, 16].map((hx, hi) => (
        <ModernRingChandelier key={hi} position={[hx, BASE_Y + 3.65, 19.8]} radius={1.6} isNight={isNight} />
      ))}
      {[-24, 0, 24].map((hx, hi) => (
        <ModernRingChandelier key={`c2-${hi}`} position={[hx, BASE_Y + 3.7, 4.7]} radius={hi === 1 ? 2.8 : 1.6} isNight={isNight} />
      ))}

      {/* Recessed Warm Champagne LED Strip under Marble Plinth */}
      <mesh position={[0, 0.18, 37.6]}>
        <boxGeometry args={[95.6, 0.08, 0.14]} />
        <meshStandardMaterial color="#fde68a" emissive="#f5b942" emissiveIntensity={isNight ? 1.8 : 0.55} />
      </mesh>
      <mesh position={[0, 0.18, -39.6]}>
        <boxGeometry args={[95.6, 0.08, 0.14]} />
        <meshStandardMaterial color="#fde68a" emissive="#f5b942" emissiveIntensity={isNight ? 1.5 : 0.45} />
      </mesh>

      {/* Continuous Illuminated Dual Gold + Cyan LED Inlaid Corridor Strips across all 4 Hallways */}
      {[19.8, 4.7, -9.8, -23.6].map((z, idx) => (
        <group key={idx} position={[0, BASE_Y + 0.035, z]}>
          <mesh>
            <boxGeometry args={[89.5, 0.025, 0.18]} />
            <meshStandardMaterial
              color="#c9a23f"
              metalness={0.88}
              roughness={0.22}
              emissive="#f5d061"
              emissiveIntensity={isNight ? 1.25 : 0.35}
            />
          </mesh>
          <mesh position={[0, 0.008, 0.85]}>
            <boxGeometry args={[86.0, 0.015, 0.06]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={isNight ? 1.8 : 0.55} />
          </mesh>
          <mesh position={[0, 0.008, -0.85]}>
            <boxGeometry args={[86.0, 0.015, 0.06]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={isNight ? 1.8 : 0.55} />
          </mesh>
        </group>
      ))}

      {/* Corridor Directional Wayfinding Totems (Biển chỉ dẫn hành lang - placed clear of all walkways!) */}
      {[
        [-18.0, 19.8],
        [18.0, 19.8],
        [-8.6, 4.7],
        [8.6, 4.7],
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

      {/* Modern Central Circular Indoor Marble & Brass Feature Island (Centerpiece of the 1-Story Pavilion!) */}
      <group position={[0, BASE_Y, 4.7]}>
        <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[3.2, 3.4, 0.26, 36]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.18} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.22, 0.07, 10, 40]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} emissive="#f5d061" emissiveIntensity={isNight ? 0.9 : 0.25} />
        </mesh>
        {/* Inner glowing water reflection ring + sculptural central ornamental tree */}
        <mesh position={[0, 0.29, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.5, 32]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#38bdf8" emissiveIntensity={isNight ? 0.85 : 0.25} roughness={0.08} metalness={0.35} />
        </mesh>
        <IndoorPlant position={[0, 0.26, 0]} scale={1.25} />
      </group>

      {/* Lush Architectural Planters along Grand Marble Concourse */}
      {[-38, -22, 22, 38].map((px, i) => (
        <IndoorPlant key={i} position={[px, BASE_Y, 4.7]} scale={1.12} />
      ))}

      {/* Bright Modern Architectural Gallery Lighting */}
      <pointLight position={[-30, 13, 20]} color="#ffffff" intensity={3.4} distance={76} decay={1.5} />
      <pointLight position={[30, 13, 20]} color="#ffffff" intensity={3.4} distance={76} decay={1.5} />
      <pointLight position={[-30, 13, -16]} color="#fffaf0" intensity={3.4} distance={76} decay={1.5} />
      <pointLight position={[30, 13, -16]} color="#fffaf0" intensity={3.4} distance={76} decay={1.5} />
      <pointLight position={[0, 16, 4]} color="#f0f9ff" intensity={3.2} distance={85} decay={1.5} />
    </group>
  );
}

// Animated Sliding Glass Doors for Meeting Rooms & VIP Elevator Bay + Customer Parking Lot + Waypoint Beacon
function InteractiveBankProps({
  isNight,
  meetingDoorOpen = false,
  emergencyDoorOpen = false,
  elevatorOpen = false,
  activeWaypoint = null,
  nearestInteractable = null,
}) {
  const mLeftRef = useRef();
  const mRightRef = useRef();
  const eLeftRef = useRef();
  const eRightRef = useRef();
  const elevLRef = useRef();
  const elevRRef = useRef();
  const beaconRingRef = useRef();
  const highlightRingRef = useRef();

  const queueSignTex = useMemo(
    () =>
      createSignTexture('LẤY SỐ THỨ TỰ', 'CHẠM / NHẤN [E]', {
        width: 512,
        height: 160,
        bg: '#081734',
        border: '#38bdf8',
        mainColor: '#f8fafc',
        subColor: '#fde68a',
        fontSize: 48,
        subFontSize: 28,
      }),
    []
  );
  const touchSignTex = useMemo(
    () =>
      createSignTexture('TRA CỨU TỶ GIÁ', 'MÀN HÌNH CẢM ỨNG [E]', {
        width: 512,
        height: 160,
        bg: '#081734',
        border: '#d4af37',
        mainColor: '#fde68a',
        subColor: '#7dd3fc',
        fontSize: 46,
        subFontSize: 26,
      }),
    []
  );
  const elevSignTex = useMemo(
    () =>
      createSignTexture('THANG MÁY VIP', 'LÊN THÁP TRỤ SỞ [E]', {
        width: 512,
        height: 150,
        bg: '#0b1630',
        border: '#d4af37',
        mainColor: '#fde68a',
        subColor: '#93c5fd',
        fontSize: 48,
        subFontSize: 24,
      }),
    []
  );
  const parkingSignTex = useMemo(
    () =>
      createSignTexture('BÃI ĐỖ XE KHÁCH HÀNG', 'DUY QUANG BANK • LỐI VÀO CHÍNH →', {
        width: 768,
        height: 180,
        bg: '#07142d',
        border: '#38bdf8',
        mainColor: '#f8fafc',
        subColor: '#f5d061',
        fontSize: 48,
        subFontSize: 24,
      }),
    []
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.08);
    const t = clock.getElapsedTime();
    const mShift = meetingDoorOpen ? 1.55 : 0;
    const eShift = emergencyDoorOpen ? 1.55 : 0;
    const elevShift = elevatorOpen ? 0.95 : 0;

    if (mLeftRef.current) mLeftRef.current.position.x = THREE.MathUtils.lerp(mLeftRef.current.position.x, -0.82 - mShift, dt * 5);
    if (mRightRef.current) mRightRef.current.position.x = THREE.MathUtils.lerp(mRightRef.current.position.x, 0.82 + mShift, dt * 5);
    if (eLeftRef.current) eLeftRef.current.position.x = THREE.MathUtils.lerp(eLeftRef.current.position.x, -0.82 - eShift, dt * 5);
    if (eRightRef.current) eRightRef.current.position.x = THREE.MathUtils.lerp(eRightRef.current.position.x, 0.82 + eShift, dt * 5);
    if (elevLRef.current) elevLRef.current.position.z = THREE.MathUtils.lerp(elevLRef.current.position.z, -0.58 - elevShift, dt * 4.5);
    if (elevRRef.current) elevRRef.current.position.z = THREE.MathUtils.lerp(elevRRef.current.position.z, 0.58 + elevShift, dt * 4.5);

    if (beaconRingRef.current) {
      beaconRingRef.current.rotation.z = t * 1.4;
      const pulse = 1 + Math.sin(t * 4) * 0.14;
      beaconRingRef.current.scale.set(pulse, pulse, 1);
    }
    if (highlightRingRef.current) {
      highlightRingRef.current.rotation.z = -t * 1.8;
    }
  });

  return (
    <group>
      {/* Dedicated Glowing Signage Atop Smart Queue Ticket Kiosk (-8.0, 29.1) & Touchscreen Kiosk (+11.0, 29.1) */}
      <group position={[-8.0, BASE_Y, 29.1]}>
        <mesh position={[0, 2.22, 0]}>
          <boxGeometry args={[1.25, 0.42, 0.14]} />
          <meshStandardMaterial color="#0b1830" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, 2.22, 0.08]}>
          <planeGeometry args={[1.18, 0.36]} />
          <meshBasicMaterial map={queueSignTex} />
        </mesh>
        <mesh position={[0, 0.92, 0.22]}>
          <boxGeometry args={[0.38, 0.06, 0.08]} />
          <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.6} />
        </mesh>
      </group>

      <group position={[11.0, BASE_Y, 29.1]}>
        <mesh position={[0, 2.22, 0]}>
          <boxGeometry args={[1.3, 0.42, 0.14]} />
          <meshStandardMaterial color="#0b1830" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, 2.22, 0.08]}>
          <planeGeometry args={[1.22, 0.36]} />
          <meshBasicMaterial map={touchSignTex} />
        </mesh>
      </group>

      {/* Glass & Brushed-Gold VIP Elevator Bay at East Concourse (43.4, BASE_Y, 4.7) */}
      <group position={[43.6, BASE_Y, 4.7]}>
        <mesh position={[0.45, 2.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 4.0, 3.4]} />
          <meshStandardMaterial color="#0f1e3a" metalness={0.75} roughness={0.22} />
        </mesh>
        {/* Illuminated Gold Elevator Frame */}
        <mesh position={[-0.68, 3.35, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[2.4, 0.65]} />
          <meshBasicMaterial map={elevSignTex} />
        </mesh>
        {/* Sliding Elevator Doors */}
        <mesh ref={elevLRef} position={[-0.66, 1.45, -0.58]}>
          <boxGeometry args={[0.08, 2.8, 1.12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.18} />
        </mesh>
        <mesh ref={elevRRef} position={[-0.66, 1.45, 0.58]}>
          <boxGeometry args={[0.08, 2.8, 1.12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.18} />
        </mesh>
        {/* Elevator Call Button Panel */}
        <mesh position={[-0.68, 1.32, 1.45]}>
          <boxGeometry args={[0.06, 0.32, 0.14]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* Animated Sliding Glass Doors for Phòng Họp Lớn (-21.2, -25.3) */}
      <group position={[-21.2, BASE_Y, -25.3]}>
        <mesh position={[0, 2.58, 0]}>
          <boxGeometry args={[6.6, 0.16, 0.22]} />
          <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh ref={mLeftRef} position={[-0.82, 1.25, 0]}>
          <boxGeometry args={[1.6, 2.46, 0.06]} />
          <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.34} roughness={0.05} metalness={0.2} />
        </mesh>
        <mesh ref={mRightRef} position={[0.82, 1.25, 0]}>
          <boxGeometry args={[1.6, 2.46, 0.06]} />
          <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.34} roughness={0.05} metalness={0.2} />
        </mesh>
      </group>

      {/* Animated Sliding Glass Doors for Phòng Họp Khẩn Cấp (-4.2, -25.3) */}
      <group position={[-4.2, BASE_Y, -25.3]}>
        <mesh position={[0, 2.58, 0]}>
          <boxGeometry args={[6.6, 0.16, 0.22]} />
          <meshStandardMaterial color="#ef4444" metalness={0.7} roughness={0.25} emissive="#dc2626" emissiveIntensity={0.45} />
        </mesh>
        <mesh ref={eLeftRef} position={[-0.82, 1.25, 0]}>
          <boxGeometry args={[1.6, 2.46, 0.06]} />
          <meshPhysicalMaterial color="#fecaca" transparent opacity={0.32} roughness={0.05} metalness={0.2} />
        </mesh>
        <mesh ref={eRightRef} position={[0.82, 1.25, 0]}>
          <boxGeometry args={[1.6, 2.46, 0.06]} />
          <meshPhysicalMaterial color="#fecaca" transparent opacity={0.32} roughness={0.05} metalness={0.2} />
        </mesh>
      </group>

      {/* Front Customer Parking Zone (Bãi đỗ xe khách hàng - right where First-Person customer spawns!) */}
      <group position={[-20.5, 0.09, 49.0]}>
        <mesh receiveShadow>
          <boxGeometry args={[18.0, 0.05, 8.2]} />
          <meshStandardMaterial color="#1f2937" roughness={0.82} />
        </mesh>
        {/* Crisp White Parking Bay Lines */}
        {[-7.5, -3.5, 0.5, 4.5, 8.5].map((lx, i) => (
          <mesh key={i} position={[lx, 0.04, 0]}>
            <boxGeometry args={[0.14, 0.02, 5.6]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        ))}
        {/* Parked Exotic Customer Supercars right beside spawn! */}
        {[
          { x: -5.5, col: '#dc2626', accent: '#f5d061', rim: '#e5c158', cal: '#f59e0b' }, // Ferrari Rosso Corsa
          { x: -1.5, col: '#f8fafc', accent: '#0ea5e9', rim: '#cbd5e1', cal: '#ef4444' }, // Pearl McLaren White
          { x: 2.5, col: '#eab308', accent: '#0f172a', rim: '#1e293b', cal: '#eab308' },  // Lamborghini Giallo Gold
        ].map((c, idx) => (
          <group key={idx} position={[c.x, 0.04, 0.2]} rotation={[0, Math.PI, 0]}>
            <ExoticSupercarMesh
              color={c.col}
              accent={c.accent}
              rimColor={c.rim}
              caliperColor={c.cal}
              isNight={isNight}
              headlightsOn={false}
              hasGtWing={idx !== 1}
              scale={0.95}
            />
          </group>
        ))}
        {/* Illuminated Parking Zone Signpost */}
        <group position={[7.4, 0, -3.4]} rotation={[0, 0.35, 0]}>
          <mesh position={[0, 1.4, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 2.8, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 2.75, 0]}>
            <boxGeometry args={[4.4, 1.05, 0.14]} />
            <meshStandardMaterial color="#0b1830" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh position={[0, 2.75, 0.09]}>
            <planeGeometry args={[4.2, 0.92]} />
            <meshBasicMaterial map={parkingSignTex} />
          </mesh>
        </group>
      </group>

      {/* Guiding 3D Waypoint Beacon for Current 15-Step Customer Journey Target */}
      {activeWaypoint && (
        <group position={[activeWaypoint[0], BASE_Y + 0.08, activeWaypoint[1]]}>
          <mesh ref={beaconRingRef} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.72, 1.05, 32]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.88} side={2} />
          </mesh>
          <mesh position={[0, 1.25, 0]}>
            <cylinderGeometry args={[0.06, 0.28, 2.4, 14, 1, true]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.24} side={2} />
          </mesh>
        </group>
      )}

      {/* Gold Proximity Highlight Ring under Nearest Interactable Object */}
      {nearestInteractable && (
        <mesh
          ref={highlightRingRef}
          position={[nearestInteractable.x, BASE_Y + 0.09, nearestInteractable.z]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[1.05, 1.32, 28]} />
          <meshBasicMaterial color="#f5d061" transparent opacity={0.92} side={2} />
        </mesh>
      )}
    </group>
  );
}

// Solid Monumental Modern Dubai Bank Building Shell (NO Glass Roof — 100% Real Solid Landmark Architecture!)
function SolidBankBuildingShell({ isNight, crownSignTex, crestTex, onEnterInterior }) {
  const facadeTex = useMemo(() => {
    const t = createBankFacadeTexture(isNight).clone();
    t.needsUpdate = true;
    t.repeat.set(3, 1.5);
    return t;
  }, [isNight]);

  const towerFacadeTex = useMemo(() => {
    const t = createBankFacadeTexture(isNight).clone();
    t.needsUpdate = true;
    t.repeat.set(2, 3.2);
    return t;
  }, [isNight]);

  const helipadTex = useMemo(() => createHelipadTexture(), []);
  const beaconRef = useRef();

  useFrame(({ clock }) => {
    if (beaconRef.current) {
      beaconRef.current.emissiveIntensity = 1.1 + Math.sin(clock.getElapsedTime() * 3.2) * 1.1;
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    if (onEnterInterior) onEnterInterior();
  };

  return (
    <group onClick={handleClick}>
      {/* === 1. SOLID ARCHITECTURAL PODIUM ROOF DECK (y = 4.45 -> 5.6, ZERO GLASS ROOF!) === */}
      <mesh position={[0, 4.78, -1.0]} castShadow receiveShadow>
        <boxGeometry args={[94.2, 0.72, 75.8]} />
        <meshStandardMaterial color="#e5eaf0" roughness={0.55} metalness={0.12} />
      </mesh>
      {/* Luxury Interior Ceiling Coffer Lights (visible when walking inside in First/Third Person!) */}
      {[-30, -10, 10, 30].map((cx) =>
        [24, 6, -12, -28].map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, 4.38, cz]}>
            <boxGeometry args={[8.4, 0.06, 0.55]} />
            <meshStandardMaterial color="#fffbeb" emissive="#fef3c7" emissiveIntensity={isNight ? 1.5 : 0.85} />
          </mesh>
        ))
      )}
      {/* Solid White Architectural Parapet Wall framing the Podium Roof Terrace */}
      {[
        { pos: [0, 5.45, 36.85], args: [94.6, 0.72, 0.48] },
        { pos: [0, 5.45, -38.85], args: [94.6, 0.72, 0.48] },
        { pos: [-47.05, 5.45, -1.0], args: [0.48, 0.72, 76.2] },
        { pos: [47.05, 5.45, -1.0], args: [0.48, 0.72, 76.2] },
      ].map((p, idx) => (
        <mesh key={idx} position={p.pos} castShadow receiveShadow>
          <boxGeometry args={p.args} />
          <meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.2} />
        </mesh>
      ))}
      {/* Brushed Gold Top Parapet Cap Rail */}
      {[
        { pos: [0, 5.84, 36.85], args: [94.8, 0.08, 0.54] },
        { pos: [0, 5.84, -38.85], args: [94.8, 0.08, 0.54] },
        { pos: [-47.05, 5.84, -1.0], args: [0.54, 0.08, 76.4] },
        { pos: [47.05, 5.84, -1.0], args: [0.54, 0.08, 76.4] },
      ].map((r, idx) => (
        <mesh key={idx} position={r.pos}>
          <boxGeometry args={r.args} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
        </mesh>
      ))}

      {/* Landscaped Sky-Garden Planter Strips on the Solid Podium Terrace */}
      {[
        { pos: [-30, 5.32, 32.8], args: [24, 0.42, 3.2] },
        { pos: [30, 5.32, 32.8], args: [24, 0.42, 3.2] },
        { pos: [-42.5, 5.32, -1.0], args: [3.2, 0.42, 54] },
        { pos: [42.5, 5.32, -1.0], args: [3.2, 0.42, 54] },
      ].map((g, idx) => (
        <group key={idx} position={g.pos}>
          <mesh castShadow>
            <boxGeometry args={g.args} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[g.args[0] - 0.6, 0.28, g.args[2] - 0.6]} />
            <meshStandardMaterial color={isNight ? '#14532d' : '#2d7a47'} roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* === 2. WIDE EXECUTIVE MID-RISE BUILDING VOLUME (y = 5.1 -> 15.2, 76m x 52m) === */}
      <group position={[0, 5.1, -2.0]}>
        {/* Main Reflective Curtain-Wall Facade Body */}
        <mesh position={[0, 4.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[74.4, 9.8, 50.4]} />
          <meshStandardMaterial
            map={facadeTex}
            metalness={0.72}
            roughness={0.16}
            emissive={isNight ? '#1e3a5f' : '#0f172a'}
            emissiveIntensity={isNight ? 0.45 : 0.06}
          />
        </mesh>
        {/* Solid White Stone Architectural Corner Cladding Piers */}
        {[
          [-37.3, 4.9, 25.3],
          [37.3, 4.9, 25.3],
          [-37.3, 4.9, -25.3],
          [37.3, 4.9, -25.3],
        ].map(([cx, cy, cz], idx) => (
          <mesh key={idx} position={[cx, cy, cz]} castShadow>
            <boxGeometry args={[2.6, 10.1, 2.6]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.22} metalness={0.18} />
          </mesh>
        ))}
        {/* Sleek White Vertical Sun-Shading Fins + Gold Edge Trim across Front & Rear Mid-Rise */}
        {[-30, -20, -10, 0, 10, 20, 30].map((fx, idx) => (
          <React.Fragment key={idx}>
            <mesh position={[fx, 4.9, 25.45]} castShadow>
              <boxGeometry args={[0.55, 9.9, 0.85]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.25} />
            </mesh>
            <mesh position={[fx, 4.9, -25.45]} castShadow>
              <boxGeometry args={[0.55, 9.9, 0.85]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.25} />
            </mesh>
          </React.Fragment>
        ))}
        {/* Horizontal Brushed-Gold & White Mid-Rise Cornice Bands */}
        {[4.8, 9.85].map((hy, idx) => (
          <group key={idx} position={[0, hy, 0]}>
            <mesh castShadow>
              <boxGeometry args={[76.6, 0.56, 52.6]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.25} />
            </mesh>
            <mesh position={[0, -0.32, 0]}>
              <boxGeometry args={[76.8, 0.14, 52.8]} />
              <meshStandardMaterial
                color="#d4af37"
                metalness={0.92}
                roughness={0.16}
                emissive="#f5d061"
                emissiveIntensity={isNight ? 1.55 : 0.35}
              />
            </mesh>
          </group>
        ))}
        {/* Solid Mid-Rise Terrace Roof Deck & Green Planter Strips */}
        <mesh position={[0, 10.15, 0]} receiveShadow>
          <boxGeometry args={[75.8, 0.35, 51.8]} />
          <meshStandardMaterial color="#dce4ee" roughness={0.55} />
        </mesh>
        {[-32, 32].map((gx, idx) => (
          <mesh key={idx} position={[gx, 10.48, 0]}>
            <boxGeometry args={[5.5, 0.36, 44]} />
            <meshStandardMaterial color={isNight ? '#14532d' : '#2d7a47'} roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* === 3. ICONIC CENTRAL FLAGSHIP BANK TOWER (y = 15.2 -> 37.5, 44m x 28m) === */}
      <group position={[0, 15.2, -2.0]}>
        {/* Main Tower Sapphire Curtain-Wall Core */}
        <mesh position={[0, 11.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[43.6, 22.2, 27.6]} />
          <meshStandardMaterial
            map={towerFacadeTex}
            metalness={0.78}
            roughness={0.14}
            emissive={isNight ? '#1e3a5f' : '#0f172a'}
            emissiveIntensity={isNight ? 0.5 : 0.08}
          />
        </mesh>

        {/* Sculpted White Vertical Architectural Ribs wrapping the Tower */}
        {[-16, -8, 0, 8, 16].map((tx, idx) => (
          <React.Fragment key={idx}>
            <mesh position={[tx, 11.1, 14.0]} castShadow>
              <boxGeometry args={[0.58, 22.4, 0.72]} />
              <meshStandardMaterial color="#ffffff" roughness={0.18} metalness={0.28} />
            </mesh>
            <mesh position={[tx, 11.1, -14.0]} castShadow>
              <boxGeometry args={[0.58, 22.4, 0.72]} />
              <meshStandardMaterial color="#ffffff" roughness={0.18} metalness={0.28} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Horizontal Champagne-Gold Architectural Sky-Bands along Tower */}
        {[5.5, 11.2, 16.8, 22.2].map((ty, idx) => (
          <group key={idx} position={[0, ty, 0]}>
            <mesh castShadow>
              <boxGeometry args={[45.2, 0.44, 29.2]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.25} />
            </mesh>
            <mesh position={[0, -0.26, 0]}>
              <boxGeometry args={[45.4, 0.14, 29.4]} />
              <meshStandardMaterial
                color="#d4af37"
                metalness={0.92}
                roughness={0.16}
                emissive="#f5d061"
                emissiveIntensity={isNight ? 1.75 : 0.42}
              />
            </mesh>
          </group>
        ))}

        {/* ICONIC TWIN SCULPTED WING PYLONS flanking Left & Right of the Bank Tower (Dubai Signature Silhouette!) */}
        {[-23.2, 23.2].map((wx, idx) => (
          <group key={idx} position={[wx, 12.6, 0]}>
            {/* Solid White Architectural Wing Fin */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.8, 27.6, 30.2]} />
              <meshStandardMaterial color="#ffffff" roughness={0.18} metalness={0.26} />
            </mesh>
            {/* Dark Bronze Structural Inset Channel */}
            <mesh position={[idx === 0 ? -1.45 : 1.45, 0, 0]}>
              <boxGeometry args={[0.25, 25.4, 24.0]} />
              <meshStandardMaterial color="#0f1d36" metalness={0.7} roughness={0.25} />
            </mesh>
            {/* Front & Rear Illuminated Vertical Champagne-Gold Accent Blades */}
            <mesh position={[0, 0, 15.22]}>
              <boxGeometry args={[0.52, 27.2, 0.24]} />
              <meshStandardMaterial
                color="#d4af37"
                metalness={0.92}
                roughness={0.14}
                emissive="#f5d061"
                emissiveIntensity={isNight ? 2.1 : 0.55}
              />
            </mesh>
            <mesh position={[0, 0, -15.22]}>
              <boxGeometry args={[0.52, 27.2, 0.24]} />
              <meshStandardMaterial
                color="#d4af37"
                metalness={0.92}
                roughness={0.14}
                emissive="#f5d061"
                emissiveIntensity={isNight ? 2.1 : 0.55}
              />
            </mesh>
            {/* Sleek Twin Rooftop Architectural Lighting Spires */}
            <mesh position={[0, 17.2, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.42, 7.2, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.18} />
            </mesh>
            <mesh position={[0, 21.0, 0]}>
              <sphereGeometry args={[0.35, 10, 10]} />
              <meshStandardMaterial
                ref={idx === 0 ? beaconRef : undefined}
                color="#fef08a"
                emissive="#f59e0b"
                emissiveIntensity={2.0}
              />
            </mesh>
          </group>
        ))}

        {/* === 4. SOLID ARCHITECTURAL ROOFTOP CROWN, VIP HELIPAD & MONUMENTAL DQ BANK SIGNAGE === */}
        {/* Completely Solid Opaque Rooftop Deck (NO glass roof!) */}
        <mesh position={[0, 22.65, 0]} receiveShadow castShadow>
          <boxGeometry args={[45.4, 0.72, 29.4]} />
          <meshStandardMaterial color="#d8e0ea" roughness={0.5} metalness={0.14} />
        </mesh>
        {/* Solid Elevated Architectural Crown Parapet */}
        {[
          { pos: [0, 23.75, 14.35], args: [45.8, 1.65, 0.65] },
          { pos: [0, 23.75, -14.35], args: [45.8, 1.65, 0.65] },
        ].map((cp, idx) => (
          <mesh key={idx} position={cp.pos} castShadow>
            <boxGeometry args={cp.args} />
            <meshStandardMaterial color="#0b1730" metalness={0.68} roughness={0.22} />
          </mesh>
        ))}
        {/* Glowing Gold Architectural Top Rim */}
        <mesh position={[0, 24.65, 14.35]}>
          <boxGeometry args={[46.0, 0.16, 0.72]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.15} emissive="#f5d061" emissiveIntensity={isNight ? 2.1 : 0.55} />
        </mesh>
        <mesh position={[0, 24.65, -14.35]}>
          <boxGeometry args={[46.0, 0.16, 0.72]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.15} emissive="#f5d061" emissiveIntensity={isNight ? 2.1 : 0.55} />
        </mesh>

        {/* Rooftop VIP Helipad ("H") on Solid Flat Roof */}
        <group position={[0, 23.06, 0]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[8.8, 9.2, 0.24, 36]} />
            <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[8.4, 36]} />
            <meshBasicMaterial map={helipadTex} />
          </mesh>
        </group>

        {/* GIANT MONUMENTAL ILLUMINATED ROOFTOP "DQ BANK" CROWN SIGN (Front & Rear!) */}
        <group position={[0, 25.4, 14.85]}>
          <mesh castShadow>
            <boxGeometry args={[31.0, 5.2, 0.55]} />
            <meshStandardMaterial color="#081329" metalness={0.82} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.3]}>
            <planeGeometry args={[29.8, 4.65]} />
            <meshBasicMaterial map={crownSignTex} />
          </mesh>
        </group>
        <group position={[0, 25.4, -14.85]} rotation={[0, Math.PI, 0]}>
          <mesh castShadow>
            <boxGeometry args={[31.0, 5.2, 0.55]} />
            <meshStandardMaterial color="#081329" metalness={0.82} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.3]}>
            <planeGeometry args={[29.8, 4.65]} />
            <meshBasicMaterial map={crownSignTex} />
          </mesh>
        </group>

        {/* Side Wing Illuminated DQ BANK Crest Plaques (East & West) */}
        <group position={[24.85, 21.8, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry args={[18.5, 4.2]} />
            <meshBasicMaterial map={crestTex} />
          </mesh>
        </group>
        <group position={[-24.85, 21.8, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry args={[18.5, 4.2]} />
            <meshBasicMaterial map={crestTex} />
          </mesh>
        </group>
      </group>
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
  meetingDoorOpen = false,
  emergencyDoorOpen = false,
  elevatorOpen = false,
  activeWaypoint = null,
  nearestInteractable = null,
  onSelectRoom,
  onSelectBank,
}) {
  const isNight = timeOfDay === 'night';
  const showBuildingShell = viewMode === 'exterior';

  const marbleFloorTex = useMemo(() => {
    const t = createMarbleFloorTexture('#f8fafd').clone();
    t.needsUpdate = true;
    t.repeat.set(18, 14);
    return t;
  }, []);
  const marbleTileTex = useMemo(() => createMarbleFloorTexture('#f9fbfd'), []);
  const woodTex = useMemo(() => createWoodFloorTexture('#8d6644'), []);
  const woodSlatTex = useMemo(() => createWoodSlatTexture(), []);
  const waterTex = useMemo(() => createWaterRippleTexture(), []);
  const carpetTex = useMemo(() => createCarpetFloorTexture('#dce6f2', '#cddbeb'), []);

  useFrame((_, delta) => {
    if (waterTex) {
      waterTex.offset.x = (waterTex.offset.x + delta * 0.04) % 1;
      waterTex.offset.y = (waterTex.offset.y + delta * 0.025) % 1;
    }
  });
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

  const crownSignTex = useMemo(
    () =>
      createSignTexture('DQ BANK  •  DUY QUANG BANK', 'TRỤ SỞ CHÍNH NGÂN HÀNG THÔNG MINH DUBAI', {
        width: 1536,
        height: 256,
        bg: '#071228',
        border: '#f5d061',
        mainColor: '#fde68a',
        subColor: '#93c5fd',
        fontSize: 78,
        subFontSize: 32,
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
      {/* === ULTRA-MODERN SLEEK WHITE-STONE & PEARL-MARBLE 1-STORY PAVILION PLINTH === */}
      <mesh position={[0, 0.1, -1.0]} receiveShadow>
        <boxGeometry args={[96.2, 0.2, 77.8]} />
        <meshStandardMaterial color="#e8edf5" roughness={0.32} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.28, -1.0]} receiveShadow castShadow>
        <boxGeometry args={[92.8, 0.26, 74.8]} />
        <meshStandardMaterial map={marbleFloorTex} roughness={0.14} metalness={0.16} />
      </mesh>

      {/* FRONT ARCHITECTURAL MIRROR REFLECTING POOLS (Hồ gương cảnh quan xanh ngọc hai bên cổng chính, gọn trước đường VIP!) */}
      {[-29.5, 29.5].map((px, idx) => (
        <group key={idx} position={[px, 0.14, 37.9]}>
          {/* Pure white architectural stone pool coping */}
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <boxGeometry args={[30.4, 0.22, 2.8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.22} />
          </mesh>
          {/* Shimmering animated caustic turquoise mirror water */}
          <mesh position={[0, 0.21, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[29.2, 2.0]} />
            <meshStandardMaterial
              map={waterTex}
              color="#38bdf8"
              emissive="#0ea5e9"
              emissiveIntensity={isNight ? 1.05 : 0.28}
              roughness={0.05}
              metalness={0.48}
            />
          </mesh>
          {/* Subtle glowing champagne LED edge inside pool */}
          <mesh position={[0, 0.22, 1.04]}>
            <boxGeometry args={[29.4, 0.05, 0.07]} />
            <meshStandardMaterial color="#fde68a" emissive="#f5d061" emissiveIntensity={isNight ? 1.65 : 0.5} />
          </mesh>
          {/* Sleek Modern Architectural Bollard Lights framing the reflecting pool */}
          {[-13.5, -4.5, 4.5, 13.5].map((bx, bi) => (
            <group key={bi} position={[bx, 0.2, 1.32]}>
              <mesh position={[0, 0.36, 0]} castShadow>
                <cylinderGeometry args={[0.09, 0.11, 0.72, 12]} />
                <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.25} />
              </mesh>
              <mesh position={[0, 0.64, 0]}>
                <cylinderGeometry args={[0.1, 0.1, 0.14, 12]} />
                <meshStandardMaterial color="#fef08a" emissive="#fde68a" emissiveIntensity={isNight ? 2.2 : 0.65} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Low Sleek Pure-White Architectural Perimeter Base + Frameless Panoramic Glass Curtain */}
      {[
        { pos: [-46.2, 0.65, -1.0], args: [0.32, 0.52, 74.4] },
        { pos: [46.2, 0.65, -1.0], args: [0.32, 0.52, 74.4] },
        { pos: [0, 0.65, -38.2], args: [92.6, 0.52, 0.32] },
        { pos: [-26.2, 0.65, 36.2], args: [40.2, 0.52, 0.32] },
        { pos: [26.2, 0.65, 36.2], args: [40.2, 0.52, 0.32] },
      ].map((p, i) => (
        <mesh key={i} position={p.pos} castShadow receiveShadow>
          <boxGeometry args={p.args} />
          <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.15} />
        </mesh>
      ))}

      {/* Tall Crystal-Clear Panoramic Curtain Glass Walls */}
      <mesh position={[-46.2, 2.45, -1.0]}>
        <boxGeometry args={[0.1, 3.1, 74.0]} />
        <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.24} roughness={0.03} metalness={0.22} />
      </mesh>
      <mesh position={[46.2, 2.45, -1.0]}>
        <boxGeometry args={[0.1, 3.1, 74.0]} />
        <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.24} roughness={0.03} metalness={0.22} />
      </mesh>
      <mesh position={[0, 2.45, -38.2]}>
        <boxGeometry args={[92.2, 3.1, 0.1]} />
        <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.26} roughness={0.03} metalness={0.22} />
      </mesh>
      <mesh position={[-26.2, 2.45, 36.2]}>
        <boxGeometry args={[40.0, 3.1, 0.1]} />
        <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.26} roughness={0.03} metalness={0.22} />
      </mesh>
      <mesh position={[26.2, 2.45, 36.2]}>
        <boxGeometry args={[40.0, 3.1, 0.1]} />
        <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.26} roughness={0.03} metalness={0.22} />
      </mesh>

      {/* Modern Futuristic Sculpted White & Brushed-Gold Architectural Exterior Fins */}
      {[-46.2, -36, -25, -14, 14, 25, 36, 46.2].map((cx, i) => (
        <React.Fragment key={i}>
          <mesh position={[cx, 2.25, -38.35]} castShadow>
            <boxGeometry args={[0.38, 4.1, 0.85]} />
            <meshStandardMaterial color="#ffffff" roughness={0.22} metalness={0.25} />
          </mesh>
          <mesh position={[cx, 2.25, 36.35]} castShadow>
            <boxGeometry args={[0.38, 4.1, 0.85]} />
            <meshStandardMaterial color="#ffffff" roughness={0.22} metalness={0.25} />
          </mesh>
          <mesh position={[cx, 2.25, 36.8]}>
            <boxGeometry args={[0.1, 3.9, 0.08]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} emissive="#f5d061" emissiveIntensity={isNight ? 1.4 : 0.3} />
          </mesh>
        </React.Fragment>
      ))}
      {/* Continuous Sleek White Architectural Cantilevered Perimeter Fascia Frame (All 4 sides — open top so all 28 rooms stay crystal-visible!) */}
      {[
        { pos: [0, 4.22, 36.45], args: [94.8, 0.44, 1.6] },
        { pos: [0, 4.22, -38.45], args: [94.8, 0.44, 1.6] },
        { pos: [-46.6, 4.22, -1.0], args: [1.6, 0.44, 76.2] },
        { pos: [46.6, 4.22, -1.0], args: [1.6, 0.44, 76.2] },
      ].map((f, idx) => (
        <mesh key={idx} position={f.pos} castShadow>
          <boxGeometry args={f.args} />
          <meshStandardMaterial color="#ffffff" roughness={0.18} metalness={0.28} />
        </mesh>
      ))}
      {/* Continuous Champagne Gold & Ice-Cyan Linear Architectural Cove LEDs along Front & Side Cornice */}
      <mesh position={[0, 3.98, 37.22]}>
        <boxGeometry args={[94.6, 0.08, 0.08]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={isNight ? 1.9 : 0.6} />
      </mesh>
      <mesh position={[0, 4.46, 37.22]}>
        <boxGeometry args={[94.6, 0.07, 0.08]} />
        <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} emissive="#f5d061" emissiveIntensity={isNight ? 1.4 : 0.35} />
      </mesh>

      {/* === ULTRA-MODERN CANTILEVERED WING ENTRANCE CANOPY & AUTOMATIC GLASS DOORS === */}
      <group
        position={[0, 0.4, 36.2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectBank && onSelectBank();
        }}
      >
        <AutomaticSlidingDoors openAmount={doorsOpen ? 1 : 0} />

        {/* Sleek Floating Marble Bridge Walkway connecting Portico Driveway to Main Sliding Doors */}
        <mesh position={[0, -0.14, 1.65]} receiveShadow>
          <boxGeometry args={[14.2, 0.24, 3.3]} />
          <meshStandardMaterial map={marbleTileTex} color="#ffffff" roughness={0.16} />
        </mesh>
        <mesh position={[0, 0.02, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.8, 4.2]} />
          <meshStandardMaterial color="#0f2347" roughness={0.72} />
        </mesh>

        {/* Sleek Angled Architectural Support Blades (White + Champagne Gold) */}
        {[-10.2, 10.2].map((px, idx) => (
          <group key={idx} position={[px, 0, 1.9]}>
            <mesh position={[0, 2.35, 0]} rotation={[0, 0, idx === 0 ? 0.14 : -0.14]} castShadow>
              <boxGeometry args={[0.58, 4.75, 1.3]} />
              <meshStandardMaterial color="#ffffff" roughness={0.18} metalness={0.28} />
            </mesh>
            <mesh position={[0, 2.35, 0.68]} rotation={[0, 0, idx === 0 ? 0.14 : -0.14]}>
              <boxGeometry args={[0.14, 4.55, 0.08]} />
              <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.15} emissive="#f5d061" emissiveIntensity={isNight ? 1.5 : 0.35} />
            </mesh>
          </group>
        ))}

        {/* Twin Layered Sweeping Ultra-Modern Cantilevered Wing Canopy */}
        <mesh position={[0, 4.65, 1.5]} castShadow>
          <boxGeometry args={[30.4, 0.38, 5.4]} />
          <meshStandardMaterial color="#ffffff" roughness={0.16} metalness={0.32} />
        </mesh>
        <mesh position={[0, 5.05, 1.2]} castShadow>
          <boxGeometry args={[24.6, 0.22, 4.4]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.45} />
        </mesh>
        <mesh position={[0, 4.44, 4.22]}>
          <boxGeometry args={[30.4, 0.12, 0.12]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.15} emissive="#f5d061" emissiveIntensity={isNight ? 1.85 : 0.55} />
        </mesh>

        {/* Crisp Illuminated Architectural Fascia Sign */}
        <mesh position={[0, 6.0, 4.18]}>
          <boxGeometry args={[26.2, 2.48, 0.24]} />
          <meshStandardMaterial color="#09152b" metalness={0.78} roughness={0.2} />
        </mesh>
        <mesh position={[0, 6.0, 4.32]}>
          <planeGeometry args={[25.4, 2.32]} />
          <meshBasicMaterial map={mainBannerTex} />
        </mesh>

        {/* Modern Illuminated DQ BANK Crest on North Back Wall (shown in Interior Cutaway mode only) */}
        {!showBuildingShell && (
          <group position={[0, 5.9, -74.4]}>
            <mesh position={[0, 0, 0]} castShadow>
              <boxGeometry args={[20.4, 4.8, 0.9]} />
              <meshStandardMaterial color="#0b1630" metalness={0.78} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.48]}>
              <planeGeometry args={[19.6, 4.3]} />
              <meshBasicMaterial map={crestTex} />
            </mesh>
            <mesh position={[0, 0, -0.48]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[19.6, 4.3]} />
              <meshBasicMaterial map={crestTex} />
            </mesh>
          </group>
        )}

        <IndoorPlant position={[-12.6, 0, 2.5]} scale={1.25} />
        <IndoorPlant position={[12.6, 0, 2.5]} scale={1.25} />
      </group>

      {/* Corridor Wayfinding Totems, Cove LEDs & Warm Interior Lighting */}
      <ArchitecturalBankDeco isNight={isNight} />

      {/* Interactive Bank Props (Queue Kiosk, Touchscreen, VIP Elevator, Meeting Sliding Doors, Customer Parking, Waypoint Beacon) */}
      <InteractiveBankProps
        isNight={isNight}
        meetingDoorOpen={meetingDoorOpen}
        emergencyDoorOpen={emergencyDoorOpen}
        elevatorOpen={elevatorOpen}
        activeWaypoint={activeWaypoint}
        nearestInteractable={nearestInteractable}
      />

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
          woodSlatTex={woodSlatTex}
          carpetTex={carpetTex}
          marbleTileTex={marbleTileTex}
          boardScreenTex={boardScreenTex}
          emergencyScreenTex={emergencyScreenTex}
          exchangeBoardTex={exchangeBoardTex}
          onSelectRoom={onSelectRoom}
        />
      ))}

      {/* SOLID MONUMENTAL MODERN DUBAI BANK BUILDING SHELL (NO GLASS ROOF!) */}
      {showBuildingShell && (
        <SolidBankBuildingShell
          isNight={isNight}
          crownSignTex={crownSignTex}
          crestTex={crestTex}
          onEnterInterior={onSelectBank}
        />
      )}
    </group>
  );
}
