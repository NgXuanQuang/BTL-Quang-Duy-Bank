import React from 'react';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Lightbulb,
  Sparkles,
  Flame,
  Wind,
  Utensils,
  Camera,
  Video,
  Globe,
  RefreshCw,
  LogOut,
  Music,
  Mic,
  MicOff,
  ChevronRight,
} from 'lucide-react';
import { BIRTHDAY_PHASES } from './BirthdayScriptController';
import { BIRTHDAY_CAMERA_LIST } from './BirthdayCameraController';
import { formatAudioTime } from './BirthdayMusicPlayer';

/**
 * Full Interactive Birthday Gala Control Panel & Real Audio Music Player (Sections 5, 7, 8)
 */
export default function BirthdayControlPanel({
  programStatus, // 'idle' | 'running' | 'paused' | 'completed'
  phaseIndex,
  lightsOn,
  voiceEnabled,
  litCandles,
  candlesBlown,
  cakeCut,
  cameraControlMode, // 'auto' | 'free' | 'orbit360'
  activeCameraPreset,
  musicState,
  onStartProgram,
  onPauseProgram,
  onResumeProgram,
  onJumpPhase,
  onNextPhase,
  onReplayProgram,
  onEndEvent,
  onToggleLights,
  onToggleVoice,
  onFireConfetti,
  onLightCandles,
  onBlowCandles,
  onCutCake,
  onSetCameraControlMode,
  onSelectCameraPreset,
  onMusicPlay,
  onMusicPause,
  onMusicStop,
  onMusicNext,
  onMusicPrev,
  onMusicSelectTrack,
  onMusicSeek,
  onMusicVolume,
  onMusicToggleMute,
}) {
  const currentPhase = BIRTHDAY_PHASES[phaseIndex] || BIRTHDAY_PHASES[0];
  const progressPct = musicState?.duration
    ? Math.min(100, Math.round((musicState.currentTime / musicState.duration) * 100))
    : 0;

  return (
    <aside className="bday-control-panel">
      {/* === 1. SCRIPT PROGRAM MASTER CONTROLS === */}
      <div className="bday-panel-section">
        <div className="bday-sec-head">
          <span>🎬 ĐIỀU KHIỂN KỊCH BẢN (8 PHẦN)</span>
          <span className={`bday-status-badge ${programStatus}`}>
            {programStatus === 'running'
              ? 'Đang diễn ra'
              : programStatus === 'paused'
              ? 'Tạm dừng'
              : programStatus === 'completed'
              ? 'Hoàn tất'
              : 'Sẵn sàng'}
          </span>
        </div>

        <div className="bday-active-phase-box">
          <div className="bap-num">Giai đoạn {phaseIndex + 1} / 8 • {currentPhase.durationHint}</div>
          <div className="bap-title">{currentPhase.title}</div>
        </div>

        <div className="bday-btn-grid-2">
          <button
            className="bday-btn gold"
            onClick={onStartProgram}
            disabled={programStatus === 'running'}
          >
            <Play size={13} /> BẮT ĐẦU CHƯƠNG TRÌNH
          </button>
          {programStatus === 'paused' ? (
            <button className="bday-btn emerald" onClick={onResumeProgram}>
              <Play size={13} /> TIẾP TỤC
            </button>
          ) : (
            <button
              className="bday-btn amber"
              onClick={onPauseProgram}
              disabled={programStatus !== 'running'}
            >
              <Pause size={13} /> TẠM DỪNG
            </button>
          )}
          <button className="bday-btn blue" onClick={onNextPhase}>
            <ChevronRight size={13} /> CHUYỂN GIAI ĐOẠN
          </button>
          <button className="bday-btn slate" onClick={onReplayProgram}>
            <RotateCcw size={13} /> PHÁT LẠI
          </button>
        </div>

        {/* 8 Instant Phase Chips */}
        <div className="bday-phase-chips">
          {BIRTHDAY_PHASES.map((ph) => (
            <button
              key={ph.id}
              className={`bday-phase-chip ${phaseIndex === ph.index ? 'active' : ''}`}
              onClick={() => onJumpPhase(ph.index)}
            >
              {ph.shortTitle}
            </button>
          ))}
        </div>
      </div>

      {/* === 2. CAKE CEREMONY, LIGHTING & CONFETTI FX === */}
      <div className="bday-panel-section">
        <div className="bday-sec-head">
          <span>🎂 BÁNH SINH NHẬT, ĐÈN & PHÁO GIẤY</span>
        </div>
        <div className="bday-btn-grid-3">
          <button
            className={`bday-btn ${litCandles > 0 && !candlesBlown ? 'amber' : 'slate'}`}
            onClick={onLightCandles}
          >
            <Flame size={13} /> THẮP NẾN
          </button>
          <button
            className={`bday-btn ${candlesBlown ? 'blue' : 'slate'}`}
            onClick={onBlowCandles}
          >
            <Wind size={13} /> THỔI NẾN
          </button>
          <button
            className={`bday-btn ${cakeCut ? 'emerald' : 'slate'}`}
            onClick={onCutCake}
          >
            <Utensils size={13} /> CẮT BÁNH
          </button>
        </div>

        <div className="bday-btn-grid-3" style={{ marginTop: 6 }}>
          <button className="bday-btn crimson" onClick={onFireConfetti}>
            <Sparkles size={13} /> PHÁO GIẤY
          </button>
          <button
            className={`bday-btn ${lightsOn ? 'gold' : 'slate'}`}
            onClick={onToggleLights}
          >
            <Lightbulb size={13} /> {lightsOn ? 'ĐÈN: BẬT' : 'ĐÈN: TẮT'}
          </button>
          <button
            className={`bday-btn ${voiceEnabled ? 'blue' : 'slate'}`}
            onClick={onToggleVoice}
          >
            {voiceEnabled ? <Mic size={13} /> : <MicOff size={13} />}
            {voiceEnabled ? 'AI VOICE' : 'TẮT VOICE'}
          </button>
        </div>
      </div>

      {/* === 3. REAL AUDIO MUSIC PLAYER (5 REAL WAV TRACKS) === */}
      <div className="bday-panel-section">
        <div className="bday-sec-head">
          <span><Music size={12} style={{ verticalAlign: -2 }} /> TRÌNH PHÁT NHẠC SINH NHẬT (WAV)</span>
          <span className="bday-time-text">
            {formatAudioTime(musicState.currentTime)} / {formatAudioTime(musicState.duration)}
          </span>
        </div>

        <div className="bday-track-card">
          <div className="btc-title">{musicState.track?.title}</div>
          <div className="btc-sub">
            {musicState.track?.subtitle} {musicState.ducked ? '• (Tự giảm nhẹ khi AI nói)' : ''}
          </div>
          <input
            type="range"
            min={0}
            max={musicState.duration || 34}
            step={0.5}
            value={Math.min(musicState.currentTime || 0, musicState.duration || 34)}
            onChange={(e) => onMusicSeek(Number(e.target.value))}
            className="bday-progress-slider"
            style={{ backgroundSize: `${progressPct}% 100%` }}
            aria-label="Thanh tiến trình nhạc sinh nhật"
          />
          <div className="bday-music-controls">
            <button className="bday-m-btn" onClick={onMusicPrev} title="Bài trước">
              <SkipBack size={13} />
            </button>
            {musicState.isPlaying ? (
              <button className="bday-m-btn primary" onClick={onMusicPause} title="Tạm dừng nhạc">
                <Pause size={14} /> Tạm dừng
              </button>
            ) : (
              <button className="bday-m-btn primary" onClick={onMusicPlay} title="Phát nhạc">
                <Play size={14} /> Phát nhạc
              </button>
            )}
            <button className="bday-m-btn" onClick={onMusicStop} title="Dừng hẳn">
              <Square size={13} />
            </button>
            <button className="bday-m-btn" onClick={onMusicNext} title="Bài tiếp theo">
              <SkipForward size={13} />
            </button>
            <button
              className={`bday-m-btn ${musicState.muted ? 'muted' : ''}`}
              onClick={onMusicToggleMute}
              title="Bật/Tắt tiếng nhạc"
            >
              {musicState.muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
          </div>
          <div className="bday-vol-row">
            <span>Âm lượng</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={musicState.muted ? 0 : musicState.volume}
              onChange={(e) => onMusicVolume(Number(e.target.value))}
            />
            <b>{Math.round((musicState.muted ? 0 : musicState.volume) * 100)}%</b>
          </div>

          <div className="bday-track-pills">
            {musicState.tracks.map((tr, idx) => (
              <button
                key={tr.id}
                className={musicState.trackIndex === idx ? 'active' : ''}
                onClick={() => onMusicSelectTrack(idx)}
              >
                {idx === 0
                  ? '1. Đón khách'
                  : idx === 1
                  ? '2. Happy Birthday'
                  : idx === 2
                  ? '3. Vinh danh'
                  : idx === 3
                  ? '4. MU Stadium'
                  : '5. Kết thúc'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* === 4. CINEMATIC CAMERA CONTROLS (AUTO / FREE / 360° + 9 PRESETS) === */}
      <div className="bday-panel-section">
        <div className="bday-sec-head">
          <span><Camera size={12} style={{ verticalAlign: -2 }} /> CAMERA ĐIỆN ẢNH</span>
        </div>
        <div className="bday-btn-grid-3">
          <button
            className={`bday-btn ${cameraControlMode === 'auto' ? 'gold' : 'slate'}`}
            onClick={() => onSetCameraControlMode('auto')}
          >
            <Video size={12} /> TỰ ĐỘNG
          </button>
          <button
            className={`bday-btn ${cameraControlMode === 'free' ? 'blue' : 'slate'}`}
            onClick={() => onSetCameraControlMode('free')}
          >
            <Globe size={12} /> TỰ DO
          </button>
          <button
            className={`bday-btn ${cameraControlMode === 'orbit360' ? 'emerald' : 'slate'}`}
            onClick={() => onSetCameraControlMode('orbit360')}
          >
            <RefreshCw size={12} /> XOAY 360°
          </button>
        </div>

        <div className="bday-cam-preset-grid">
          {BIRTHDAY_CAMERA_LIST.map((cam) => (
            <button
              key={cam.id}
              className={activeCameraPreset === cam.id ? 'active' : ''}
              onClick={() => onSelectCameraPreset(cam.id)}
            >
              {cam.label}
            </button>
          ))}
        </div>
      </div>

      {/* === 5. END EVENT & RETURN TO BANK === */}
      <button className="bday-btn danger-outline full" onClick={onEndEvent}>
        <LogOut size={14} /> KẾT THÚC SỰ KIỆN & QUAY LẠI NGÂN HÀNG
      </button>
    </aside>
  );
}
