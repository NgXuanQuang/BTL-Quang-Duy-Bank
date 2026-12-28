import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  BASE_Y,
  BOARDROOM_SEATS,
  EMERGENCY_SEATS,
  ROOM_MAP,
} from '../../shared/bankData';
import RealisticHumanMesh from './RealisticHumanMesh';

const STATUS_COLORS = {
  Online: '#22c55e',
  Working: '#38bdf8',
  Idle: '#94a3b8',
  'Đang làm việc': '#38bdf8',
  'Đang họp': '#f59e0b',
  Nghỉ: '#94a3b8',
};

function lerpAngle(current, target, alpha) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

// Lifelike Articulated AI Staff Member powered by RealisticHumanMesh
function CharacterAvatar({
  employee,
  index,
  targetPos,
  targetRotY,
  isSelected,
  isFollowed,
  followedEmpPosRef,
  isSpeaking,
  isTaskHighlight,
  taskProgressBadge,
  isPayrollWorker,
  payrollPulse,
  isSeatedAtDesk,
  showLabel,
  onSelect,
}) {
  const groupRef = useRef();
  const haloRef = useRef();
  const [hovered, setHovered] = useState(false);

  const curPos = useRef(new THREE.Vector3(...targetPos));
  const curRot = useRef(targetRotY);
  const animRef = useRef({ pose: 'idle', walkPhase: index * 1.1 });

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.08);
    if (!groupRef.current) return;

    const goal = new THREE.Vector3(...targetPos);
    const dx = goal.x - curPos.current.x;
    const dz = goal.z - curPos.current.z;
    const dist = Math.hypot(dx, dz);
    const isMoving = dist > 0.14;

    if (isMoving) {
      // Unhurried, realistic human indoor walking speed (~1.85 m/s) synced to stride phase
      const step = Math.min(dist, 1.85 * dt);
      curPos.current.x += (dx / dist) * step;
      curPos.current.z += (dz / dist) * step;
      curPos.current.y = THREE.MathUtils.lerp(curPos.current.y, goal.y, dt * 8);

      const moveAngle = Math.atan2(dx, dz);
      curRot.current = lerpAngle(curRot.current, moveAngle, Math.min(1, dt * 7));
      animRef.current.pose = 'walk';
      animRef.current.walkPhase += dt * 6.8;
    } else {
      curPos.current.lerp(goal, Math.min(1, dt * 6));
      curRot.current = lerpAngle(curRot.current, targetRotY, Math.min(1, dt * 6));

      if (isTaskHighlight) {
        animRef.current.pose = 'wave';
      } else if (isSpeaking) {
        animRef.current.pose = 'speak';
      } else if (isSeatedAtDesk || isPayrollWorker) {
        animRef.current.pose = 'sit-type';
      } else {
        animRef.current.pose = 'idle';
      }
    }

    groupRef.current.position.copy(curPos.current);
    groupRef.current.rotation.y = curRot.current;

    if (isFollowed && followedEmpPosRef) {
      followedEmpPosRef.current.copy(curPos.current);
      followedEmpPosRef.current.rotY = curRot.current;
    }

    if (haloRef.current) {
      haloRef.current.rotation.z = t * 1.5;
    }
  });

  const statusColor = isSpeaking
    ? '#f59e0b'
    : isTaskHighlight
    ? '#0ea5e9'
    : payrollPulse
    ? '#d4af37'
    : STATUS_COLORS[employee.status] || '#22c55e';

  const shouldShowTag =
    hovered || isSelected || isSpeaking || isTaskHighlight || payrollPulse || employee.isExecutive || showLabel;

  const hasGlasses =
    Boolean(employee.isExecutive) ||
    employee.id === 'emp-11' ||
    employee.id === 'emp-22' ||
    employee.id === 'emp-27' ||
    employee.id === 'emp-15';

  return (
    <group
      ref={groupRef}
      position={targetPos}
      onClick={(e) => {
        e.stopPropagation();
        onSelect && onSelect(employee);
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
      {/* Floor Status Halo Ring */}
      <mesh ref={haloRef} position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.34, isSelected || isSpeaking || payrollPulse ? 0.48 : 0.4, 24]} />
        <meshBasicMaterial color={statusColor} side={2} transparent opacity={isSelected || isSpeaking ? 0.85 : 0.45} />
      </mesh>

      <RealisticHumanMesh
        suitColor={employee.suitColor || '#1b2b44'}
        trouserColor={employee.isExecutive ? '#0f172a' : '#172031'}
        shirtColor="#f8fafc"
        tieColor={employee.tieColor || '#d4af37'}
        skinTone={employee.skinTone || '#e6be9e'}
        hairColor={employee.hairColor || '#18181b'}
        hairStyle={index % 4}
        hasGlasses={hasGlasses}
        isExecutive={Boolean(employee.isExecutive)}
        showTie
        animRef={animRef}
        seed={index * 1.37}
      />

      {shouldShowTag && (
        <Html position={[0, 2.15, 0]} center zIndexRange={[10, 0]}>
          <div
            className={`char-tag ${employee.isExecutive ? 'char-tag-exec' : ''} ${
              isSpeaking || payrollPulse ? 'char-tag-speaking' : ''
            }`}
          >
            <span className="char-dot" style={{ background: statusColor }} />
            <div className="char-tag-text">
              <div className="char-tag-name">
                {employee.name}
                {payrollPulse ? ' 💰 +Lương' : ''}
              </div>
              <div className="char-tag-role">
                {taskProgressBadge ? `⚡ ${taskProgressBadge}` : employee.title}
              </div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

// Lifelike Articulated 3D Simulated Customer / VIP Guest (with real walk, sit, speak, receipt & T3 camera tracking!)
function SimulatedCustomer3D({ sim, isVip = false, simActorPosRef, onSelectCustomer }) {
  const ref = useRef();
  const posRef = useRef(
    new THREE.Vector3(
      sim?.targetPos ? sim.targetPos[0] : 0,
      BASE_Y,
      sim?.targetPos ? sim.targetPos[2] : 44
    )
  );
  const rotRef = useRef(Math.PI);
  const animRef = useRef({ pose: 'walk', walkPhase: 0 });

  useFrame((_, delta) => {
    if (!ref.current || !sim?.targetPos) return;
    const dt = Math.min(delta, 0.08);
    const goal = new THREE.Vector3(...sim.targetPos);
    const dx = goal.x - posRef.current.x;
    const dz = goal.z - posRef.current.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 0.16) {
      // Realistic natural walking speed (~2.05 m/s) so user clearly watches every stride & knee flex
      const step = Math.min(dist, 2.05 * dt);
      posRef.current.x += (dx / dist) * step;
      posRef.current.z += (dz / dist) * step;
      posRef.current.y = THREE.MathUtils.lerp(posRef.current.y, goal.y, dt * 8);

      const moveAngle = Math.atan2(dx, dz);
      rotRef.current = lerpAngle(rotRef.current, moveAngle, Math.min(1, dt * 7));
      animRef.current.pose = 'walk';
      animRef.current.walkPhase += dt * 7.2;
    } else {
      posRef.current.lerp(goal, Math.min(1, dt * 6));
      if (typeof sim.facingY === 'number') {
        rotRef.current = lerpAngle(rotRef.current, sim.facingY, Math.min(1, dt * 6));
      }
      animRef.current.pose = sim.pose || 'speak';
    }

    ref.current.position.copy(posRef.current);
    ref.current.rotation.y = rotRef.current;

    // Publish live position & heading for Third-Person Simulation Follow Camera (Góc nhìn T3!)
    if (simActorPosRef) {
      simActorPosRef.current = {
        x: posRef.current.x,
        y: posRef.current.y,
        z: posRef.current.z,
        rotY: rotRef.current,
        active: true,
        label: sim.customerName,
      };
    }
  });

  if (!sim) return null;

  const showReceipt = Boolean(sim.hasReceipt || (!isVip && sim.stepIndex >= 7));

  return (
    <group
      ref={ref}
      position={[posRef.current.x, posRef.current.y, posRef.current.z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectCustomer && onSelectCustomer(sim, isVip);
      }}
    >
      <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.54, 24]} />
        <meshBasicMaterial color={isVip ? '#d4af37' : '#38bdf8'} side={2} />
      </mesh>

      <RealisticHumanMesh
        suitColor={isVip ? '#5b3b12' : '#0c4a6e'}
        trouserColor={isVip ? '#18181b' : '#1e293b'}
        shirtColor="#f8fafc"
        tieColor={isVip ? '#f5d061' : '#38bdf8'}
        skinTone="#ecc8ac"
        hairColor="#18181b"
        hairStyle={isVip ? 2 : 1}
        hasGlasses={isVip}
        isExecutive={isVip}
        showTie={isVip}
        hasReceipt={showReceipt}
        hasBriefcase={isVip}
        animRef={animRef}
        seed={isVip ? 7.2 : 3.4}
      />

      <Html position={[0, 2.18, 0]} center zIndexRange={[12, 0]}>
        <div className={`char-tag ${isVip ? 'char-tag-exec' : 'char-tag-speaking'}`}>
          <div className="char-tag-text">
            <div className="char-tag-name">
              {isVip ? '👑 VIP: ' : '👤 '}
              {sim.customerName}
            </div>
            <div className="char-tag-role">{sim.stepLabel}</div>
          </div>
        </div>
      </Html>
    </group>
  );
}

