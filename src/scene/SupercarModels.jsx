import React, { useMemo } from 'react';
import * as THREE from 'three';

// Helper: Extrude a 2D side-profile (x = Z forward/back, y = Y height) symmetrically along X width!
function createSideExtrudedGeom(points, width, bevel = { thickness: 0.08, size: 0.06, segments: 3 }) {
  const shape = new THREE.Shape();
  points.forEach(([z, y], idx) => {
    if (idx === 0) shape.moveTo(z, y);
    else shape.lineTo(z, y);
  });
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: Boolean(bevel),
    bevelThickness: bevel ? bevel.thickness : 0,
    bevelSize: bevel ? bevel.size : 0,
    bevelSegments: bevel ? bevel.segments : 1,
    curveSegments: 12,
  });
  // Center along extrusion axis, then rotateY(-PI/2) so 2D +X becomes 3D +Z (FRONT) and extrusion becomes 3D X (WIDTH)
  geom.translate(0, 0, -width / 2);
  geom.rotateY(-Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

// Ultra-detailed Forged 10-Spoke Alloy Wheel with Rounded Rubber Sidewalls, Brake Rotor & Painted Caliper
export function ForgedSupercarWheel({
  radius = 0.37,
  width = 0.3,
  rimColor = '#d4af37',
  caliperColor = '#f59e0b',
  isRight = false,
  spinRef,
  steerRef,
  position = [0, 0, 0],
}) {
  const rimR = radius * 0.68;
  const spokeLen = rimR * 1.82;
  const sideSign = isRight ? 1 : -1;

  const wheelAssembly = (
    <group ref={spinRef}>
      {/* Wide Performance Tire Tread */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[radius, radius, width * 0.86, 26]} />
        <meshStandardMaterial color="#11151d" roughness={0.82} metalness={0.08} />
      </mesh>
      {/* Rounded Tire Shoulder Sidewalls */}
      {[-width * 0.39, width * 0.39].map((ox, i) => (
        <mesh key={i} position={[ox, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[radius - 0.045, 0.048, 10, 24]} />
          <meshStandardMaterial color="#151a24" roughness={0.78} />
        </mesh>
      ))}
      {/* Deep-Dish Forged Outer Rim Lip */}
      <mesh position={[sideSign * (width * 0.34), 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[rimR, 0.026, 10, 24]} />
        <meshStandardMaterial color={rimColor} metalness={0.94} roughness={0.14} />
      </mesh>
      {/* Inner Gunmetal Barrel */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[rimR * 0.96, rimR * 0.96, width * 0.72, 20]} />
        <meshStandardMaterial color="#1e2430" metalness={0.82} roughness={0.28} />
      </mesh>
      {/* Drilled Steel Carbon-Ceramic Brake Rotor Disc */}
      <mesh position={[sideSign * (width * 0.08), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[rimR * 0.78, rimR * 0.78, 0.035, 20]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.26} />
      </mesh>
      {/* 5 Twin-Spoke (10-Spoke Star) Forged Alloy Spokes */}
      {[0, 1, 2, 3, 4].map((si) => {
        const ang = (si * Math.PI) / 5;
        return (
          <group key={si} position={[sideSign * (width * 0.33), 0, 0]} rotation={[ang, 0, 0]}>
            <mesh position={[0, 0, 0.028]}>
              <boxGeometry args={[0.024, spokeLen, 0.026]} />
              <meshStandardMaterial color={rimColor} metalness={0.95} roughness={0.14} />
            </mesh>
            <mesh position={[0, 0, -0.028]}>
              <boxGeometry args={[0.024, spokeLen, 0.026]} />
              <meshStandardMaterial color={rimColor} metalness={0.95} roughness={0.14} />
            </mesh>
          </group>
        );
      })}
      {/* Center-Lock Racing Hub Nut */}
      <mesh position={[sideSign * (width * 0.37), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.068, 0.075, 0.04, 8]} />
        <meshStandardMaterial color={caliperColor} metalness={0.92} roughness={0.16} />
      </mesh>
    </group>
  );

  // Non-spinning painted Brembo/Carbon-Ceramic Brake Caliper (sits cleanly inside rim)
  const caliperMesh = (
    <mesh position={[sideSign * (width * 0.14), 0.03, -rimR * 0.56]}>
      <boxGeometry args={[0.075, 0.15, 0.1]} />
      <meshStandardMaterial
        color={caliperColor}
        metalness={0.65}
        roughness={0.22}
        emissive={caliperColor}
        emissiveIntensity={0.22}
      />
    </mesh>
  );

  if (steerRef) {
    return (
      <group ref={steerRef} position={position}>
        {wheelAssembly}
        {caliperMesh}
      </group>
    );
  }
  return (
    <group position={position}>
      {wheelAssembly}
      {caliperMesh}
    </group>
  );
}

// Shared GPU-cached sculpted geometries so 20+ supercars & superbikes share 1 vertex buffer (60 FPS!)
let _hypercarGeoms = null;
function getHypercarGeoms() {
  if (_hypercarGeoms) return _hypercarGeoms;
  // Low-slung aerodynamic hypercar wedge side silhouette (Length ~4.95m, Height ~1.18m)
  const chassisGeom = createSideExtrudedGeom(
    [
      [-2.42, 0.28],
      [-2.46, 0.52],
      [-2.36, 0.84],
      [-1.72, 0.94],
      [-0.95, 0.96],
      [0.45, 0.88],
      [1.38, 0.72],
      [2.24, 0.48],
      [2.44, 0.31],
      [2.38, 0.21],
      [1.76, 0.21],
      [1.56, 0.26],
      [1.12, 0.26],
      [0.95, 0.21],
      [-0.96, 0.21],
      [-1.14, 0.26],
      [-1.62, 0.26],
      [-1.82, 0.22],
    ],
    1.68,
    { thickness: 0.14, size: 0.08, segments: 4 }
  );

  const fenderGeom = createSideExtrudedGeom(
    [
      [-2.28, 0.34],
      [-2.22, 0.78],
      [-1.42, 0.91],
      [-0.86, 0.84],
      [-0.58, 0.52],
      [0.58, 0.52],
      [0.92, 0.76],
      [1.56, 0.74],
      [2.24, 0.44],
      [2.26, 0.27],
      [-2.22, 0.27],
    ],
    2.02,
    { thickness: 0.09, size: 0.06, segments: 3 }
  );

  const canopyGeom = createSideExtrudedGeom(
    [
      [-1.55, 0.86],
      [-0.52, 1.19],
      [0.14, 1.21],
      [0.58, 1.14],
      [1.24, 0.76],
      [-1.52, 0.78],
    ],
    1.34,
    { thickness: 0.11, size: 0.07, segments: 4 }
  );

  const spoilerBladeGeom = createSideExtrudedGeom(
    [
      [-0.24, 0.06],
      [0.24, 0.0],
      [0.2, -0.04],
      [-0.22, 0.01],
    ],
    2.02,
    { thickness: 0.015, size: 0.01, segments: 2 }
  );

  _hypercarGeoms = { chassisGeom, fenderGeom, canopyGeom, spoilerBladeGeom };
  return _hypercarGeoms;
}

let _superbikeGeoms = null;
function getSuperbikeGeoms() {
  if (_superbikeGeoms) return _superbikeGeoms;
  const fairingGeom = createSideExtrudedGeom(
    [
      [-0.12, 0.3],
      [0.44, 0.28],
      [0.86, 0.56],
      [1.02, 0.84],
      [0.86, 0.98],
      [0.44, 0.94],
      [0.12, 0.72],
      [-0.08, 0.48],
    ],
    0.34,
    { thickness: 0.06, size: 0.04, segments: 3 }
  );

  const tankGeom = createSideExtrudedGeom(
    [
      [-0.24, 0.78],
      [0.02, 1.02],
      [0.36, 1.05],
      [0.54, 0.91],
      [0.38, 0.75],
      [-0.2, 0.72],
    ],
    0.32,
    { thickness: 0.06, size: 0.04, segments: 3 }
  );

  const tailGeom = createSideExtrudedGeom(
    [
      [-1.08, 0.98],
      [-0.92, 1.02],
      [-0.44, 0.88],
      [-0.48, 0.76],
      [-0.98, 0.88],
    ],
    0.24,
    { thickness: 0.04, size: 0.03, segments: 3 }
  );

  _superbikeGeoms = { fairingGeom, tankGeom, tailGeom };
  return _superbikeGeoms;
}

// ============================================================================
// 1. ULTRA-REALISTIC SCULPTED EXOTIC HYPERCAR / SUPERCAR (Lamborghini / Ferrari / Bugatti Aesthetic)
// ============================================================================
export function ExoticSupercarMesh({
  color = '#0b1220',
  accent = '#d4af37',
  rimColor = '#e2c065',
  caliperColor = '#f59e0b',
  isNight = false,
  headlightsOn = true,
  castHeadlightBeam = false,
  hasGtWing = true,
  isVip = false,
  scale = 1,
  flRef,
  frRef,
  rlRef,
  rrRef,
  headMatRef,
  brakeMatRef,
}) {
  const { chassisGeom, fenderGeom, canopyGeom, spoilerBladeGeom } = useMemo(() => getHypercarGeoms(), []);

  const headGlow = headlightsOn || isNight ? 3.2 : 0.75;
  const tailGlow = isNight ? 2.4 : 1.05;

  return (
    <group scale={scale}>
      {/* === 1. SCULPTED GLOSSY CLEARCOAT BODYWORK === */}
      <mesh geometry={chassisGeom} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color}
          metalness={0.58}
          roughness={0.16}
          clearcoat={1.0}
          clearcoatRoughness={0.04}
        />
      </mesh>
      <mesh geometry={fenderGeom} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color}
          metalness={0.58}
          roughness={0.17}
          clearcoat={1.0}
          clearcoatRoughness={0.04}
        />
      </mesh>

      {/* === 2. FIGHTER-JET TINTED GLASS CANOPY + VISIBLE COCKPIT & V12 ENGINE BAY === */}
      <mesh geometry={canopyGeom} castShadow>
        <meshPhysicalMaterial
          color="#07111f"
          metalness={0.9}
          roughness={0.05}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          transparent
          opacity={0.86}
        />
      </mesh>
      {/* Painted Roof Spine Arch & A-Pillar Accents */}
      <mesh position={[0, 1.245, -0.18]} castShadow>
        <boxGeometry args={[1.08, 0.045, 0.88]} />
        <meshPhysicalMaterial color={color} metalness={0.84} roughness={0.12} clearcoat={1.0} />
      </mesh>
      {/* Interior Twin Bucket Racing Seats & Steering Wheel visible inside cabin */}
      {[-0.36, 0.36].map((sx, idx) => (
        <group key={idx} position={[sx, 0.72, -0.14]}>
          <mesh rotation={[-0.22, 0, 0]}>
            <boxGeometry args={[0.38, 0.56, 0.14]} />
            <meshStandardMaterial color="#1f2430" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.24, -0.02]}>
            <boxGeometry args={[0.22, 0.14, 0.08]} />
            <meshStandardMaterial color={accent} roughness={0.45} />
          </mesh>
        </group>
      ))}
      <mesh position={[-0.36, 0.78, 0.36]} rotation={[0.45, 0, 0]}>
        <torusGeometry args={[0.14, 0.024, 8, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.5} />
      </mesh>
      {/* Illuminated Rear Mid-Engine V12 Intake Manifold beneath Rear Louvered Glass! */}
      <group position={[0, 0.84, -1.06]}>
        <mesh>
          <boxGeometry args={[0.74, 0.16, 0.72]} />
          <meshStandardMaterial color="#181c24" metalness={0.85} roughness={0.25} />
        </mesh>
        {[-0.24, 0.24].map((ex, i) => (
          <mesh key={i} position={[ex, 0.09, 0]}>
            <boxGeometry args={[0.16, 0.05, 0.64]} />
            <meshStandardMaterial
              color={accent}
              metalness={0.92}
              roughness={0.18}
              emissive={accent}
              emissiveIntensity={isNight ? 0.65 : 0.2}
            />
          </mesh>
        ))}
      </group>

      {/* === 3. CARBON-FIBER AERO PACKAGE (Front Splitter, Side Skirts, Side Air Intakes, Rear Diffuser) === */}
      {/* Aggressive Front Carbon Chin Splitter + Gold/Cyan Edge Lip */}
      <mesh position={[0, 0.18, 2.34]} castShadow>
        <boxGeometry args={[2.16, 0.06, 0.44]} />
        <meshStandardMaterial color="#0d1118" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.185, 2.55]}>
        <boxGeometry args={[2.14, 0.028, 0.04]} />
        <meshStandardMaterial color={accent} metalness={0.92} roughness={0.16} emissive={accent} emissiveIntensity={isNight ? 0.8 : 0.25} />
      </mesh>
      {/* Front Aero Intake Grilles */}
      {[-0.62, 0.62].map((gx, i) => (
        <mesh key={i} position={[gx, 0.34, 2.41]}>
          <boxGeometry args={[0.64, 0.2, 0.08]} />
          <meshStandardMaterial color="#05080f" metalness={0.4} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 0.34, 2.43]}>
        <boxGeometry args={[0.46, 0.14, 0.06]} />
        <meshStandardMaterial color="#05080f" roughness={0.5} />
      </mesh>
      {/* Iconic Sculpted Hood Emblem */}
      <mesh position={[0, 0.56, 2.12]} rotation={[-0.25, 0, 0]}>
        <octahedronGeometry args={[0.06, 0]} />
        <meshStandardMaterial color={accent} metalness={0.95} roughness={0.12} emissive={accent} emissiveIntensity={0.45} />
      </mesh>

      {/* Carbon Side Skirts & Dramatic Recessed Side Air Intakes (Lamborghini / Bugatti Signature!) */}
      {[-1.07, 1.07].map((sx, i) => (
        <group key={i} position={[sx, 0, 0]}>
          {/* Rocker Carbon Aero Blade */}
          <mesh position={[0, 0.2, -0.05]}>
            <boxGeometry args={[0.14, 0.08, 2.16]} />
            <meshStandardMaterial color="#0f141e" metalness={0.45} roughness={0.35} />
          </mesh>
          <mesh position={[i === 0 ? -0.075 : 0.075, 0.21, -0.05]}>
            <boxGeometry args={[0.025, 0.032, 2.14]} />
            <meshStandardMaterial color={accent} metalness={0.92} roughness={0.15} emissive={accent} emissiveIntensity={isNight ? 0.65 : 0.18} />
          </mesh>
          {/* Sculpted Side Air Scoop Cavity behind Doors */}
          <mesh position={[i === 0 ? 0.01 : -0.01, 0.6, -0.78]} rotation={[0, 0, i === 0 ? 0.12 : -0.12]}>
            <boxGeometry args={[0.14, 0.36, 0.78]} />
            <meshStandardMaterial color="#070a10" roughness={0.6} />
          </mesh>
          {/* Aero Winglet Fin bisecting Side Intake */}
          <mesh position={[i === 0 ? -0.04 : 0.04, 0.62, -0.74]}>
            <boxGeometry args={[0.05, 0.04, 0.72]} />
            <meshStandardMaterial color={accent} metalness={0.9} roughness={0.18} />
          </mesh>
          {/* Sculpted Racing Side Wing Mirror */}
          <group position={[i === 0 ? -0.04 : 0.04, 0.9, 0.62]}>
            <mesh position={[i === 0 ? 0.08 : -0.08, -0.04, 0]} rotation={[0, 0, i === 0 ? -0.45 : 0.45]}>
              <boxGeometry args={[0.16, 0.035, 0.06]} />
              <meshStandardMaterial color="#111827" roughness={0.3} metalness={0.6} />
            </mesh>
            <mesh castShadow>
              <boxGeometry args={[0.2, 0.09, 0.14]} />
              <meshPhysicalMaterial color={color} metalness={0.85} roughness={0.12} clearcoat={1.0} />
            </mesh>
          </group>
        </group>
      ))}

      {/* === 4. FLUSH RAZOR-SHARP LASER Y-SHAPED LED HEADLIGHTS === */}
      {[-0.71, 0.71].map((hx, i) => (
        <group key={i} position={[hx, 0.51, 2.09]} rotation={[0.28, i === 0 ? -0.22 : 0.22, 0]}>
          {/* Flush Recessed Glossy Headlamp Lens */}
          <mesh>
            <boxGeometry args={[0.4, 0.075, 0.16]} />
            <meshPhysicalMaterial color="#091529" roughness={0.08} metalness={0.5} clearcoat={1.0} />
          </mesh>
          {/* Primary Sharp Laser LED DRL Blade */}
          <mesh position={[0, 0.015, 0.085]}>
            <boxGeometry args={[0.37, 0.036, 0.025]} />
            <meshStandardMaterial
              ref={i === 0 ? headMatRef : undefined}
              color="#ffffff"
              emissive="#e0f2fe"
              emissiveIntensity={headGlow}
            />
          </mesh>
          {/* Signature Angled Y-DRL Accent */}
          <mesh position={[i === 0 ? -0.11 : 0.11, 0.038, 0.078]} rotation={[0, 0, i === 0 ? 0.52 : -0.52]}>
            <boxGeometry args={[0.15, 0.026, 0.025]} />
            <meshStandardMaterial color="#ffffff" emissive="#fef08a" emissiveIntensity={headGlow} />
          </mesh>
        </group>
      ))}
      {castHeadlightBeam && (headlightsOn || isNight) && (
        <pointLight position={[0, 0.8, 4.2]} color="#f0f9ff" intensity={2.8} distance={20} />
      )}

      {/* === 5. REAR AERO DIFFUSER, QUAD TITANIUM EXHAUSTS, FULL-WIDTH LED BLADE & GT WING === */}
      {/* Multi-Fin Carbon Rear Diffuser */}
      <mesh position={[0, 0.25, -2.42]}>
        <boxGeometry args={[1.92, 0.22, 0.22]} />
        <meshStandardMaterial color="#0b0f17" metalness={0.5} roughness={0.35} />
      </mesh>
      {[-0.72, -0.36, 0, 0.36, 0.72].map((fx, i) => (
        <mesh key={i} position={[fx, 0.22, -2.51]}>
          <boxGeometry args={[0.04, 0.2, 0.14]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
      {/* Quad Sculpted Titanium Exhaust Pipes (Twin Left + Twin Right or Quad Center) */}
      {[-0.48, -0.32, 0.32, 0.48].map((px, i) => (
        <group key={i} position={[px, 0.34, -2.49]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.062, 0.068, 0.16, 14]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.14} />
          </mesh>
          <mesh position={[0, 0, -0.075]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.046, 0.046, 0.04, 12]} />
            <meshStandardMaterial color="#111827" emissive="#f97316" emissiveIntensity={isNight ? 0.85 : 0.22} />
          </mesh>
        </group>
      ))}
      {/* Full-Width Razor-Thin Neon Crimson LED Taillight Blade + Aggressive Side Claws */}
      <mesh position={[0, 0.72, -2.44]}>
        <boxGeometry args={[1.88, 0.065, 0.05]} />
        <meshStandardMaterial ref={brakeMatRef} color="#ef4444" emissive="#ef4444" emissiveIntensity={tailGlow} />
      </mesh>
      {[-0.84, 0.84].map((tx, i) => (
        <mesh key={i} position={[tx, 0.64, -2.44]} rotation={[0, 0, i === 0 ? -0.45 : 0.45]}>
          <boxGeometry args={[0.26, 0.045, 0.05]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={tailGlow} />
        </mesh>
      ))}
      {/* Rear Recessed License Plate */}
      <mesh position={[0, 0.52, -2.47]}>
        <boxGeometry args={[0.52, 0.13, 0.025]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {/* Active Swan-Neck Carbon GT Rear Spoiler Wing */}
      {hasGtWing && (
        <group position={[0, 1.07, -2.26]}>
          {/* Main Cambered Carbon Airfoil Blade */}
          <mesh geometry={spoilerBladeGeom} castShadow>
            <meshPhysicalMaterial color="#101520" metalness={0.65} roughness={0.18} clearcoat={1.0} />
          </mesh>
          {/* Twin Swan-Neck Aluminum Wing Struts */}
          {[-0.46, 0.46].map((sx, i) => (
            <mesh key={i} position={[sx, -0.14, 0.05]} rotation={[0.28, 0, 0]}>
              <boxGeometry args={[0.045, 0.3, 0.14]} />
              <meshStandardMaterial color="#334155" metalness={0.88} roughness={0.2} />
            </mesh>
          ))}
          {/* Sculpted Aero Wing Endplates with Gold/Cyan Trim */}
          {[-1.02, 1.02].map((ex, i) => (
            <group key={i} position={[ex, 0.01, -0.02]}>
              <mesh castShadow>
                <boxGeometry args={[0.04, 0.24, 0.54]} />
                <meshPhysicalMaterial color={color} metalness={0.82} roughness={0.14} clearcoat={1.0} />
              </mesh>
              <mesh position={[i === 0 ? -0.024 : 0.024, 0, 0]}>
                <boxGeometry args={[0.012, 0.05, 0.5]} />
                <meshStandardMaterial color={accent} metalness={0.92} roughness={0.15} emissive={accent} emissiveIntensity={isNight ? 0.9 : 0.25} />
              </mesh>
            </group>
          ))}
        </group>
      )}
      {/* Subtle VIP Gold Roof Fin Crest on Flagship VIP Hypercar */}
      {isVip && (
        <mesh position={[0, 1.3, -0.58]}>
          <boxGeometry args={[0.05, 0.12, 0.62]} />
          <meshStandardMaterial color={accent} metalness={0.94} roughness={0.14} emissive={accent} emissiveIntensity={isNight ? 1.2 : 0.35} />
        </mesh>
      )}

      {/* === 6. FOUR WIDE FORGED 10-SPOKE SUPERCAR WHEELS (Steerable Front + Driven Rear!) === */}
      <ForgedSupercarWheel
        position={[-1.03, 0.37, 1.44]}
        radius={0.37}
        width={0.31}
        rimColor={rimColor}
        caliperColor={caliperColor}
        isRight={false}
        steerRef={flRef}
      />
      <ForgedSupercarWheel
        position={[1.03, 0.37, 1.44]}
        radius={0.37}
        width={0.31}
        rimColor={rimColor}
        caliperColor={caliperColor}
        isRight={true}
        steerRef={frRef}
      />
      <ForgedSupercarWheel
        position={[-1.05, 0.39, -1.44]}
        radius={0.39}
        width={0.35}
        rimColor={rimColor}
        caliperColor={caliperColor}
        isRight={false}
        spinRef={rlRef}
      />
      <ForgedSupercarWheel
        position={[1.05, 0.39, -1.44]}
        radius={0.39}
        width={0.35}
        rimColor={rimColor}
        caliperColor={caliperColor}
        isRight={true}
        spinRef={rrRef}
      />
    </group>
  );
}

// ============================================================================
// 2. ULTRA-REALISTIC SCULPTED SUPERBIKE (Ducati Panigale V4 / Ninja H2R Aesthetic)
// ============================================================================
export function ExoticSuperbikeMesh({
  color = '#0284c7',
  accent = '#f5d061',
  isNight = false,
  headlightsOn = true,
  flRef,
  rlRef,
  headMatRef,
  brakeMatRef,
}) {
  const { fairingGeom, tankGeom, tailGeom } = useMemo(() => getSuperbikeGeoms(), []);

  const headGlow = headlightsOn || isNight ? 3.2 : 0.85;
  const tailGlow = isNight ? 2.4 : 1.0;

  return (
    <group>
      {/* Sculpted Glossy Race Fairing, Fuel Tank & Upswept Aero Tail */}
      <mesh geometry={fairingGeom} castShadow>
        <meshPhysicalMaterial color={color} metalness={0.82} roughness={0.12} clearcoat={1.0} clearcoatRoughness={0.05} />
      </mesh>
      <mesh geometry={tankGeom} castShadow>
        <meshPhysicalMaterial color={color} metalness={0.84} roughness={0.11} clearcoat={1.0} clearcoatRoughness={0.05} />
      </mesh>
      <mesh geometry={tailGeom} castShadow>
        <meshPhysicalMaterial color={color} metalness={0.82} roughness={0.12} clearcoat={1.0} />
      </mesh>

      {/* Gold Aero Side Winglets (MotoGP Downforce Wings!) & Racing Tank Stripe */}
      {[-0.24, 0.24].map((wx, i) => (
        <mesh key={i} position={[wx, 0.78, 0.72]} rotation={[0.12, 0, i === 0 ? 0.16 : -0.16]}>
          <boxGeometry args={[0.16, 0.025, 0.24]} />
          <meshStandardMaterial color={accent} metalness={0.92} roughness={0.16} />
        </mesh>
      ))}
      <mesh position={[0, 1.095, 0.16]}>
        <boxGeometry args={[0.075, 0.02, 0.56]} />
        <meshStandardMaterial color={accent} metalness={0.92} roughness={0.16} />
      </mesh>

      {/* Smoked Aerodynamic Bubble Windscreen */}
      <mesh position={[0, 1.07, 0.72]} rotation={[-0.68, 0, 0]}>
        <boxGeometry args={[0.3, 0.04, 0.44]} />
        <meshPhysicalMaterial color="#081224" metalness={0.88} roughness={0.05} clearcoat={1.0} transparent opacity={0.78} />
      </mesh>

      {/* Exposed Aluminum Trellis Frame, V4 Engine Block & Rear Single-Sided Swingarm */}
      <mesh position={[0, 0.56, -0.02]} castShadow>
        <boxGeometry args={[0.28, 0.36, 0.52]} />
        <meshStandardMaterial color="#1e2430" metalness={0.82} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.4, -0.48]} rotation={[0.14, 0, 0]}>
        <boxGeometry args={[0.22, 0.1, 0.62]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Twin Upswept Titanium Akrapovic Exhaust Mufflers */}
      {[-0.17, 0.17].map((ex, i) => (
        <mesh key={i} position={[ex, 0.54, -0.62]} rotation={[1.18, 0, 0]} castShadow>
          <cylinderGeometry args={[0.052, 0.044, 0.62, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.16} />
        </mesh>
      ))}

      {/* Stepped Alcantara Racing Seat */}
      <mesh position={[0, 0.84, -0.34]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[0.26, 0.09, 0.54]} />
        <meshStandardMaterial color="#111827" roughness={0.75} />
      </mesh>

      {/* Twin Inverted GOLD Öhlins Front Telescopic Forks + Clip-On Handlebars */}
      {[-0.12, 0.12].map((fx, i) => (
        <mesh key={i} position={[fx, 0.68, 0.68]} rotation={[-0.4, 0, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.026, 0.78, 10]} />
          <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.16} />
        </mesh>
      ))}
      <mesh position={[0, 1.0, 0.54]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.68, 0.042, 0.042]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Aggressive Dual Slanted LED Angel-Eye Headlights */}
      {[-0.1, 0.1].map((hx, i) => (
        <mesh key={i} position={[hx, 0.87, 1.01]} rotation={[0, i === 0 ? -0.22 : 0.22, i === 0 ? 0.22 : -0.22]}>
          <boxGeometry args={[0.14, 0.055, 0.05]} />
          <meshStandardMaterial
            ref={i === 0 ? headMatRef : undefined}
            color="#ffffff"
            emissive="#e0f2fe"
            emissiveIntensity={headGlow}
          />
        </mesh>
      ))}
      {/* Sharp Rear LED Taillight Blade */}
      <mesh position={[0, 0.94, -1.08]}>
        <boxGeometry args={[0.24, 0.055, 0.05]} />
        <meshStandardMaterial ref={brakeMatRef} color="#ef4444" emissive="#ef4444" emissiveIntensity={tailGlow} />
      </mesh>

      {/* Wide Front & Rear Forged Gold Racing Wheels */}
      <ForgedSupercarWheel
        position={[0, 0.35, 0.8]}
        radius={0.35}
        width={0.18}
        rimColor={accent}
        caliperColor="#ef4444"
        isRight={true}
        steerRef={flRef}
      />
      <ForgedSupercarWheel
        position={[0, 0.36, -0.78]}
        radius={0.36}
        width={0.25}
        rimColor={accent}
        caliperColor="#ef4444"
        isRight={true}
        spinRef={rlRef}
      />
    </group>
  );
}
