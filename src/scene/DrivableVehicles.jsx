import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { voiceEngine } from '../services/voiceEngine';
import { ExoticSupercarMesh, ExoticSuperbikeMesh } from './SupercarModels';

// Initial parked fleet ready for immediate [F] drive around DUY QUANG BANK Open World!
export const INITIAL_DRIVABLE_VEHICLES = [
  {
    id: 'dq-vip-shuttle',
    name: 'Siêu Xe VIP • DQ Aventador Hypercar Carbon',
    kind: 'vip',
    plate: '30A-999.99',
    color: '#1b2c4a',
    accent: '#f5c542',
    rimColor: '#f0cc66',
    caliperColor: '#f59e0b',
    x: 13.5,
    z: 42.0,
    rotY: -Math.PI / 2, // parked neatly at VIP Portico facing main entrance
    maxSpeed: 32,
    accel: 19.0,
    length: 5.0,
    width: 2.15,
  },
  {
    id: 'dq-staff-sedan',
    name: 'Siêu Xe Thể Thao • DQ Ferrari GT Trắng Ngọc',
    kind: 'sedan',
    plate: '30A-888.88',
    color: '#f8fafc',
    accent: '#0ea5e9',
    rimColor: '#cbd5e1',
    caliperColor: '#ef4444',
    x: -13.5,
    z: 42.0,
    rotY: Math.PI / 2,
    maxSpeed: 30,
    accel: 18.0,
    length: 4.9,
    width: 2.1,
  },
  {
    id: 'dq-sport-moto',
    name: 'Siêu Mô Tô • DQ Panigale H2R SuperBike',
    kind: 'moto',
    plate: '29-DQ 686.86',
    color: '#0284c7',
    accent: '#f5d061',
    x: -8.6,
    z: 47.4,
    rotY: 0.4,
    maxSpeed: 34,
    accel: 22.0,
    length: 2.2,
    width: 0.9,
  },
];

// Vehicle world obstacles (prevent driving straight through bank, fountain, pools, café, mart, hotels)
const VEHICLE_OBSTACLES = [
  { minX: -48.2, maxX: 48.2, minZ: -40.2, maxZ: 39.2 }, // Main DUY QUANG BANK & front reflecting pools
  { minX: -9.8, maxX: 9.8, minZ: 44.8, maxZ: 64.2 },    // Central Musical Fountain
  { minX: 29.0, maxX: 49.0, minZ: 80.5, maxZ: 96.5 },   // DQ Coffee & Bistro
  { minX: -52.5, maxX: -31.5, minZ: 80.5, maxZ: 96.5 }, // Dubai Mart 24/7
  { minX: 70, maxX: 118, minZ: -92, maxZ: -44 },        // Burj Royal Hotel
  { minX: -118, maxX: -70, minZ: -90, maxZ: -40 },      // Grand Mall
  { minX: -102, maxX: -66, minZ: 6, maxZ: 34 },         // VIP Parking
  { minX: -102, maxX: -76, minZ: -44, maxZ: -4 },       // West Villas
  { minX: 76, maxX: 102, minZ: -44, maxZ: -4 },         // East Villas
  { minX: 74, maxX: 114, minZ: 24, maxZ: 92 },          // Fun Park & Entertainment
  { minX: 158, maxX: 206, minZ: -176, maxZ: -128 },     // Burj DQ Megatall Spire
  { minX: 162, maxX: 190, minZ: -38, maxZ: 36 },        // DQ Twin Financial Towers
  { minX: -202, maxX: -110, minZ: 129, maxZ: 175 },     // Dubai Marina Canal
  { minX: 128, maxX: 188, minZ: 118, maxZ: 178 },       // Dubai Opera Dome
];

