import React, { useState } from 'react';
import {
  Box,
  Cpu,
  Users,
  UserCheck,
  BarChart3,
  Bot,
  ChevronDown,
  ChevronUp,
  Grid,
  X,
  Eye,
} from 'lucide-react';

export const BUTTON_GROUPS_52 = [
  {
    id: '3d',
    label: 'Điều khiển 3D',
    icon: Box,
    buttons: [
      { id: '3d-overview', label: 'Toàn cảnh ngân hàng' },
      { id: '3d-exterior', label: 'Xem bên ngoài' },
      { id: '3d-interior', label: 'Xem bên trong' },
      { id: '3d-room-next', label: 'Xem từng phòng' },
      { id: '3d-orbit', label: 'Camera 360°' },
      { id: '3d-zoom-in', label: 'Phóng to' },
      { id: '3d-zoom-out', label: 'Thu nhỏ' },
      { id: '3d-rotate', label: 'Xoay camera' },
      { id: '3d-auto-cam', label: 'Camera tự động' },
      { id: '3d-hide-roof', label: 'Ẩn mái nhà' },
      { id: '3d-show-interior', label: 'Hiện nội thất' },
      { id: '3d-reset-cam', label: 'Trở về vị trí ban đầu' },
    ],
  },
  {
    id: 'ops',
    label: 'Điều hành',
    icon: Cpu,
    buttons: [
      { id: 'ops-command', label: 'Command Center' },
      { id: 'ops-assign', label: 'Giao nhiệm vụ' },
      { id: 'ops-track', label: 'Theo dõi công việc' },
      { id: 'ops-meet-brief', label: 'Họp giao ban' },
      { id: 'ops-meet-lead', label: 'Họp lãnh đạo' },
      { id: 'ops-meet-emg', label: 'Họp khẩn cấp', danger: true },
      { id: 'ops-report-act', label: 'Báo cáo hoạt động' },
      { id: 'ops-auto-start', label: 'Bật AUTO MODE', highlight: true },
      { id: 'ops-auto-pause', label: 'Tạm dừng' },
      { id: 'ops-auto-resume', label: 'Tiếp tục' },
    ],
  },
  {
    id: 'hr',
    label: 'Nhân sự',
    icon: Users,
    buttons: [
      { id: 'hr-list', label: 'Danh sách nhân viên' },
      { id: 'hr-profile', label: 'Hồ sơ nhân viên' },
      { id: 'hr-attendance', label: 'Chấm công' },
      { id: 'hr-shifts', label: 'Phân ca' },
      { id: 'hr-kpi', label: 'Đánh giá KPI' },
      { id: 'hr-leaves', label: 'Nghỉ phép' },
      { id: 'hr-payroll', label: 'Tính lương', highlight: true },
      { id: 'hr-recruitment', label: 'Tuyển dụng' },
    ],
  },
  {
    id: 'crm',
    label: 'Khách hàng',
    icon: UserCheck,
    buttons: [
      { id: 'crm-list', label: 'Danh sách khách hàng' },
      { id: 'crm-receive', label: 'Tiếp nhận khách', highlight: true },
      { id: 'crm-appoint', label: 'Đặt lịch tư vấn' },
      { id: 'crm-vip', label: 'Khách hàng VIP' },
      { id: 'crm-tx', label: 'Quản lý giao dịch mô phỏng' },
      { id: 'crm-care', label: 'Chăm sóc khách hàng' },
      { id: 'crm-complaint', label: 'Khiếu nại' },
    ],
  },
  {
    id: 'fin',
    label: 'Tài chính & Báo cáo',
    icon: BarChart3,
    buttons: [
      { id: 'fin-overview', label: 'Tổng quan tài chính' },
      { id: 'fin-cashflow', label: 'Thu chi mô phỏng' },
      { id: 'fin-budget', label: 'Ngân sách' },
      { id: 'fin-payroll-fund', label: 'Quỹ lương' },
      { id: 'fin-rep-day', label: 'Báo cáo ngày' },
      { id: 'fin-rep-week', label: 'Báo cáo tuần' },
      { id: 'fin-rep-month', label: 'Báo cáo tháng' },
      { id: 'fin-export-excel', label: 'Xuất Excel', highlight: true },
      { id: 'fin-export-pdf', label: 'Xuất PDF', highlight: true },
    ],
  },
  {
    id: 'ai',
    label: 'AI',
    icon: Bot,
    buttons: [
      { id: 'ai-assistant', label: 'Trợ lý AI', highlight: true },
      { id: 'ai-read-report', label: 'AI đọc báo cáo' },
      { id: 'ai-assign-task', label: 'AI giao việc' },
      { id: 'ai-meeting', label: 'AI họp' },
      { id: 'ai-voice-on', label: 'Bật giọng nói' },
      { id: 'ai-voice-off', label: 'Tắt giọng nói' },
    ],
  },
];

