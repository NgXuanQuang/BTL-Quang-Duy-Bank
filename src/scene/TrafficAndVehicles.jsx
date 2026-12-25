import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function VehicleMesh({ type = 'sedan', color = '#e2e8f0', accent = '#d4af37', isNight = false, isVip = false }) {
  const isBus = type === 'bus';
  const isTaxi = type === 'taxi';
  const bodyW = isBus ? 2.5 : 2.1;
  const bodyH = isBus ? 2.1 : 0.85;
  const bodyL = isBus ? 7.4 : isVip ? 5.0 : 4.2;

  return (
    <group>
      <mesh position={[0, bodyH * 0.5 + 0.35, 0]} castShadow>
        <boxGeometry args={[bodyW, bodyH, bodyL]} />
        <meshStandardMaterial
          color={isTaxi ? '#fef3c7' : color}
          metalness={isBus ? 0.35 : 0.78}
          roughness={isBus ? 0.45 : 0.18}
        />
      </mesh>
      {!isBus && (
        <mesh position={[0, bodyH + 0.55, -0.25]} castShadow>
          <boxGeometry args={[bodyW * 0.86, 0.72, bodyL * 0.52]} />
          <meshStandardMaterial color={isTaxi ? '#dc2626' : '#0f172a'} metalness={0.85} roughness={0.12} />
        </mesh>
      )}
      {isVip && (
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[bodyW + 0.08, 0.12, bodyL + 0.06]} />
          <meshStandardMaterial color={accent} metalness={0.92} roughness={0.15} emissive={accent} emissiveIntensity={0.45} />
        </mesh>
      )}
      <mesh position={[-bodyW * 0.32, 0.72, bodyL / 2 + 0.03]}>
        <boxGeometry args={[0.42, 0.2, 0.08]} />
        <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={isNight ? 2.8 : 0.6} />
      </mesh>
      <mesh position={[bodyW * 0.32, 0.72, bodyL / 2 + 0.03]}>
        <boxGeometry args={[0.42, 0.2, 0.08]} />
        <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={isNight ? 2.8 : 0.6} />
      </mesh>
      <mesh position={[0, 0.76, -bodyL / 2 - 0.03]}>
        <boxGeometry args={[bodyW * 0.85, 0.18, 0.06]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={isNight ? 2.2 : 0.5} />
      </mesh>
      {[
        [-bodyW * 0.5, 0.36, bodyL * 0.32],
        [bodyW * 0.5, 0.36, bodyL * 0.32],
        [-bodyW * 0.5, 0.36, -bodyL * 0.32],
        [bodyW * 0.5, 0.36, -bodyL * 0.32],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.36, 0.36, 0.25, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.85} />
        </mesh>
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
      // East Avenue (X = 62)
      { axis: 'z', lane: 64.5, dir: -1, speed: 12.5, start: 95, type: 'taxi', color: '#fef3c7' },
      { axis: 'z', lane: 59.5, dir: 1, speed: 14, start: -85, type: 'sedan', color: '#e2e8f0' },
      // West Avenue (X = -62)
      { axis: 'z', lane: -64.5, dir: 1, speed: 11.5, start: -95, type: 'sedan', color: '#0f172a' },
      { axis: 'z', lane: -59.5, dir: -1, speed: 13, start: 85, type: 'taxi', color: '#fef3c7' },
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
      const span = 250;
      const offset = ((v.start + 125 + t * v.speed * v.dir) % span + span) % span - 125;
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
