import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ExoticSupercarMesh, ExoticSuperbikeMesh, ForgedSupercarWheel } from './SupercarModels';

function VehicleMesh({ type = 'sedan', color = '#e2e8f0', accent = '#d4af37', isNight = false, isVip = false }) {
  const isBus = type === 'bus';
  const isTaxi = type === 'taxi';
  const isMoto = type === 'moto';

  if (isMoto) {
    return (
      <ExoticSuperbikeMesh
        color={color}
        accent="#f5d061"
        isNight={isNight}
        headlightsOn={isNight}
      />
    );
  }

  if (!isBus) {
    // Dubai Street Supercars, VIP Hypercars & Luxury Taxis!
    return (
      <ExoticSupercarMesh
        color={isTaxi ? '#f5efe0' : color}
        accent={isTaxi ? '#dc2626' : accent}
        rimColor={isVip ? '#e5c158' : '#cbd5e1'}
        caliperColor={isVip ? '#f59e0b' : '#ef4444'}
        isNight={isNight}
        headlightsOn={isNight}
        hasGtWing={isVip || (!isTaxi && color !== '#e2e8f0')}
        isVip={isVip}
        scale={isVip ? 1.02 : 0.94}
      />
    );
  }

  // Modern Panoramic Dubai Luxury Electric Metro Bus
  const bodyW = 2.52;
  const bodyL = 7.6;
  return (
    <group>
      {/* Main Glossy Lower Coach Body */}
      <mesh position={[0, 1.28, 0]} castShadow>
        <boxGeometry args={[bodyW, 1.92, bodyL]} />
        <meshPhysicalMaterial color={color} metalness={0.55} roughness={0.22} clearcoat={0.85} />
      </mesh>
      {/* Wrap-Around Tinted Panoramic Glass Band */}
      <mesh position={[0, 1.62, 0.15]}>
        <boxGeometry args={[bodyW + 0.04, 0.92, bodyL - 0.45]} />
        <meshPhysicalMaterial color="#091529" metalness={0.9} roughness={0.08} clearcoat={1.0} />
      </mesh>
      {/* Aerodynamic Roof Pod & Gold Accent Trim */}
      <mesh position={[0, 2.34, -0.3]}>
        <boxGeometry args={[2.0, 0.22, 5.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.92, 0]}>
        <boxGeometry args={[bodyW + 0.06, 0.09, bodyL + 0.04]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
      </mesh>
      {/* LED Headlights & Tail Bar */}
      {[-0.86, 0.86].map((hx, i) => (
        <mesh key={i} position={[hx, 0.72, bodyL / 2 + 0.03]}>
          <boxGeometry args={[0.42, 0.16, 0.06]} />
          <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={isNight ? 2.8 : 0.7} />
        </mesh>
      ))}
      <mesh position={[0, 0.82, -bodyL / 2 - 0.03]}>
        <boxGeometry args={[2.16, 0.14, 0.05]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={isNight ? 2.2 : 0.6} />
      </mesh>
      {[
        [-bodyW * 0.48, 0.44, bodyL * 0.31, false],
        [bodyW * 0.48, 0.44, bodyL * 0.31, true],
        [-bodyW * 0.48, 0.44, -bodyL * 0.31, false],
        [bodyW * 0.48, 0.44, -bodyL * 0.31, true],
      ].map(([wx, wy, wz, isR], idx) => (
        <ForgedSupercarWheel
          key={idx}
          position={[wx, wy, wz]}
          radius={0.44}
          width={0.3}
          rimColor="#cbd5e1"
          caliperColor="#38bdf8"
          isRight={isR}
        />
      ))}
    </group>
  );
}

// VIP Routes updated to new Boulevard coords -> Grand Entrance Portico at (0, 0.1, 42.0)
const VIP_ROUTES = {
  'Khách sạn 5 sao Burj Royal Hotel': [
    new THREE.Vector3(78, 0.1, -60),
    new THREE.Vector3(62, 0.1, -60),
    new THREE.Vector3(62, 0.1, 42.0),
    new THREE.Vector3(28, 0.1, 42.0),
    new THREE.Vector3(0, 0.1, 42.0),
  ],
  'Trung tâm Thương mại Grand Mall': [
    new THREE.Vector3(-78, 0.1, -60),
    new THREE.Vector3(-62, 0.1, -60),
    new THREE.Vector3(-62, 0.1, 42.0),
    new THREE.Vector3(-28, 0.1, 42.0),
    new THREE.Vector3(0, 0.1, 42.0),
  ],
  'Khu giải trí & Biểu diễn Dubai': [
    new THREE.Vector3(88, 0.1, 70),
    new THREE.Vector3(62, 0.1, 70),
    new THREE.Vector3(62, 0.1, 42.0),
    new THREE.Vector3(26, 0.1, 42.0),
    new THREE.Vector3(0, 0.1, 42.0),
  ],
  'Công viên & Hồ nước Trung tâm': [
    new THREE.Vector3(-82, 0.1, 70),
    new THREE.Vector3(-62, 0.1, 70),
    new THREE.Vector3(-62, 0.1, 42.0),
    new THREE.Vector3(-26, 0.1, 42.0),
    new THREE.Vector3(0, 0.1, 42.0),
  ],
};

export default function TrafficAndVehicles({
  timeOfDay,
  activeVipRide,
  vipCarPosRef,
  vipFleet = [],
}) {
  const isNight = timeOfDay === 'night';
  const vehicleRefs = useRef([]);
  const vipCarRef = useRef();

  const trafficData = useMemo(
    () => [
      // South Boulevard (Z = 70)
      { axis: 'x', lane: 72.8, dir: 1, speed: 12, start: -120, type: 'taxi', color: '#fef3c7' },
      { axis: 'x', lane: 72.8, dir: 1, speed: 15, start: -35, type: 'sedan', color: '#f8fafc' },
      { axis: 'x', lane: 72.8, dir: 1, speed: 9.5, start: 42, type: 'bus', color: '#0284c7' },
      { axis: 'x', lane: 67.2, dir: -1, speed: 14, start: 105, type: 'sedan', color: '#111827' },
      { axis: 'x', lane: 67.2, dir: -1, speed: 12, start: 18, type: 'taxi', color: '#fef3c7' },
      { axis: 'x', lane: 67.2, dir: -1, speed: 13.5, start: -62, type: 'sedan', color: '#d4af37' },
      // North Boulevard (Z = -60)
      { axis: 'x', lane: -57.2, dir: 1, speed: 13, start: -90, type: 'sedan', color: '#38bdf8' },
      { axis: 'x', lane: -62.8, dir: -1, speed: 10, start: 80, type: 'bus', color: '#1e3a8a' },
      // East Avenue (X = 62) — includes Motorcycles (Xe máy)!
      { axis: 'z', lane: 64.5, dir: -1, speed: 12.5, start: 95, type: 'taxi', color: '#fef3c7' },
      { axis: 'z', lane: 64.5, dir: -1, speed: 16.0, start: 12, type: 'moto', color: '#0ea5e9' },
      { axis: 'z', lane: 59.5, dir: 1, speed: 14, start: -85, type: 'sedan', color: '#e2e8f0' },
      // West Avenue (X = -62)
      { axis: 'z', lane: -64.5, dir: 1, speed: 11.5, start: -95, type: 'sedan', color: '#0f172a' },
      { axis: 'z', lane: -59.5, dir: -1, speed: 15.5, start: -20, type: 'moto', color: '#ef4444' },
      { axis: 'z', lane: -59.5, dir: -1, speed: 13, start: 85, type: 'taxi', color: '#fef3c7' },
      // Expanded Outer Ring Boulevards (South Z=145, North Z=-135, East X=145, West X=-145)
      { axis: 'x', lane: 148.0, dir: 1, speed: 17.5, start: -155, type: 'sedan', color: '#dc2626' },
      { axis: 'x', lane: 142.0, dir: -1, speed: 16.0, start: 130, type: 'sedan', color: '#eab308' },
      { axis: 'x', lane: 148.0, dir: 1, speed: 19.0, start: 40, type: 'moto', color: '#0ea5e9' },
      { axis: 'x', lane: -132.0, dir: 1, speed: 15.5, start: -120, type: 'sedan', color: '#f8fafc' },
      { axis: 'x', lane: -138.0, dir: -1, speed: 12.0, start: 145, type: 'bus', color: '#0284c7' },
      { axis: 'z', lane: 148.0, dir: -1, speed: 17.0, start: 110, type: 'sedan', color: '#1b2c4a' },
      { axis: 'z', lane: 142.0, dir: 1, speed: 15.0, start: -115, type: 'taxi', color: '#fef3c7' },
      { axis: 'z', lane: -148.0, dir: 1, speed: 16.5, start: -130, type: 'sedan', color: '#10b981' },
      { axis: 'z', lane: -142.0, dir: -1, speed: 18.5, start: 90, type: 'moto', color: '#f59e0b' },
    ],
    []
  );

  const curve = useMemo(() => {
    const loc = activeVipRide?.pickupLocation || 'Khách sạn 5 sao Burj Royal Hotel';
    const pts = VIP_ROUTES[loc] || VIP_ROUTES['Khách sạn 5 sao Burj Royal Hotel'];
    return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.15);
  }, [activeVipRide?.pickupLocation]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    trafficData.forEach((v, idx) => {
      const grp = vehicleRefs.current[idx];
      if (!grp) return;
      const span = 380;
      const offset = ((v.start + 190 + t * v.speed * v.dir) % span + span) % span - 190;
      if (v.axis === 'x') {
        grp.position.set(offset, 0.08, v.lane);
        grp.rotation.y = v.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        grp.position.set(v.lane, 0.08, offset);
        grp.rotation.y = v.dir > 0 ? 0 : Math.PI;
      }
    });

    if (vipCarRef.current && activeVipRide) {
      const u = Math.max(0, Math.min(1, activeVipRide.carProgress || 0));
      const pos = curve.getPointAt(u);
      const tangent = curve.getTangentAt(Math.min(0.99, u));
      vipCarRef.current.position.copy(pos);
      vipCarRef.current.rotation.y = Math.atan2(tangent.x, tangent.z);
      if (vipCarPosRef) {
        vipCarPosRef.current.copy(pos);
      }
    }
  });

  const activeCarSpec = useMemo(() => {
    if (!activeVipRide) return null;
    return vipFleet.find((c) => c.id === activeVipRide.vehicleId) || { color: '#0b1120', accent: '#d4af37' };
  }, [activeVipRide, vipFleet]);

  return (
    <group>
      {trafficData.map((v, idx) => (
        <group key={idx} ref={(el) => (vehicleRefs.current[idx] = el)}>
          <VehicleMesh type={v.type} color={v.color} isNight={isNight} />
        </group>
      ))}

      {/* Parked Luxury VIP Fleet waiting neatly at the front-west VIP Plaza */}
      {(vipFleet.length ? vipFleet : []).map((car, idx) => {
        if (activeVipRide && activeVipRide.vehicleId === car.id) return null;
        return (
          <group key={car.id} position={[-38 + idx * 4.4, 0.08, 49.5]} rotation={[0, Math.PI, 0]}>
            <VehicleMesh type="sedan" color={car.color} accent={car.accent} isNight={isNight} isVip />
          </group>
        );
      })}

      {/* Active Moving VIP Shuttle Car */}
      {activeVipRide && activeCarSpec && (
        <group ref={vipCarRef} position={[0, 0.1, 39.5]}>
          <VehicleMesh
            type="sedan"
            color={activeCarSpec.color}
            accent={activeCarSpec.accent}
            isNight={isNight}
            isVip
          />
          <mesh position={[0, 3.1, 0]}>
            <octahedronGeometry args={[0.55, 0]} />
            <meshStandardMaterial color="#f5d061" emissive="#f59e0b" emissiveIntensity={1.6} />
          </mesh>
        </group>
      )}
    </group>
  );
}