function resolveVehicleCollision(currX, currZ, nextX, nextZ, radius = 1.6) {
  const cx = Math.max(-205, Math.min(205, nextX));
  const cz = Math.max(-175, Math.min(205, nextZ));

  const hits = (px, pz) => {
    for (let i = 0; i < VEHICLE_OBSTACLES.length; i++) {
      const b = VEHICLE_OBSTACLES[i];
      const kx = Math.max(b.minX, Math.min(px, b.maxX));
      const kz = Math.max(b.minZ, Math.min(pz, b.maxZ));
      const dx = px - kx;
      const dz = pz - kz;
      if (dx * dx + dz * dz < radius * radius) return true;
    }
    return false;
  };

  if (!hits(cx, cz)) return { x: cx, z: cz, hit: false };
  if (!hits(cx, currZ)) return { x: cx, z: currZ, hit: true };
  if (!hits(currX, cz)) return { x: currX, z: cz, hit: true };
  return { x: currX, z: currZ, hit: true };
}

function DrivableCarMesh({ spec, isNight, wheelSpinRef, steerAngleRef, brakingRef, headlightsOn }) {
  const isMoto = spec.kind === 'moto';
  const isVip = spec.kind === 'vip';
  const flRef = useRef();
  const frRef = useRef();
  const rlRef = useRef();
  const rrRef = useRef();
  const brakeMatRef = useRef();
  const headMatRef = useRef();

  useFrame(() => {
    const spin = wheelSpinRef.current;
    const steer = steerAngleRef.current;
    const braking = brakingRef.current;

    if (flRef.current) {
      flRef.current.rotation.y = steer;
      flRef.current.children[0].rotation.x = spin;
    }
    if (frRef.current) {
      frRef.current.rotation.y = steer;
      frRef.current.children[0].rotation.x = spin;
    }
    if (rlRef.current) rlRef.current.rotation.x = spin;
    if (rrRef.current) rrRef.current.rotation.x = spin;

    if (brakeMatRef.current) {
      brakeMatRef.current.emissiveIntensity = braking ? 3.8 : isNight ? 1.4 : 0.45;
    }
    if (headMatRef.current) {
      headMatRef.current.emissiveIntensity = headlightsOn || isNight ? 3.2 : 0.65;
    }
  });

  if (isMoto) {
    return (
      <ExoticSuperbikeMesh
        color={spec.color}
        accent={spec.accent}
        isNight={isNight}
        headlightsOn={headlightsOn}
        flRef={flRef}
        rlRef={rlRef}
        headMatRef={headMatRef}
        brakeMatRef={brakeMatRef}
      />
    );
  }

  return (
    <ExoticSupercarMesh
      color={spec.color}
      accent={spec.accent}
      rimColor={spec.rimColor || '#e2e8f0'}
      caliperColor={spec.caliperColor || '#f59e0b'}
      isNight={isNight}
      headlightsOn={headlightsOn}
      castHeadlightBeam={true}
      hasGtWing={true}
      isVip={isVip}
      flRef={flRef}
      frRef={frRef}
      rlRef={rlRef}
      rrRef={rrRef}
      headMatRef={headMatRef}
      brakeMatRef={brakeMatRef}
    />
  );
}

