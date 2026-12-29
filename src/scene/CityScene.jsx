import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Stars } from '@react-three/drei';
import * as THREE from 'three';
import DubaiCity from './DubaiCity';
import DuyQuangBank from './DuyQuangBank';
import BankCharacters from './BankCharacters';
import TrafficAndVehicles from './TrafficAndVehicles';
import EntertainmentDistrict from './EntertainmentDistrict';
import SimulationEffects from './SimulationEffects';
import CameraRig from './CameraRig';
import FirstPersonPlayer from './FirstPersonPlayer';
import OpenWorldNpcs from './OpenWorldNpcs';
import DrivableVehicles from './DrivableVehicles';

// 5 Realistic Time-of-Day Presets (Sáng / Trưa / Chiều / Tối / Đêm + aliases day/sunset)
const TIME_PRESETS = {
  morning: {
    bg: '#b9def7',
    fog: '#d9ecfa',
    ambient: 0.72,
    ambientColor: '#fff5e6',
    sunColor: '#ffe7c2',
    sunIntensity: 1.55,
    sunPos: [130, 54, 70],
    hemiSky: '#c7e6ff',
    hemiGround: '#d8cbb8',
    sunOrbColor: '#fff3c4',
    skyStops: ['#2b7cc9', '#6ab5ee', '#cbe6fa', '#fcecd2', '#e4d6c4'],
  },
  noon: {
    bg: '#9cd3f2',
    fog: '#cae4f6',
    ambient: 0.8,
    ambientColor: '#ffffff',
    sunColor: '#fffbf0',
    sunIntensity: 1.95,
    sunPos: [45, 145, 55],
    hemiSky: '#d4eeff',
    hemiGround: '#cfd8e3',
    sunOrbColor: '#fffce8',
    skyStops: ['#1967b8', '#4fa3e6', '#aedbf7', '#eaf6fd', '#d5e4ef'],
  },
  afternoon: {
    bg: '#d9845a',
    fog: '#e49d72',
    ambient: 0.64,
    ambientColor: '#ffe7cb',
    sunColor: '#ffb56b',
    sunIntensity: 1.65,
    sunPos: [-130, 38, -75],
    hemiSky: '#fed7aa',
    hemiGround: '#6b4735',
    sunOrbColor: '#fdba74',
    skyStops: ['#1e3a6e', '#8c4b62', '#e38052', '#fcd08a', '#d89a6a'],
  },
  evening: {
    bg: '#1c2a4d',
    fog: '#24355e',
    ambient: 0.56,
    ambientColor: '#cbd5f5',
    sunColor: '#fb923c',
    sunIntensity: 0.95,
    sunPos: [-145, 16, -90],
    hemiSky: '#3b4e82',
    hemiGround: '#1e2538',
    sunOrbColor: '#fb923c',
    skyStops: ['#0b132b', '#1c2e59', '#4a3f6b', '#b85c4b', '#1e293b'],
  },
  night: {
    bg: '#071124',
    fog: '#0b1833',
    ambient: 0.52,
    ambientColor: '#dbeafe',
    sunColor: '#93c5fd',
    sunIntensity: 0.68,
    sunPos: [-70, 95, -60],
    hemiSky: '#25447a',
    hemiGround: '#1a2234',
    sunOrbColor: '#f1f5f9',
    skyStops: ['#030712', '#081329', '#11254d', '#152d5c', '#0b1730'],
  },
};
TIME_PRESETS.day = TIME_PRESETS.noon;
TIME_PRESETS.sunset = TIME_PRESETS.afternoon;

