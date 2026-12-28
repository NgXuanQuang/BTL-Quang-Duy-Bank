import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Square,
  StepForward,
  UserCheck,
  CreditCard,
  ArrowLeftRight,
  Banknote,
  PiggyBank,
  MessageCircle,
  Users,
  AlertTriangle,
  UserPlus,
  Wallet,
  Car,
  Building2,
  Eye,
  User,
  Receipt,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Video,
  Gauge,
  FileBarChart,
  ClipboardCheck,
} from 'lucide-react';
import { SIMULATION_WORKFLOWS } from '../services/simulationWorkflows';

export const SIMULATION_SCENARIOS = [
  {
    id: 'customer-arrive',
    title: 'Mô phỏng khách hàng đến ngân hàng',
    category: 'Khách hàng',
    icon: UserCheck,
    desc: '12 bước chậm rõ nét: Đỗ xe → Qua hồ gương → Bảo vệ → Cửa mở → Đại sảnh → Hướng dẫn → Lễ tân AI → Tra cứu → Kiosk → Lấy số → Ngồi chờ → Gọi lượt.',
    accent: '#38bdf8',
  },
  {
    id: 'open-account',
    title: 'Mô phỏng mở tài khoản',
    category: 'Giao dịch',
    icon: CreditCard,
    desc: '13 bước chi tiết: Vào cổng → Lễ tân → Lấy số → Chờ → Quầy 01 → eKYC khuôn mặt → Kiểm soát KYC → IT tạo TK đẹp → Cấp thẻ Đen → Hóa đơn → Rời ngân hàng.',
    accent: '#22d3ee',
  },
  {
    id: 'transfer',
    title: 'Mô phỏng chuyển tiền',
    category: 'Giao dịch',
    icon: ArrowLeftRight,
    desc: '13 bước chi tiết: Vào sảnh → Lễ tân → Lấy số → Chờ → Quầy 01 → Lập lệnh 85Tr → Rủi ro quét AML → OTP sinh trắc → Kiểm soát duyệt → Sổ cái & Hóa đơn.',
    accent: '#0ea5e9',
  },
  {
    id: 'withdraw',
    title: 'Mô phỏng rút tiền',
    category: 'Giao dịch',
    icon: Banknote,
    desc: '12 bước chi tiết: Vào cổng → Lễ tân → Kiểm tra ATM 24/7 → Lấy số → Chờ → Quầy 02 → Sinh trắc → Máy đếm tiền AI → Ký điện tử → Hóa đơn → An ninh tiễn.',
    accent: '#14b8a6',
  },
  {
    id: 'savings',
    title: 'Mô phỏng gửi tiết kiệm',
    category: 'Giao dịch',
    icon: PiggyBank,
    desc: '13 bước chi tiết: Vào cổng → Xem bảng lãi suất → Lễ tân → Lấy số → Chờ VIP → Quầy 01 (250Tr) → Tài chính cân đối vốn → Kế toán ghi sổ → Sổ điện tử.',
    accent: '#10b981',
  },
  {
    id: 'advisory',
    title: 'Mô phỏng tư vấn khách hàng',
    category: 'Khách hàng',
    icon: MessageCircle,
    desc: '12 bước chi tiết: Vào sảnh → Xác nhận hẹn → Sang Quầy Tư vấn → Phân tích mục tiêu → Phòng AI chạy 1.000 kịch bản → Pháp chế duyệt → CSKH kích hoạt VIP.',
    accent: '#6366f1',
  },
  {
    id: 'ai-meeting',
    title: 'Mô phỏng họp nhân viên AI',
    category: 'Điều hành',
    icon: Users,
    desc: '12 bước chi tiết: Triệu tập 28 phòng → Mở cửa → 9 nhân sự vào ghế → Giám đốc, Kinh doanh, Kế toán, Rủi ro, AI, Phó GĐ phát biểu → Biểu quyết & Biên bản.',
    accent: '#f5d061',
  },
  {
    id: 'emergency-meeting',
    title: 'Mô phỏng họp khẩn cấp',
    category: 'Điều hành',
    icon: AlertTriangle,
    desc: '12 bước chi tiết: Phát hiện cảnh báo → Đèn đỏ & còi → Mở Phòng Khẩn → Triệu tập → An ninh, IT tường lửa AI, Rủi ro, Kiểm toán báo cáo → Giải trừ & lưu log.',
    accent: '#ef4444',
  },
  {
    id: 'recruitment',
    title: 'Mô phỏng tuyển dụng nhân viên',
    category: 'Nhân sự',
    icon: UserPlus,
    desc: '12 bước chi tiết: Kế hoạch HR → Đăng tin → AI lọc 45 CV → Đón ứng viên 3D từ cổng → Lễ tân → Sang phòng → Phỏng vấn → Phòng AI chấm 96đ → Phó GĐ duyệt → Offer.',
    accent: '#a855f7',
  },
  {
    id: 'attendance',
    title: 'Mô phỏng chấm công nhân sự',
    category: 'Nhân sự',
    icon: ClipboardCheck,
    desc: '10 bước chi tiết: Quét khuôn mặt AI 30 NV → Lưu bảng công SQLite → Đối chiếu ca/nghỉ phép → Cập nhật KPI → Báo cáo Lãnh đạo.',
    accent: '#ec4899',
  },
  {
    id: 'payroll',
    title: 'Mô phỏng trả lương toàn ngân hàng',
    category: 'Nhân sự',
    icon: Wallet,
    desc: '10 bước chi tiết: Bàn giao công → Tính lương cơ bản & phụ cấp → Thưởng KPI → Kiểm toán chéo → GĐ duyệt → Chi trả 32 phiếu PDF.',
    accent: '#f59e0b',
  },
  {
    id: 'vip-shuttle',
    title: 'Mô phỏng đưa đón khách VIP',
    category: 'VIP',
    icon: Car,
    desc: '12 bước chi tiết: Nhận đặt xe → Rolls-Royce xuất bãi → Đại lộ Bắc/Đông/Quảng trường → Làn VIP → Mở cửa đón → Phòng Khách VIP.',
    accent: '#d4af37',
  },
  {
    id: 'eod-report',
    title: 'Mô phỏng báo cáo cuối ngày',
    category: 'Điều hành',
    icon: FileBarChart,
    desc: '9 bước chi tiết: Thu thập giao dịch & doanh thu → Rà soát rủi ro & KPI → Phòng AI tổng hợp → AI đọc báo cáo → Giám đốc duyệt lưu SQLite.',
    accent: '#22d3ee',
  },
  {
    id: 'full-bank',
    title: 'Mô phỏng hoạt động toàn ngân hàng',
    category: 'Tổng hợp',
    icon: Building2,
    desc: '12 bước toàn diện: Khởi động 28 phòng → Chấm công → GĐ giao ban → Khách vào/giao dịch → Siêu xe VIP → KPI AI → Kế toán → Báo cáo.',
    accent: '#22c55e',
  },
];