export function ControlHub52({
  activeFlags = {},
  onAction,
}) {
  const [expanded, setExpanded] = useState(true);
  const [activeGroup, setActiveGroup] = useState('3d');
  const [showAllGroups, setShowAllGroups] = useState(false);

  const currentGroup = BUTTON_GROUPS_52.find((g) => g.id === activeGroup) || BUTTON_GROUPS_52[0];

  return (
    <div className={`hub52-dock ${expanded ? 'open' : 'collapsed'} ${showAllGroups ? 'all-mode' : ''}`}>
      <div className="hub52-header">
        <div className="hub52-tabs">
          {BUTTON_GROUPS_52.map((g) => {
            const Icon = g.icon;
            const isSel = expanded && !showAllGroups && activeGroup === g.id;
            return (
              <button
                key={g.id}
                className={`hub52-tab ${isSel ? 'active' : ''}`}
                onClick={() => {
                  setActiveGroup(g.id);
                  setShowAllGroups(false);
                  setExpanded(true);
                }}
              >
                <Icon size={13} />
                <span>{g.label}</span>
                <small>({g.buttons.length})</small>
              </button>
            );
          })}
        </div>
        <div className="hub52-tools">
          <button
            className={`hub52-tool-btn ${showAllGroups && expanded ? 'active' : ''}`}
            onClick={() => {
              setShowAllGroups((v) => !v);
              setExpanded(true);
            }}
            title="Hiển thị toàn bộ 52 nút cùng lúc"
          >
            <Grid size={13} /> 52 Nút
          </button>
          <button
            className="hub52-tool-btn"
            onClick={() => setExpanded((e) => !e)}
            title={expanded ? 'Thu gọn thanh chức năng' : 'Mở rộng thanh chức năng'}
          >
            {expanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="hub52-body">
          {showAllGroups ? (
            <div className="hub52-all-grid">
              {BUTTON_GROUPS_52.map((g) => (
                <div key={g.id} className="hub52-group-block">
                  <div className="hub52-group-label">
                    {g.label} ({g.buttons.length})
                  </div>
                  <div className="hub52-btn-wrap">
                    {g.buttons.map((b) => (
                      <button
                        key={b.id}
                        className={`hub52-btn ${b.highlight ? 'gold' : ''} ${b.danger ? 'danger' : ''} ${
                          activeFlags[b.id] ? 'is-on' : ''
                        }`}
                        onClick={() => onAction(b.id)}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="hub52-btn-wrap single">
              {currentGroup.buttons.map((b) => (
                <button
                  key={b.id}
                  className={`hub52-btn ${b.highlight ? 'gold' : ''} ${b.danger ? 'danger' : ''} ${
                    activeFlags[b.id] ? 'is-on' : ''
                  }`}
                  onClick={() => onAction(b.id)}
                >
                  {b.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Floating Room Inspector Card shown when user clicks any of the 28 rooms in 3D
export function RoomInfoPopup({ room, staff = [], onClose, onSelectEmployee, onAssignToRoom }) {
  if (!room) return null;
  return (
    <div className="room-popup-card">
      <div className="room-popup-head">
        <div>
          <span className="dept-badge" style={{ background: room.accent }}>
            {room.code} • Khu {room.floor}
          </span>
          <h4>{room.name}</h4>
        </div>
        <button className="hud-mini-x" onClick={onClose}>
          <X size={15} />
        </button>
      </div>
      <div className="room-popup-staff">
        {staff.length > 0 ? (
          staff.map((emp) => (
            <button key={emp.id} className="member-chip" onClick={() => onSelectEmployee(emp)}>
              <Eye size={11} /> {emp.name} – <small>{emp.title}</small>
            </button>
          ))
        ) : (
          <span className="muted-sm">Khu vực dịch vụ tự động & tiện ích khách hàng 24/7</span>
        )}
      </div>
      {staff.some((s) => !s.isExecutive) && (
        <button
          className="btn-gold btn-sm full"
          style={{ marginTop: 8 }}
          onClick={() => onAssignToRoom(staff.find((s) => !s.isExecutive))}
        >
          Giao nhiệm vụ cho nhân sự phòng này
        </button>
      )}
    </div>
  );
}