// Procedural Dubai Sky Gradient Dome + Dynamic Weather Clouds
function DubaiSkyAtmosphere({ timeOfDay, weather }) {
  const cloudsRef = useRef();
  const preset = TIME_PRESETS[timeOfDay] || TIME_PRESETS.noon;
  const isCloudy = weather === 'cloudy' || weather === 'rain';
  const isNight = timeOfDay === 'night';

  const skyTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    const stops = isCloudy && !isNight
      ? ['#475569', '#64748b', '#94a3b8', '#cbd5e1', '#94a3b8']
      : preset.skyStops;
    g.addColorStop(0, stops[0]);
    g.addColorStop(0.32, stops[1]);
    g.addColorStop(0.6, stops[2]);
    g.addColorStop(0.82, stops[3]);
    g.addColorStop(1, stops[4]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 512);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [preset, isCloudy, isNight]);

  const clouds = useMemo(
    () => [
      { pos: [-110, 92, -160], s: [38, 7, 16] },
      { pos: [40, 104, -185], s: [48, 8, 18] },
      { pos: [145, 86, -120], s: [36, 6.5, 15] },
      { pos: [-160, 88, 60], s: [42, 7.5, 18] },
      { pos: [120, 98, 140], s: [44, 7, 16] },
      { pos: [-40, 110, 170], s: [50, 8, 20] },
      { pos: [0, 88, 10], s: [52, 9, 24] },
      { pos: [-80, 90, -40], s: [44, 8, 22] },
      { pos: [85, 86, 40], s: [46, 8, 20] },
    ],
    []
  );

  useFrame((_, delta) => {
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * (isCloudy ? 0.014 : 0.006);
    }
  });

  const visibleClouds = isCloudy ? clouds : clouds.slice(0, 6);

  return (
    <group>
      <mesh>
        <sphereGeometry args={[620, 32, 24]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      {(!isNight || isCloudy) && (
        <group ref={cloudsRef}>
          {visibleClouds.map((c, idx) => (
            <group key={idx} position={c.pos}>
              <mesh scale={c.s}>
                <sphereGeometry args={[1, 12, 8]} />
                <meshBasicMaterial
                  color={weather === 'rain' ? '#64748b' : weather === 'cloudy' ? '#cbd5e1' : timeOfDay === 'afternoon' ? '#ffe0ba' : '#ffffff'}
                  transparent
                  opacity={isCloudy ? 0.72 : 0.5}
                />
              </mesh>
              <mesh position={[c.s[0] * 0.45, -1.2, 3]} scale={[c.s[0] * 0.65, c.s[1] * 0.8, c.s[2] * 0.85]}>
                <sphereGeometry args={[1, 10, 8]} />
                <meshBasicMaterial
                  color={weather === 'rain' ? '#475569' : '#e2e8f0'}
                  transparent
                  opacity={isCloudy ? 0.62 : 0.4}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}

// High-Performance Instanced 3D Rain Particle Field (when weather === 'rain')
function RainWeatherFX({ active, quality = 'high' }) {
  const count = quality === 'low' ? 320 : quality === 'medium' ? 560 : 880;
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const drops = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 73.1) % 180) - 90,
        y: ((i * 19.7) % 52) + 2,
        z: ((i * 117.3) % 180) - 90,
        spd: 28 + (i % 7) * 3.5,
      })),
    [count]
  );

  useFrame((_, delta) => {
    if (!active || !meshRef.current) return;
    const dt = Math.min(delta, 0.05);
    for (let i = 0; i < count; i++) {
      const d = drops[i];
      d.y -= d.spd * dt;
      if (d.y < 0.2) d.y = 52;
      dummy.position.set(d.x, d.y, d.z);
      dummy.rotation.set(0, 0, 0.06);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} frustumCulled={false}>
      <cylinderGeometry args={[0.018, 0.018, 1.35, 4]} />
      <meshBasicMaterial color="#bae6fd" transparent opacity={0.48} />
    </instancedMesh>
  );
}

export default function CityScene({
  timeOfDay = 'noon',
  weather = 'sunny', // 'sunny' | 'cloudy' | 'rain' | 'fog'
  graphicsQuality = 'high', // 'low' | 'medium' | 'high'
  cameraMode = 'free', // 'tp' | 'fp' | 'free' | 'cinematic' | 'cctv'
  activeCctvIndex = 0,
  cameraGoal,
  cameraCommand,
  autoOrbit360,
  onGoalReached,
  cameraSensitivity,
  cameraLiveRef,
  viewMode,
  showInterior,
  isolatedFloor,
  employees,
  selectedEmployeeId,
  followedEmployeeId,
  followedEmpPosRef,
  simFollowThirdPerson = false,
  simActorPosRef,
  selectedRoomId,
  speakingEmployeeId,
  taskHighlightId,
  activeTaskFx,
  activeMeeting,
  meetingReady = true,
  meetingSeatedIdsRef,
  emergencyAlert,
  payrollActive,
  activeCustomerSim,
  activeVipRide,
  activeVipGuest,
  vipCarPosRef,
  vipFleet,
  musicState,
  stageEffectsEnabled,
  honorEvent,
  showAllLabels,
  // First/Third Person, Drivable Vehicles & Open-World Props
  drivingVehicleId = null,
  vehiclesPosRef,
  playerDoorsOpen = false,
  meetingDoorOpen = false,
  emergencyDoorOpen = false,
  elevatorOpen = false,
  activeWaypoint = null,
  nearestInteractable = null,
  playerSeated = false,
  playerSeatTransform = null,
  playerHasReceipt = false,
  playerGreetingPulse = 0,
  tpHeightOffset = 0,
  tpTargetLock = false,
  modalOpen = false,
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
  onVehicleSpeedChange,
  onSelectNpc,
  onSelectEmployee,
  onSelectCustomer,
  onSelectRoom,
  onSelectBank,
  onSelectLandmark,
  onSelectBuilding,
}) {
  const sky = useMemo(() => TIME_PRESETS[timeOfDay] || TIME_PRESETS.noon, [timeOfDay]);
  const isPlayerMode = cameraMode === 'fp' || cameraMode === 'tp';
  const isNightLike = timeOfDay === 'night' || timeOfDay === 'evening';
  const dpr = graphicsQuality === 'high' ? [1, 1.5] : graphicsQuality === 'medium' ? [0.9, 1.2] : [0.75, 0.95];
  const shadowSize = graphicsQuality === 'high' ? 2048 : graphicsQuality === 'medium' ? 1024 : 512;

  const weatherSunMult = weather === 'rain' ? 0.52 : weather === 'cloudy' ? 0.68 : weather === 'fog' ? 0.78 : 1.0;
  const fogNear = weather === 'fog' ? 50 : weather === 'rain' ? 115 : 260;
  const fogFar = weather === 'fog' ? 240 : weather === 'rain' ? 380 : 680;
  const fogColor = weather === 'fog' ? (isNightLike ? '#1e293b' : '#cbd5e1') : weather === 'rain' ? '#475569' : sky.fog;

  return (
    <Canvas
      shadows={graphicsQuality !== 'low'}
      dpr={dpr}
      camera={{ position: [0, 38, 114], fov: 44, near: 0.25, far: 1200 }}
      gl={{
        antialias: graphicsQuality !== 'low',
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: weather === 'rain' ? 0.96 : 1.06,
      }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <color attach="background" args={[fogColor]} />
      <fog attach="fog" args={[fogColor, fogNear, fogFar]} />
      <DubaiSkyAtmosphere timeOfDay={timeOfDay} weather={weather} />
      <RainWeatherFX active={weather === 'rain'} quality={graphicsQuality} />

      <Environment resolution={graphicsQuality === 'low' ? 64 : 256} frames={1}>
        <Lightformer
          form="rect"
          intensity={isNightLike ? 1.3 : 2.5 * weatherSunMult}
          color={timeOfDay === 'afternoon' ? '#ffe0b5' : '#ffffff'}
          scale={[70, 24, 1]}
          position={[0, 42, 22]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer form="ring" intensity={1.5} color="#fde68a" scale={34} position={[50, 26, 32]} />
        <Lightformer form="rect" intensity={1.2} color="#bae6fd" scale={[56, 18, 1]} position={[-52, 22, -30]} rotation={[0, Math.PI / 4, 0]} />
        <Lightformer form="rect" intensity={1.0} color="#fff7ed" scale={[60, 14, 1]} position={[0, 18, 65]} rotation={[0, Math.PI, 0]} />
      </Environment>

      <ambientLight intensity={sky.ambient * (weather === 'rain' ? 0.85 : 1)} color={sky.ambientColor} />
      <hemisphereLight args={[sky.hemiSky, sky.hemiGround, 0.72]} />
      <directionalLight
        position={sky.sunPos}
        intensity={sky.sunIntensity * weatherSunMult}
        color={sky.sunColor}
        castShadow={graphicsQuality !== 'low'}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0003}
        shadow-camera-left={-78}
        shadow-camera-right={78}
        shadow-camera-top={78}
        shadow-camera-bottom={-78}
        shadow-camera-far={300}
      />

      {weather !== 'rain' && (
        <mesh position={sky.sunPos}>
          <sphereGeometry args={[timeOfDay === 'afternoon' ? 11 : 7, 20, 20]} />
          <meshBasicMaterial color={sky.sunOrbColor} />
        </mesh>
      )}
      {isNightLike && <Stars radius={240} depth={60} count={graphicsQuality === 'low' ? 900 : 2200} factor={3.5} fade speed={0.4} />}

      <DubaiCity
        timeOfDay={timeOfDay}
        weather={weather}
        onSelectLandmark={onSelectLandmark}
        onSelectBuilding={onSelectBuilding}
      />

      <DuyQuangBank
        timeOfDay={isNightLike ? 'night' : timeOfDay}
        viewMode={isPlayerMode || cameraMode === 'cctv' ? 'exterior' : viewMode}
        isolatedFloor={isolatedFloor}
        selectedRoomId={selectedRoomId}
        emergencyAlert={emergencyAlert}
        payrollActive={payrollActive}
        showInterior={showInterior}
        doorsOpen={Boolean(activeCustomerSim || activeVipGuest || playerDoorsOpen)}
        meetingDoorOpen={Boolean(meetingDoorOpen || (activeMeeting && activeMeeting.type !== 'emergency'))}
        emergencyDoorOpen={Boolean(emergencyDoorOpen || (activeMeeting && activeMeeting.type === 'emergency'))}
        elevatorOpen={elevatorOpen}
        activeWaypoint={isPlayerMode && !drivingVehicleId ? activeWaypoint : null}
        nearestInteractable={isPlayerMode && !drivingVehicleId ? nearestInteractable : null}
        onSelectRoom={onSelectRoom}
        onSelectBank={onSelectBank}
      />

      <BankCharacters
        employees={employees}
        selectedEmployeeId={selectedEmployeeId}
        followedEmployeeId={followedEmployeeId}
        followedEmpPosRef={followedEmpPosRef}
        simActorPosRef={simActorPosRef}
        speakingEmployeeId={speakingEmployeeId}
        taskHighlightId={taskHighlightId}
        activeTaskFx={activeTaskFx}
        activeMeeting={activeMeeting}
        meetingSeatedIdsRef={meetingSeatedIdsRef}
        payrollActive={payrollActive}
        activeCustomerSim={activeCustomerSim}
        activeVipGuest={activeVipGuest}
        showAllLabels={showAllLabels}
        onSelectEmployee={onSelectEmployee}
        onSelectCustomer={onSelectCustomer}
      />

      {/* Living Outdoor Pedestrian NPCs & Indoor Ambient Customers */}
      <OpenWorldNpcs
        graphicsQuality={graphicsQuality}
        playerPosRef={playerStateRef}
        onSelectNpc={onSelectNpc}
      />

      {/* Drivable Open-World Vehicles (Press F to Enter / Drive / Exit!) */}
      <DrivableVehicles
        drivingVehicleId={drivingVehicleId}
        cameraMode={cameraMode}
        isNight={isNightLike}
        modalOpen={modalOpen}
        vehiclesPosRef={vehiclesPosRef}
        playerStateRef={playerStateRef}
        mobileInputRef={mobileInputRef}
        onSpeedChange={onVehicleSpeedChange}
      />

      <SimulationEffects
        employees={employees}
        payrollActive={payrollActive}
        activeTaskFx={activeTaskFx}
        activeVipRide={activeVipRide}
        activeCustomerSim={activeCustomerSim}
        activeMeeting={activeMeeting}
        meetingReady={meetingReady}
      />

      <TrafficAndVehicles
        timeOfDay={isNightLike ? 'night' : 'day'}
        activeVipRide={activeVipRide}
        vipCarPosRef={vipCarPosRef}
        vipFleet={vipFleet}
      />

      <EntertainmentDistrict
        timeOfDay={isNightLike ? 'night' : 'day'}
        musicState={musicState}
        stageEffectsEnabled={stageEffectsEnabled}
        honorEvent={honorEvent}
        onSelectLandmark={onSelectLandmark}
      />

      <FirstPersonPlayer
        cameraMode={cameraMode}
        drivingVehicleId={drivingVehicleId}
        vehiclesPosRef={vehiclesPosRef}
        isSeated={playerSeated}
        seatTransform={playerSeatTransform}
        hasReceipt={playerHasReceipt}
        greetingPulse={playerGreetingPulse}
        modalOpen={modalOpen}
        doorsOpen={Boolean(activeCustomerSim || activeVipGuest || playerDoorsOpen)}
        meetingDoorOpen={Boolean(meetingDoorOpen || (activeMeeting && activeMeeting.type !== 'emergency'))}
        emergencyDoorOpen={Boolean(emergencyDoorOpen || (activeMeeting && activeMeeting.type === 'emergency'))}
        sensitivity={cameraSensitivity}
        tpHeightOffset={tpHeightOffset}
        tpTargetLock={tpTargetLock}
        mobileInputRef={mobileInputRef}
        playerTeleportRef={playerTeleportRef}
        playerStateRef={playerStateRef}
        onNearestChange={onNearestChange}
        onNearestVehicleChange={onNearestVehicleChange}
        onProximityUpdate={onProximityUpdate}
        onInteractKey={onInteractKey}
        onVehicleToggleKey={onVehicleToggleKey}
        onCycleCameraKey={onCycleCameraKey}
        onToggleViewKey={onToggleViewKey}
        onEscMenu={onEscMenu}
        onPointerLockChange={onPointerLockChange}
        onActionStateChange={onActionStateChange}
      />

      <CameraRig
        enabled={!isPlayerMode && !drivingVehicleId}
        cameraMode={cameraMode}
        activeCctvIndex={activeCctvIndex}
        cameraGoal={cameraGoal}
        cameraCommand={cameraCommand}
        autoOrbit360={autoOrbit360}
        onGoalReached={onGoalReached}
        followVipCar={Boolean(activeVipRide && activeVipRide.stage === 'driving')}
        vipCarPosRef={vipCarPosRef}
        followEmployee={Boolean(followedEmployeeId)}
        followedEmpPosRef={followedEmpPosRef}
        followSimThirdPerson={Boolean(simFollowThirdPerson && (activeCustomerSim || activeVipGuest))}
        simActorPosRef={simActorPosRef}
        cameraLiveRef={cameraLiveRef}
        sensitivity={cameraSensitivity}
      />
    </Canvas>
  );
}
