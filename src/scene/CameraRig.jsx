import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

export default function CameraRig({
  cameraGoal,
  cameraCommand,
  autoOrbit360 = false,
  onGoalReached,
  followVipCar,
  vipCarPosRef,
  followEmployee,
  followedEmpPosRef,
  sensitivity = 1,
}) {
  const controlsRef = useRef();
  const { camera } = useThree();
  const isTransitioning = useRef(false);
  const goalPos = useRef(new THREE.Vector3(0, 52, 86));
  const goalTarget = useRef(new THREE.Vector3(0, 2, -2));
  const keysPressed = useRef(new Set());

  // Keyboard free movement (WASD / Arrow keys)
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

  // Imperative 3D camera button actions: zoomIn, zoomOut, rotateStep (45 deg)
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
      offset.setLength(Math.min(195, dist * 1.32));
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

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.08);
    const controls = controlsRef.current;
    if (!controls) return;

    if (followVipCar && vipCarPosRef?.current) {
      const car = vipCarPosRef.current;
      const desiredCam = new THREE.Vector3(car.x + 14, car.y + 11, car.z + 18);
      camera.position.lerp(desiredCam, Math.min(1, dt * 3.5));
      controls.target.lerp(new THREE.Vector3(car.x, car.y + 1.5, car.z), Math.min(1, dt * 4.5));
      controls.update();
      return;
    }

    if (followEmployee && followedEmpPosRef?.current) {
      const empPos = followedEmpPosRef.current;
      const desiredCam = new THREE.Vector3(empPos.x + 5.5, empPos.y + 7.5, empPos.z + 10.0);
      camera.position.lerp(desiredCam, Math.min(1, dt * 3.5));
      controls.target.lerp(new THREE.Vector3(empPos.x, empPos.y + 1.3, empPos.z), Math.min(1, dt * 4.5));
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

    // Continuous smooth 360° orbit around target
    if (autoOrbit360) {
      const offset = camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.32);
      camera.position.copy(controls.target).add(offset);
    }

    if (keysPressed.current.size > 0) {
      const speed = 34 * dt * sensitivity;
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

      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(speed);
        camera.position.add(move);
        controls.target.add(move);
      }
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.75 * sensitivity}
      zoomSpeed={0.95 * sensitivity}
      panSpeed={0.85 * sensitivity}
      minDistance={6}
      maxDistance={220}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}