export default function BankCharacters({
  employees,
  selectedEmployeeId,
  followedEmployeeId,
  followedEmpPosRef,
  simActorPosRef,
  speakingEmployeeId,
  taskHighlightId,
  activeTaskFx,
  activeMeeting,
  payrollActive,
  activeCustomerSim,
  activeVipGuest,
  showAllLabels,
  onSelectEmployee,
  onSelectCustomer,
}) {
  const positionedEmployees = useMemo(() => {
    const meetingMap = new Map();
    if (activeMeeting && activeMeeting.attendeeIds?.length) {
      const seats = activeMeeting.type === 'emergency' ? EMERGENCY_SEATS : BOARDROOM_SEATS;
      activeMeeting.attendeeIds.forEach((empId, idx) => {
        const seat = seats[idx % seats.length];
        meetingMap.set(empId, {
          pos: [seat.x, BASE_Y, seat.z],
          rotY: seat.rotY,
        });
      });
    }

    return employees.map((emp) => {
      if (meetingMap.has(emp.id)) {
        const m = meetingMap.get(emp.id);
        return { emp, targetPos: m.pos, targetRotY: m.rotY, isSeated: true };
      }

      if (
        emp.id === 'emp-09' &&
        activeCustomerSim &&
        activeCustomerSim.stepIndex >= 2 &&
        activeCustomerSim.stepIndex <= 6 &&
        activeCustomerSim.targetPos
      ) {
        return {
          emp,
          targetPos: [activeCustomerSim.targetPos[0] + 1.5, BASE_Y, activeCustomerSim.targetPos[2] + 0.7],
          targetRotY: Math.PI,
          isSeated: false,
        };
      }

      if (emp.id === 'emp-01' && activeVipGuest && activeVipGuest.targetPos) {
        return {
          emp,
          targetPos: [activeVipGuest.targetPos[0] + 1.5, BASE_Y, activeVipGuest.targetPos[2] - 0.6],
          targetRotY: 0,
          isSeated: false,
        };
      }

      const room = ROOM_MAP[emp.roomId];
      const rx = room ? room.x : 0;
      const rz = room ? room.z : 0;
      const colocateShifts = {
        'emp-09': [3.4, -1.4],
        'emp-06': [4.6, -1.3],
        'emp-07': [5.8, -1.1],
        'emp-04': [-5.8, -1.1],
        'emp-18': [2.6, -1.1],
        'emp-24': [2.4, -1.1],
        'emp-29': [2.6, -0.3],
        'emp-28': [-2.6, -0.3],
        'emp-11': [-2.5, -1.0],
        'emp-12': [2.5, -1.0],
      };
      const [dx, dz] = colocateShifts[emp.id] || emp.deskOffset || [0, -1.0];
      return {
        emp,
        targetPos: [rx + dx, BASE_Y, rz + dz],
        targetRotY: emp.facingY || 0,
        isSeated: emp.id !== 'emp-08' && emp.id !== 'emp-09',
      };
    });
  }, [employees, activeMeeting, activeCustomerSim, activeVipGuest]);

  return (
    <group>
      {positionedEmployees.map(({ emp, targetPos, targetRotY, isSeated }, idx) => (
        <CharacterAvatar
          key={emp.id}
          employee={emp}
          index={idx}
          targetPos={targetPos}
          targetRotY={targetRotY}
          isSelected={selectedEmployeeId === emp.id}
          isFollowed={followedEmployeeId === emp.id}
          followedEmpPosRef={followedEmpPosRef}
          isSpeaking={speakingEmployeeId === emp.id}
          isTaskHighlight={taskHighlightId === emp.id}
          taskProgressBadge={
            activeTaskFx && activeTaskFx.employeeId === emp.id
              ? `${activeTaskFx.stageLabel} (${activeTaskFx.progress}%)`
              : null
          }
          isPayrollWorker={payrollActive && emp.roomId === 'f2-accounting'}
          payrollPulse={payrollActive}
          isSeatedAtDesk={isSeated !== false}
          showLabel={showAllLabels}
          onSelect={onSelectEmployee}
        />
      ))}

      {activeCustomerSim && (
        <SimulatedCustomer3D
          sim={activeCustomerSim}
          isVip={false}
          simActorPosRef={simActorPosRef}
          onSelectCustomer={onSelectCustomer}
        />
      )}
      {activeVipGuest && (
        <SimulatedCustomer3D
          sim={activeVipGuest}
          isVip
          simActorPosRef={simActorPosRef}
          onSelectCustomer={onSelectCustomer}
        />
      )}
    </group>
  );
}
