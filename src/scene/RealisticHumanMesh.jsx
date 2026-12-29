import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Lifelike Articulated Multi-Joint 3D Human Character Rig
 * - Full two-bone limbs: Hip -> Thigh -> Knee -> Shin -> Foot, Shoulder -> UpperArm -> Elbow -> Forearm -> Hand
 * - Pelvis bounce, hip sway, spinal counter-twist, breathing, head stabilization & expressive gestures
 * - Supports poses: 'idle' | 'walk' | 'sprint' | 'sit-type' | 'sit-wait' | 'sit-speak' | 'speak' | 'wave'
 */
export default function RealisticHumanMesh({
  suitColor = '#1b2b44',
  trouserColor = '#151d2b',
  shirtColor = '#f8fafc',
  tieColor = '#d4af37',
  skinTone = '#e8c3a5',
  hairColor = '#18181b',
  hairStyle = 0, // 0: executive part, 1: modern textured crop, 2: swept back, 3: layered medium
  hasGlasses = false,
  isExecutive = false,
  showTie = true,
  hasReceipt = false,
  hasBriefcase = false,
  // Live animation state (can be driven by props OR external ref for 60fps player motion)
  pose = 'idle',
  animRef = null, // optional ref: { pose, walkPhase, speedFactor }
  seed = 0,
}) {
  const pelvisRef = useRef();
  const spineRef = useRef();
  const neckRef = useRef();
  const headRef = useRef();

  const lHipRef = useRef();
  const lKneeRef = useRef();
  const lFootRef = useRef();
  const rHipRef = useRef();
  const rKneeRef = useRef();
  const rFootRef = useRef();

  const lShoulderRef = useRef();
  const lElbowRef = useRef();
  const rShoulderRef = useRef();
  const rElbowRef = useRef();
  const lEyeRef = useRef();
  const rEyeRef = useRef();
  const mouthRef = useRef();

  const internalPhaseRef = useRef(seed * 1.7);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.08);
    const t = clock.getElapsedTime();
    const lerpRate = Math.min(1, dt * 11);

    const activePose = animRef?.current?.pose || pose;
    const isMoving = activePose === 'walk' || activePose === 'sprint';
    const isSprint = activePose === 'sprint';
    const isSitType = activePose === 'sit-type';
    const isSitWait = activePose === 'sit-wait';
    const isSitSpeak = activePose === 'sit-speak';
    const isSeated = isSitType || isSitWait || isSitSpeak;
    const isSpeaking = activePose === 'speak';
    const isWaving = activePose === 'wave';

    if (animRef?.current && typeof animRef.current.walkPhase === 'number') {
      internalPhaseRef.current = animRef.current.walkPhase;
    } else if (isMoving) {
      internalPhaseRef.current += dt * (isSprint ? 12.5 : 8.4);
    }

    const phase = internalPhaseRef.current;
    const breathe = Math.sin(t * 2.1 + seed) * 0.015;

    // Target joint angles
    let pelvisY = 0.88;
    let pelvisZRot = 0;
    let pelvisX = 0;
    let spineX = 0;
    let spineY = 0;
    let headX = 0;
    let headY = 0;
    let headZ = 0;

    let lHipX = 0;
    let rHipX = 0;
    let lKneeX = 0.05;
    let rKneeX = 0.05;
    let lFootX = 0;
    let rFootX = 0;

    let lShX = 0.04;
    let lShZ = 0.08;
    let lElbX = -0.18;
    let rShX = 0.04;
    let rShZ = -0.08;
    let rElbX = -0.18;

    if (isMoving) {
      const stride = isSprint ? 0.78 : 0.52;
      const kneeLift = isSprint ? 1.25 : 0.88;
      const armAmp = isSprint ? 0.82 : 0.46;

      // Double-frequency vertical gait bounce & natural lateral weight shift
      pelvisY = 0.87 + Math.abs(Math.sin(phase)) * (isSprint ? 0.065 : 0.038);
      pelvisZRot = Math.sin(phase) * (isSprint ? 0.055 : 0.032);
      pelvisX = Math.sin(phase) * 0.022;

      // Natural counter-rotation of upper spine & slight athletic forward lean
      spineX = isSprint ? 0.19 : 0.055;
      spineY = -Math.sin(phase) * (isSprint ? 0.18 : 0.11);

      // Left leg biomechanics: thigh swing + realistic swing-phase knee flexion + ankle roll
      lHipX = Math.sin(phase) * stride;
      lKneeX = Math.max(0.06, Math.sin(phase - 0.85) * kneeLift + 0.14);
      lFootX = Math.cos(phase) * 0.18;

      // Right leg opposite phase
      rHipX = Math.sin(phase + Math.PI) * stride;
      rKneeX = Math.max(0.06, Math.sin(phase + Math.PI - 0.85) * kneeLift + 0.14);
      rFootX = Math.cos(phase + Math.PI) * 0.18;

      // Counter-swinging arms with natural bent elbows
      lShX = Math.sin(phase + Math.PI) * armAmp;
      lElbX = isSprint ? -1.35 : -0.28 - Math.max(0, -Math.sin(phase + Math.PI)) * 0.32;
      lShZ = 0.09;

      rShX = hasReceipt ? -0.45 : Math.sin(phase) * armAmp;
      rElbX = hasReceipt ? -0.82 : isSprint ? -1.35 : -0.28 - Math.max(0, -Math.sin(phase)) * 0.32;
      rShZ = -0.09;

      // Stabilize head cleanly forward
      headX = -spineX * 0.65;
      headY = -spineY * 0.55;
    } else if (isSitType) {
      // Seated at computer desk: horizontal thighs, knees bent 85 deg straight down to floor!
      pelvisY = 0.54;
      spineX = 0.08 + breathe * 0.6;
      spineY = Math.sin(t * 0.65 + seed) * 0.04;

      lHipX = -1.46;
      rHipX = -1.46;
      lKneeX = 1.46;
      rKneeX = 1.46;
      lFootX = 0;
      rFootX = 0;

      // Realistic alternating keyboard typing & mouse movement
      const typeL = Math.sin(t * 8.5 + seed) * 0.06;
      const typeR = Math.cos(t * 8.5 + seed * 1.3) * 0.06;
      lShX = -0.42 + typeL;
      lShZ = 0.12;
      lElbX = -1.16 + typeL * 1.4;

      rShX = -0.44 + typeR;
      rShZ = -0.14;
      rElbX = -1.14 + typeR * 1.4;

      // Subtle natural monitor scan & occasional glance
      headX = 0.1 + Math.sin(t * 1.1 + seed) * 0.04;
      headY = Math.sin(t * 0.8 + seed) * 0.14;
    } else if (isSitWait) {
      // Relaxed seated customer posture on waiting sofa
      pelvisY = 0.52;
      spineX = -0.07 + breathe * 0.5;
      lHipX = -1.42;
      rHipX = -1.42;
      lKneeX = 1.38;
      rKneeX = 1.38;

      lShX = -0.24;
      lShZ = 0.14;
      lElbX = -0.88;
      rShX = hasReceipt ? -0.48 : -0.24;
      rShZ = -0.14;
      rElbX = hasReceipt ? -1.05 : -0.88;

      headY = Math.sin(t * 0.55 + seed) * 0.24;
      headX = Math.sin(t * 0.4 + seed) * 0.04;
    } else if (isSitSpeak) {
      // Seated in meeting chair while actively speaking with expressive hand gestures & head nods
      pelvisY = 0.54;
      spineX = 0.06 + Math.sin(t * 2.2) * 0.025;
      spineY = Math.sin(t * 1.4 + seed) * 0.08;

      lHipX = -1.46;
      rHipX = -1.46;
      lKneeX = 1.46;
      rKneeX = 1.46;
      lFootX = 0;
      rFootX = 0;

      rShX = -0.62 + Math.sin(t * 4.5) * 0.2;
      rShZ = -0.18 - Math.sin(t * 3.1) * 0.1;
      rElbX = -1.08 + Math.cos(t * 5.0) * 0.24;

      lShX = -0.38 + Math.cos(t * 3.6) * 0.14;
      lShZ = 0.16 + Math.cos(t * 2.6) * 0.08;
      lElbX = -0.88 + Math.sin(t * 3.9) * 0.18;

      headX = Math.sin(t * 3.2) * 0.07;
      headY = Math.sin(t * 1.8) * 0.16;
      headZ = Math.sin(t * 1.5) * 0.04;
    } else if (isSpeaking) {
      // Expressive standing conversation / presenting with realistic hand gestures & head nods
      pelvisY = 0.88 + breathe * 0.3;
      spineX = 0.03 + Math.sin(t * 2.2) * 0.025;
      spineY = Math.sin(t * 1.4 + seed) * 0.08;

      rShX = -0.58 + Math.sin(t * 4.6) * 0.22;
      rShZ = -0.18 - Math.sin(t * 3.1) * 0.12;
      rElbX = -1.05 + Math.cos(t * 5.2) * 0.26;

      lShX = -0.34 + Math.cos(t * 3.8) * 0.16;
      lShZ = 0.15 + Math.cos(t * 2.6) * 0.08;
      lElbX = -0.82 + Math.sin(t * 4.1) * 0.2;

      headX = Math.sin(t * 3.4) * 0.08;
      headY = Math.sin(t * 1.9) * 0.18;
      headZ = Math.sin(t * 1.5) * 0.05;
    } else if (isWaving) {
      // Warm welcoming wave / accepting task
      pelvisY = 0.88;
      spineX = 0.04;
      spineY = -0.06;

      rShX = -0.45;
      rShZ = -2.35 + Math.sin(t * 8.5) * 0.24;
      rElbX = -0.75 + Math.sin(t * 8.5) * 0.22;

      lShX = 0.06;
      lShZ = 0.1;
      lElbX = -0.24;

      headX = -0.04 + Math.sin(t * 3.5) * 0.05;
      headY = Math.sin(t * 2.2) * 0.12;
    } else {
      // Natural standing idle with breathing & subtle weight shift
      pelvisY = 0.88 + breathe * 0.35;
      pelvisX = Math.sin(t * 0.7 + seed) * 0.014;
      spineX = breathe;
      spineY = Math.sin(t * 0.55 + seed) * 0.04;

      lShX = 0.04 + breathe;
      lShZ = 0.09;
      lElbX = -0.2;

      rShX = hasReceipt ? -0.45 : 0.04 - breathe;
      rShZ = -0.09;
      rElbX = hasReceipt ? -0.88 : -0.2;

      headY = Math.sin(t * 0.68 + seed) * 0.15;
      headX = Math.sin(t * 0.42 + seed) * 0.03;
    }

    // Smoothly interpolate every joint
    if (pelvisRef.current) {
      pelvisRef.current.position.y = THREE.MathUtils.lerp(pelvisRef.current.position.y, pelvisY, lerpRate);
      pelvisRef.current.position.x = THREE.MathUtils.lerp(pelvisRef.current.position.x, pelvisX, lerpRate);
      pelvisRef.current.rotation.z = THREE.MathUtils.lerp(pelvisRef.current.rotation.z, pelvisZRot, lerpRate);
    }
    if (spineRef.current) {
      spineRef.current.rotation.x = THREE.MathUtils.lerp(spineRef.current.rotation.x, spineX, lerpRate);
      spineRef.current.rotation.y = THREE.MathUtils.lerp(spineRef.current.rotation.y, spineY, lerpRate);
    }
    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, headX, lerpRate);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, headY, lerpRate);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, headZ, lerpRate);
    }

    if (lHipRef.current) lHipRef.current.rotation.x = THREE.MathUtils.lerp(lHipRef.current.rotation.x, lHipX, lerpRate);
    if (rHipRef.current) rHipRef.current.rotation.x = THREE.MathUtils.lerp(rHipRef.current.rotation.x, rHipX, lerpRate);
    if (lKneeRef.current) lKneeRef.current.rotation.x = THREE.MathUtils.lerp(lKneeRef.current.rotation.x, lKneeX, lerpRate);
    if (rKneeRef.current) rKneeRef.current.rotation.x = THREE.MathUtils.lerp(rKneeRef.current.rotation.x, rKneeX, lerpRate);
    if (lFootRef.current) lFootRef.current.rotation.x = THREE.MathUtils.lerp(lFootRef.current.rotation.x, lFootX, lerpRate);
    if (rFootRef.current) rFootRef.current.rotation.x = THREE.MathUtils.lerp(rFootRef.current.rotation.x, rFootX, lerpRate);

    if (lShoulderRef.current) {
      lShoulderRef.current.rotation.x = THREE.MathUtils.lerp(lShoulderRef.current.rotation.x, lShX, lerpRate);
      lShoulderRef.current.rotation.z = THREE.MathUtils.lerp(lShoulderRef.current.rotation.z, lShZ, lerpRate);
    }
    if (lElbowRef.current) {
      lElbowRef.current.rotation.x = THREE.MathUtils.lerp(lElbowRef.current.rotation.x, lElbX, lerpRate);
    }
    if (rShoulderRef.current) {
      rShoulderRef.current.rotation.x = THREE.MathUtils.lerp(rShoulderRef.current.rotation.x, rShX, lerpRate);
      rShoulderRef.current.rotation.z = THREE.MathUtils.lerp(rShoulderRef.current.rotation.z, rShZ, lerpRate);
    }
    if (rElbowRef.current) {
      rElbowRef.current.rotation.x = THREE.MathUtils.lerp(rElbowRef.current.rotation.x, rElbX, lerpRate);
    }

    // Lifelike periodic natural eye blink (~every 3.6s, offset per character seed!)
    const blinkCycle = (t + seed * 0.73) % 3.6;
    const eyeScaleY = blinkCycle > 3.44 ? 0.14 : 0.86;
    if (lEyeRef.current && rEyeRef.current) {
      lEyeRef.current.scale.y = THREE.MathUtils.lerp(lEyeRef.current.scale.y, eyeScaleY, Math.min(1, dt * 28));
      rEyeRef.current.scale.y = THREE.MathUtils.lerp(rEyeRef.current.scale.y, eyeScaleY, Math.min(1, dt * 28));
    }

    // Subtle speaking lip movement when conversing
    if (mouthRef.current) {
      const targetMouthY = isSpeaking || isSitSpeak ? 0.9 + Math.abs(Math.sin(t * 11 + seed)) * 1.65 : 1.0;
      mouthRef.current.scale.y = THREE.MathUtils.lerp(mouthRef.current.scale.y, targetMouthY, Math.min(1, dt * 18));
    }

    // Silence unused ref lint if seated
    void isSeated;
  });

  return (
    <group>
      {/* Soft Ground Contact Shadow */}
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.36, 18]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.32} />
      </mesh>

      {/* === ARTICULATED PELVIS ROOT === */}
      <group ref={pelvisRef} position={[0, 0.88, 0]}>
        {/* Sculpted Hip / Waist Base */}
        <mesh position={[0, 0.02, 0]} castShadow scale={[1.15, 0.85, 0.82]}>
          <sphereGeometry args={[0.155, 14, 12]} />
          <meshStandardMaterial color={trouserColor} roughness={0.62} />
        </mesh>
        {/* Leather Belt + Gold Buckle */}
        <mesh position={[0, 0.085, 0]}>
          <cylinderGeometry args={[0.168, 0.165, 0.048, 16]} />
          <meshStandardMaterial color="#1a120d" roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.085, 0.162]}>
          <boxGeometry args={[0.056, 0.042, 0.02]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
        </mesh>

        {/* === LEFT LEG (HIP -> THIGH -> KNEE -> SHIN -> SCULPTED DRESS SHOE) === */}
        <group ref={lHipRef} position={[-0.095, 0.0, 0]}>
          {/* Seamless Hip Socket Sphere */}
          <mesh position={[0, -0.02, 0]}>
            <sphereGeometry args={[0.078, 12, 10]} />
            <meshStandardMaterial color={trouserColor} roughness={0.62} />
          </mesh>
          {/* Tapered Thigh */}
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.32, 8, 14]} />
            <meshStandardMaterial color={trouserColor} roughness={0.62} />
          </mesh>
          {/* Knee Pivot + Seamless Knee Joint Cap */}
          <group ref={lKneeRef} position={[0, -0.41, 0]}>
            <mesh>
              <sphereGeometry args={[0.064, 10, 10]} />
              <meshStandardMaterial color={trouserColor} roughness={0.62} />
            </mesh>
            <mesh position={[0, -0.19, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.3, 8, 14]} />
              <meshStandardMaterial color={trouserColor} roughness={0.64} />
            </mesh>
            {/* Ankle & Sculpted Polished Leather Dress Shoe with Sole & Heel Welt */}
            <group ref={lFootRef} position={[0, -0.39, 0]}>
              <mesh position={[0, -0.028, 0.042]} castShadow>
                <boxGeometry args={[0.106, 0.056, 0.21]} />
                <meshStandardMaterial color="#1f1713" roughness={0.22} metalness={0.26} />
              </mesh>
              <mesh position={[0, -0.058, 0.044]}>
                <boxGeometry args={[0.112, 0.018, 0.228]} />
                <meshStandardMaterial color="#0b0d12" roughness={0.75} />
              </mesh>
              <mesh position={[0, -0.036, 0.145]} scale={[1.0, 0.62, 1.0]}>
                <sphereGeometry args={[0.052, 10, 8]} />
                <meshStandardMaterial color="#1f1713" roughness={0.22} metalness={0.26} />
              </mesh>
            </group>
          </group>
        </group>

        {/* === RIGHT LEG (HIP -> THIGH -> KNEE -> SHIN -> SCULPTED DRESS SHOE) === */}
        <group ref={rHipRef} position={[0.095, 0.0, 0]}>
          <mesh position={[0, -0.02, 0]}>
            <sphereGeometry args={[0.078, 12, 10]} />
            <meshStandardMaterial color={trouserColor} roughness={0.62} />
          </mesh>
          <mesh position={[0, -0.21, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.32, 8, 14]} />
            <meshStandardMaterial color={trouserColor} roughness={0.62} />
          </mesh>
          <group ref={rKneeRef} position={[0, -0.41, 0]}>
            <mesh>
              <sphereGeometry args={[0.064, 10, 10]} />
              <meshStandardMaterial color={trouserColor} roughness={0.62} />
            </mesh>
            <mesh position={[0, -0.19, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.3, 8, 14]} />
              <meshStandardMaterial color={trouserColor} roughness={0.64} />
            </mesh>
            <group ref={rFootRef} position={[0, -0.39, 0]}>
              <mesh position={[0, -0.028, 0.042]} castShadow>
                <boxGeometry args={[0.106, 0.056, 0.21]} />
                <meshStandardMaterial color="#1f1713" roughness={0.22} metalness={0.26} />
              </mesh>
              <mesh position={[0, -0.058, 0.044]}>
                <boxGeometry args={[0.112, 0.018, 0.228]} />
                <meshStandardMaterial color="#0b0d12" roughness={0.75} />
              </mesh>
              <mesh position={[0, -0.036, 0.145]} scale={[1.0, 0.62, 1.0]}>
                <sphereGeometry args={[0.052, 10, 8]} />
                <meshStandardMaterial color="#1f1713" roughness={0.22} metalness={0.26} />
              </mesh>
            </group>
          </group>
        </group>

        {/* === ARTICULATED UPPER TORSO / SPINE === */}
        <group ref={spineRef} position={[0, 0.08, 0]}>
          {/* Tailored Lower Jacket Hem seamlessly draping over waist & hips */}
          <mesh position={[0, -0.02, 0]} castShadow scale={[1.06, 1, 0.78]}>
            <cylinderGeometry args={[0.178, 0.2, 0.28, 18]} />
            <meshStandardMaterial color={suitColor} roughness={0.48} metalness={isExecutive ? 0.16 : 0.06} />
          </mesh>
          {/* Contoured Upper Chest & Back */}
          <mesh position={[0, 0.26, 0]} castShadow scale={[1.08, 1, 0.74]}>
            <cylinderGeometry args={[0.212, 0.176, 0.38, 18]} />
            <meshStandardMaterial color={suitColor} roughness={0.48} metalness={isExecutive ? 0.16 : 0.06} />
          </mesh>
          {/* Smooth Rounded Broad Shoulders Bridge */}
          <mesh position={[0, 0.43, 0]} rotation={[0, 0, Math.PI / 2]} castShadow scale={[0.78, 1, 0.74]}>
            <capsuleGeometry args={[0.098, 0.26, 8, 16]} />
            <meshStandardMaterial color={suitColor} roughness={0.48} />
          </mesh>

          {/* Tailored Jacket V-Lapels (Left & Right) */}
          <mesh position={[-0.068, 0.31, 0.142]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.055, 0.26, 0.025]} />
            <meshStandardMaterial color={suitColor} roughness={0.44} />
          </mesh>
          <mesh position={[0.068, 0.31, 0.142]} rotation={[0, 0, 0.22]}>
            <boxGeometry args={[0.055, 0.26, 0.025]} />
            <meshStandardMaterial color={suitColor} roughness={0.44} />
          </mesh>

          {/* Crisp Dress Shirt Front & Collar */}
          <mesh position={[0, 0.31, 0.135]}>
            <boxGeometry args={[0.11, 0.3, 0.032]} />
            <meshStandardMaterial color={shirtColor} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.455, 0.02]}>
            <cylinderGeometry args={[0.072, 0.082, 0.055, 14]} />
            <meshStandardMaterial color={shirtColor} roughness={0.42} />
          </mesh>

          {/* Silk Tie + Tie Knot */}
          {showTie && (
            <group position={[0, 0.3, 0.155]}>
              <mesh position={[0, 0.125, 0.004]}>
                <boxGeometry args={[0.044, 0.042, 0.02]} />
                <meshStandardMaterial color={tieColor} roughness={0.3} metalness={0.2} />
              </mesh>
              <mesh position={[0, -0.015, 0]}>
                <boxGeometry args={[0.038, 0.25, 0.015]} />
                <meshStandardMaterial color={tieColor} roughness={0.3} metalness={0.2} />
              </mesh>
            </group>
          )}

          {/* Tailored Suit Jacket Buttons */}
          <mesh position={[0.024, 0.14, 0.155]}>
            <cylinderGeometry args={[0.011, 0.011, 0.012, 10]} />
            <meshStandardMaterial color={isExecutive ? '#d4af37' : '#0f172a'} metalness={isExecutive ? 0.85 : 0.3} roughness={0.25} />
          </mesh>
          <mesh position={[0.024, 0.05, 0.158]}>
            <cylinderGeometry args={[0.011, 0.011, 0.012, 10]} />
            <meshStandardMaterial color={isExecutive ? '#d4af37' : '#0f172a'} metalness={isExecutive ? 0.85 : 0.3} roughness={0.25} />
          </mesh>

          {/* Gold Executive Lapel Pin, Folded Silk Pocket Square & DQ Bank Smart ID Badge */}
          <mesh position={[0.108, 0.34, 0.148]} rotation={[0, 0, -0.06]}>
            <boxGeometry args={[0.044, 0.018, 0.014]} />
            <meshStandardMaterial color={isExecutive ? '#f5d061' : '#f8fafc'} metalness={isExecutive ? 0.9 : 0.1} roughness={0.22} />
          </mesh>
          {showTie && (
            <group position={[-0.088, 0.24, 0.156]}>
              <mesh>
                <boxGeometry args={[0.044, 0.062, 0.008]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.018, 0.005]}>
                <boxGeometry args={[0.04, 0.016, 0.003]} />
                <meshStandardMaterial color={isExecutive ? '#d4af37' : '#0ea5e9'} emissive={isExecutive ? '#f59e0b' : '#0284c7'} emissiveIntensity={0.35} />
              </mesh>
            </group>
          )}
          {isExecutive && (
            <mesh position={[-0.08, 0.36, 0.156]}>
              <sphereGeometry args={[0.014, 8, 8]} />
              <meshStandardMaterial color="#fde68a" metalness={0.95} roughness={0.12} emissive="#f59e0b" emissiveIntensity={0.4} />
            </mesh>
          )}

          {/* === LEFT ARM (SEAMLESS DELTOID SHOULDER -> UPPER ARM -> ELBOW CAP -> FOREARM -> HAND) === */}
          <group ref={lShoulderRef} position={[-0.212, 0.425, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.068, 12, 10]} />
              <meshStandardMaterial color={suitColor} roughness={0.48} />
            </mesh>
            <mesh position={[0, -0.14, 0]} castShadow>
              <capsuleGeometry args={[0.054, 0.21, 8, 12]} />
              <meshStandardMaterial color={suitColor} roughness={0.5} />
            </mesh>
            <group ref={lElbowRef} position={[0, -0.27, 0]}>
              <mesh>
                <sphereGeometry args={[0.048, 10, 10]} />
                <meshStandardMaterial color={suitColor} roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.115, 0]} castShadow>
                <capsuleGeometry args={[0.045, 0.18, 8, 12]} />
                <meshStandardMaterial color={suitColor} roughness={0.5} />
              </mesh>
              {/* White Shirt Cuff + Luxury Metallic Wristwatch on Left Wrist */}
              <mesh position={[0, -0.225, 0]}>
                <cylinderGeometry args={[0.042, 0.04, 0.036, 10]} />
                <meshStandardMaterial color={shirtColor} roughness={0.4} />
              </mesh>
              <mesh position={[0, -0.246, 0]}>
                <cylinderGeometry args={[0.043, 0.043, 0.016, 12]} />
                <meshStandardMaterial color="#1f2937" roughness={0.35} metalness={0.6} />
              </mesh>
              <mesh position={[-0.036, -0.246, 0.015]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.016, 0.016, 0.012, 12]} />
                <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.16} />
              </mesh>
              {/* Sculpted Left Hand with Palm, Fingers & Thumb */}
              <group position={[0, -0.272, 0.01]}>
                <mesh scale={[0.72, 1.05, 0.88]}>
                  <sphereGeometry args={[0.04, 10, 8]} />
                  <meshStandardMaterial color={skinTone} roughness={0.5} />
                </mesh>
                <mesh position={[0.012, -0.032, 0.012]} scale={[0.62, 0.95, 0.72]}>
                  <boxGeometry args={[0.046, 0.056, 0.032]} />
                  <meshStandardMaterial color={skinTone} roughness={0.52} />
                </mesh>
                <mesh position={[0.032, -0.01, 0.022]} rotation={[0.3, 0, -0.4]}>
                  <capsuleGeometry args={[0.01, 0.028, 4, 6]} />
                  <meshStandardMaterial color={skinTone} roughness={0.52} />
                </mesh>
              </group>
              {/* Optional Executive Leather Briefcase */}
              {hasBriefcase && (
                <mesh position={[-0.02, -0.4, 0.02]} castShadow>
                  <boxGeometry args={[0.08, 0.24, 0.34]} />
                  <meshStandardMaterial color="#271911" roughness={0.35} metalness={0.18} />
                </mesh>
              )}
            </group>
          </group>

          {/* === RIGHT ARM (SEAMLESS DELTOID SHOULDER -> UPPER ARM -> ELBOW CAP -> FOREARM -> HAND) === */}
          <group ref={rShoulderRef} position={[0.212, 0.425, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.068, 12, 10]} />
              <meshStandardMaterial color={suitColor} roughness={0.48} />
            </mesh>
            <mesh position={[0, -0.14, 0]} castShadow>
              <capsuleGeometry args={[0.054, 0.21, 8, 12]} />
              <meshStandardMaterial color={suitColor} roughness={0.5} />
            </mesh>
            <group ref={rElbowRef} position={[0, -0.27, 0]}>
              <mesh>
                <sphereGeometry args={[0.048, 10, 10]} />
                <meshStandardMaterial color={suitColor} roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.115, 0]} castShadow>
                <capsuleGeometry args={[0.045, 0.18, 8, 12]} />
                <meshStandardMaterial color={suitColor} roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.225, 0]}>
                <cylinderGeometry args={[0.042, 0.04, 0.036, 10]} />
                <meshStandardMaterial color={shirtColor} roughness={0.4} />
              </mesh>
              {/* Sculpted Right Hand with Palm, Fingers & Thumb */}
              <group position={[0, -0.272, 0.01]}>
                <mesh scale={[0.72, 1.05, 0.88]}>
                  <sphereGeometry args={[0.04, 10, 8]} />
                  <meshStandardMaterial color={skinTone} roughness={0.5} />
                </mesh>
                <mesh position={[-0.012, -0.032, 0.012]} scale={[0.62, 0.95, 0.72]}>
                  <boxGeometry args={[0.046, 0.056, 0.032]} />
                  <meshStandardMaterial color={skinTone} roughness={0.52} />
                </mesh>
                <mesh position={[-0.032, -0.01, 0.022]} rotation={[0.3, 0, 0.4]}>
                  <capsuleGeometry args={[0.01, 0.028, 4, 6]} />
                  <meshStandardMaterial color={skinTone} roughness={0.52} />
                </mesh>
              </group>
              {/* Glowing Electronic Receipt held cleanly in right hand */}
              {hasReceipt && (
                <mesh position={[0, -0.27, 0.12]} rotation={[-0.35, 0, 0]}>
                  <boxGeometry args={[0.18, 0.24, 0.014]} />
                  <meshStandardMaterial color="#fef9c3" emissive="#f5d061" emissiveIntensity={1.05} />
                </mesh>
              )}
            </group>
          </group>

          {/* === NECK & SCULPTED REALISTIC HUMAN HEAD === */}
          <group ref={neckRef} position={[0, 0.48, 0]}>
            <mesh position={[0, 0.045, 0]} castShadow>
              <cylinderGeometry args={[0.052, 0.062, 0.11, 12]} />
              <meshStandardMaterial color={skinTone} roughness={0.52} />
            </mesh>

            <group ref={headRef} position={[0, 0.185, 0.01]}>
              {/* Sculpted Oval Human Cranium, Chin & Natural Cheekbones */}
              <mesh castShadow scale={[0.88, 1.05, 0.95]}>
                <sphereGeometry args={[0.148, 20, 18]} />
                <meshStandardMaterial color={skinTone} roughness={0.46} />
              </mesh>
              <mesh position={[0, -0.088, 0.056]} scale={[0.68, 0.62, 0.72]}>
                <sphereGeometry args={[0.072, 12, 10]} />
                <meshStandardMaterial color={skinTone} roughness={0.46} />
              </mesh>
              {/* Sculpted Nose Bridge & Rounded Nose Tip */}
              <mesh position={[0, -0.004, 0.138]} rotation={[0.18, 0, 0]}>
                <boxGeometry args={[0.02, 0.044, 0.024]} />
                <meshStandardMaterial color={skinTone} roughness={0.48} />
              </mesh>
              <mesh position={[0, -0.024, 0.146]} scale={[1.15, 0.85, 0.9]}>
                <sphereGeometry args={[0.013, 8, 8]} />
                <meshStandardMaterial color={skinTone} roughness={0.48} />
              </mesh>
              {/* Subtle Warm Cheek Glow */}
              {[-0.068, 0.068].map((cx, ci) => (
                <mesh key={ci} position={[cx, -0.022, 0.116]} scale={[1.1, 0.65, 0.35]}>
                  <sphereGeometry args={[0.024, 8, 8]} />
                  <meshStandardMaterial color="#e69e8e" transparent opacity={0.22} roughness={0.6} />
                </mesh>
              ))}
              {/* Left & Right Ears */}
              <mesh position={[-0.126, -0.005, -0.005]} scale={[0.45, 0.85, 0.7]}>
                <sphereGeometry args={[0.032, 8, 8]} />
                <meshStandardMaterial color={skinTone} roughness={0.52} />
              </mesh>
              <mesh position={[0.126, -0.005, -0.005]} scale={[0.45, 0.85, 0.7]}>
                <sphereGeometry args={[0.032, 8, 8]} />
                <meshStandardMaterial color={skinTone} roughness={0.52} />
              </mesh>

              {/* Lifelike Blinking Eyes (Sclera + Dark Iris + Bright Specular Catchlight!) & Eyebrows */}
              {[-0.046, 0.046].map((ex, i) => (
                <group key={i} position={[ex, 0.018, 0.126]}>
                  <group ref={i === 0 ? lEyeRef : rEyeRef}>
                    <mesh scale={[1.18, 0.86, 0.6]}>
                      <sphereGeometry args={[0.017, 10, 10]} />
                      <meshStandardMaterial color="#ffffff" roughness={0.14} />
                    </mesh>
                    <mesh position={[0, 0, 0.009]}>
                      <sphereGeometry args={[0.0105, 10, 10]} />
                      <meshStandardMaterial color="#18120e" roughness={0.1} metalness={0.15} />
                    </mesh>
                    {/* Tiny Specular Eye Catchlight */}
                    <mesh position={[0.0035, 0.0035, 0.017]}>
                      <sphereGeometry args={[0.0032, 6, 6]} />
                      <meshBasicMaterial color="#ffffff" />
                    </mesh>
                  </group>
                  {/* Contoured Eyebrow */}
                  <mesh position={[0, 0.026, 0.004]} rotation={[0, 0, i === 0 ? 0.08 : -0.08]}>
                    <boxGeometry args={[0.042, 0.009, 0.008]} />
                    <meshStandardMaterial color={hairColor} roughness={0.72} />
                  </mesh>
                </group>
              ))}

              {/* Subtle Animated Speaking Upper & Lower Lips */}
              <group ref={mouthRef} position={[0, -0.056, 0.129]}>
                <mesh position={[0, 0.003, 0]}>
                  <boxGeometry args={[0.046, 0.007, 0.012]} />
                  <meshStandardMaterial color="#b46e62" roughness={0.45} />
                </mesh>
                <mesh position={[0, -0.004, 0.001]}>
                  <boxGeometry args={[0.04, 0.007, 0.012]} />
                  <meshStandardMaterial color="#c47e72" roughness={0.45} />
                </mesh>
              </group>

              {/* Sculpted Rounded Organic Hair Volume + Sideburns */}
              <group>
                <mesh position={[-0.122, 0.028, 0.026]}>
                  <boxGeometry args={[0.018, 0.068, 0.032]} />
                  <meshStandardMaterial color={hairColor} roughness={0.62} />
                </mesh>
                <mesh position={[0.122, 0.028, 0.026]}>
                  <boxGeometry args={[0.018, 0.068, 0.032]} />
                  <meshStandardMaterial color={hairColor} roughness={0.62} />
                </mesh>
                <mesh position={[0, 0.036, -0.022]} scale={[0.94, 1.02, 1.02]}>
                  <sphereGeometry args={[0.154, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
                  <meshStandardMaterial color={hairColor} roughness={0.58} metalness={0.08} />
                </mesh>
                {/* Smooth Rounded Back-of-Head & Nape Hair Contour */}
                <mesh position={[0, 0.004, -0.045]} scale={[0.91, 0.96, 0.88]}>
                  <sphereGeometry args={[0.146, 16, 14]} />
                  <meshStandardMaterial color={hairColor} roughness={0.74} />
                </mesh>
                {hairStyle % 4 === 0 && (
                  /* Executive Side-Part Crest */
                  <mesh position={[0.022, 0.124, 0.035]} rotation={[0.14, 0, -0.12]} scale={[1.15, 0.42, 0.85]}>
                    <sphereGeometry args={[0.095, 14, 10]} />
                    <meshStandardMaterial color={hairColor} roughness={0.68} />
                  </mesh>
                )}
                {hairStyle % 4 === 1 && (
                  /* Modern Textured Rounded Fringe */
                  <mesh position={[0, 0.118, 0.052]} rotation={[0.22, 0, 0]} scale={[1.22, 0.44, 0.72]}>
                    <sphereGeometry args={[0.092, 14, 10]} />
                    <meshStandardMaterial color={hairColor} roughness={0.7} />
                  </mesh>
                )}
                {hairStyle % 4 === 2 && (
                  /* Sleek Swept-Back Crown */
                  <mesh position={[0, 0.135, -0.012]} rotation={[-0.16, 0, 0]} scale={[1.15, 0.46, 1.05]}>
                    <sphereGeometry args={[0.096, 14, 10]} />
                    <meshStandardMaterial color={hairColor} roughness={0.64} />
                  </mesh>
                )}
                {hairStyle % 4 === 3 && (
                  /* Soft Layered Side Locks */
                  <>
                    <mesh position={[-0.105, -0.01, -0.035]} scale={[0.38, 0.9, 0.78]}>
                      <sphereGeometry args={[0.088, 10, 10]} />
                      <meshStandardMaterial color={hairColor} roughness={0.72} />
                    </mesh>
                    <mesh position={[0.105, -0.01, -0.035]} scale={[0.38, 0.9, 0.78]}>
                      <sphereGeometry args={[0.088, 10, 10]} />
                      <meshStandardMaterial color={hairColor} roughness={0.72} />
                    </mesh>
                  </>
                )}
              </group>

              {/* Sleek Gold-Rimmed Executive Glasses */}
              {hasGlasses && (
                <group position={[0, 0.018, 0.144]}>
                  <mesh position={[-0.048, 0, 0]}>
                    <torusGeometry args={[0.028, 0.0045, 6, 14]} />
                    <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.18} />
                  </mesh>
                  <mesh position={[0.048, 0, 0]}>
                    <torusGeometry args={[0.028, 0.0045, 6, 14]} />
                    <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.18} />
                  </mesh>
                  <mesh position={[0, 0.004, 0]}>
                    <boxGeometry args={[0.036, 0.005, 0.005]} />
                    <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.18} />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
