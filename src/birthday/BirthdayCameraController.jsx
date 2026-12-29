import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// 9 Named Cinematic Camera Presets (Section 7)
export const BIRTHDAY_CAMERA_PRESETS = {
  'bank-overview': {
    id: 'bank-overview',
    label: 'Toàn cảnh ngân hàng',
    pos: [0, 16.5, 28.5],
    target: [0, 2.2, -2.5],
    panAmp: 1.8,
    panSpeed: 0.16,
  },
  stage: {
    id: 'stage',
    label: 'Sân khấu chính',
    pos: [0, 5.2, 12.2],
    target: [0, 3.0, -4.5],
    panAmp: 2.2,
    panSpeed: 0.2,
  },
  director: {
    id: 'director',
    label: 'Giám đốc Nguyễn Xuân Quang',
    pos: [-6.0, 2.85, 3.2],
    target: [-3.3, 1.95, -3.6],
    panAmp: 0.55,
    panSpeed: 0.25,
  },
  deputy: {
    id: 'deputy',
    label: 'Phó GĐ Phạm Minh Duy',
    pos: [6.0, 2.85, 3.2],
    target: [3.3, 1.95, -3.6],
    panAmp: 0.55,
    panSpeed: 0.25,
  },
  honorary: {
    id: 'honorary',
    label: 'Bảng Vinh Danh',
    pos: [-8.6, 3.05, 3.4],
    target: [-12.6, 2.35, -2.5],
    panAmp: 0.5,
    panSpeed: 0.22,
  },
  mu: {
    id: 'mu',
    label: 'Manchester United 3D',
    pos: [8.0, 3.55, 4.4],
    target: [12.8, 1.8, -2.5],
    panAmp: 1.0,
    panSpeed: 0.28,
  },
  cake: {
    id: 'cake',
    label: 'Bánh Sinh Nhật 3D',
    pos: [0.35, 3.1, 2.55],
    target: [0, 2.15, -2.0],
    panAmp: 1.15,
    panSpeed: 0.26,
  },
  staff: {
    id: 'staff',
    label: '30 Nhân Viên AI',
    pos: [0, 4.8, 18.2],
    target: [0, 1.65, 7.2],
    panAmp: 2.4,
    panSpeed: 0.18,
  },
  finale: {
    id: 'finale',
    label: 'Toàn cảnh Kết thúc',
    pos: [0, 8.8, 19.6],
    target: [0, 3.2, -3.5],
    panAmp: 3.6,
    panSpeed: 0.22,
  },
};

export const BIRTHDAY_CAMERA_LIST = Object.values(BIRTHDAY_CAMERA_PRESETS);

/**
 * Smooth Cinematic Camera Controller for Birthday Gala
 * - cameraControlMode: 'auto' (cinematic pan/zoom per script preset) | 'free' (OrbitControls) | 'orbit360'
 */
export default function BirthdayCameraController({
  presetId = 'stage',
  cameraControlMode = 'auto', // 'auto' | 'free' | 'orbit360'
  focusPoint = null, // optional [x, y, z] override when zooming to active wishing employee!
  presetNonce = 0,
}) {
  const { camera } = useThree();
  const controlsRef = useRef();
  const desiredPosRef = useRef(new THREE.Vector3(0, 5.2, 12.2));
  const desiredTargetRef = useRef(new THREE.Vector3(0, 3.0, -4.5));
  const freeFlyActiveRef = useRef(false);

  // When user clicks a camera preset while in free mode, fly smoothly once then release control!
  useEffect(() => {
    const p = BIRTHDAY_CAMERA_PRESETS[presetId] || BIRTHDAY_CAMERA_PRESETS.stage;
    desiredPosRef.current.set(...p.pos);
    desiredTargetRef.current.set(...p.target);
    if (cameraControlMode === 'free') {
      freeFlyActiveRef.current = true;
    }
  }, [presetId, presetNonce, cameraControlMode]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.08);
    const t = clock.getElapsedTime();
    const controls = controlsRef.current;

    if (cameraControlMode === 'orbit360') {
      const radius = 16.5;
      const angle = t * 0.22;
      const tx = Math.sin(angle) * radius;
      const tz = Math.cos(angle) * radius + 1.5;
      const ty = 6.2 + Math.sin(t * 0.35) * 1.4;
      camera.position.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * 3.2));
      if (controls) {
        controls.target.lerp(new THREE.Vector3(0, 2.4, -2.5), Math.min(1, dt * 4));
        controls.update();
      } else {
        camera.lookAt(0, 2.4, -2.5);
      }
      return;
    }

    if (cameraControlMode === 'free') {
      if (freeFlyActiveRef.current && controls) {
        camera.position.lerp(desiredPosRef.current, Math.min(1, dt * 4.2));
        controls.target.lerp(desiredTargetRef.current, Math.min(1, dt * 4.8));
        controls.update();
        if (camera.position.distanceTo(desiredPosRef.current) < 0.25) {
          freeFlyActiveRef.current = false;
        }
      }
      return;
    }

    // AUTO CINEMATIC MODE: smooth dolly, gentle orbital pan & optional speaker focus zoom!
    const preset = BIRTHDAY_CAMERA_PRESETS[presetId] || BIRTHDAY_CAMERA_PRESETS.stage;
    let basePos = new THREE.Vector3(...preset.pos);
    let baseTarget = new THREE.Vector3(...preset.target);

    if (focusPoint && presetId === 'staff') {
      const [fx, fy, fz] = focusPoint;
      baseTarget.set(fx, fy + 1.45, fz);
      basePos.set(fx * 0.55, 2.75, fz + 4.4);
    }

    const panX = Math.sin(t * preset.panSpeed) * preset.panAmp;
    const zoomZ = Math.cos(t * preset.panSpeed * 0.7) * (preset.panAmp * 0.32);
    const goalPos = new THREE.Vector3(basePos.x + panX, basePos.y + Math.sin(t * 0.35) * 0.22, basePos.z + zoomZ);

    camera.position.lerp(goalPos, Math.min(1, dt * 2.6));
    if (controls) {
      controls.target.lerp(baseTarget, Math.min(1, dt * 3.2));
      controls.update();
    } else {
      camera.lookAt(baseTarget);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={cameraControlMode === 'free'}
      enableDamping
      dampingFactor={0.08}
      minDistance={3.0}
      maxDistance={42.0}
      maxPolarAngle={Math.PI * 0.48}
      onStart={() => {
        freeFlyActiveRef.current = false;
      }}
    />
  );
}
