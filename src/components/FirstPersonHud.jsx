import React, { useRef, useState } from 'react';
import {
  Eye,
  User,
  Globe,
  Compass,
  CheckCircle2,
  Receipt,
  Navigation,
  Gamepad2,
  Volume2,
  VolumeX,
  Music2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  Car,
  Play,
} from 'lucide-react';
import { CUSTOMER_JOURNEY_STEPS } from '../scene/worldColliders';

export default function FirstPersonHud({
  cameraMode, // 'fp' | 'tp'
  pointerLocked,
  isSeated,
  drivingVehicle = null,
  drivingSpeedKmh = 0,
  nearestInteractable,
  nearestVehicle = null,
  journeyStep,
  ticketNumber,
  selectedServiceName,
  savedReceiptsCount,
  voiceEnabled,
  sfxEnabled,
  mobileInputRef,
  onToggleFpTp,
  onCycleCamera,
  onExitToOverview,
  onInteract,
  onToggleVehicle,
  onGuideToCurrentStep,
  onAutoRunCustomerJourney,
  onResetJourney,
  onOpenReceipts,
  onOpenBirthdayEvent,
  onToggleVoice,
  onToggleSfx,
  onOpenEscMenu,
}) {
  const [journeyExpanded, setJourneyExpanded] = useState(true);
  const [showMobilePad, setShowMobilePad] = useState(
    () => typeof window !== 'undefined' && (window.innerWidth <= 920 || 'ontouchstart' in window)
  );
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [sprintOn, setSprintOn] = useState(false);

  const joyOriginRef = useRef(null);
  const lookTouchRef = useRef(null);

  if (cameraMode !== 'fp' && cameraMode !== 'tp') return null;

  const currentStepObj =
    CUSTOMER_JOURNEY_STEPS[Math.min(Math.max(0, journeyStep - 1), CUSTOMER_JOURNEY_STEPS.length - 1)] ||
    CUSTOMER_JOURNEY_STEPS[0];

  const handleJoyStart = (e) => {
    const touch = e.touches ? e.touches[0] : e;
    const rect = e.currentTarget.getBoundingClientRect();
    joyOriginRef.current = {
      cx: rect.left + rect.width / 2,
      cy: rect.top + rect.height / 2,
      maxR: rect.width * 0.38,
    };
    handleJoyMove(touch);
  };

  const handleJoyMove = (eOrTouch) => {
    if (!joyOriginRef.current) return;
    const pt = eOrTouch.touches ? eOrTouch.touches[0] : eOrTouch;
    const { cx, cy, maxR } = joyOriginRef.current;
    let dx = pt.clientX - cx;
    let dy = pt.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnobPos({ x: dx, y: dy });
    if (mobileInputRef?.current) {
      mobileInputRef.current.moveX = dx / maxR;
      mobileInputRef.current.moveY = -dy / maxR; // up on joystick = forward
    }
  };

  const handleJoyEnd = () => {
    joyOriginRef.current = null;
    setKnobPos({ x: 0, y: 0 });
    if (mobileInputRef?.current) {
      mobileInputRef.current.moveX = 0;
      mobileInputRef.current.moveY = 0;
    }
  };

  const handleLookTouchStart = (e) => {
    const t = e.touches?.[0];
    if (!t) return;
    lookTouchRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleLookTouchMove = (e) => {
    const t = e.touches?.[0];
    if (!t || !lookTouchRef.current) return;
    const dx = t.clientX - lookTouchRef.current.x;
    const dy = t.clientY - lookTouchRef.current.y;
    lookTouchRef.current = { x: t.clientX, y: t.clientY };
    if (mobileInputRef?.current) {
      mobileInputRef.current.lookDeltaX += dx;
      mobileInputRef.current.lookDeltaY += dy;
    }
  };

  const handleLookTouchEnd = () => {
    lookTouchRef.current = null;
  };

  const toggleSprint = () => {
    const next = !sprintOn;
    setSprintOn(next);
    if (mobileInputRef?.current) {
      mobileInputRef.current.sprint = next;
    }
  };

  return (
    <div className="fp-hud-root">
      {/* Subtle Center Crosshair (First Person only) */}
      {cameraMode === 'fp' && (
        <div className={`fp-crosshair ${nearestInteractable ? 'ready' : ''}`}>
          <span className="fp-dot" />
        </div>
      )}

      {/* Top-Center Mode & Quick Control Strip */}
      <div className="fp-top-strip">
        <button
          className="fp-chip bday-fp-chip"
          onClick={onOpenBirthdayEvent}
          title="Mở Đại tiệc Sinh nhật 3D – Thầy Lê Trung Hiếu (29/12/2026)"
        >
          🎂 Sinh nhật Thầy Hiếu
        </button>

        <span className="fp-mode-badge">
          {cameraMode === 'fp' ? <Eye size={14} /> : <User size={14} />}
          {cameraMode === 'fp' ? 'Góc nhìn T1 (First Person)' : 'Góc nhìn T3 (Third Person)'}
        </span>

        <button className="fp-chip" onClick={onToggleFpTp} title="Phím tắt V">
          {cameraMode === 'fp' ? 'Chuyển Góc nhìn T3 (V)' : 'Chuyển Góc nhìn T1 (V)'}
        </button>

        <button className="fp-chip" onClick={onCycleCamera} title="Phím tắt C: Đổi qua 5 chế độ camera">
          Đổi Camera (C)
        </button>

        <button className="fp-chip gold" onClick={onExitToOverview}>
          <Globe size={13} /> Free Cam
        </button>

        <button
          className={`fp-chip ${showMobilePad ? 'active' : ''}`}
          onClick={() => setShowMobilePad((v) => !v)}
          title="Bật/Tắt Joystick ảo cho điện thoại & tablet"
        >
          <Gamepad2 size={13} /> Joystick
        </button>

        <button className="fp-chip" onClick={onOpenReceipts}>
          <Receipt size={13} /> Hóa đơn ({savedReceiptsCount})
        </button>

        <button
          className={`fp-chip ${voiceEnabled ? 'active' : ''}`}
          onClick={onToggleVoice}
          title="Bật/Tắt Giọng nói AI"
        >
          {voiceEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />} AI Voice
        </button>

        <button
          className={`fp-chip ${sfxEnabled ? 'active' : ''}`}
          onClick={onToggleSfx}
          title="Bật/Tắt Âm thanh môi trường (cửa, máy lấy số, ATM)"
        >
          <Music2 size={13} /> SFX {sfxEnabled ? 'ON' : 'OFF'}
        </button>

        <button className="fp-chip" onClick={onOpenEscMenu}>
          ESC Menu
        </button>
      </div>

      {/* Left 16-Step Interactive Customer Journey Tracker */}
      <div className="fp-journey-card">
        <div className="fp-journey-header" onClick={() => setJourneyExpanded((v) => !v)}>
          <div className="fp-journey-title">
            <Compass size={15} className="text-gold" />
            <span>Hành trình Khách hàng ({Math.min(journeyStep, 16)}/16)</span>
          </div>
          {journeyExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </div>

        <div className="fp-journey-progress">
          <div style={{ width: `${Math.min(100, Math.round((journeyStep / 16) * 100))}%` }} />
        </div>

        {journeyExpanded && (
          <div className="fp-journey-body">
            <div className="fp-current-step">
              <div className="fp-step-badge">Bước {Math.min(journeyStep, 16)} / 16</div>
              <div className="fp-step-name">{currentStepObj.title}</div>
              <div className="fp-step-hint">{currentStepObj.hint}</div>
            </div>

            {(ticketNumber || selectedServiceName) && (
              <div className="fp-customer-meta">
                {selectedServiceName && (
                  <span>
                    <Sparkles size={12} /> {selectedServiceName}
                  </span>
                )}
                {ticketNumber && <span className="fp-ticket-pill">Số thứ tự: {ticketNumber}</span>}
              </div>
            )}

            <div className="fp-journey-actions">
              <button className="btn-primary btn-xs" onClick={onGuideToCurrentStep}>
                <Navigation size={12} /> Tới bước {Math.min(journeyStep, 16)}
              </button>
              <button className="btn-gold btn-xs" onClick={onAutoRunCustomerJourney} title="Chạy tự động trọn bộ 16 bước khách hàng">
                <Play size={12} /> Tự động
              </button>
              <button className="btn-secondary btn-xs" onClick={onResetJourney} title="Đưa về bãi đỗ xe làm lại từ Bước 1">
                <RotateCcw size={12} />
              </button>
            </div>

            <div className="fp-step-mini-list">
              {CUSTOMER_JOURNEY_STEPS.slice(
                Math.max(0, journeyStep - 2),
                Math.min(CUSTOMER_JOURNEY_STEPS.length, journeyStep + 3)
              ).map((st) => (
                <div
                  key={st.id}
                  className={`fp-mini-step ${
                    st.id < journeyStep ? 'done' : st.id === journeyStep ? 'active' : ''
                  }`}
                >
                  <CheckCircle2 size={12} />
                  <span>
                    {st.id}. {st.title}
                  </span>
                </div>
              ))}
            </div>

            <div className="fp-controls-legend">
              <span><b>WASD</b> Di chuyển</span>
              <span><b>Shift</b> Chạy</span>
              <span><b>Space</b> Nhảy</span>
              <span><b>E</b> Tương tác</span>
              <span><b>F</b> Lên/Xuống xe</span>
              <span><b>C</b> 5 Camera</span>
              <span><b>ESC</b> Menu</span>
            </div>
          </div>
        )}
      </div>

      {/* Driving Speedometer & Vehicle Controls HUD when Driving a Vehicle */}
      {drivingVehicle && (
        <div className="driving-hud-pill">
          <div className="driving-speed-gauge">
            <span className="speed-num">{drivingSpeedKmh}</span>
            <span className="speed-unit">KM/H</span>
          </div>
          <div className="driving-info">
            <div className="driving-name"><Car size={13} className="text-gold" /> {drivingVehicle.name}</div>
            <div className="driving-keys">
              <b>W/S</b> Ga/Phanh • <b>A/D</b> Lái • <b>Space</b> Phanh tay • <b>H</b> Còi • <b>L</b> Đèn • <b>F</b> Xuống xe
            </div>
          </div>
          <button className="btn-danger btn-xs" onClick={onToggleVehicle}>
            Xuống xe (F)
          </button>
        </div>
      )}

      {/* Contextual Center-Bottom [F] Vehicle Prompt OR [E] Object Interaction Prompt */}
      {!drivingVehicle && nearestVehicle && (
        <div className="fp-interact-prompt vehicle-prompt" onClick={onToggleVehicle}>
          <div className="fp-keycap">F</div>
          <div className="fp-prompt-text">
            <div className="fp-prompt-label">{nearestVehicle.name}</div>
            <div className="fp-prompt-sub">NHẤN F ĐỂ LÊN XE LÁI TRỰC TIẾP</div>
          </div>
        </div>
      )}

      {!drivingVehicle && !nearestVehicle && (nearestInteractable || isSeated) && (
        <div className="fp-interact-prompt" onClick={onInteract}>
          <div className="fp-keycap">E</div>
          <div className="fp-prompt-text">
            <div className="fp-prompt-label">
              {isSeated ? 'Đang ngồi ghế chờ DUY QUANG BANK' : nearestInteractable?.label}
            </div>
            <div className="fp-prompt-sub">
              {isSeated ? 'NHẤN E ĐỂ ĐỨNG DẬY' : nearestInteractable?.prompt}
            </div>
          </div>
        </div>
      )}

      {/* Subtle PointerLock / Third Person Control Hint (hidden while driving so Driving HUD sits low and unobtrusive) */}
      {!pointerLocked && !showMobilePad && !drivingVehicle && (
        <div className="fp-mouse-hint">
          {cameraMode === 'tp'
            ? 'Góc nhìn Thứ 3 (T3): Kéo chuột xoay 360° quanh nhân vật • Cuộn chuột phóng to/thu nhỏ • WASD bước • Shift chạy • V đổi T1/T3'
            : 'Góc nhìn Thứ 1 (T1): Giữ chuột trái kéo xoay 360° (hoặc nhấp đúp khóa chuột) • V chuyển Góc nhìn T3 • ESC mở menu'}
        </div>
      )}

      {/* Virtual Mobile Joystick & Touch Controls */}
      {showMobilePad && (
        <>
          <div
            className="mobile-joystick-zone"
            onTouchStart={handleJoyStart}
            onTouchMove={handleJoyMove}
            onTouchEnd={handleJoyEnd}
            onMouseDown={handleJoyStart}
            onMouseMove={(e) => {
              if (e.buttons === 1) handleJoyMove(e);
            }}
            onMouseUp={handleJoyEnd}
            onMouseLeave={handleJoyEnd}
          >
            <div className="mobile-joy-base">
              <div
                className="mobile-joy-knob"
                style={{ transform: `translate(${knobPos.x}px, ${knobPos.y}px)` }}
              />
            </div>
            <span className="mobile-joy-label">DI CHUYỂN</span>
          </div>

          <div
            className="mobile-look-pad"
            onTouchStart={handleLookTouchStart}
            onTouchMove={handleLookTouchMove}
            onTouchEnd={handleLookTouchEnd}
          >
            <div className="mobile-action-cluster">
              <button
                className={`mobile-act-btn ${sprintOn ? 'active' : ''}`}
                onClick={toggleSprint}
              >
                Chạy nhanh
              </button>
              <button className="mobile-act-btn gold" onClick={onInteract}>
                Tương tác (E)
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
