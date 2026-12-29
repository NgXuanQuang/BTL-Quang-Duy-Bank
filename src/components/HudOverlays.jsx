import React from 'react';
import {
  Globe,
  Building2,
  Map as MapIcon,
  Users,
  Layers,
  ClipboardCheck,
  Video,
  AlertTriangle,
  BarChart3,
  Wallet,
  UserCheck,
  Car,
  Music,
  Settings,
  Volume2,
  VolumeX,
  Sun,
  Sunset,
  Moon,
  Crown,
  X,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  FileDown,
  Activity,
  Briefcase,
  Cpu,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  Home,
  Eye,
  User,
  PlayCircle,
  Music2,
  Receipt,
  Cloud,
  CloudRain,
  CloudFog,
  Camera,
  Shield,
  Compass,
  Cake,
} from 'lucide-react';
import { exportReceiptPDF } from '../services/exportEngine';

// Section 13 Open-World Menu + Dedicated Birthday Gala + Full Enterprise Modules preserved cleanly!
export const NAV_MODULES = [
  { id: 'birthday', label: 'Sinh nhật 🎂', icon: Cake, highlight: true },
  { id: 'overview', label: 'Open World', icon: Globe },
  { id: 'fp-shortcut', label: 'First Person', icon: Eye },
  { id: 'tp-shortcut', label: 'Third Person', icon: User },
  { id: 'simulation', label: 'Bank Sim', icon: PlayCircle },
  { id: 'staff', label: 'AI Employees', icon: Users },
  { id: 'vehicles', label: 'Vehicles', icon: Car },
  { id: 'camera', label: 'Camera', icon: Camera },
  { id: 'command', label: 'Điều hành', icon: Cpu },
  { id: 'tasks', label: 'Giao việc', icon: ClipboardCheck },
  { id: 'meeting', label: 'Họp AI', icon: Video },
  { id: 'finance', label: 'Tài chính', icon: Wallet },
  { id: 'customers', label: 'Khách hàng', icon: UserCheck },
  { id: 'entertainment', label: 'Giải trí', icon: Music },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const TIME_OPTS = [
  { id: 'morning', label: 'Sáng' },
  { id: 'noon', label: 'Trưa' },
  { id: 'afternoon', label: 'Chiều' },
  { id: 'evening', label: 'Tối' },
  { id: 'night', label: 'Đêm' },
];

const WEATHER_OPTS = [
  { id: 'sunny', label: 'Nắng', icon: Sun },
  { id: 'cloudy', label: 'Mây', icon: Cloud },
  { id: 'rain', label: 'Mưa', icon: CloudRain },
  { id: 'fog', label: 'Sương', icon: CloudFog },
];

export function TopHeader({
  timeOfDay,
  setTimeOfDay,
  weather,
  setWeather,
  voiceEnabled,
  setVoiceEnabled,
  sfxEnabled,
  setSfxEnabled,
  cameraMode,
  savedReceiptsCount,
  onSelectCameraMode,
  onOpenSimCenter,
  onOpenReceipts,
  onOpenBirthdayEvent,
  onTriggerEmergencyQuick,
}) {
  return (
    <header className="top-hud">
      {/* TOP-LEFT: Logo DQ BANK, 5 Time-of-Day, 4 Weather & Bank Status */}
      <div className="brand-cluster">
        <div className="dq-emblem">DQ</div>
        <div>
          <div className="brand-title">DQ BANK</div>
          <div className="brand-sub">OPEN WORLD • 32 AI</div>
        </div>
        <div className="env-micro-bar">
          <div className="env-pill-group" title="5 Mốc Thời Gian: Sáng / Trưa / Chiều / Tối / Đêm">
            {TIME_OPTS.map((t) => (
              <button
                key={t.id}
                className={timeOfDay === t.id ? 'active' : ''}
                onClick={() => setTimeOfDay(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="env-pill-group" title="4 Kiểu Thời Tiết: Nắng / Nhiều mây / Mưa / Sương mù">
            {WEATHER_OPTS.map((w) => {
              const WIcon = w.icon;
              return (
                <button
                  key={w.id}
                  className={weather === w.id ? 'active' : ''}
                  onClick={() => setWeather(w.id)}
                  title={w.label}
                >
                  <WIcon size={11} /> {w.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CENTER: Big Birthday Gala Launch Button + Quick Camera & Simulation Bar */}
      <div className="header-center-pills">
        <button
          className="hud-pill bday-launch-btn"
          onClick={onOpenBirthdayEvent}
          title="Mở Đại tiệc Sinh nhật 3D – Thầy Lê Trung Hiếu (29/12/2026)"
        >
          🎂 TỔ CHỨC SINH NHẬT THẦY HIẾU
        </button>
        <button
          className={`hud-pill ${cameraMode === 'tp' ? 'emerald-active' : 'gold'}`}
          onClick={() => onSelectCameraMode('tp')}
        >
          <User size={13} /> T3
        </button>
        <button
          className={`hud-pill ${cameraMode === 'fp' ? 'emerald-active' : ''}`}
          onClick={() => onSelectCameraMode('fp')}
        >
          <Eye size={13} /> T1
        </button>
        <button className="hud-pill" onClick={onOpenSimCenter}>
          <PlayCircle size={13} /> Sim (14)
        </button>
        <button className="hud-pill" onClick={onOpenReceipts} title="Xem danh sách Hóa đơn điện tử mô phỏng">
          <Receipt size={13} /> HĐ ({savedReceiptsCount || 0})
        </button>
        <button className="hud-pill danger" onClick={onTriggerEmergencyQuick}>
          <AlertTriangle size={13} /> Khẩn
        </button>
      </div>

      {/* RIGHT: Independent Voice & SFX Audio Controls */}
      <div className="header-right">
        <button
          className={`icon-circle ${voiceEnabled ? 'active' : ''}`}
          onClick={() => setVoiceEnabled(!voiceEnabled)}
          title={voiceEnabled ? 'Tắt giọng nói AI tiếng Việt' : 'Bật giọng nói AI tiếng Việt'}
        >
          {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
        <button
          className={`icon-circle ${sfxEnabled ? 'active' : ''}`}
          onClick={() => setSfxEnabled && setSfxEnabled(!sfxEnabled)}
          title={sfxEnabled ? 'Tắt âm thanh môi trường' : 'Bật âm thanh môi trường'}
        >
          <Music2 size={14} />
        </button>
      </div>
    </header>
  );
}

export function LeftNavRail({
  activeModule,
  drawerOpen,
  onSelectModule,
  onToggleDrawer,
}) {
  return (
    <aside className="left-rail">
      <div className="rail-scroll">
        {NAV_MODULES.map((m) => {
          const Icon = m.icon;
          const isActive = drawerOpen && activeModule === m.id;
          return (
            <button
              key={m.id}
              className={`rail-btn ${isActive ? 'active' : ''} ${m.danger ? 'danger' : ''} ${m.highlight ? 'bday-rail-highlight' : ''}`}
              onClick={() => onSelectModule(m.id)}
              title={m.label}
            >
              <Icon size={17} />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>
      <button className="rail-collapse-btn" onClick={onToggleDrawer} title="Ẩn/Hiện bảng điều khiển">
        {drawerOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>
    </aside>
  );
}

export function Bottom3DControlBar({
  cameraMode,
  viewMode,
  autoOrbit360,
  simFollowThirdPerson = false,
  onSelectCameraMode,
  onToggleSimFollowT3,
  onToggleRoof,
  onToggleOrbit360,
  onZoomIn,
  onZoomOut,
  onResetCam,
}) {
  if (cameraMode === 'fp' || cameraMode === 'tp' || cameraMode === 'cctv') return null;

  return (
    <div className="bottom-3d-bar">
      <button
        className="cam-chip gold-chip"
        onClick={() => onSelectCameraMode('tp')}
        title="Third Person (T3) — Điều khiển nhân vật & lái xe (WASD/Shift/Space/E/F)"
      >
        <User size={13} /> Third Person
      </button>
      <button
        className="cam-chip"
        onClick={() => onSelectCameraMode('fp')}
        title="First Person (T1) — Góc nhìn từ mắt khách hàng"
      >
        <Eye size={13} /> First Person
      </button>
      <button
        className={`cam-chip ${cameraMode === 'free' ? 'active' : ''}`}
        onClick={() => onSelectCameraMode('free')}
        title="Free Camera — Bay tự do toàn thành phố (WASD + Q/E lên xuống)"
      >
        <Compass size={13} /> Free Cam
      </button>
      <button
        className={`cam-chip ${cameraMode === 'cinematic' ? 'active' : ''}`}
        onClick={() => onSelectCameraMode('cinematic')}
        title="Cinematic Camera — Quay kiến trúc tự động mượt mà"
      >
        <Video size={13} /> Cinematic
      </button>
      <button
        className={`cam-chip ${cameraMode === 'cctv' ? 'active' : ''}`}
        onClick={() => onSelectCameraMode('cctv')}
        title="Security Camera — 6 Kênh Camera An Ninh CCTV"
      >
        <Shield size={13} /> CCTV
      </button>
      <button
        className={`cam-chip ${simFollowThirdPerson ? 'active' : ''}`}
        onClick={onToggleSimFollowT3}
        title="T3 bám theo nhân vật mô phỏng"
      >
        <Activity size={13} /> T3 Sim
      </button>
      <button
        className={`cam-chip ${viewMode === 'open' ? 'active' : ''}`}
        onClick={onToggleRoof}
      >
        {viewMode === 'open' ? 'Xem tòa nhà' : 'Xem bên trong'}
      </button>
      <button className="cam-chip icon-only" onClick={onZoomIn} title="Phóng to">
        <ZoomIn size={14} />
      </button>
      <button className="cam-chip icon-only" onClick={onZoomOut} title="Thu nhỏ">
        <ZoomOut size={14} />
      </button>
      <button className="cam-chip icon-only" onClick={onResetCam} title="Về góc nhìn mặc định">
        <Home size={14} />
      </button>
    </div>
  );
}

export function SubtitleBar({ subtitle, onDismiss }) {
  if (!subtitle || !subtitle.text) return null;
  return (
    <div className="subtitle-dock" style={{ borderColor: subtitle.accent || '#d4af37' }}>
      <div className="subtitle-wave">
        <span />
        <span />
        <span />
      </div>
      <div className="subtitle-content">
        <div className="subtitle-speaker">
          <strong style={{ color: subtitle.accent || '#fde68a' }}>{subtitle.speaker}</strong>
          <span>{subtitle.role}</span>
        </div>
        <div className="subtitle-text">“{subtitle.text}”</div>
      </div>
      <button className="subtitle-close" onClick={onDismiss} title="Tắt lời nói hiện tại">
        <X size={15} />
      </button>
    </div>
  );
}

export function EmergencyBanner({ active, reason, priority, onDismiss }) {
  if (!active) return null;
  return (
    <div className="emergency-global-banner">
      <AlertTriangle size={18} />
      <div>
        <strong>CẢNH BÁO KHẨN CẤP TOÀN NGÂN HÀNG ({priority})</strong> — {reason}
      </div>
      <button onClick={onDismiss}>Đóng thông báo</button>
    </div>
  );
}

export function ToastNotice({ toast }) {
  if (!toast) return null;
  return <div className={`toast-notice ${toast.type || 'info'}`}>{toast.message}</div>;
}

export function SimulationLiveHud({
  activeCustomerSim,
  latestReceipt,
  onCloseReceipt,
  activeVipRide,
  activeTaskFx,
  payrollStage,
  activeMeeting,
  meetingWaitingState,
  liveTranscript,
}) {
  const hasAny = Boolean(
    activeCustomerSim || latestReceipt || activeVipRide || activeTaskFx || payrollStage || activeMeeting
  );
  if (!hasAny) return null;

  return (
    <div className="sim-live-hud">
      {activeCustomerSim && (
        <div className="sim-hud-card cyan">
          <div className="sim-hud-head">
            <Activity size={14} /> MÔ PHỎNG KHÁCH HÀNG 3D ({activeCustomerSim.stepIndex + 1}/10)
          </div>
          <div className="sim-hud-title">👤 {activeCustomerSim.customerName}</div>
          <div className="sim-hud-sub">Dịch vụ: {activeCustomerSim.serviceName}</div>
          <div className="sim-hud-stage">Bước hiện tại: <strong>{activeCustomerSim.stepLabel}</strong></div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${((activeCustomerSim.stepIndex + 1) / 10) * 100}%` }} />
          </div>
        </div>
      )}

      {latestReceipt && (
        <div className="sim-hud-card gold">
          <div className="sim-hud-head">
            <Sparkles size={14} /> HÓA ĐƠN MÔ PHỎNG ĐÃ IN ({latestReceipt.receipt_code || latestReceipt.receiptCode})
            <button className="hud-mini-x" onClick={onCloseReceipt}><X size={13} /></button>
          </div>
          <div className="sim-hud-sub">Khách: <strong>{latestReceipt.customer_name || latestReceipt.customerName}</strong></div>
          <div className="sim-hud-sub">
            {latestReceipt.service_name || latestReceipt.serviceName} • {latestReceipt.amount_label || latestReceipt.amountLabel}
          </div>
          <div className="sim-hud-sub">
            Xử lý: {latestReceipt.handled_by || latestReceipt.staffName} ({latestReceipt.room_name || latestReceipt.roomName || 'Quầy giao dịch'})
          </div>
          <button className="btn-gold btn-sm full" style={{ marginTop: 6 }} onClick={() => exportReceiptPDF(latestReceipt)}>
            <FileDown size={13} /> Tải Hóa Đơn PDF (Giả lập)
          </button>
        </div>
      )}

      {activeVipRide && (
        <div className="sim-hud-card gold">
          <div className="sim-hud-head">
            <Car size={14} /> GPS XE SANG ĐƯA ĐÓN VIP TRỰC TIẾP
          </div>
          <div className="sim-hud-title">🚘 {activeVipRide.vehicleModel || activeVipRide.carModel || 'Rolls-Royce Ghost DQ'}</div>
          <div className="sim-hud-sub">Khách VIP: <strong>{activeVipRide.customerName}</strong></div>
          <div className="sim-hud-metrics">
            <span>Tài xế: {activeVipRide.driverName || 'Trần Quang Minh'}</span>
            <span>Tốc độ: <strong>{activeVipRide.stage === 'driving' ? '54 km/h' : '0 km/h (Đã tới)'}</strong></span>
            <span>Còn lại: <strong>{Math.max(0, Math.round((1 - (activeVipRide.carProgress || 0)) * 240))}m</strong></span>
          </div>
          <div className="progress-track">
            <div className="progress-fill done" style={{ width: `${Math.round((activeVipRide.carProgress || 0) * 100)}%` }} />
          </div>
        </div>
      )}

      {activeTaskFx && (
        <div className="sim-hud-card cyan">
          <div className="sim-hud-head">
            <Activity size={14} /> AI ĐANG THỰC THI NHIỆM VỤ 3D
          </div>
          <div className="sim-hud-title">{activeTaskFx.title}</div>
          <div className="sim-hud-sub">Phụ trách: <strong>{activeTaskFx.employeeName}</strong> ({activeTaskFx.department})</div>
          <div className="sim-hud-stage">{activeTaskFx.stageLabel} • <strong>{activeTaskFx.progress}%</strong></div>
          <div className="progress-track">
            <div className={`progress-fill ${activeTaskFx.progress >= 100 ? 'done' : ''}`} style={{ width: `${activeTaskFx.progress}%` }} />
          </div>
        </div>
      )}

      {payrollStage && (
        <div className="sim-hud-card gold">
          <div className="sim-hud-head">
            <Wallet size={14} /> QUY TRÌNH TRẢ LƯƠNG 3D – PHÒNG KẾ TOÁN
          </div>
          <div className="sim-hud-title">{payrollStage.period} • 32/32 Nhân sự</div>
          <div className="sim-hud-stage">{payrollStage.label}</div>
          <div className="progress-track">
            <div className="progress-fill done" style={{ width: `${payrollStage.percent}%` }} />
          </div>
        </div>
      )}

      {activeMeeting && (
        <div className={`sim-hud-card ${activeMeeting.type === 'emergency' ? 'red' : 'gold'}`}>
          <div className="sim-hud-head">
            <Video size={14} /> {activeMeeting.type === 'emergency' ? 'HỌP KHẨN CẤP TRỰC TIẾP' : 'HỌP HỘI ĐỒNG QUẢN TRỊ'}{' '}
            {meetingWaitingState && !meetingWaitingState.allSeated
              ? `(${meetingWaitingState.seated}/${meetingWaitingState.total} đã ngồi)`
              : `(${liveTranscript.length}/6)`}
          </div>
          <div className="sim-hud-title">{activeMeeting.title}</div>
          <div className="sim-hud-sub">
            {meetingWaitingState && !meetingWaitingState.allSeated ? (
              <>
                ⏳ Đang chờ ngồi đủ ghế ({meetingWaitingState.seated}/{meetingWaitingState.total}) rồi mới bắt đầu nói chuyện...
                {meetingWaitingState.pendingNames?.length > 0 && (
                  <div style={{ marginTop: 3, fontSize: 11, opacity: 0.9 }}>
                    Đang đi vào: {meetingWaitingState.pendingNames.slice(0, 4).join(', ')}
                    {meetingWaitingState.pendingNames.length > 4 ? ` +${meetingWaitingState.pendingNames.length - 4}` : ''}
                  </div>
                )}
              </>
            ) : (
              `Thành phần: ${activeMeeting.attendeeIds?.length || 0} lãnh đạo & trưởng phòng đã ngồi ổn định`
            )}
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${
                  meetingWaitingState && !meetingWaitingState.allSeated
                    ? Math.round((meetingWaitingState.seated / Math.max(1, meetingWaitingState.total)) * 100)
                    : Math.min(100, (liveTranscript.length / 6) * 100)
                }%`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
