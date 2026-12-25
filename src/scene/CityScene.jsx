import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, Stars } from '@react-three/drei';
import * as THREE from 'three';
import DubaiCity from './DubaiCity';
import DuyQuangBank from './DuyQuangBank';
import BankCharacters from './BankCharacters';
import TrafficAndVehicles from './TrafficAndVehicles';
import EntertainmentDistrict from './EntertainmentDistrict';
import SimulationEffects from './SimulationEffects';
import CameraRig from './CameraRig';

// Photorealistic Architectural Dubai Sky & Lighting Presets
const SKY_PRESETS = {
  day: {
    bg: '#a5d8f3',
    fog: '#cfe8f7',
    ambient: 0.72,
    ambientColor: '#fffdf8',
    sunColor: '#fff7e6',
    sunIntensity: 1.85,
    sunPos: [95, 118, 80],
    hemiSky: '#d0ecff',
    hemiGround: '#d8ccb8',
    sunOrbColor: '#fff9d6',
  },
  sunset: {
    bg: '#cf7452',
    fog: '#df8c63',
    ambient: 0.62,
    ambientColor: '#ffebd2',
    sunColor: '#ffb870',
    sunIntensity: 1.65,
    sunPos: [-125, 36, -85],
    hemiSky: '#fed7aa',
    hemiGround: '#6b4735',
    sunOrbColor: '#fdba74',
  },
  night: {
    bg: '#081226',
    fog: '#0c1a36',
    ambient: 0.52,
    ambientColor: '#dbeafe',
    sunColor: '#93c5fd',
    sunIntensity: 0.68,
    sunPos: [-70, 95, -60],
    hemiSky: '#25447a',
    hemiGround: '#1a2234',
    sunOrbColor: '#f1f5f9',
  },
};

export default function CityScene({
  timeOfDay = 'sunset',
  graphicsQuality = 'high',
  cameraGoal,
  cameraCommand,
  autoOrbit360,
  onGoalReached,
  cameraSensitivity,
  viewMode,
  showInterior,
  isolatedFloor,
  employees,
  selectedEmployeeId,
  followedEmployeeId,
  followedEmpPosRef,
  selectedRoomId,
  speakingEmployeeId,
  taskHighlightId,
  activeTaskFx,
  activeMeeting,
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
  onSelectEmployee,
  onSelectCustomer,
  onSelectRoom,
  onSelectBank,
  onSelectLandmark,
  onSelectBuilding,
}) {
  const sky = useMemo(() => SKY_PRESETS[timeOfDay] || SKY_PRESETS.sunset, [timeOfDay]);
  const dpr = graphicsQuality === 'high' ? [1, 1.5] : [0.85, 1.1];

  return (
    <Canvas
      shadows={graphicsQuality === 'high'}
      dpr={dpr}
      camera={{ position: [0, 52, 86], fov: 44, near: 0.5, far: 740 }}
      gl={{
        antialias: graphicsQuality === 'high',
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <color attach="background" args={[sky.bg]} />
      <fog attach="fog" args={[sky.fog, 175, 460]} />

      {/* 100% Offline Procedural PBR Reflections for Glass, Marble, Walnut & Brass! */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={timeOfDay === 'night' ? 1.2 : 2.2}
          color={timeOfDay === 'sunset' ? '#ffe0b5' : '#ffffff'}
          scale={[60, 20, 1]}
          position={[0, 40, 20]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.4}
          color="#fde68a"
          scale={30}
          position={[50, 25, 30]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#bae6fd"
          scale={[50, 15, 1]}
          position={[-50, 20, -30]}
          rotation={[0, Math.PI / 4, 0]}
        />
      </Environment>

      <ambientLight intensity={sky.ambient} color={sky.ambientColor} />
      <hemisphereLight args={[sky.hemiSky, sky.hemiGround, 0.65]} />
      <directionalLight
        position={sky.sunPos}
        intensity={sky.sunIntensity}
        color={sky.sunColor}
        castShadow={graphicsQuality === 'high'}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-left={-110}
        shadow-camera-right={110}
        shadow-camera-top={110}
        shadow-camera-bottom={-110}
        shadow-camera-far={340}
      />

      <mesh position={sky.sunPos}>
        <sphereGeometry args={[timeOfDay === 'sunset' ? 11 : 7, 20, 20]} />
        <meshBasicMaterial color={sky.sunOrbColor} />
      </mesh>
      {timeOfDay === 'night' && (
        <Stars radius={240} depth={60} count={2200} factor={3.5} fade speed={0.4} />
      )}

      <DubaiCity
        timeOfDay={timeOfDay}
        onSelectLandmark={onSelectLandmark}
        onSelectBuilding={onSelectBuilding}
      />

      <DuyQuangBank
        timeOfDay={timeOfDay}
        viewMode={viewMode}
        isolatedFloor={isolatedFloor}
        selectedRoomId={selectedRoomId}
        emergencyAlert={emergencyAlert}
        payrollActive={payrollActive}
        showInterior={showInterior}
        doorsOpen={Boolean(activeCustomerSim || activeVipGuest)}
        onSelectRoom={onSelectRoom}
        onSelectBank={onSelectBank}
      />

      <BankCharacters
        employees={employees}
        selectedEmployeeId={selectedEmployeeId}
        followedEmployeeId={followedEmployeeId}
        followedEmpPosRef={followedEmpPosRef}
        speakingEmployeeId={speakingEmployeeId}
        taskHighlightId={taskHighlightId}
        activeTaskFx={activeTaskFx}
        activeMeeting={activeMeeting}
        payrollActive={payrollActive}
        activeCustomerSim={activeCustomerSim}
        activeVipGuest={activeVipGuest}
        showAllLabels={showAllLabels}
        onSelectEmployee={onSelectEmployee}
        onSelectCustomer={onSelectCustomer}
      />

      <SimulationEffects
        employees={employees}
        payrollActive={payrollActive}
        activeTaskFx={activeTaskFx}
        activeVipRide={activeVipRide}
        activeCustomerSim={activeCustomerSim}
        activeMeeting={activeMeeting}
      />

      <TrafficAndVehicles
        timeOfDay={timeOfDay}
        activeVipRide={activeVipRide}
        vipCarPosRef={vipCarPosRef}
        vipFleet={vipFleet}
      />

      <EntertainmentDistrict
        timeOfDay={timeOfDay}
        musicState={musicState}
        stageEffectsEnabled={stageEffectsEnabled}
        honorEvent={honorEvent}
        onSelectLandmark={onSelectLandmark}
      />

      <CameraRig
        cameraGoal={cameraGoal}
        cameraCommand={cameraCommand}
        autoOrbit360={autoOrbit360}
        onGoalReached={onGoalReached}
        followVipCar={Boolean(activeVipRide && activeVipRide.stage === 'driving')}
        vipCarPosRef={vipCarPosRef}
        followEmployee={Boolean(followedEmployeeId)}
        followedEmpPosRef={followedEmpPosRef}
        sensitivity={cameraSensitivity}
      />
    </Canvas>
  );
}
