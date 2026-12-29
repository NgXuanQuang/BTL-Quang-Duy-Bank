import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowLeft, Award, Sliders, Cake, Sparkles, Volume2 } from 'lucide-react';
import BirthdayStage3D from './BirthdayStage3D';
import BirthdayLighting from './BirthdayLighting';
import BirthdayCameraController from './BirthdayCameraController';
import BirthdayControlPanel from './BirthdayControlPanel';
import HonoraryShareholderProfile from './HonoraryShareholderProfile';
import { birthdayMusicPlayer } from './BirthdayMusicPlayer';
import {
  BIRTHDAY_EVENT_INFO,
  BIRTHDAY_PHASES,
  OFFICIAL_SPEECHES,
  buildStaffWishes,
  speakSequential,
  waitPausable,
} from './BirthdayScriptController';
import { api } from '../services/api';

/**
 * Full-Featured Standalone 3D Birthday Gala Module for THẦY LÊ TRUNG HIẾU (29/12/2026)
 * Inside DUY QUANG BANK 1-Floor Grand Hall — zero impact on existing Open World & 28 Bank Rooms!
 */
export default function BirthdayEvent({ employees = [], onExitToBank }) {
  const staffWishes = useMemo(() => buildStaffWishes(employees), [employees]);

  // Event & Stage State
  const [programStatus, setProgramStatus] = useState('idle'); // 'idle' | 'running' | 'paused' | 'completed'
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [ledMode, setLedMode] = useState('welcome');
  const [lightingMood, setLightingMood] = useState('welcome');
  const [lightsOn, setLightsOn] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [cakeVisible, setCakeVisible] = useState(true);
  const [litCandles, setLitCandles] = useState(12);
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [cakeCut, setCakeCut] = useState(false);
  const [balloonsRising, setBalloonsRising] = useState(false);
  const [confettiBurst, setConfettiBurst] = useState(0);
  const [activeSpeakerId, setActiveSpeakerId] = useState(null);
  const [subtitle, setSubtitle] = useState(null);
  const [toast, setToast] = useState(null);

  // Camera State
  const [cameraControlMode, setCameraControlMode] = useState('auto'); // 'auto' | 'free' | 'orbit360'
  const [activeCameraPreset, setActiveCameraPreset] = useState('stage');
  const [presetNonce, setPresetNonce] = useState(0);
  const [speakerFocusPos, setSpeakerFocusPos] = useState(null);

  // Panels & SQLite History
  const [profileOpen, setProfileOpen] = useState(true);
  const [controlOpen, setControlOpen] = useState(true);
  const [eventHistory, setEventHistory] = useState([]);
  const [musicState, setMusicState] = useState(() => birthdayMusicPlayer.getState());

  // Mutable Execution Control Refs (prevent stale closures during 6-minute async program!)
  const runTokenRef = useRef(0);
  const pausedRef = useRef(false);
  const voiceEnabledRef = useRef(true);
  const candlesBlownRef = useRef(false);
  const cakeCutRef = useRef(false);
  const wishesDeliveredRef = useRef(0);
  const maxPhaseRef = useRef(0);
  const candleTimerRef = useRef(null);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
    if (!voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      birthdayMusicPlayer.setDucked(false);
    }
  }, [voiceEnabled]);

  useEffect(() => {
    const unsub = birthdayMusicPlayer.subscribe(setMusicState);
    api
      .getBirthdayEvents()
      .then((rows) => {
        if (Array.isArray(rows)) setEventHistory(rows);
      })
      .catch(() => {});

    return () => {
      unsub();
      runTokenRef.current += 1;
      if (candleTimerRef.current) clearInterval(candleTimerRef.current);
      birthdayMusicPlayer.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const fireConfetti = useCallback(() => {
    setConfettiBurst((n) => n + 1);
    birthdayMusicPlayer.playConfettiPop();
  }, []);

  // Sequential Candle Ignition (1 -> 12)
  const handleLightCandles = useCallback(() => {
    if (candleTimerRef.current) clearInterval(candleTimerRef.current);
    setCakeVisible(true);
    setCandlesBlown(false);
    candlesBlownRef.current = false;
    setLitCandles(0);
    birthdayMusicPlayer.playCandleSpark();

    let count = 0;
    candleTimerRef.current = setInterval(() => {
      count += 1;
      setLitCandles(count);
      if (count >= 12) {
        clearInterval(candleTimerRef.current);
        candleTimerRef.current = null;
      }
    }, 150);
    showToast('🕯 Đã thắp sáng lần lượt 12 ngọn nến lung linh trên bánh sinh nhật!');
  }, [showToast]);

  const handleBlowCandles = useCallback(() => {
    if (candleTimerRef.current) {
      clearInterval(candleTimerRef.current);
      candleTimerRef.current = null;
    }
    setCandlesBlown(true);
    candlesBlownRef.current = true;
    birthdayMusicPlayer.playBlowCandles();
    showToast('🌬 Thầy Lê Trung Hiếu đã thổi nến! Khói nhẹ bay lên thật ấm áp!');
  }, [showToast]);

  const handleCutCake = useCallback(() => {
    setCakeCut(true);
    cakeCutRef.current = true;
    fireConfetti();
    showToast('🍰 Đã cắt bánh sinh nhật 3 tầng & bắn pháo giấy chúc mừng Thầy Hiếu!');
  }, [fireConfetti, showToast]);

  const persistEventRecord = useCallback(
    async (statusLabel, notes = '') => {
      try {
        const saved = await api.saveBirthdayEvent({
          eventName: BIRTHDAY_EVENT_INFO.eventName,
          honoree: `${BIRTHDAY_EVENT_INFO.honoree} (${BIRTHDAY_EVENT_INFO.profession})`,
          eventDate: BIRTHDAY_EVENT_INFO.eventDate,
          status: statusLabel,
          phasesCompleted: Math.max(1, maxPhaseRef.current + 1),
          candlesBlown: candlesBlownRef.current,
          cakeCut: cakeCutRef.current,
          wishesCount: wishesDeliveredRef.current,
          notes,
        });
        if (saved) {
          setEventHistory((prev) => [saved, ...prev]);
        }
      } catch {
        // ignore if offline
      }
    },
    []
  );

  // Compute exact 3D staff position matching BirthdayStage3D so camera zooms straight onto each wishing employee!
  const getStaffWorldPos = useCallback((empIdx) => {
    const side = empIdx % 2 === 0 ? -1 : 1;
    const sideIdx = Math.floor(empIdx / 2);
    const row = Math.floor(sideIdx / 5);
    const col = sideIdx % 5;
    const x = side * (3.6 + col * 2.45) * 0.72;
    const z = 5.6 + row * 3.1 + (col % 2) * 0.45 - 1.2;
    return [x, 0, z];
  }, []);

  // === CORE 8-PART AUTOMATED GALA RUNNER (Starts cleanly from any phase 0..7!) ===
  const runProgramFromPhase = useCallback(
    async (startIdx = 0) => {
      const token = ++runTokenRef.current;
      pausedRef.current = false;
      setProgramStatus('running');
      setCameraControlMode('auto');
      setSpeakerFocusPos(null);

      const isCancelled = () => runTokenRef.current !== token;
      const getState = () => ({ cancelled: isCancelled(), paused: pausedRef.current });

      const say = (cfg) =>
        speakSequential({
          ...cfg,
          voiceEnabled: voiceEnabledRef.current,
          isCancelled,
          onSubtitle: setSubtitle,
        });

      for (let p = startIdx; p < BIRTHDAY_PHASES.length; p++) {
        if (isCancelled()) return;

        // Wait cleanly if paused between phases
        while (pausedRef.current && !isCancelled()) {
          await new Promise((r) => setTimeout(r, 140));
        }
        if (isCancelled()) return;

        const phase = BIRTHDAY_PHASES[p];
        maxPhaseRef.current = Math.max(maxPhaseRef.current, p);
        setPhaseIndex(p);
        setLedMode(phase.ledMode);
        setLightingMood(phase.lightingMood);
        setActiveCameraPreset(phase.cameraPreset);
        setPresetNonce((n) => n + 1);
        setSpeakerFocusPos(null);

        // Select & play the phase's real WAV music track cleanly (triggered after user click!)
        birthdayMusicPlayer.selectTrack(phase.trackId, true);

        if (p === 0) {
          // PHẦN 1: ĐÓN KHÁCH
          setLightsOn(true);
          setCakeVisible(true);
          setBalloonsRising(false);
          setActiveSpeakerId('honoree');
          await say({
            speaker: 'MC Sự Kiện AI • DUY QUANG BANK',
            role: 'Đại tiệc Sinh nhật Thầy Lê Trung Hiếu (29/12/2026)',
            text: OFFICIAL_SPEECHES.mcWelcome,
            accent: '#f5d061',
            pitch: 1.04,
            rate: 0.98,
          });
          if (!(await waitPausable(2600, getState))) return;
        } else if (p === 1) {
          // PHẦN 2: GIÁM ĐỐC NGUYỄN XUÂN QUANG PHÁT BIỂU
          setActiveSpeakerId('exec-1');
          await say({
            speaker: 'Giám đốc Nguyễn Xuân Quang',
            role: 'Giám đốc • DUY QUANG BANK',
            text: OFFICIAL_SPEECHES.directorSpeech,
            accent: '#f5d061',
            pitch: 0.85,
            rate: 0.96,
          });
          if (!(await waitPausable(2500, getState))) return;
        } else if (p === 2) {
          // PHẦN 3: PHÓ GIÁM ĐỐC PHẠM MINH DUY PHÁT BIỂU
          setActiveSpeakerId('exec-2');
          await say({
            speaker: 'Phó Giám đốc Phạm Minh Duy',
            role: 'Phó Giám đốc • DUY QUANG BANK',
            text: OFFICIAL_SPEECHES.deputySpeech,
            accent: '#38bdf8',
            pitch: 0.94,
            rate: 0.98,
          });
          if (!(await waitPausable(2400, getState))) return;
        } else if (p === 3) {
          // PHẦN 4: VINH DANH CỔ ĐÔNG DANH DỰ
          setActiveSpeakerId('honoree');
          await waitPausable(1600, getState);
          await say({
            speaker: 'MC Vinh Danh • DUY QUANG BANK',
            role: 'Nghi thức Vinh danh Cổ Đông Danh Dự',
            text: OFFICIAL_SPEECHES.honorarySpeech,
            accent: '#fde68a',
            pitch: 1.0,
            rate: 0.96,
          });
          fireConfetti();
          if (!(await waitPausable(3500, getState))) return;
        } else if (p === 4) {
          // PHẦN 5: BẤT NGỜ MANCHESTER UNITED – RED DEVILS
          setActiveSpeakerId('honoree');
          await waitPausable(1800, getState);
          await say({
            speaker: 'MC Sự Kiện • RED DEVILS SPECIAL',
            role: 'Bất ngờ Manchester United – Old Trafford 3D',
            text: OFFICIAL_SPEECHES.muSurprise,
            accent: '#ef4444',
            pitch: 1.04,
            rate: 1.0,
          });
          fireConfetti();
          if (!(await waitPausable(4200, getState))) return;
        } else if (p === 5) {
          // PHẦN 6: HÁT CHÚC MỪNG SINH NHẬT – THẮP NẾN – HAPPY BIRTHDAY – THỔI NẾN – CẮT BÁNH
          setActiveSpeakerId('honoree');
          setBalloonsRising(true);
          setCakeCut(false);
          cakeCutRef.current = false;
          handleLightCandles();
          await say({
            speaker: 'MC Sự Kiện • Nghi thức Bánh Sinh Nhật',
            role: 'Happy Birthday Thầy Lê Trung Hiếu!',
            text: OFFICIAL_SPEECHES.cakeSongIntro,
            accent: '#f5d061',
            pitch: 1.04,
            rate: 0.98,
          });
          // Let the real Happy Birthday orchestra WAV melody shine clearly (~16s full verse!)
          setSubtitle({
            speaker: '🎵 Giai điệu Happy Birthday To You',
            role: 'Toàn thể Ban Lãnh đạo & 30 Nhân sự AI hòa ca chúc mừng Thầy Lê Trung Hiếu!',
            text: 'Happy Birthday to You... Happy Birthday dear Thầy Lê Trung Hiếu... Happy Birthday to You! 🎂🕯🎶',
            accent: '#fde68a',
          });
          if (!(await waitPausable(15500, getState))) return;
          // Blow out candles with smoke wisps!
          handleBlowCandles();
          if (!(await waitPausable(3200, getState))) return;
          // Cut cake + fire celebration confetti!
          handleCutCake();
          await say({
            speaker: 'MC Sự Kiện • DUY QUANG BANK',
            role: 'Chúc mừng sinh nhật 29/12/2026',
            text: OFFICIAL_SPEECHES.cakeBlowDone,
            accent: '#f5d061',
            pitch: 1.04,
            rate: 1.0,
          });
          if (!(await waitPausable(2600, getState))) return;
        } else if (p === 6) {
          // PHẦN 7: TOÀN BỘ 30 NHÂN VIÊN AI LẦN LƯỢT PHÁT LỜI CHÚC TIẾNG VIỆT (KHÔNG CHỒNG GIỌNG!)
          wishesDeliveredRef.current = 0;
          for (let i = 0; i < staffWishes.length; i++) {
            if (isCancelled()) return;
            while (pausedRef.current && !isCancelled()) {
              await new Promise((r) => setTimeout(r, 140));
            }
            if (isCancelled()) return;

            const sw = staffWishes[i];
            setActiveSpeakerId(sw.employeeId);
            setSpeakerFocusPos(getStaffWorldPos(i));
            wishesDeliveredRef.current = i + 1;

            await say({
              speaker: `${sw.name} (${i + 1}/${staffWishes.length})`,
              role: `${sw.title} • ${sw.department}`,
              text: sw.wish,
              accent: i % 2 === 0 ? '#38bdf8' : '#f5d061',
              pitch: sw.pitch,
              rate: sw.rate,
            });
            if (!(await waitPausable(420, getState))) return;
          }
          setSpeakerFocusPos(null);
        } else if (p === 7) {
          // PHẦN 8: KẾT THÚC ĐẠI TIỆC & PHÁO GIẤY TOÀN CẢNH
          setActiveSpeakerId('honoree');
          setBalloonsRising(true);
          fireConfetti();
          await say({
            speaker: 'MC Sự Kiện • DUY QUANG BANK',
            role: 'Bế mạc Đại tiệc Sinh nhật Thầy Lê Trung Hiếu',
            text: OFFICIAL_SPEECHES.finaleSpeech,
            accent: '#f5d061',
            pitch: 1.02,
            rate: 0.98,
          });
          fireConfetti();
          if (!(await waitPausable(3500, getState))) return;
        }
      }

      if (!isCancelled()) {
        setProgramStatus('completed');
        await persistEventRecord('Hoàn thành trọn vẹn 8 phần', 'Đại tiệc Sinh nhật 3D Thầy Lê Trung Hiếu thành công tốt đẹp');
        showToast('🎉 Đại tiệc Sinh nhật Thầy Lê Trung Hiếu đã hoàn thành trọn vẹn & lưu vào SQLite!');
      }
    },
    [
      staffWishes,
      getStaffWorldPos,
      fireConfetti,
      handleLightCandles,
      handleBlowCandles,
      handleCutCake,
      persistEventRecord,
      showToast,
    ]
  );

  // Control Handlers
  const handleStartProgram = () => {
    wishesDeliveredRef.current = 0;
    runProgramFromPhase(0);
  };

  const handlePauseProgram = () => {
    pausedRef.current = true;
    setProgramStatus('paused');
    birthdayMusicPlayer.pause();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
    }
    showToast('⏸ Đã tạm dừng chương trình đại tiệc.');
  };

  const handleResumeProgram = () => {
    pausedRef.current = false;
    setProgramStatus('running');
    birthdayMusicPlayer.play();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
    }
    showToast('▶ Tiếp tục chương trình đại tiệc!');
  };

  const handleJumpPhase = (targetIdx) => {
    const idx = ((targetIdx % BIRTHDAY_PHASES.length) + BIRTHDAY_PHASES.length) % BIRTHDAY_PHASES.length;
    runProgramFromPhase(idx);
  };

  const handleNextPhase = () => {
    handleJumpPhase(phaseIndex + 1);
  };

  const handleReplayProgram = () => {
    setCakeCut(false);
    cakeCutRef.current = false;
    setCandlesBlown(false);
    candlesBlownRef.current = false;
    setLitCandles(12);
    setBalloonsRising(false);
    wishesDeliveredRef.current = 0;
    runProgramFromPhase(0);
    showToast('🔁 Đang phát lại toàn bộ Đại tiệc Sinh nhật từ Phần 1!');
  };

  const handlePlaySingleWish = async (sw) => {
    // Play a single staff member's personal wish cleanly without interrupting or overlapping
    const token = ++runTokenRef.current;
    pausedRef.current = false;
    setProgramStatus('paused');
    setPhaseIndex(6);
    setActiveCameraPreset('staff');
    setCameraControlMode('auto');
    const idx = staffWishes.findIndex((x) => x.employeeId === sw.employeeId);
    if (idx >= 0) setSpeakerFocusPos(getStaffWorldPos(idx));
    setActiveSpeakerId(sw.employeeId);

    await speakSequential({
      speaker: sw.name,
      role: `${sw.title} • ${sw.department}`,
      text: sw.wish,
      accent: '#38bdf8',
      pitch: sw.pitch,
      rate: sw.rate,
      voiceEnabled: voiceEnabledRef.current,
      isCancelled: () => runTokenRef.current !== token,
      onSubtitle: setSubtitle,
    });
  };

  const handleSelectCameraPreset = (presetId) => {
    setActiveCameraPreset(presetId);
    setPresetNonce((n) => n + 1);
    setSpeakerFocusPos(null);
    if (cameraControlMode === 'orbit360') {
      setCameraControlMode('auto');
    }
  };

  const handleEndEvent = async () => {
    runTokenRef.current += 1;
    birthdayMusicPlayer.stop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (programStatus !== 'idle' && programStatus !== 'completed') {
      await persistEventRecord('Kết thúc sớm theo yêu cầu', `Đã chạy tới Phần ${phaseIndex + 1}/8`);
    }
    onExitToBank && onExitToBank();
  };

  return (
    <div className="bday-root">
      {/* === 3D BIRTHDAY GALA CANVAS (1-Floor DUY QUANG BANK Grand Hall) === */}
      <div className="bday-canvas-wrap">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [0, 5.2, 12.2], fov: 46, near: 0.2, far: 260 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <color attach="background" args={[lightingMood === 'mu' ? '#1c0508' : '#060c1c']} />
          <fog attach="fog" args={[lightingMood === 'mu' ? '#1f060a' : '#070e20', 30, 110]} />
          <Stars radius={90} depth={40} count={900} factor={3} fade speed={0.6} />

          <BirthdayLighting mood={lightingMood} lightsOn={lightsOn} />

          <BirthdayStage3D
            ledMode={ledMode}
            phaseIndex={phaseIndex}
            lightsOn={lightsOn}
            cakeVisible={cakeVisible}
            litCandles={litCandles}
            candlesBlown={candlesBlown}
            cakeCut={cakeCut}
            balloonsRising={balloonsRising}
            confettiBurst={confettiBurst}
            activeSpeakerId={activeSpeakerId}
            employees={employees}
            onClickCake={() => handleSelectCameraPreset('cake')}
            onSelectGuest={(g) => showToast(`🎉 Khách mời: ${g.name} (${g.role || g.department || 'DUY QUANG BANK'})`)}
          />

          <BirthdayCameraController
            presetId={activeCameraPreset}
            cameraControlMode={cameraControlMode}
            focusPoint={speakerFocusPos}
            presetNonce={presetNonce}
          />
        </Canvas>
      </div>

      {/* === TOP LUXURY GALA HEADER === */}
      <header className="bday-top-bar">
        <div className="bday-brand">
          <div className="bday-cake-emblem">
            <Cake size={18} />
          </div>
          <div>
            <div className="bday-brand-title">ĐẠI TIỆC SINH NHẬT THẦY LÊ TRUNG HIẾU</div>
            <div className="bday-brand-sub">
              29/12/2026 • ĐH Đại Nam • Cổ Đông Danh Dự • ⚽ Manchester United
            </div>
          </div>
        </div>

        <div className="bday-top-actions">
          <button
            className={`bday-top-pill ${profileOpen ? 'active' : ''}`}
            onClick={() => setProfileOpen((v) => !v)}
          >
            <Award size={14} /> Hồ sơ & Vinh danh
          </button>
          <button
            className={`bday-top-pill ${controlOpen ? 'active' : ''}`}
            onClick={() => setControlOpen((v) => !v)}
          >
            <Sliders size={14} /> Bảng điều khiển
          </button>
          <button className="bday-top-pill gold" onClick={fireConfetti}>
            <Sparkles size={14} /> Bắn pháo giấy
          </button>
          <button className="bday-top-pill exit" onClick={handleEndEvent}>
            <ArrowLeft size={14} /> Quay lại Ngân hàng
          </button>
        </div>
      </header>

      {/* === LEFT DRAWER: INTRO, HONORARY CERTIFICATE, MU CORNER, GUESTS & HISTORY === */}
      <HonoraryShareholderProfile
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        staffWishes={staffWishes}
        activeSpeakerId={activeSpeakerId}
        eventHistory={eventHistory}
        onPlaySingleWish={handlePlaySingleWish}
        onJumpCamera={(preset) => {
          setCameraControlMode('auto');
          handleSelectCameraPreset(preset);
        }}
        onStartEvent={handleStartProgram}
        programStatus={programStatus}
      />

      {/* === RIGHT DRAWER: FULL CONTROL PANEL & REAL AUDIO MUSIC PLAYER === */}
      {controlOpen && (
        <BirthdayControlPanel
          programStatus={programStatus}
          phaseIndex={phaseIndex}
          lightsOn={lightsOn}
          voiceEnabled={voiceEnabled}
          litCandles={litCandles}
          candlesBlown={candlesBlown}
          cakeCut={cakeCut}
          cameraControlMode={cameraControlMode}
          activeCameraPreset={activeCameraPreset}
          musicState={musicState}
          onStartProgram={handleStartProgram}
          onPauseProgram={handlePauseProgram}
          onResumeProgram={handleResumeProgram}
          onJumpPhase={handleJumpPhase}
          onNextPhase={handleNextPhase}
          onReplayProgram={handleReplayProgram}
          onEndEvent={handleEndEvent}
          onToggleLights={() => setLightsOn((v) => !v)}
          onToggleVoice={() => setVoiceEnabled((v) => !v)}
          onFireConfetti={fireConfetti}
          onLightCandles={handleLightCandles}
          onBlowCandles={handleBlowCandles}
          onCutCake={handleCutCake}
          onSetCameraControlMode={setCameraControlMode}
          onSelectCameraPreset={handleSelectCameraPreset}
          onMusicPlay={() => birthdayMusicPlayer.play()}
          onMusicPause={() => birthdayMusicPlayer.pause()}
          onMusicStop={() => birthdayMusicPlayer.stop()}
          onMusicNext={() => birthdayMusicPlayer.next(true)}
          onMusicPrev={() => birthdayMusicPlayer.prev(true)}
          onMusicSelectTrack={(idx) => birthdayMusicPlayer.selectTrack(idx, true)}
          onMusicSeek={(sec) => birthdayMusicPlayer.seek(sec)}
          onMusicVolume={(vol) => birthdayMusicPlayer.setVolume(vol)}
          onMusicToggleMute={() => birthdayMusicPlayer.toggleMute()}
        />
      )}

      {/* === SYNCHRONIZED AI VOICE SUBTITLE BANNER === */}
      {subtitle && (
        <div className="bday-subtitle-bar" style={{ borderColor: subtitle.accent || '#f5d061' }}>
          <div className="bday-sub-head">
            <Volume2 size={14} style={{ color: subtitle.accent || '#f5d061' }} />
            <strong style={{ color: subtitle.accent || '#f5d061' }}>{subtitle.speaker}</strong>
            <span>{subtitle.role}</span>
          </div>
          <p>{subtitle.text}</p>
        </div>
      )}

      {/* === TOAST NOTIFICATION === */}
      {toast && <div className="bday-toast">{toast}</div>}
    </div>
  );
}