function SingleDrivableVehicle({
  spec,
  isDriven,
  cameraMode,
  isNight,
  modalOpen,
  vehiclesPosRef,
  playerStateRef,
  mobileInputRef,
  onSpeedChange,
}) {
  const grpRef = useRef();
  const { camera } = useThree();
  const posRef = useRef(new THREE.Vector3(spec.x, 0.14, spec.z));
  const rotYRef = useRef(spec.rotY);
  const speedRef = useRef(0);
  const wheelSpinRef = useRef(0);
  const steerAngleRef = useRef(0);
  const brakingRef = useRef(false);
  const headlightsRef = useRef(true);
  const keysRef = useRef(new Set());
  const smoothCamPos = useRef(new THREE.Vector3(spec.x, 4, spec.z + 8));
  const smoothLook = useRef(new THREE.Vector3(spec.x, 1.4, spec.z));
  const speedReportTimer = useRef(0);

  // Publish initial parked coordinates into shared vehiclesPosRef for [F] proximity & Mini-Map!
  useEffect(() => {
    if (vehiclesPosRef?.current) {
      vehiclesPosRef.current[spec.id] = {
        ...spec,
        x: posRef.current.x,
        z: posRef.current.z,
        rotY: rotYRef.current,
        speedKmh: 0,
      };
    }
  }, [spec, vehiclesPosRef]);

  useEffect(() => {
    if (!isDriven) {
      keysRef.current.clear();
      return;
    }
    const onDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (e.code === 'KeyH' && !e.repeat) {
        voiceEngine.playHorn();
        return;
      }
      if (e.code === 'KeyL' && !e.repeat) {
        headlightsRef.current = !headlightsRef.current;
        voiceEngine.playInteractPop();
        return;
      }
      keysRef.current.add(e.code);
    };
    const onUp = (e) => keysRef.current.delete(e.code);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [isDriven]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.08);
    if (!grpRef.current) return;

    if (isDriven && !modalOpen) {
      const mob = mobileInputRef?.current;
      let throttle = 0;
      let steerIn = 0;
      if (keysRef.current.has('KeyW') || keysRef.current.has('ArrowUp')) throttle += 1;
      if (keysRef.current.has('KeyS') || keysRef.current.has('ArrowDown')) throttle -= 1;
      if (keysRef.current.has('KeyA') || keysRef.current.has('ArrowLeft')) steerIn += 1;
      if (keysRef.current.has('KeyD') || keysRef.current.has('ArrowRight')) steerIn -= 1;
      if (mob) {
        throttle += mob.moveY || 0;
        steerIn -= mob.moveX || 0;
      }
      const handbrake = keysRef.current.has('Space');

      brakingRef.current = handbrake || (throttle < -0.1 && speedRef.current > 0.5);

      if (handbrake) {
        speedRef.current = THREE.MathUtils.lerp(speedRef.current, 0, Math.min(1, dt * 6.5));
      } else if (throttle > 0.08) {
        speedRef.current = Math.min(spec.maxSpeed, speedRef.current + spec.accel * throttle * dt);
      } else if (throttle < -0.08) {
        const decel = speedRef.current > 0 ? spec.accel * 1.9 : spec.accel * 0.8;
        speedRef.current = Math.max(-7.5, speedRef.current + decel * throttle * dt);
      } else {
        // Natural rolling friction
        speedRef.current = THREE.MathUtils.lerp(speedRef.current, 0, Math.min(1, dt * 1.8));
        if (Math.abs(speedRef.current) < 0.08) speedRef.current = 0;
      }

      const targetSteer = Math.max(-1, Math.min(1, steerIn)) * 0.44;
      steerAngleRef.current = THREE.MathUtils.lerp(steerAngleRef.current, targetSteer, Math.min(1, dt * 9));

      // Ackermann-inspired turning proportional to speed
      if (Math.abs(speedRef.current) > 0.25) {
        const dirSign = speedRef.current >= 0 ? 1 : -1;
        const turnRate = 1.85 * (1 - Math.min(0.45, Math.abs(speedRef.current) / 45));
        rotYRef.current += steerAngleRef.current * turnRate * dirSign * dt * Math.min(1.4, Math.abs(speedRef.current) / 3.5);
      }

      const sinR = Math.sin(rotYRef.current);
      const cosR = Math.cos(rotYRef.current);
      const nextX = posRef.current.x + sinR * speedRef.current * dt;
      const nextZ = posRef.current.z + cosR * speedRef.current * dt;

      const resolved = resolveVehicleCollision(
        posRef.current.x,
        posRef.current.z,
        nextX,
        nextZ,
        spec.kind === 'moto' ? 0.95 : 1.75
      );
      if (resolved.hit) {
        speedRef.current *= 0.35;
      }
      posRef.current.x = resolved.x;
      posRef.current.z = resolved.z;

      // Wheel rotation synced to actual ground speed
      wheelSpinRef.current += (speedRef.current * dt) / 0.36;

      // Sync player position with vehicle for Mini-Map & NPC avoidance
      if (playerStateRef) {
        playerStateRef.current = {
          x: posRef.current.x,
          y: 0.14,
          z: posRef.current.z,
          yaw: rotYRef.current + Math.PI,
          isMoving: Math.abs(speedRef.current) > 0.2,
          isDriving: true,
          speedKmh: Math.round(Math.abs(speedRef.current) * 3.6),
        };
      }

      // Dynamic GTA-5 Speed-Responsive Chase Camera (Third Person OR Cockpit First Person!)
      if (cameraMode === 'tp' || cameraMode === 'fp') {
        const speedRatio = Math.min(1, Math.abs(speedRef.current) / spec.maxSpeed);
        if (cameraMode === 'fp') {
          // Driver cockpit / hood view
          camera.position.set(
            posRef.current.x + sinR * 0.25,
            posRef.current.y + (spec.kind === 'moto' ? 1.48 : 1.38),
            posRef.current.z + cosR * 0.25
          );
          camera.lookAt(
            posRef.current.x + sinR * 18,
            posRef.current.y + 1.25,
            posRef.current.z + cosR * 18
          );
        } else {
          // Smooth speed-responsive Third-Person Chase Cam (frames entire rear diffuser, exhausts & GT wing cleanly above HUD!)
          const chaseDist = (spec.kind === 'moto' ? 5.8 : 8.9) + speedRatio * 2.5;
          const chaseH = (spec.kind === 'moto' ? 2.45 : 3.15) + speedRatio * 0.55;
          const desiredCam = new THREE.Vector3(
            posRef.current.x - sinR * chaseDist,
            posRef.current.y + chaseH,
            posRef.current.z - cosR * chaseDist
          );
          const desiredLook = new THREE.Vector3(
            posRef.current.x + sinR * 5.2,
            posRef.current.y + 0.92,
            posRef.current.z + cosR * 5.2
          );
          smoothCamPos.current.lerp(desiredCam, Math.min(1, dt * 6.5));
          smoothLook.current.lerp(desiredLook, Math.min(1, dt * 9.0));
          camera.position.copy(smoothCamPos.current);
          camera.lookAt(smoothLook.current);
        }
        if (camera.isPerspectiveCamera) {
          const targetFov = 45 + speedRatio * 12;
          camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 4));
          camera.updateProjectionMatrix();
        }
      }

      speedReportTimer.current += dt;
      if (speedReportTimer.current >= 0.14) {
        speedReportTimer.current = 0;
        onSpeedChange && onSpeedChange(Math.round(Math.abs(speedRef.current) * 3.6));
      }
    } else {
      // Gently coast to stop if exited while moving
      if (Math.abs(speedRef.current) > 0.05) {
        speedRef.current = THREE.MathUtils.lerp(speedRef.current, 0, Math.min(1, dt * 4.5));
        brakingRef.current = true;
      } else {
        speedRef.current = 0;
        brakingRef.current = false;
      }
    }

    grpRef.current.position.copy(posRef.current);
    grpRef.current.rotation.y = rotYRef.current;

    if (vehiclesPosRef?.current) {
      vehiclesPosRef.current[spec.id] = {
        ...spec,
        x: posRef.current.x,
        z: posRef.current.z,
        rotY: rotYRef.current,
        speedKmh: Math.round(Math.abs(speedRef.current) * 3.6),
      };
    }
  });

  return (
    <group ref={grpRef} position={[spec.x, 0.14, spec.z]} rotation={[0, spec.rotY, 0]}>
      <DrivableCarMesh
        spec={spec}
        isNight={isNight}
        wheelSpinRef={wheelSpinRef}
        steerAngleRef={steerAngleRef}
        brakingRef={brakingRef}
        headlightsOn={headlightsRef.current}
      />
    </group>
  );
}

export default function DrivableVehicles({
  drivingVehicleId,
  cameraMode,
  isNight,
  modalOpen,
  vehiclesPosRef,
  playerStateRef,
  mobileInputRef,
  onSpeedChange,
}) {
  return (
    <group>
      {INITIAL_DRIVABLE_VEHICLES.map((v) => (
        <SingleDrivableVehicle
          key={v.id}
          spec={v}
          isDriven={drivingVehicleId === v.id}
          cameraMode={cameraMode}
          isNight={isNight}
          modalOpen={modalOpen}
          vehiclesPosRef={vehiclesPosRef}
          playerStateRef={playerStateRef}
          mobileInputRef={mobileInputRef}
          onSpeedChange={onSpeedChange}
        />
      ))}
    </group>
  );
}
