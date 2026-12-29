import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BASE_Y, ROOM_MAP } from '../../shared/bankData';

// 1. Animated Golden Payment Beams flying from Phòng kế toán -> all 32 employees during TRẢ LƯƠNG 3D
function PayrollDisbursementFX({ active, employees }) {
  const orbRef = useRef();
  const count = Math.max(1, employees.length);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const accRoom = ROOM_MAP['f2-accounting'];
  const start = useMemo(() => new THREE.Vector3(accRoom.x, BASE_Y + 2.2, accRoom.z), [accRoom]);

  const targets = useMemo(() => {
    return employees.map((e) => {
      const r = ROOM_MAP[e.roomId];
      return new THREE.Vector3(
        (r ? r.x : 0) + (e.deskOffset?.[0] || 0),
        BASE_Y + 2.0,
        (r ? r.z : 0) + (e.deskOffset?.[1] || 0)
      );
    });
  }, [employees]);

  useFrame(({ clock }) => {
    if (!active || !orbRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < targets.length; i++) {
      const progress = ((t * 0.65 + i * 0.085) % 1);
      const pos = new THREE.Vector3().lerpVectors(start, targets[i], progress);
      pos.y += Math.sin(progress * Math.PI) * 5.2;
      const scale = 0.25 + Math.sin(progress * Math.PI) * 0.28;
      dummy.position.copy(pos);
      dummy.scale.set(scale, scale, scale);
      dummy.rotation.set(t * 3, t * 4, 0);
      dummy.updateMatrix();
      orbRef.current.setMatrixAt(i, dummy.matrix);
    }
    orbRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <group>
      {/* Glowing accounting source pillar */}
      <mesh position={[start.x, BASE_Y + 2.5, start.z]}>
        <cylinderGeometry args={[1.6, 2.2, 5.0, 24, 1, true]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.22} side={2} depthWrite={false} />
      </mesh>
      {/* Flying golden disbursement packets */}
      <instancedMesh ref={orbRef} args={[null, null, count]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={2.4} />
      </instancedMesh>
    </group>
  );
}

// 2. Animated Cyan Directive Arc + Orbiting Progress Ring for Active Task Assignment
function TaskDirectiveFX({ taskFx }) {
  const packetRef = useRef();
  const ringRef = useRef();

  const curve = useMemo(() => {
    if (!taskFx?.fromPos || !taskFx?.toPos) return null;
    const p0 = new THREE.Vector3(...taskFx.fromPos).add(new THREE.Vector3(0, 2.2, 0));
    const p2 = new THREE.Vector3(...taskFx.toPos).add(new THREE.Vector3(0, 2.2, 0));
    const mid = new THREE.Vector3().addVectors(p0, p2).multiplyScalar(0.5);
    mid.y += 8.5;
    return new THREE.QuadraticBezierCurve3(p0, mid, p2);
  }, [taskFx?.fromPos, taskFx?.toPos]);

  const tubeGeo = useMemo(() => {
    if (!curve) return null;
    return new THREE.TubeGeometry(curve, 36, 0.12, 8, false);
  }, [curve]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (curve && packetRef.current) {
      const u = (t * 0.7) % 1;
      packetRef.current.position.copy(curve.getPointAt(u));
      packetRef.current.rotation.y = t * 4;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 2.5;
    }
  });

  if (!taskFx || !curve) return null;

  return (
    <group>
      {tubeGeo && (
        <mesh geometry={tubeGeo}>
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} />
        </mesh>
      )}
      <mesh ref={packetRef}>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={2.5} />
      </mesh>
      {/* Orbiting Progress Beacon over Target Employee */}
      <group position={[taskFx.toPos[0], BASE_Y + 3.1, taskFx.toPos[2]]}>
        <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.05, 0.08, 8, 28]} />
          <meshStandardMaterial color="#22d3ee" emissive="#0ea5e9" emissiveIntensity={2.0} />
        </mesh>
      </group>
    </group>
  );
}

// 3. Glowing VIP Shuttle GPS Route Ribbon across Dubai Boulevards
const VIP_ROUTE_PTS = {
  'Khách sạn 5 sao Burj Royal Hotel': [
    [78, 0.35, -60], [62, 0.35, -60], [62, 0.35, 39.5], [28, 0.35, 39.5], [0, 0.35, 39.5],
  ],
  'Trung tâm Thương mại Grand Mall': [
    [-78, 0.35, -60], [-62, 0.35, -60], [-62, 0.35, 39.5], [-28, 0.35, 39.5], [0, 0.35, 39.5],
  ],
  'Khu giải trí & Biểu diễn Dubai': [
    [88, 0.35, 70], [62, 0.35, 70], [62, 0.35, 39.5], [26, 0.35, 39.5], [0, 0.35, 39.5],
  ],
  'Công viên & Hồ nước Trung tâm': [
    [-82, 0.35, 70], [-62, 0.35, 70], [-62, 0.35, 39.5], [-26, 0.35, 39.5], [0, 0.35, 39.5],
  ],
};

