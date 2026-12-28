import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BASE_Y } from '../../shared/bankData';
import {
  CUSTOMER_SPAWN,
  resolvePlayerCollision,
  findNearestInteractable,
} from './worldColliders';
import { voiceEngine } from '../services/voiceEngine';
import RealisticHumanMesh from './RealisticHumanMesh';

function lerpAngle(current, target, alpha) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

export default function FirstPersonPlayer({
  cameraMode, // 'fp' | 'tp' | other
  drivingVehicleId = null,
  vehiclesPosRef,
  isSeated = false,
  seatTransform = null,
  hasReceipt = false,
  greetingPulse = 0,
  modalOpen = false,
  doorsOpen = false,
  meetingDoorOpen = false,
  emergencyDoorOpen = false,
  sensitivity = 1.0,
  tpHeightOffset = 0,
  tpTargetLock = false,
  mobileInputRef,
  playerTeleportRef,
  playerStateRef,
  onNearestChange,
  onNearestVehicleChange,
  onProximityUpdate,
  onInteractKey,
  onVehicleToggleKey,
  onCycleCameraKey,
  onToggleViewKey,
  onEscMenu,
  onPointerLockChange,
  onActionStateChange,
}) {
  const isPlayerMode = cameraMode === 'fp' || cameraMode === 'tp';
  const { camera, gl } = useThree();

  const posRef = useRef(new THREE.Vector3(CUSTOMER_SPAWN.x, BASE_Y, CUSTOMER_SPAWN.z));
  const vyRef = useRef(0);
  const groundedRef = useRef(true);
  const yawRef = useRef(CUSTOMER_SPAWN.yaw);
  const bodyYawRef = useRef(CUSTOMER_SPAWN.yaw + Math.PI);
  const pitchRef = useRef(-0.08);
  const tpDistRef = useRef(4.3);
  const keysRef = useRef(new Set());
  const draggingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });
  const throttleTimerRef = useRef(0);
  const lastNearestIdRef = useRef(null);
  const lastNearVehIdRef = useRef(null);
  const lastActionLabelRef = useRef('Đứng yên');
  const wasPlayerModeRef = useRef(false);

  const avatarGroupRef = useRef();
  const fpHandsRef = useRef();
  const humanAnimRef = useRef({ pose: 'idle', walkPhase: 0 });
  const smoothCamPosRef = useRef(new THREE.Vector3(CUSTOMER_SPAWN.x, 3.2, CUSTOMER_SPAWN.z + 5.2));
  const smoothLookRef = useRef(new THREE.Vector3(CUSTOMER_SPAWN.x, 1.8, CUSTOMER_SPAWN.z - 4));

  useEffect(() => {
    if (isPlayerMode && !wasPlayerModeRef.current) {
      if (playerTeleportRef?.current) {
        const tp = playerTeleportRef.current;
        posRef.current.set(tp.x, BASE_Y, tp.z);
        vyRef.current = 0;
        groundedRef.current = true;
        if (typeof tp.yaw === 'number') {
          yawRef.current = tp.yaw;
          bodyYawRef.current = tp.yaw + Math.PI;
        }
        pitchRef.current = cameraMode === 'tp' ? -0.18 : -0.04;
        playerTeleportRef.current = null;
      }
      const sinY = Math.sin(yawRef.current);
      const cosY = Math.cos(yawRef.current);
      smoothCamPosRef.current.set(
        posRef.current.x + sinY * tpDistRef.current,
        posRef.current.y + 2.3,
        posRef.current.z + cosY * tpDistRef.current
      );
      smoothLookRef.current.set(
        posRef.current.x - sinY * 4,
        posRef.current.y + 1.45,
        posRef.current.z - cosY * 4
      );
    }
    if (!isPlayerMode && wasPlayerModeRef.current) {
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock?.();
      }
      draggingRef.current = false;
      keysRef.current.clear();
    }
    wasPlayerModeRef.current = isPlayerMode;
  }, [isPlayerMode, cameraMode, gl, playerTeleportRef]);

  useEffect(() => {
    if (isSeated && seatTransform?.pos) {
      posRef.current.set(seatTransform.pos[0], BASE_Y, seatTransform.pos[2]);
      if (typeof seatTransform.rotY === 'number') {
        yawRef.current = seatTransform.rotY;
        bodyYawRef.current = seatTransform.rotY + Math.PI;
      }
    }
  }, [isSeated, seatTransform]);

  // Global Keyboard (WASD, Shift, Space Jump, E Interact, F Enter/Exit Vehicle, C Cycle Camera, V T1/T3, ESC Menu)
  useEffect(() => {
    if (!isPlayerMode) return;
    const dom = gl.domElement;

    const onKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (e.code === 'Escape') {
        if (document.pointerLockElement === dom) {
          document.exitPointerLock?.();
        }
        onEscMenu && onEscMenu();
        return;
      }
      if (modalOpen) return;

      if (e.code === 'KeyF' && !e.repeat) {
        e.preventDefault();
        onVehicleToggleKey && onVehicleToggleKey();
        return;
      }
      if (e.code === 'KeyV' && !e.repeat) {
        e.preventDefault();
        onToggleViewKey && onToggleViewKey();
        return;
      }
      if (drivingVehicleId) return; // Vehicle controller handles WASD/Space while driving!

      if (e.code === 'KeyE' && !e.repeat) {
        e.preventDefault();
        onInteractKey && onInteractKey();
        return;
      }
      if (e.code === 'Space' && !e.repeat && groundedRef.current && !isSeated) {
        e.preventDefault();
        vyRef.current = 6.2;
        groundedRef.current = false;
        voiceEngine.playJump();
        return;
      }
      keysRef.current.add(e.code);
    };

    const onKeyUp = (e) => {
      keysRef.current.delete(e.code);
    };

    const onMouseDown = (e) => {
      if (modalOpen || e.button !== 0) return;
      draggingRef.current = true;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
    };

    const onDoubleClick = () => {
      if (modalOpen) return;
      if (document.pointerLockElement !== dom && dom.requestPointerLock) {
        try {
          dom.requestPointerLock();
        } catch {
          // fallback drag-look active
        }
      }
    };

    const onMouseUp = () => {
      draggingRef.current = false;
    };

    const onMouseMove = (e) => {
      if (modalOpen) return;
      const locked = document.pointerLockElement === dom;
      if (!locked && !draggingRef.current) return;

      const dx = locked ? e.movementX : e.clientX - lastMouseRef.current.x;
      const dy = locked ? e.movementY : e.clientY - lastMouseRef.current.y;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };

      const lookSpeed = 0.003 * sensitivity;
      yawRef.current -= dx * lookSpeed;
      const minPitch = cameraMode === 'tp' ? -0.78 : -1.05;
      const maxPitch = cameraMode === 'tp' ? 0.55 : 1.05;
      pitchRef.current = Math.max(minPitch, Math.min(maxPitch, pitchRef.current - dy * lookSpeed));
    };

    const onWheel = (e) => {
      if (modalOpen || cameraMode !== 'tp') return;
      tpDistRef.current = Math.max(2.3, Math.min(7.2, tpDistRef.current + e.deltaY * 0.0035));
    };

    const onLockChange = () => {
      onPointerLockChange && onPointerLockChange(document.pointerLockElement === dom);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('mousedown', onMouseDown);
    dom.addEventListener('dblclick', onDoubleClick);
    dom.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('pointerlockchange', onLockChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('mousedown', onMouseDown);
      dom.removeEventListener('dblclick', onDoubleClick);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('pointerlockchange', onLockChange);
    };
  }, [
    isPlayerMode,
    cameraMode,
    drivingVehicleId,
    isSeated,
    modalOpen,
    gl,
    sensitivity,
    onInteractKey,
    onVehicleToggleKey,
    onCycleCameraKey,
    onToggleViewKey,
    onEscMenu,
    onPointerLockChange,
  ]);

  useFrame(({ clock }, delta) => {
    if (!isPlayerMode) return;
    const dt = Math.min(delta, 0.08);
    const t = clock.getElapsedTime();

    // If driving a vehicle, vehicle controller owns movement & chase camera!
    if (drivingVehicleId) {
      if (playerTeleportRef?.current) playerTeleportRef.current = null;
      return;
    }

    // Handle external teleport / guide-to-step / exiting vehicle
    if (playerTeleportRef?.current) {
      const tp = playerTeleportRef.current;
      posRef.current.set(tp.x, tp.y ?? BASE_Y, tp.z);
      vyRef.current = 0;
      groundedRef.current = true;
      if (typeof tp.yaw === 'number') {
        yawRef.current = tp.yaw;
        bodyYawRef.current = tp.yaw + Math.PI;
      }
      pitchRef.current = cameraMode === 'tp' ? -0.18 : -0.04;
      playerTeleportRef.current = null;
    }

    const mob = mobileInputRef?.current;
    if (mob && !modalOpen) {
      if (mob.lookDeltaX || mob.lookDeltaY) {
        yawRef.current -= mob.lookDeltaX * 0.0055 * sensitivity;
        const minPitch = cameraMode === 'tp' ? -0.78 : -1.05;
        const maxPitch = cameraMode === 'tp' ? 0.55 : 1.05;
        pitchRef.current = Math.max(minPitch, Math.min(maxPitch, pitchRef.current - mob.lookDeltaY * 0.0045 * sensitivity));
        mob.lookDeltaX = 0;
        mob.lookDeltaY = 0;
      }
    }

    if (!modalOpen) {
      if (keysRef.current.has('KeyQ')) yawRef.current += 1.9 * dt;
      if (keysRef.current.has('ArrowLeft') && !keysRef.current.has('KeyA')) yawRef.current += 1.9 * dt;
      if (keysRef.current.has('ArrowRight') && !keysRef.current.has('KeyD')) yawRef.current -= 1.9 * dt;
    }

    let forwardInput = 0;
    let rightInput = 0;
    if (!modalOpen && !isSeated) {
      if (keysRef.current.has('KeyW') || keysRef.current.has('ArrowUp')) forwardInput += 1;
      if (keysRef.current.has('KeyS') || keysRef.current.has('ArrowDown')) forwardInput -= 1;
      if (keysRef.current.has('KeyD')) rightInput += 1;
      if (keysRef.current.has('KeyA')) rightInput -= 1;
      if (mob) {
        forwardInput += mob.moveY || 0;
        rightInput += mob.moveX || 0;
      }
    }

    const inputLen = Math.hypot(forwardInput, rightInput);
    const isMoving = inputLen > 0.08;
    const isSprinting =
      keysRef.current.has('ShiftLeft') ||
      keysRef.current.has('ShiftRight') ||
      Boolean(mob?.sprint);

    if (isMoving) {
      const fNorm = forwardInput / Math.max(1, inputLen);
      const rNorm = rightInput / Math.max(1, inputLen);
      const speed = (isSprinting ? 7.6 : 4.1) * dt;

      const sinY = Math.sin(yawRef.current);
      const cosY = Math.cos(yawRef.current);
      const dx = (-sinY * fNorm + cosY * rNorm) * speed;
      const dz = (-cosY * fNorm - sinY * rNorm) * speed;

      const resolved = resolvePlayerCollision(
        posRef.current.x,
        posRef.current.z,
        posRef.current.x + dx,
        posRef.current.z + dz,
        {
          radius: 0.52,
          doorsOpen,
          meetingDoorOpen,
          emergencyDoorOpen,
        }
      );
      posRef.current.x = resolved.x;
      posRef.current.z = resolved.z;

      const moveHeading = Math.atan2(dx, dz);
      bodyYawRef.current = lerpAngle(bodyYawRef.current, moveHeading, Math.min(1, dt * 11));
      humanAnimRef.current.walkPhase += dt * (isSprinting ? 12.2 : 8.2);
    } else if (cameraMode === 'fp') {
      bodyYawRef.current = yawRef.current + Math.PI;
    }

    // Real vertical gravity & jumping physics!
    const isInsidePlinth =
      Math.abs(posRef.current.x) < 47.2 &&
      posRef.current.z > -39.5 &&
      posRef.current.z < 37.8;
    const isOnBridge = Math.abs(posRef.current.x) < 7.2 && posRef.current.z >= 36.0 && posRef.current.z <= 39.6;
    const groundY = isInsidePlinth || isOnBridge ? BASE_Y : 0.14;

    if (!groundedRef.current || posRef.current.y > groundY + 0.02) {
      vyRef.current -= 18.5 * dt;
      posRef.current.y += vyRef.current * dt;
      if (posRef.current.y <= groundY) {
        posRef.current.y = groundY;
        vyRef.current = 0;
        groundedRef.current = true;
      }
    } else {
      posRef.current.y = THREE.MathUtils.lerp(posRef.current.y, groundY, dt * 12);
    }

    // Determine lifelike animation pose & HUD state label
    const isGreeting = Date.now() - greetingPulse < 2200;
    let actionLabel = 'Đứng yên';
    if (isSeated) {
      humanAnimRef.current.pose = 'sit-wait';
      actionLabel = 'Đang ngồi chờ';
    } else if (!groundedRef.current) {
      humanAnimRef.current.pose = 'sprint';
      actionLabel = 'Đang nhảy';
    } else if (isMoving) {
      humanAnimRef.current.pose = isSprinting ? 'sprint' : 'walk';
      actionLabel = isSprinting ? 'Đang chạy nhanh' : 'Đang đi bộ';
    } else if (isGreeting) {
      humanAnimRef.current.pose = 'wave';
      actionLabel = 'Đang chào hỏi';
    } else if (modalOpen) {
      humanAnimRef.current.pose = 'speak';
      actionLabel = 'Đang giao tiếp AI';
    } else {
      humanAnimRef.current.pose = 'idle';
      actionLabel = 'Đứng yên';
    }

    if (playerStateRef) {
      playerStateRef.current = {
        x: posRef.current.x,
        y: posRef.current.y,
        z: posRef.current.z,
        yaw: yawRef.current,
        isMoving,
        isSprinting,
        isDriving: false,
        speedKmh: isMoving ? (isSprinting ? 22 : 11) : 0,
      };
    }

    // === CAMERA: FIRST PERSON vs GTA-5 SPEED-RESPONSIVE THIRD PERSON ===
    const bobY = isMoving && groundedRef.current && !isSeated ? Math.sin(humanAnimRef.current.walkPhase * 2) * 0.038 : 0;

    if (camera.isPerspectiveCamera) {
      const targetFov = isMoving && isSprinting ? 51 : 45;
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 5));
      camera.updateProjectionMatrix();
    }

    if (cameraMode === 'fp') {
      const eyeHeight = isSeated ? 1.18 : 1.66;
      camera.position.set(posRef.current.x, posRef.current.y + eyeHeight + bobY, posRef.current.z);
      const euler = new THREE.Euler(pitchRef.current, yawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);

      // Position tactile First-Person Hands right below camera gaze when greeting / carrying receipt / walking!
      if (fpHandsRef.current) {
        fpHandsRef.current.position.copy(camera.position);
        fpHandsRef.current.quaternion.copy(camera.quaternion);
        const reachY = isGreeting ? -0.22 + Math.sin(t * 9) * 0.05 : hasReceipt ? -0.28 : -0.44 + bobY * 0.6;
        fpHandsRef.current.translateY(reachY);
        fpHandsRef.current.translateZ(isGreeting ? -0.46 : -0.48);
      }
    } else if (cameraMode === 'tp') {
      const speedPull = isMoving && isSprinting ? 0.85 : 0;
      const desiredDist = (isInsidePlinth ? Math.min(tpDistRef.current, 4.2) : tpDistRef.current) + speedPull;
      const sinY = Math.sin(yawRef.current);
      const cosY = Math.cos(yawRef.current);
      const shoulderOffsetX = cosY * 0.42;
      const shoulderOffsetZ = -sinY * 0.42;

      const anchorX = posRef.current.x + shoulderOffsetX;
      const anchorZ = posRef.current.z + shoulderOffsetZ;

      let safeDist = desiredDist;
      for (let s = 1; s <= 5; s++) {
        const testDist = (desiredDist * s) / 5;
        const tx = anchorX + sinY * testDist;
        const tz = anchorZ + cosY * testDist;
        const hit = resolvePlayerCollision(anchorX, anchorZ, tx, tz, {
          radius: 0.28,
          doorsOpen,
          meetingDoorOpen,
          emergencyDoorOpen,
        });
        if (hit.collided) {
          safeDist = Math.max(1.45, ((s - 1) / 5) * desiredDist);
          break;
        }
      }

      const pitchLift = -pitchRef.current * safeDist * 0.65;
      const rawY = posRef.current.y + 1.88 + tpHeightOffset + pitchLift;
      const clampedY = Math.max(posRef.current.y + 0.9, Math.min(isInsidePlinth ? 4.08 : 12.0, rawY));

      const idealCam = new THREE.Vector3(anchorX + sinY * safeDist, clampedY, anchorZ + cosY * safeDist);
      const idealLook = tpTargetLock
        ? new THREE.Vector3(0, BASE_Y + 1.5, isInsidePlinth ? 18 : 34)
        : new THREE.Vector3(
            posRef.current.x - sinY * 3.8 + shoulderOffsetX * 0.5,
            posRef.current.y + 1.48 + pitchRef.current * 1.8,
            posRef.current.z - cosY * 3.8 + shoulderOffsetZ * 0.5
          );

      smoothCamPosRef.current.lerp(idealCam, Math.min(1, dt * 10));
      smoothLookRef.current.lerp(idealLook, Math.min(1, dt * 12));
      camera.position.copy(smoothCamPosRef.current);
      camera.lookAt(smoothLookRef.current);
    }

    if (avatarGroupRef.current) {
      avatarGroupRef.current.position.copy(posRef.current);
      avatarGroupRef.current.rotation.y = bodyYawRef.current;
    }

    // Throttled proximity check (~8Hz) for objects, drivable vehicles ([F]) & journey progression
    throttleTimerRef.current += dt;
    if (throttleTimerRef.current >= 0.12) {
      throttleTimerRef.current = 0;
      const px = posRef.current.x;
      const pz = posRef.current.z;

      const nearest = findNearestInteractable(px, pz);
      const nextId = nearest?.id || null;
      if (nextId !== lastNearestIdRef.current) {
        lastNearestIdRef.current = nextId;
        onNearestChange && onNearestChange(nearest);
      }

      // Check nearest parked drivable vehicle within 4.6m for [F] Enter Vehicle!
      let bestVeh = null;
      let bestD2 = 4.6 * 4.6;
      if (vehiclesPosRef?.current) {
        Object.values(vehiclesPosRef.current).forEach((v) => {
          const d2 = (px - v.x) ** 2 + (pz - v.z) ** 2;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestVeh = v;
          }
        });
      }
      const nextVehId = bestVeh?.id || null;
      if (nextVehId !== lastNearVehIdRef.current) {
        lastNearVehIdRef.current = nextVehId;
        onNearestVehicleChange && onNearestVehicleChange(bestVeh);
      }

      if (actionLabel !== lastActionLabelRef.current) {
        lastActionLabelRef.current = actionLabel;
        onActionStateChange && onActionStateChange(actionLabel);
      }

      onProximityUpdate && onProximityUpdate(px, pz);
    }
  });

  if (!isPlayerMode || drivingVehicleId) return null;

  return (
    <>
      {/* Third-Person Sculpted Realistic Player Character */}
      <group ref={avatarGroupRef} visible={cameraMode === 'tp'}>
        <RealisticHumanMesh
          suitColor="#0c4a6e"
          trouserColor="#1e293b"
          shirtColor="#f8fafc"
          tieColor="#f5d061"
          skinTone="#ecc8ac"
          hairColor="#18181b"
          hairStyle={1}
          showTie={false}
          hasReceipt={hasReceipt}
          animRef={humanAnimRef}
          seed={9.1}
        />
      </group>

      {/* First-Person Subtle Tactile Hands (Visible when interacting / looking down / holding E-Receipt!) */}
      <group ref={fpHandsRef} visible={cameraMode === 'fp'}>
        {/* Left Forearm + Watch + Hand */}
        <group position={[-0.26, -0.02, 0]} rotation={[0.45, 0.18, -0.15]}>
          <mesh>
            <capsuleGeometry args={[0.036, 0.18, 6, 10]} />
            <meshStandardMaterial color="#0c4a6e" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.018, 10]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.155, 0.01]} scale={[0.8, 1.1, 0.9]}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <meshStandardMaterial color="#ecc8ac" roughness={0.52} />
          </mesh>
        </group>
        {/* Right Forearm + Hand + Optional Glowing E-Receipt */}
        <group position={[0.26, -0.02, 0]} rotation={[0.45, -0.18, 0.15]}>
          <mesh>
            <capsuleGeometry args={[0.036, 0.18, 6, 10]} />
            <meshStandardMaterial color="#0c4a6e" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.155, 0.01]} scale={[0.8, 1.1, 0.9]}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <meshStandardMaterial color="#ecc8ac" roughness={0.52} />
          </mesh>
          {hasReceipt && (
            <mesh position={[-0.03, 0.24, -0.04]} rotation={[-0.4, -0.2, 0]}>
              <boxGeometry args={[0.14, 0.19, 0.01]} />
              <meshStandardMaterial color="#fef9c3" emissive="#f5d061" emissiveIntensity={0.85} />
            </mesh>
          )}
        </group>
      </group>
    </>
  );
}
