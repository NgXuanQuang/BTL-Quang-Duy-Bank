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
  'Đang vào họp': '#38bdf8',
  'Đang họp': '#f59e0b',
  Nghỉ: '#94a3b8',
};

function angleDiff(current, target) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function lerpAngle(current, target, alpha) {
  return current + angleDiff(current, target) * alpha;
}

function getZoneRow(z) {
  if (z > 22) return 0; // Front concourse: security, waiting, reception, ATM
  if (z > 6.8) return 1; // Service row: VIP, tellers, advisory
  if (z > -8.2) return 2; // Operations row: accounting, finance, credit, sales, risk, ...
  if (z > -22.0) return 3; // Admin & IT row: HR, recruitment, training, IT, legal, ...
  return 4; // Executive row: CEO, boardroom, emergency, command, deputy
}

const ROW_CORRIDOR_Z = {
  0: 30.6,
  1: 19.8,
  2: 4.7,
  3: -9.8,
  4: -23.6,
};

function pushUniquePoint(list, x, y, z) {
  const prev = list[list.length - 1];
  if (!prev || Math.hypot(prev[0] - x, prev[2] - z) > 0.25) {
    list.push([x, y, z]);
  }
}

// Collision-free multi-corridor bank router using real doorways, pass-through archways & conference table aisles
function buildBankPath(sx, sz, gx, gz, gy, isMeetingSeat = false, meetingType = 'standard') {
  const distDirect = Math.hypot(gx - sx, gz - sz);
  const startRow = getZoneRow(sz);
  const endRow = getZoneRow(gz);

  // Short same-room move that doesn't enter a conference seat
  if (!isMeetingSeat && startRow === endRow && distDirect < 9) {
    return [[gx, gy, gz]];
  }

  const pts = [];
  let curX = sx;
  let curRow = startRow;

  // 1. Exit starting room cleanly into its row corridor
  if (startRow === 0) {
    if (startRow === endRow && distDirect < 14) {
      pushUniquePoint(pts, gx, gy, gz);
      return pts;
    }
    if (sx > -4.8 && sx < 7.8 && sz < 27.6) {
      // Behind reception counter: exit via left/right grand portal directly to corridor 1
      const portalX = gx <= 1.5 ? -6.0 : 9.2;
      pushUniquePoint(pts, portalX, BASE_Y, 25.4);
      pushUniquePoint(pts, portalX, BASE_Y, ROW_CORRIDOR_Z[1]);
      curX = portalX;
      curRow = 1;
    } else {
      pushUniquePoint(pts, sx, BASE_Y, ROW_CORRIDOR_Z[0]);
      if (endRow >= 1) {
        const portalX = sx <= 1.5 ? -6.0 : 9.2;
        pushUniquePoint(pts, portalX, BASE_Y, ROW_CORRIDOR_Z[0]);
        pushUniquePoint(pts, portalX, BASE_Y, ROW_CORRIDOR_Z[1]);
        curX = portalX;
        curRow = 1;
      }
    }
  } else if (startRow === 1) {
    if (sx > -11.8 && sx < 11.8 && sz < 13.5 && endRow >= 2) {
      // Behind teller counter: step sideways cleanly past teller back wall straight to Row 2 corridor
      const gapX = sx <= 0 ? -12.8 : 12.8;
      pushUniquePoint(pts, gapX, BASE_Y, sz);
      pushUniquePoint(pts, gapX, BASE_Y, ROW_CORRIDOR_Z[2]);
      curX = gapX;
      curRow = 2;
    } else {
      pushUniquePoint(pts, sx, BASE_Y, ROW_CORRIDOR_Z[1]);
    }
  } else if (startRow === 4 && sz < -27.2) {
    // If leaving Boardroom or Emergency table area, skirt around the table to the sliding door first
    if (sx > -25.6 && sx < -16.8) {
      const sideX = sx < -21.2 ? -24.6 : -17.8;
      pushUniquePoint(pts, sideX, BASE_Y, sz);
      pushUniquePoint(pts, sideX, BASE_Y, -26.4);
      pushUniquePoint(pts, -21.2, BASE_Y, -26.4);
      pushUniquePoint(pts, -21.2, BASE_Y, ROW_CORRIDOR_Z[4]);
      curX = -21.2;
    } else if (sx > -8.6 && sx < 0.2) {
      const sideX = sx < -4.2 ? -7.6 : -0.8;
      pushUniquePoint(pts, sideX, BASE_Y, sz);
      pushUniquePoint(pts, sideX, BASE_Y, -26.4);
      pushUniquePoint(pts, -4.2, BASE_Y, -26.4);
      pushUniquePoint(pts, -4.2, BASE_Y, ROW_CORRIDOR_Z[4]);
      curX = -4.2;
    } else {
      pushUniquePoint(pts, sx, BASE_Y, ROW_CORRIDOR_Z[4]);
    }
  } else {
    pushUniquePoint(pts, sx, BASE_Y, ROW_CORRIDOR_Z[startRow]);
  }

  // 2. Step across rows using open gaps & real 3.6m pass-through archways
  while (curRow < endRow) {
    if (curRow === 1) {
      // Gap between f1-vip / f1-tellers (-12.8) or f1-tellers / f1-advisory (+12.8)
      const gapX = curX <= 0 ? -12.8 : 12.8;
      pushUniquePoint(pts, gapX, BASE_Y, ROW_CORRIDOR_Z[1]);
      pushUniquePoint(pts, gapX, BASE_Y, ROW_CORRIDOR_Z[2]);
      curX = gapX;
      curRow = 2;
    } else if (curRow === 2) {
      // Pass-through archways: f2-credit (-12.8) and f2-risk (+12.8)
      const archX = curX <= 0 ? -12.8 : 12.8;
      pushUniquePoint(pts, archX, BASE_Y, ROW_CORRIDOR_Z[2]);
      pushUniquePoint(pts, archX, BASE_Y, ROW_CORRIDOR_Z[3]);
      curX = archX;
      curRow = 3;
    } else if (curRow === 3) {
      // Pass-through archways: f3-recruitment (-28.0) and f3-legal (+16.8)
      const archX = curX <= -4 ? -28.0 : 16.8;
      pushUniquePoint(pts, archX, BASE_Y, ROW_CORRIDOR_Z[3]);
      pushUniquePoint(pts, archX, BASE_Y, ROW_CORRIDOR_Z[4]);
      curX = archX;
      curRow = 4;
    } else {
      break;
    }
  }

  while (curRow > endRow) {
    if (curRow === 4) {
      const archX = curX <= -4 ? -28.0 : 16.8;
      pushUniquePoint(pts, archX, BASE_Y, ROW_CORRIDOR_Z[4]);
      pushUniquePoint(pts, archX, BASE_Y, ROW_CORRIDOR_Z[3]);
      curX = archX;
      curRow = 3;
    } else if (curRow === 3) {
      const archX = curX <= 0 ? -12.8 : 12.8;
      pushUniquePoint(pts, archX, BASE_Y, ROW_CORRIDOR_Z[3]);
      pushUniquePoint(pts, archX, BASE_Y, ROW_CORRIDOR_Z[2]);
      curX = archX;
      curRow = 2;
    } else if (curRow === 2) {
      const gapX = curX <= 0 ? -12.8 : 12.8;
      pushUniquePoint(pts, gapX, BASE_Y, ROW_CORRIDOR_Z[2]);
      pushUniquePoint(pts, gapX, BASE_Y, ROW_CORRIDOR_Z[1]);
      curX = gapX;
      curRow = 1;
    } else if (curRow === 1) {
      const portalX = gx <= 1.5 ? -6.0 : 9.2;
      pushUniquePoint(pts, portalX, BASE_Y, ROW_CORRIDOR_Z[1]);
      if (gx > -4.8 && gx < 7.8 && gz < 27.6) {
        // Returning behind reception counter
        pushUniquePoint(pts, portalX, BASE_Y, 25.4);
        pushUniquePoint(pts, gx, BASE_Y, 25.4);
        pushUniquePoint(pts, gx, gy, gz);
        return pts;
      }
      pushUniquePoint(pts, portalX, BASE_Y, ROW_CORRIDOR_Z[0]);
      curX = portalX;
      curRow = 0;
    } else {
      break;
    }
  }

  // 3. Enter target room & navigate cleanly around meeting conference table
  if (isMeetingSeat) {
    const centerX = meetingType === 'emergency' ? -4.2 : -21.2;
    const aisleOffset = 3.4;
    pushUniquePoint(pts, centerX, BASE_Y, ROW_CORRIDOR_Z[4]);
    pushUniquePoint(pts, centerX, BASE_Y, -26.4);
    if (gz <= -27.8) {
      const sideX = gx > centerX + 0.05 ? centerX + aisleOffset : centerX - aisleOffset;
      pushUniquePoint(pts, sideX, BASE_Y, -26.4);
      pushUniquePoint(pts, sideX, BASE_Y, gz);
    }
    pushUniquePoint(pts, gx, gy, gz);
  } else {
    pushUniquePoint(pts, gx, BASE_Y, ROW_CORRIDOR_Z[endRow]);
    pushUniquePoint(pts, gx, gy, gz);
  }

  return pts;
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
  isMeetingSeat,
  meetingType,
  meetingToken,
  meetingSeatedIdsRef,
  showLabel,
  onSelect,
}) {
  const groupRef = useRef();
  const haloRef = useRef();
  const [hovered, setHovered] = useState(false);

  const curPos = useRef(new THREE.Vector3(...targetPos));
  const curRot = useRef(targetRotY);
  const animRef = useRef({ pose: 'idle', walkPhase: index * 1.1 });
  const empQueueRef = useRef([]);
  const lastGoalKeyRef = useRef('');
  const seatedHoldRef = useRef(0);
  const arrivedRef = useRef(false);
  const [isArrivedSeated, setIsArrivedSeated] = useState(false);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (!groupRef.current) return;

    const goalKey = `${targetPos[0].toFixed(2)},${targetPos[2].toFixed(2)},${isMeetingSeat ? meetingToken : 'desk'}`;
    if (goalKey !== lastGoalKeyRef.current) {
      lastGoalKeyRef.current = goalKey;
      seatedHoldRef.current = 0;
      if (arrivedRef.current) {
        arrivedRef.current = false;
        setIsArrivedSeated(false);
      }
      if (meetingSeatedIdsRef?.current) {
        meetingSeatedIdsRef.current.delete(employee.id);
      }
      empQueueRef.current = buildBankPath(
        curPos.current.x,
        curPos.current.z,
        targetPos[0],
        targetPos[2],
        targetPos[1],
        isMeetingSeat,
        meetingType
      );
    }

    // Substep movement using real elapsed time (clamped at 0.35s) so low FPS never slows arrival or skips waypoints
    let remainingDt = Math.min(Math.max(delta, 0.001), 0.35);
    const maxStepDt = 0.025;
    let movedThisFrame = false;

    while (remainingDt > 0.0001) {
      const subDt = Math.min(remainingDt, maxStepDt);
      remainingDt -= subDt;

      const activeTarget = empQueueRef.current.length > 0 ? empQueueRef.current[0] : targetPos;
      const goalX = activeTarget[0];
      const goalY = activeTarget[1];
      const goalZ = activeTarget[2];
      const dx = goalX - curPos.current.x;
      const dz = goalZ - curPos.current.z;
      const dist = Math.hypot(dx, dz);
      const isFinalNode = empQueueRef.current.length <= 1;
      const isMoving = dist > (isFinalNode ? 0.14 : 0.42);

      if (isMoving) {
        movedThisFrame = true;
        seatedHoldRef.current = 0;
        // Fast purposeful rush down corridors to the meeting, smooth slowdown when approaching chair
        const walkSpeed = isMeetingSeat
          ? meetingType === 'emergency'
            ? isFinalNode
              ? 7.5
              : 28.0
            : isFinalNode
            ? 6.5
            : 24.0
          : empQueueRef.current.length > 1
          ? 4.2
          : 2.2;
        const step = Math.min(dist, walkSpeed * subDt);
        curPos.current.x += (dx / dist) * step;
        curPos.current.z += (dz / dist) * step;
        curPos.current.y = THREE.MathUtils.lerp(curPos.current.y, goalY, Math.min(1, subDt * 12));

        const moveAngle = Math.atan2(dx, dz);
        curRot.current = lerpAngle(curRot.current, moveAngle, Math.min(1, subDt * 16));
        animRef.current.pose = isMeetingSeat && walkSpeed > 10 ? 'sprint' : 'walk';
        animRef.current.walkPhase += subDt * Math.min(15.5, walkSpeed * 2.2);
      } else if (!isFinalNode) {
        empQueueRef.current.shift();
        movedThisFrame = true;
      } else {
        curPos.current.x = THREE.MathUtils.lerp(curPos.current.x, goalX, Math.min(1, subDt * 12));
        curPos.current.y = THREE.MathUtils.lerp(curPos.current.y, goalY, Math.min(1, subDt * 12));
        curPos.current.z = THREE.MathUtils.lerp(curPos.current.z, goalZ, Math.min(1, subDt * 12));
        curRot.current = lerpAngle(curRot.current, targetRotY, Math.min(1, subDt * 14));

        if (isMeetingSeat) {
          // Stay seated in the meeting chair even when speaking!
          animRef.current.pose = isSpeaking ? 'sit-speak' : 'sit-wait';
          const facingAligned = Math.abs(angleDiff(curRot.current, targetRotY)) < 0.18;
          if (facingAligned) {
            seatedHoldRef.current += subDt;
            // Confirm seated only AFTER the sit-down animation has physically settled onto the cushion
            if (seatedHoldRef.current >= 0.55) {
              if (meetingSeatedIdsRef?.current) {
                meetingSeatedIdsRef.current.add(employee.id);
              }
              if (!arrivedRef.current) {
                arrivedRef.current = true;
                setIsArrivedSeated(true);
              }
            }
          }
        } else if (isTaskHighlight) {
          animRef.current.pose = 'wave';
        } else if (isSpeaking) {
          animRef.current.pose = 'speak';
        } else if (isSeatedAtDesk || isPayrollWorker) {
          animRef.current.pose = 'sit-type';
        } else {
          animRef.current.pose = 'idle';
        }
      }
    }

    if (movedThisFrame && arrivedRef.current) {
      arrivedRef.current = false;
      setIsArrivedSeated(false);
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
    hovered || isSelected || isSpeaking || isTaskHighlight || payrollPulse || employee.isExecutive || isMeetingSeat || showLabel;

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
                {taskProgressBadge
                  ? `⚡ ${taskProgressBadge}`
                  : isMeetingSeat && !isArrivedSeated
                  ? '🚶 Đang vào ghế họp...'
                  : isMeetingSeat && isArrivedSeated && !isSpeaking
                  ? '🪑 Đã ngồi vào ghế'
                  : employee.title}
              </div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

// Lifelike Articulated 3D Simulated Customer / VIP Guest (with Multi-Waypoint Corridor Routing & T3 Camera Tracking!)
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
  const waypointQueueRef = useRef([]);
  const lastStepKeyRef = useRef('');

  useFrame((_, delta) => {
    if (!ref.current || !sim?.targetPos) return;
    const dt = Math.min(delta, 0.08);

    const stepKey = `${sim.customerName || ''}-${sim.stepIndex}-${sim.targetPos.join(',')}`;
    if (stepKey !== lastStepKeyRef.current) {
      lastStepKeyRef.current = stepKey;
      const list = Array.isArray(sim.waypoints) ? [...sim.waypoints, sim.targetPos] : [sim.targetPos];
      waypointQueueRef.current = list;
    }

    const activeNode = waypointQueueRef.current.length > 0 ? waypointQueueRef.current[0] : sim.targetPos;
    const isFinal = waypointQueueRef.current.length <= 1;
    const goal = new THREE.Vector3(...activeNode);
    const dx = goal.x - posRef.current.x;
    const dz = goal.z - posRef.current.z;
    const dist = Math.hypot(dx, dz);

    if (dist > (isFinal ? 0.16 : 0.4)) {
      // Smooth realistic walking along illuminated marble portals & corridors
      const moveSpeed = waypointQueueRef.current.length > 1 ? 3.2 : 2.15;
      const step = Math.min(dist, moveSpeed * dt);
      posRef.current.x += (dx / dist) * step;
      posRef.current.z += (dz / dist) * step;
      posRef.current.y = THREE.MathUtils.lerp(posRef.current.y, goal.y, dt * 8);

      const moveAngle = Math.atan2(dx, dz);
      rotRef.current = lerpAngle(rotRef.current, moveAngle, Math.min(1, dt * 8));
      animRef.current.pose = 'walk';
      animRef.current.walkPhase += dt * (moveSpeed * 3.4);
    } else if (!isFinal) {
      waypointQueueRef.current.shift();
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
  meetingSeatedIdsRef,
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
        return { emp, targetPos: m.pos, targetRotY: m.rotY, isSeated: true, isMeetingSeat: true };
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
          isMeetingSeat: false,
        };
      }

      if (emp.id === 'emp-01' && activeVipGuest && activeVipGuest.targetPos) {
        return {
          emp,
          targetPos: [activeVipGuest.targetPos[0] + 1.5, BASE_Y, activeVipGuest.targetPos[2] - 0.6],
          targetRotY: 0,
          isSeated: false,
          isMeetingSeat: false,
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
        isMeetingSeat: false,
      };
    });
  }, [employees, activeMeeting, activeCustomerSim, activeVipGuest]);

  return (
    <group>
      {positionedEmployees.map(({ emp, targetPos, targetRotY, isSeated, isMeetingSeat }, idx) => (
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
          isMeetingSeat={Boolean(isMeetingSeat)}
          meetingType={activeMeeting?.type || 'standard'}
          meetingToken={activeMeeting?.startedAt || activeMeeting?.title || 'active'}
          meetingSeatedIdsRef={meetingSeatedIdsRef}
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
