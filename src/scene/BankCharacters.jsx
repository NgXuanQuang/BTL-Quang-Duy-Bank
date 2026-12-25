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

const STATUS_COLORS = {
  Online: '#22c55e',
  'Đang làm việc': '#38bdf8',
  'Đang họp': '#f59e0b',
  Nghỉ: '#94a3b8',
};

// Realistic Articulated Business Character (tapered trousers, shoes, belt, tailored suit, rounded shoulders, hands, neck, hair)
function CharacterAvatar({
  employee,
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
  const bodyRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const headRef = useRef();
  const haloRef = useRef();
  const [hovered, setHovered] = useState(false);

  const curPos = useRef(new THREE.Vector3(...targetPos));
  const curRot = useRef(targetRotY);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.08);
    if (!groupRef.current) return;

    const goal = new THREE.Vector3(...targetPos);
    const dist = curPos.current.distanceTo(goal);
    const isMoving = dist > 0.14;
    // 3 natural states: Walking (isMoving) | Standing conversing (isSpeaking/isTaskHighlight/security/guide) | Sitting at computer (isSeatedAtDesk)
    const sittingNow = !isMoving && isSeatedAtDesk && !isSpeaking && !isTaskHighlight;

    curPos.current.lerp(goal, Math.min(1, dt * 2.5));
    groupRef.current.position.copy(curPos.current);
    if (isFollowed && followedEmpPosRef) {
      followedEmpPosRef.current.copy(curPos.current);
    }

    // Smooth seated vs standing posture height
    if (bodyRef.current) {
      const targetBodyY = sittingNow ? -0.22 : 0;
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, targetBodyY, dt * 6);
    }

    if (isMoving) {
      const moveAngle = Math.atan2(goal.x - curPos.current.x, goal.z - curPos.current.z);
      curRot.current = THREE.MathUtils.lerp(curRot.current, moveAngle, dt * 6);
      groupRef.current.position.y += Math.abs(Math.sin(t * 8.5)) * 0.055;
      if (leftLegRef.current && rightLegRef.current) {
        leftLegRef.current.rotation.x = Math.sin(t * 8.5) * 0.45;
        rightLegRef.current.rotation.x = -Math.sin(t * 8.5) * 0.45;
      }
    } else {
      curRot.current = THREE.MathUtils.lerp(curRot.current, targetRotY, dt * 5);
      if (leftLegRef.current && rightLegRef.current) {
        const legRot = sittingNow ? -1.15 : 0;
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, legRot, dt * 6);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, legRot, dt * 6);
      }
    }
    groupRef.current.rotation.y = curRot.current;

    if (leftArmRef.current && rightArmRef.current) {
      if (isSpeaking) {
        // State 3: Standing & Conversing / Presenting
        rightArmRef.current.rotation.x = -0.68 + Math.sin(t * 6.5) * 0.3;
        leftArmRef.current.rotation.x = -0.3 + Math.cos(t * 4.8) * 0.18;
        rightArmRef.current.rotation.z = -0.06;
      } else if (isTaskHighlight) {
        rightArmRef.current.rotation.z = -2.1 + Math.sin(t * 8) * 0.25;
        rightArmRef.current.rotation.x = -0.25;
        leftArmRef.current.rotation.z = 0.08;
      } else if (isMoving) {
        // State 1: Walking naturally
        rightArmRef.current.rotation.x = Math.sin(t * 8.5) * 0.48;
        leftArmRef.current.rotation.x = -Math.sin(t * 8.5) * 0.48;
        rightArmRef.current.rotation.z = -0.06;
      } else if (sittingNow || isPayrollWorker) {
        // State 2: Sitting & Typing at Computer
        rightArmRef.current.rotation.x = -0.78 + Math.sin(t * 7 + employee.name.length) * 0.07;
        leftArmRef.current.rotation.x = -0.78 + Math.cos(t * 7 + employee.name.length) * 0.07;
        rightArmRef.current.rotation.z = -0.04;
      } else {
        // State 3 idle: Standing poised & chatting
        rightArmRef.current.rotation.x = -0.18 + Math.sin(t * 2.1 + employee.name.length) * 0.12;
        leftArmRef.current.rotation.x = -0.12 + Math.cos(t * 1.9) * 0.1;
        rightArmRef.current.rotation.z = -0.06;
      }
    }

    if (headRef.current) {
      headRef.current.rotation.y = isSpeaking ? Math.sin(t * 2.5) * 0.18 : Math.sin(t * 0.9 + employee.name.length) * 0.08;
    }

    if (haloRef.current) {
      haloRef.current.rotation.z = t * 1.6;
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

  const hasGlasses = employee.isExecutive || employee.id === 'emp-11' || employee.id === 'emp-22' || employee.id === 'emp-27';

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
      {/* Subtle Soft Warm Floor Ring only when selected/speaking/active */}
      <mesh ref={haloRef} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.34, isSelected || isSpeaking || payrollPulse ? 0.48 : 0.4, 24]} />
        <meshBasicMaterial color={statusColor} side={2} transparent opacity={isSelected || isSpeaking ? 0.85 : 0.45} />
      </mesh>

      {/* Left & Right Articulated Legs + Upper Body wrapped for Seated/Standing pose */}
      <group ref={bodyRef}>
      <group ref={leftLegRef} position={[-0.1, 0.78, 0]}>
        <mesh position={[0, -0.36, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.065, 0.72, 10]} />
          <meshStandardMaterial color="#171f2e" roughness={0.62} />
        </mesh>
        <mesh position={[0, -0.73, 0.04]} castShadow>
          <boxGeometry args={[0.11, 0.08, 0.22]} />
          <meshStandardMaterial color="#18120e" roughness={0.35} metalness={0.18} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.1, 0.78, 0]}>
        <mesh position={[0, -0.36, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.065, 0.72, 10]} />
          <meshStandardMaterial color="#171f2e" roughness={0.62} />
        </mesh>
        <mesh position={[0, -0.73, 0.04]} castShadow>
          <boxGeometry args={[0.11, 0.08, 0.22]} />
          <meshStandardMaterial color="#18120e" roughness={0.35} metalness={0.18} />
        </mesh>
      </group>

      {/* Tailored Suit Torso + Waist Belt + Gold Buckle */}
      <mesh position={[0, 1.07, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.175, 0.56, 14]} />
        <meshStandardMaterial
          color={employee.suitColor || '#1b2b44'}
          roughness={0.55}
          metalness={employee.isExecutive ? 0.18 : 0.08}
        />
      </mesh>
      {/* Rounded Broad Shoulders */}
      <mesh position={[0, 1.32, 0]} castShadow>
        <capsuleGeometry args={[0.11, 0.26, 6, 12]} />
        <meshStandardMaterial color={employee.suitColor || '#1b2b44'} roughness={0.55} />
      </mesh>
      {/* Belt & Brass Buckle */}
      <mesh position={[0, 0.81, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.055, 14]} />
        <meshStandardMaterial color="#1c1410" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.81, 0.178]}>
        <boxGeometry args={[0.06, 0.045, 0.02]} />
        <meshStandardMaterial color="#c9a23f" metalness={0.88} roughness={0.2} />
      </mesh>

      {/* Crisp White Dress Shirt Front & Silk Tie */}
      <mesh position={[0, 1.15, 0.155]}>
        <boxGeometry args={[0.12, 0.36, 0.04]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.12, 0.18]}>
        <boxGeometry args={[0.045, 0.31, 0.02]} />
        <meshStandardMaterial color={employee.tieColor || '#c9a23f'} roughness={0.35} metalness={0.15} />
      </mesh>

      {/* Articulated Left & Right Arms + White Cuffs + Hands */}
      <group ref={leftArmRef} position={[-0.25, 1.3, 0]}>
        <mesh position={[0, -0.23, 0]} castShadow>
          <cylinderGeometry args={[0.062, 0.052, 0.48, 10]} />
          <meshStandardMaterial color={employee.suitColor || '#1b2b44'} roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.48, 0]}>
          <cylinderGeometry args={[0.05, 0.048, 0.05, 8]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0, -0.54, 0]}>
          <sphereGeometry args={[0.052, 8, 8]} />
          <meshStandardMaterial color={employee.skinTone || '#e6be9e'} roughness={0.55} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[0.25, 1.3, 0]}>
        <mesh position={[0, -0.23, 0]} castShadow>
          <cylinderGeometry args={[0.062, 0.052, 0.48, 10]} />
          <meshStandardMaterial color={employee.suitColor || '#1b2b44'} roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.48, 0]}>
          <cylinderGeometry args={[0.05, 0.048, 0.05, 8]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0, -0.54, 0]}>
          <sphereGeometry args={[0.052, 8, 8]} />
          <meshStandardMaterial color={employee.skinTone || '#e6be9e'} roughness={0.55} />
        </mesh>
      </group>

      {/* Neck & Sculpted Realistic Head + Hair + Optional Glasses */}
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.062, 0.072, 0.12, 10]} />
        <meshStandardMaterial color={employee.skinTone || '#e6be9e'} roughness={0.55} />
      </mesh>
      <group ref={headRef} position={[0, 1.56, 0]}>
        <mesh castShadow scale={[0.92, 1.05, 0.96]}>
          <sphereGeometry args={[0.165, 16, 14]} />
          <meshStandardMaterial color={employee.skinTone || '#e6be9e'} roughness={0.5} />
        </mesh>
        {/* Sculpted Hair Cap & Side Part */}
        <mesh position={[0, 0.05, -0.015]} scale={[0.96, 1.02, 1.0]}>
          <sphereGeometry args={[0.17, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color={employee.hairColor || '#18181b'} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.01, -0.11]}>
          <boxGeometry args={[0.22, 0.14, 0.09]} />
          <meshStandardMaterial color={employee.hairColor || '#18181b'} roughness={0.72} />
        </mesh>
        {/* Subtle Eyes */}
        <mesh position={[-0.052, 0.015, 0.148]}>
          <sphereGeometry args={[0.016, 8, 8]} />
          <meshStandardMaterial color="#111827" roughness={0.2} />
        </mesh>
        <mesh position={[0.052, 0.015, 0.148]}>
          <sphereGeometry args={[0.016, 8, 8]} />
          <meshStandardMaterial color="#111827" roughness={0.2} />
        </mesh>
        {/* Sleek Executive Eyeglasses */}
        {hasGlasses && (
          <group position={[0, 0.018, 0.156]}>
            <mesh position={[-0.055, 0, 0]}>
              <torusGeometry args={[0.032, 0.005, 6, 14]} />
              <meshStandardMaterial color="#c9a23f" metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh position={[0.055, 0, 0]}>
              <torusGeometry args={[0.032, 0.005, 6, 14]} />
              <meshStandardMaterial color="#c9a23f" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        )}
      </group>
      </group>

      {shouldShowTag && (
        <Html position={[0, 2.08, 0]} center distanceFactor={26} zIndexRange={[10, 0]}>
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

// Realistic Clickable 3D Simulated Customer
function SimulatedCustomer3D({ sim, isVip = false, onSelectCustomer }) {
  const ref = useRef();
  const posRef = useRef(new THREE.Vector3(0, BASE_Y, 42));
  const showReceipt = !isVip && sim?.stepIndex >= 8;

  useFrame(({ clock }, delta) => {
    if (!ref.current || !sim?.targetPos) return;
    const goal = new THREE.Vector3(...sim.targetPos);
    const dist = posRef.current.distanceTo(goal);
    posRef.current.lerp(goal, Math.min(1, delta * 2.4));
    ref.current.position.copy(posRef.current);
    if (dist > 0.15) {
      ref.current.rotation.y = Math.atan2(goal.x - posRef.current.x, goal.z - posRef.current.z);
      ref.current.position.y += Math.abs(Math.sin(clock.getElapsedTime() * 8)) * 0.06;
    }
  });

  if (!sim) return null;

  return (
    <group
      ref={ref}
      position={[0, BASE_Y, 42]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectCustomer && onSelectCustomer(sim, isVip);
      }}
    >
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.54, 24]} />
        <meshBasicMaterial color={isVip ? '#d4af37' : '#0ea5e9'} side={2} />
      </mesh>
      <mesh position={[-0.1, 0.4, 0]}>
        <cylinderGeometry args={[0.08, 0.065, 0.74, 10]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0.1, 0.4, 0]}>
        <cylinderGeometry args={[0.08, 0.065, 0.74, 10]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0, 1.08, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.175, 0.56, 14]} />
        <meshStandardMaterial color={isVip ? '#7c531c' : '#1e40af'} roughness={0.45} />
      </mesh>
      <mesh position={[0, 1.56, 0]} castShadow>
        <sphereGeometry args={[0.165, 14, 14]} />
        <meshStandardMaterial color="#ecc8ac" roughness={0.5} />
      </mesh>
      {showReceipt && (
        <mesh position={[0.32, 1.12, 0.24]}>
          <boxGeometry args={[0.22, 0.3, 0.025]} />
          <meshStandardMaterial color="#fef9c3" emissive="#f59e0b" emissiveIntensity={1.2} />
        </mesh>
      )}
      <Html position={[0, 2.1, 0]} center distanceFactor={25} zIndexRange={[12, 0]}>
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
        return { emp, targetPos: m.pos, targetRotY: m.rotY };
      }

      if (
        emp.id === 'emp-09' &&
        activeCustomerSim &&
        activeCustomerSim.stepIndex >= 3 &&
        activeCustomerSim.stepIndex <= 6 &&
        activeCustomerSim.targetPos
      ) {
        return {
          emp,
          targetPos: [activeCustomerSim.targetPos[0] + 1.4, BASE_Y, activeCustomerSim.targetPos[2] + 0.6],
          targetRotY: Math.PI,
        };
      }

      if (emp.id === 'emp-01' && activeVipGuest && activeVipGuest.targetPos) {
        return {
          emp,
          targetPos: [activeVipGuest.targetPos[0] + 1.5, BASE_Y, activeVipGuest.targetPos[2] - 0.6],
          targetRotY: 0,
        };
      }

      const room = ROOM_MAP[emp.roomId];
      const rx = room ? room.x : 0;
      const rz = room ? room.z : 0;
      // Spread co-located staff cleanly inside their spacious 28-room layout so zero characters overlap
      const colocateShifts = {
        'emp-09': [3.4, -1.4],   // Concierge inside Sảnh lễ tân
        'emp-06': [4.6, -1.3],   // Hồ sơ station inside Quầy giao dịch
        'emp-07': [5.8, -1.1],   // CSKH inside Quầy tư vấn
        'emp-04': [-5.8, -1.1],  // Tư vấn inside Quầy tư vấn
        'emp-18': [2.6, -1.1],   // Xử lý hồ sơ inside Phòng Tín dụng
        'emp-24': [2.4, -1.1],   // Truyền thông inside Phòng Marketing
        'emp-29': [2.6, -0.3],   // Chiến lược inside Command Center
        'emp-28': [-2.6, -0.3],  // Giám sát inside Command Center
        'emp-11': [-2.5, -1.0],  // Kế toán trưởng
        'emp-12': [2.5, -1.0],   // Kế toán tiền lương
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
      {positionedEmployees.map(({ emp, targetPos, targetRotY, isSeated }) => (
        <CharacterAvatar
          key={emp.id}
          employee={emp}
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

      {activeCustomerSim && <SimulatedCustomer3D sim={activeCustomerSim} isVip={false} onSelectCustomer={onSelectCustomer} />}
      {activeVipGuest && <SimulatedCustomer3D sim={activeVipGuest} isVip onSelectCustomer={onSelectCustomer} />}
    </group>
  );
}
