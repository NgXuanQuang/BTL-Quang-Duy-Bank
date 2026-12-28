import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { CCTV_CAMERAS } from './worldColliders';

export default function CameraRig({
  enabled = true,
  cameraMode = 'free', // 'free' | 'cinematic' | 'cctv' | 'meeting' | 'overview'
  activeCctvIndex = 0,
  cameraGoal,
  cameraCommand,
  autoOrbit360 = false,
  onGoalReached,
  followVipCar,
  vipCarPosRef,
  followEmployee,
  followedEmpPosRef,
  followSimThirdPerson = false,
  simActorPosRef,
  cameraLiveRef,
  sensitivity = 1,
}) {
  const controlsRef = useRef();
  const { camera } = useThree();
  const isTransitioning = useRef(false);
  const goalPos = useRef(new THREE.Vector3(0, 38, 114));
  const goalTarget = useRef(new THREE.Vector3(0, 14, 2));
  const keysPressed = useRef(new Set());

  // Free Camera keyboard movement (WASD + Arrows + Q/E vertical altitude fly!)
  useEffect(() => {
    const onDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      keysPressed.current.add(e.code);
    };
    const onUp = (e) => {
      keysPressed.current.delete(e.code);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useEffect(() => {
    if (!cameraGoal) return;
    goalPos.current.set(...cameraGoal.pos);
    goalTarget.current.set(...cameraGoal.target);
    isTransitioning.current = true;
  }, [cameraGoal]);

  useEffect(() => {
    if (!cameraCommand || !controlsRef.current) return;
    const ctrl = controlsRef.current;
    const offset = camera.position.clone().sub(ctrl.target);

    if (cameraCommand.action === 'zoomIn') {
      const dist = offset.length();
      offset.setLength(Math.max(8, dist * 0.74));
      goalPos.current.copy(ctrl.target).add(offset);
      goalTarget.current.copy(ctrl.target);
      isTransitioning.current = true;
    } else if (cameraCommand.action === 'zoomOut') {
      const dist = offset.length();
      offset.setLength(Math.min(205, dist * 1.32));
      goalPos.current.copy(ctrl.target).add(offset);
      goalTarget.current.copy(ctrl.target);
      isTransitioning.current = true;
    } else if (cameraCommand.action === 'rotateStep') {
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4);
      goalPos.current.copy(ctrl.target).add(offset);
      goalTarget.current.copy(ctrl.target);
      isTransitioning.current = true;
    }
  }, [cameraCommand, camera]);

  useFrame(({ clock }, delta) => {
    if (!enabled) return;
    const dt = Math.min(delta, 0.08);
    const t = clock.getElapsedTime();
    const controls = controlsRef.current;
    if (!controls) return;

    // Reset FOV smoothly when outside high-speed driving
    if (camera.isPerspectiveCamera && Math.abs(camera.fov - 44) > 0.2) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, 44, Math.min(1, dt * 4));
      camera.updateProjectionMatrix();
    }

    // Publish live camera coordinates so Free Camera "Save Bookmark" captures exact angle!
    if (cameraLiveRef) {
      cameraLiveRef.current = {
        pos: [
          Number(camera.position.x.toFixed(1)),
          Number(camera.position.y.toFixed(1)),
          Number(camera.position.z.toFixed(1)),
        ],
        target: [
          Number(controls.target.x.toFixed(1)),
          Number(controls.target.y.toFixed(1)),
          Number(controls.target.z.toFixed(1)),
        ],
      };
    }

    // MODE E: SECURITY CCTV CAMERA FEED (slow realistic pan sweep across selected bank zone!)
    if (cameraMode === 'cctv') {
      const feed = CCTV_CAMERAS[activeCctvIndex % CCTV_CAMERAS.length] || CCTV_CAMERAS[0];
      const desiredPos = new THREE.Vector3(...feed.pos);
      const panOffset = Math.sin(t * 0.45) * 3.8;
      const desiredTarget = new THREE.Vector3(feed.target[0] + panOffset, feed.target[1], feed.target[2]);
      camera.position.lerp(desiredPos, Math.min(1, dt * 5.5));
      controls.target.lerp(desiredTarget, Math.min(1, dt * 5.5));
      controls.update();
      return;
    }

    // MODE D: CINEMATIC CAMERA (smooth automated architectural orbit & elevation sweep around DQ BANK!)
    if (cameraMode === 'cinematic') {
      const ang = t * 0.16;
      const rad = 88 + Math.sin(t * 0.25) * 18;
      const height = 32 + Math.sin(t * 0.35) * 14;
      const desiredPos = new THREE.Vector3(Math.sin(ang) * rad, height, Math.cos(ang) * rad + 8);
      const desiredTarget = new THREE.Vector3(0, 10 + Math.sin(t * 0.2) * 4, 4);
      camera.position.lerp(desiredPos, Math.min(1, dt * 2.2));
      controls.target.lerp(desiredTarget, Math.min(1, dt * 3.0));
      controls.update();
      return;
    }

    if (followVipCar && vipCarPosRef?.current) {
      const car = vipCarPosRef.current;
      const desiredCam = new THREE.Vector3(car.x + 14, car.y + 11, car.z + 18);
      camera.position.lerp(desiredCam, Math.min(1, dt * 3.5));
      controls.target.lerp(new THREE.Vector3(car.x, car.y + 1.5, car.z), Math.min(1, dt * 4.5));
      controls.update();
      return;
    }

    if (followSimThirdPerson && simActorPosRef?.current?.active) {
      const actor = simActorPosRef.current;
      const rot = actor.rotY || 0;
      const backX = actor.x - Math.sin(rot) * 4.5 + Math.cos(rot) * 0.65;
      const backZ = actor.z - Math.cos(rot) * 4.5 - Math.sin(rot) * 0.65;
      const desiredCam = new THREE.Vector3(backX, actor.y + 2.45, backZ);
      const lookTarget = new THREE.Vector3(
        actor.x + Math.sin(rot) * 2.8,
        actor.y + 1.45,
        actor.z + Math.cos(rot) * 2.8
      );
      camera.position.lerp(desiredCam, Math.min(1, dt * 4.2));
      controls.target.lerp(lookTarget, Math.min(1, dt * 5.2));
      controls.update();
      return;
    }

    if (followEmployee && followedEmpPosRef?.current) {
      const empPos = followedEmpPosRef.current;
      const rot = empPos.rotY || 0;
      const desiredCam = new THREE.Vector3(
        empPos.x - Math.sin(rot) * 4.2 + 1.2,
        empPos.y + 2.6,
        empPos.z - Math.cos(rot) * 4.2 + 1.2
      );
      camera.position.lerp(desiredCam, Math.min(1, dt * 4.0));
      controls.target.lerp(new THREE.Vector3(empPos.x, empPos.y + 1.35, empPos.z), Math.min(1, dt * 5.0));
      controls.update();
      return;
    }

    if (isTransitioning.current) {
      const alpha = Math.min(1, dt * 4.0);
      camera.position.lerp(goalPos.current, alpha);
      controls.target.lerp(goalTarget.current, alpha);
      if (
        camera.position.distanceTo(goalPos.current) < 0.35 &&
        controls.target.distanceTo(goalTarget.current) < 0.35
      ) {
        isTransitioning.current = false;
        if (onGoalReached) onGoalReached();
      }
      controls.update();
      return;
    }

    if (autoOrbit360) {
      const offset = camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.32);
      camera.position.copy(controls.target).add(offset);
    }

    if (keysPressed.current.size > 0) {
      const speed = 36 * dt * sensitivity;
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

      const move = new THREE.Vector3();
      if (keysPressed.current.has('KeyW') || keysPressed.current.has('ArrowUp')) move.add(forward);
      if (keysPressed.current.has('KeyS') || keysPressed.current.has('ArrowDown')) move.sub(forward);
      if (keysPressed.current.has('KeyD') || keysPressed.current.has('ArrowRight')) move.add(right);
      if (keysPressed.current.has('KeyA') || keysPressed.current.has('ArrowLeft')) move.sub(right);
      if (keysPressed.current.has('KeyE')) move.y += 0.7;
      if (keysPressed.current.has('KeyQ')) move.y -= 0.7;

      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(speed);
        camera.position.add(move);
        camera.position.y = Math.max(2.2, Math.min(145, camera.position.y));
        controls.target.add(new THREE.Vector3(move.x, move.y * 0.5, move.z));
      }
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={enabled && cameraMode !== 'cctv' && cameraMode !== 'cinematic'}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.75 * sensitivity}
      zoomSpeed={0.95 * sensitivity}
      panSpeed={0.85 * sensitivity}
      minDistance={6}
      maxDistance={230}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}