function VipRouteRibbon({ activeVipRide }) {
  const matRef = useRef();
  const tubeGeo = useMemo(() => {
    if (!activeVipRide) return null;
    const raw = VIP_ROUTE_PTS[activeVipRide.pickupLocation] || VIP_ROUTE_PTS['Khách sạn 5 sao Burj Royal Hotel'];
    const curve = new THREE.CatmullRomCurve3(raw.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.15);
    return new THREE.TubeGeometry(curve, 64, 0.38, 8, false);
  }, [activeVipRide?.pickupLocation, Boolean(activeVipRide)]);

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.opacity = 0.45 + 0.3 * Math.sin(clock.getElapsedTime() * 5);
    }
  });

  if (!activeVipRide || !tubeGeo) return null;

  return (
    <mesh geometry={tubeGeo}>
      <meshBasicMaterial ref={matRef} color="#fde047" transparent opacity={0.65} />
    </mesh>
  );
}

// 4. Customer Floor Guidance LED Path (Entrance -> Reception -> Service Counter)
function CustomerGuidePath({ activeCustomerSim }) {
  const matRef = useRef();
  const tubeGeo = useMemo(() => {
    if (!activeCustomerSim?.serviceRoomId) return null;
    const targetRoom = ROOM_MAP[activeCustomerSim.serviceRoomId] || ROOM_MAP['f1-tellers'];
    const pts = [
      new THREE.Vector3(0, BASE_Y + 0.16, 40),
      new THREE.Vector3(0, BASE_Y + 0.16, 28),
      new THREE.Vector3(0, BASE_Y + 0.16, 19.5),
      new THREE.Vector3(targetRoom.x, BASE_Y + 0.16, 19.5),
      new THREE.Vector3(targetRoom.x, BASE_Y + 0.16, targetRoom.z + 2.5),
    ];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.08);
    return new THREE.TubeGeometry(curve, 48, 0.18, 6, false);
  }, [activeCustomerSim?.serviceRoomId]);

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.opacity = 0.5 + 0.35 * Math.sin(clock.getElapsedTime() * 6);
    }
  });

  if (!activeCustomerSim || !tubeGeo) return null;
  return (
    <mesh geometry={tubeGeo}>
      <meshBasicMaterial ref={matRef} color="#22d3ee" transparent opacity={0.7} />
    </mesh>
  );
}

// 5. Floating Holographic Meeting Analytics / Emergency Crisis Radar Orb
function MeetingHologramFX({ activeMeeting, meetingReady }) {
  const orbRef = useRef();
  const ringRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (orbRef.current) {
      orbRef.current.rotation.y = t * 1.4;
      orbRef.current.position.y = BASE_Y + 2.35 + Math.sin(t * 2.5) * 0.16;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 1.8;
    }
  });

  if (!activeMeeting || !meetingReady) return null;
  const isEmergency = activeMeeting.type === 'emergency';
  const room = ROOM_MAP[isEmergency ? 'f4-emergency' : 'f4-boardroom'];
  if (!room) return null;

  return (
    <group position={[room.x, 0, room.z]}>
      <mesh ref={orbRef} position={[0, BASE_Y + 2.35, 0]}>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial
          color={isEmergency ? '#ef4444' : '#f5d061'}
          emissive={isEmergency ? '#dc2626' : '#f59e0b'}
          emissiveIntensity={2.0}
          wireframe
        />
      </mesh>
      <mesh ref={ringRef} position={[0, BASE_Y + 2.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.25, 0.06, 8, 32]} />
        <meshStandardMaterial
          color={isEmergency ? '#fca5a5' : '#38bdf8'}
          emissive={isEmergency ? '#ef4444' : '#0ea5e9'}
          emissiveIntensity={1.8}
        />
      </mesh>
      {/* Vertical dramatic conference spotlight cone */}
      <mesh position={[0, BASE_Y + 4.5, 0]}>
        <coneGeometry args={[3.4, 8.5, 24, 1, true]} />
        <meshBasicMaterial
          color={isEmergency ? '#ef4444' : '#38bdf8'}
          transparent
          opacity={0.11}
          side={2}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export default function SimulationEffects({
  employees,
  payrollActive,
  activeTaskFx,
  activeVipRide,
  activeCustomerSim,
  activeMeeting,
  meetingReady = true,
}) {
  return (
    <group>
      <PayrollDisbursementFX active={payrollActive} employees={employees} />
      <TaskDirectiveFX taskFx={activeTaskFx} />
      <VipRouteRibbon activeVipRide={activeVipRide} />
      <CustomerGuidePath activeCustomerSim={activeCustomerSim} />
      <MeetingHologramFX activeMeeting={activeMeeting} meetingReady={meetingReady} />
    </group>
  );
}