const STATUS_BADGES = {
  idle: { label: 'Sẵn sàng', cls: 'idle' },
  running: { label: 'Đang chạy', cls: 'running' },
  paused: { label: 'Tạm dừng', cls: 'paused' },
  completed: { label: 'Hoàn tất', cls: 'completed' },
  stopped: { label: 'Đã dừng', cls: 'stopped' },
};

export default function SimulationCenterPanel({
  simStates = {},
  cameraMode,
  simSpeed = 1,
  simFollowThirdPerson = false,
  savedReceiptsCount = 0,
  onSetSimSpeed,
  onToggleSimFollowT3,
  onStartSim,
  onPauseSim,
  onResumeSim,
  onStopSim,
  onResetSim,
  onStopAllSims,
  onEnterFirstPerson,
  onEnterThirdPerson,
  onOpenReceipts,
}) {
  const [filterCat, setFilterCat] = useState('Tất cả');
  const [expandedIds, setExpandedIds] = useState({ 'customer-arrive': true });
  const categories = ['Tất cả', 'Khách hàng', 'Giao dịch', 'Điều hành', 'Nhân sự', 'VIP', 'Tổng hợp'];

  const visibleScenarios =
    filterCat === 'Tất cả'
      ? SIMULATION_SCENARIOS
      : SIMULATION_SCENARIOS.filter((s) => s.category === filterCat);

  const runningCount = Object.values(simStates).filter((s) => s?.status === 'running').length;

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="panel-body">
      {/* First Person & Third Person Interactive Customer Launch Banner */}
      <div className="fp-launch-hero">
        <div className="fp-launch-top">
          <div>
            <div className="fp-launch-tag">NHẬP VAI KHÁCH HÀNG 3D • GÓC NHÌN T1 &amp; T3</div>
            <h4>Chế Độ First Person (T1) &amp; Third Person (T3)</h4>
            <p>
              Điều khiển nhân vật 3D khớp nối chuyển động như thật: đi bộ, chạy nhanh, ngồi ghế chờ, vẫy chào, tương tác [E] và xem góc nhìn T3 xoay 360° + cuộn zoom!
            </p>
          </div>
        </div>
        <div className="fp-launch-btns">
          <button
            className={`btn-gold ${cameraMode === 'tp' ? 'ring-active' : ''}`}
            onClick={onEnterThirdPerson}
          >
            <User size={15} /> Góc nhìn Thứ 3 (T3)
          </button>
          <button
            className={`btn-primary ${cameraMode === 'fp' ? 'ring-active' : ''}`}
            onClick={onEnterFirstPerson}
          >
            <Eye size={15} /> Góc nhìn Thứ 1 (T1)
          </button>
          <button className="btn-secondary" onClick={onOpenReceipts}>
            <Receipt size={15} /> Kho Hóa đơn ({savedReceiptsCount})
          </button>
        </div>
      </div>

      {/* Simulation Center Summary, T3 Follow Toggle & Speed Controls */}
      <div className="section-block">
        <div className="sim-center-head">
          <div>
            <div className="section-title" style={{ marginBottom: 2 }}>
              SIMULATION CENTER • 14 Kịch Bản Độc Lập
            </div>
            <div className="sim-center-sub">
              Đang chạy: <b>{runningCount}</b> • Tổng <b>{Object.values(SIMULATION_WORKFLOWS).reduce((s, w) => s + (w.steps?.length || 0), 0)}</b> bước quy trình chi tiết
            </div>
          </div>
          {runningCount > 0 && (
            <button className="btn-danger btn-xs" onClick={onStopAllSims}>
              <Square size={12} /> Dừng tất cả
            </button>
          )}
        </div>

        {/* Third-Person Simulation Follow Toggle + Speed Selector */}
        <div className="sim-toolbar-strip">
          <button
            className={`sim-t3-toggle ${simFollowThirdPerson ? 'active' : ''}`}
            onClick={onToggleSimFollowT3}
            title="Camera góc nhìn Thứ 3 tự động đi sát phía sau nhân vật mô phỏng trong suốt 9-10 bước"
          >
            <Video size={13} /> {simFollowThirdPerson ? 'Đang bật: Góc nhìn T3 theo nhân vật' : 'Bật Góc nhìn T3 theo mô phỏng'}
          </button>
          <div className="sim-speed-group" title="Chọn tốc độ diễn tiến các bước (0.5x siêu chậm quan sát từng chi tiết)">
            <Gauge size={12} className="text-gold" />
            {[0.5, 0.75, 1, 1.5].map((spd) => (
              <button
                key={spd}
                className={simSpeed === spd ? 'active' : ''}
                onClick={() => onSetSimSpeed && onSetSimSpeed(spd)}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        <div className="sim-cat-filters">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`sim-cat-pill ${filterCat === cat ? 'active' : ''}`}
              onClick={() => setFilterCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* All 12 Scenario Cards with Expandable 9-10 Step Timeline + Independent START / PAUSE / RESUME / STOP / RESET */}
        <div className="sim-scenario-list">
          {visibleScenarios.map((sc) => {
            const Icon = sc.icon;
            const wf = SIMULATION_WORKFLOWS[sc.id];
            const totalSteps = wf?.steps?.length || 9;
            const st = simStates[sc.id] || {
              status: 'idle',
              progress: 0,
              stepIndex: -1,
              totalSteps,
              log: 'Sẵn sàng — Nhấn START để bắt đầu quy trình.',
            };
            const badge = STATUS_BADGES[st.status] || STATUS_BADGES.idle;
            const isRunning = st.status === 'running';
            const isPaused = st.status === 'paused';
            const isExpanded = Boolean(expandedIds[sc.id] || isRunning || isPaused);

            return (
              <div
                key={sc.id}
                className={`sim-scenario-card ${isRunning ? 'is-running' : ''} ${isPaused ? 'is-paused' : ''}`}
                style={{ '--sc-accent': sc.accent }}
              >
                <div className="sim-card-top">
                  <div className="sim-card-icon" style={{ color: sc.accent }}>
                    <Icon size={17} />
                  </div>
                  <div className="sim-card-info">
                    <div className="sim-card-title">
                      {sc.title} <span className="sim-step-count-tag">{totalSteps} bước</span>
                    </div>
                    <div className="sim-card-desc">{sc.desc}</div>
                  </div>
                  <span className={`sim-status-pill ${badge.cls}`}>{badge.label}</span>
                </div>

                {/* Progress Bar & Live Step Log */}
                <div className="sim-progress-row">
                  <div className="sim-progress-bar">
                    <div style={{ width: `${st.progress || 0}%`, background: sc.accent }} />
                  </div>
                  <span className="sim-pct">
                    {st.stepIndex >= 0 ? `${Math.min(st.stepIndex + 1, totalSteps)}/${totalSteps}` : `${st.progress || 0}%`}
                  </span>
                </div>
                <div className="sim-live-log">{st.log}</div>

                {/* Exact 5 Independent Control Buttons: START, PAUSE, RESUME, STOP, RESET */}
                <div className="sim-5-controls">
                  <button
                    className="sim-ctl start"
                    disabled={isRunning || isPaused}
                    onClick={() => onStartSim(sc.id)}
                    title="Bắt đầu kịch bản"
                  >
                    <Play size={11} /> START
                  </button>
                  <button
                    className="sim-ctl pause"
                    disabled={!isRunning}
                    onClick={() => onPauseSim(sc.id)}
                    title="Tạm dừng kịch bản"
                  >
                    <Pause size={11} /> PAUSE
                  </button>
                  <button
                    className="sim-ctl resume"
                    disabled={!isPaused}
                    onClick={() => onResumeSim(sc.id)}
                    title="Tiếp tục kịch bản"
                  >
                    <StepForward size={11} /> RESUME
                  </button>
                  <button
                    className="sim-ctl stop"
                    disabled={!isRunning && !isPaused}
                    onClick={() => onStopSim(sc.id)}
                    title="Dừng hẳn kịch bản"
                  >
                    <Square size={11} /> STOP
                  </button>
                  <button
                    className="sim-ctl reset"
                    onClick={() => onResetSim(sc.id)}
                    title="Đặt lại kịch bản về ban đầu"
                  >
                    <RotateCcw size={11} /> RESET
                  </button>
                </div>

                {/* Expandable 9–10 Step Process Checklist */}
                <button
                  type="button"
                  className="sim-steps-toggle"
                  onClick={() => toggleExpand(sc.id)}
                >
                  <span>Xem chi tiết {totalSteps} quy trình</span>
                  {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>

                {isExpanded && wf?.steps && (
                  <div className="sim-steps-timeline">
                    {wf.steps.map((stepObj, idx) => {
                      const done = st.status === 'completed' || (typeof st.stepIndex === 'number' && idx < st.stepIndex);
                      const active = (isRunning || isPaused) && st.stepIndex === idx;
                      return (
                        <div
                          key={idx}
                          className={`sim-timeline-item ${done ? 'done' : active ? 'active' : ''}`}
                        >
                          <CheckCircle2 size={11} className="stl-ico" />
                          <div className="stl-body">
                            <span className="stl-title">
                              {idx + 1}. {stepObj.title}
                            </span>
                            <span className="stl-dept">{stepObj.dept}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
