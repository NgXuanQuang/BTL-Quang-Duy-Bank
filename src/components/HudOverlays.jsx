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
} from 'lucide-react';
import { exportReceiptPDF } from '../services/exportEngine';

export const NAV_MODULES = [
  { id: 'overview', label: 'Tổng quan thành phố', icon: Globe },
  { id: 'command', label: 'Trung tâm Điều hành', icon: Cpu },
  { id: 'bank3d', label: 'Ngân hàng 3D', icon: Building2 },
  { id: 'map', label: 'Bản đồ', icon: MapIcon },
  { id: 'staff', label: 'Nhân sự', icon: Users },
  { id: 'departments', label: 'Phòng ban', icon: Layers },
  { id: 'tasks', label: 'Giao nhiệm vụ', icon: ClipboardCheck },
  { id: 'meeting', label: 'Họp', icon: Video },
  { id: 'emergency', label: 'Họp khẩn cấp', icon: AlertTriangle, danger: true },
  { id: 'enterprise', label: 'Quản lý Doanh nghiệp', icon: Briefcase },
  { id: 'reports', label: 'Báo cáo', icon: BarChart3 },
  { id: 'payroll', label: 'Tính lương', icon: Wallet },
  { id: 'customers', label: 'Khách hàng', icon: UserCheck },
  { id: 'vip', label: 'Đưa đón khách', icon: Car },
  { id: 'entertainment', label: 'Khu giải trí', icon: Music },
  { id: 'settings', label: 'Cài đặt', icon: Settings },
];

export function TopHeader({
  timeOfDay,
  setTimeOfDay,
  voiceEnabled,
  setVoiceEnabled,
  activeRole,
  autoModeState,
  onToggleAutoModeQuick,
  onFlyCityOverview,
  onFlyBankExterior,
  onTriggerEmergencyQuick,
}) {
  return (
    <header className="top-hud">
      <div className="brand-cluster">
        <div className="dq-emblem">DQ</div>
        <div>
          <div className="brand-title">DUY QUANG BANK</div>
          <div className="brand-sub">AI SMART BANKING CITY 3D • DUBAI EDITION</div>
        </div>
      </div>

      <div className="header-center-pills">
        <button className="hud-pill" onClick={onFlyCityOverview}>
          <Globe size={14} /> Toàn cảnh TP
        </button>
        <button className="hud-pill gold" onClick={onFlyBankExterior}>
          <Building2 size={14} /> DQ BANK 1 Sàn
        </button>
        <button
          className={`hud-pill ${autoModeState?.running ? 'emerald-active' : ''}`}
          onClick={onToggleAutoModeQuick}
        >
          <Activity size={14} />{' '}
          {autoModeState?.running
            ? autoModeState.paused
              ? 'Auto: Tạm dừng'
              : `Auto: Đang chạy (${autoModeState.speed}x)`
            : 'Tự động Vận hành'}
        </button>
        <button className="hud-pill danger" onClick={onTriggerEmergencyQuick}>
          <AlertTriangle size={14} /> Họp Khẩn Cấp
        </button>
      </div>

      <div className="header-right">
        <div className="leader-badge">
          <Crown size={14} className="text-gold" />
          <span>
            {activeRole === 'director'
              ? 'Giám đốc: Nguyễn Xuân Quang'
              : 'Phó GĐ: Phạm Minh Duy'}
          </span>
        </div>

        <div className="sky-mini">
          <button
            className={timeOfDay === 'day' ? 'active' : ''}
            onClick={() => setTimeOfDay('day')}
            title="Ban ngày"
          >
            <Sun size={14} />
          </button>
          <button
            className={timeOfDay === 'sunset' ? 'active' : ''}
            onClick={() => setTimeOfDay('sunset')}
            title="Hoàng hôn Dubai"
          >
            <Sunset size={14} />
          </button>
          <button
            className={timeOfDay === 'night' ? 'active' : ''}
            onClick={() => setTimeOfDay('night')}
            title="Ban đêm"
          >
            <Moon size={14} />
          </button>
        </div>

        <button
          className={`icon-circle ${voiceEnabled ? 'active' : ''}`}
          onClick={() => setVoiceEnabled(!voiceEnabled)}
          title={voiceEnabled ? 'Tắt giọng nói AI' : 'Bật giọng nói AI'}
        >
          {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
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
              className={`rail-btn ${isActive ? 'active' : ''} ${m.danger ? 'danger' : ''}`}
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
  viewMode,
  isolatedFloor,
  onSetBankView,
  onFlyCityOverview,
}) {
  const zones = [
    { id: 1, label: 'Khu Giao dịch' },
    { id: 2, label: 'Khu Tài chính' },
    { id: 3, label: 'Khu Quản trị' },
    { id: 4, label: 'Khu Lãnh đạo' },
  ];
  return (
    <div className="bottom-3d-bar">
      <button className="cam-chip" onClick={onFlyCityOverview}>
        Toàn cảnh TP
      </button>
      <button
        className={`cam-chip ${viewMode === 'open' && !isolatedFloor ? 'active' : ''}`}
        onClick={() => onSetBankView('open', null)}
      >
        Mở mái 1 Sàn
      </button>
      <button
        className={`cam-chip ${viewMode === 'exterior' ? 'active' : ''}`}
        onClick={() => onSetBankView('exterior', null)}
      >
        Mái kính Dubai
      </button>
      <div className="cam-divider" />
      {zones.map((z) => (
        <button
          key={z.id}
          className={`cam-chip floor ${isolatedFloor === z.id ? 'active' : ''}`}
          onClick={() => onSetBankView('open', z.id)}
        >
          {z.label}
        </button>
      ))}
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
            <Sparkles size={14} /> HÓA ĐƠN MÔ PHỎNG ĐÃ IN ({latestReceipt.receipt_code})
            <button className="hud-mini-x" onClick={onCloseReceipt}><X size={13} /></button>
          </div>
          <div className="sim-hud-sub">Khách: <strong>{latestReceipt.customer_name}</strong></div>
          <div className="sim-hud-sub">{latestReceipt.service_name} • {latestReceipt.amount_label}</div>
          <div className="sim-hud-sub">Xử lý: {latestReceipt.handled_by} ({latestReceipt.room_name})</div>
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
          <div className="sim-hud-title">🚘 {activeVipRide.vehicleModel || 'Rolls-Royce Ghost DQ'}</div>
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
            <Video size={14} /> {activeMeeting.type === 'emergency' ? 'HỌP KHẨN CẤP TRỰC TIẾP' : 'HỌP HỘI ĐỒNG QUẢN TRỊ'} ({liveTranscript.length}/6)
          </div>
          <div className="sim-hud-title">{activeMeeting.title}</div>
          <div className="sim-hud-sub">
            Thành phần: {activeMeeting.attendeeIds?.length || 0} lãnh đạo & trưởng phòng tại phòng họp
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${Math.min(100, (liveTranscript.length / 6) * 100)}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}
