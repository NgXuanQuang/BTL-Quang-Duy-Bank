import React, { useState } from 'react';
import {
  Building2,
  Compass,
  Eye,
  Layers,
  MapPin,
  Sun,
  Sunset,
  Moon,
  Crown,
  Users,
  Sparkles,
  AlertTriangle,
  Wallet,
  Car,
  UserCheck,
} from 'lucide-react';
import { CITY_LANDMARKS, FLOORS, ROOMS } from '../../shared/bankData';
import { formatVND } from '../services/exportEngine';

export function OverviewPanel({
  employees,
  tasks,
  customerSims,
  vipBookings,
  timeOfDay,
  setTimeOfDay,
  onFlyToLandmark,
  onSetBankView,
  onOpenModule,
  onTriggerQuickPayroll,
}) {
  const staffOnly = employees.filter((e) => !e.isExecutive);
  const avgPerf = Math.round(
    staffOnly.reduce((s, e) => s + e.performance, 0) / Math.max(1, staffOnly.length)
  );
  const completedTasks = tasks.filter((t) => t.status === 'Hoàn thành').length;
  const simulatedRevenue = 18650000000 + customerSims.length * 420000000 + completedTasks * 185000000;

  return (
    <div className="panel-body">
      <div className="panel-hero">
        <div className="hero-badge">
          <Crown size={14} /> TRUNG TÂM TÀI CHÍNH THÔNG MINH DUBAI
        </div>
        <h3>DUY QUANG BANK – AI CITY 3D</h3>
        <p>
          Giám đốc: <strong>Nguyễn Xuân Quang</strong> • Phó Giám đốc: <strong>Phạm Minh Duy</strong>
        </p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card gold">
          <span>Doanh thu mô phỏng</span>
          <strong>{(simulatedRevenue / 1e9).toFixed(2)} Tỷ</strong>
          <small>Dữ liệu giả lập 3D</small>
        </div>
        <div className="kpi-card blue">
          <span>Đội ngũ AI</span>
          <strong>30 NV + 2 LĐ</strong>
          <small>Hiệu suất TB: {avgPerf}%</small>
        </div>
        <div className="kpi-card emerald">
          <span>Giao dịch khách 3D</span>
          <strong>{customerSims.length} lượt</strong>
          <small>Xe VIP: {vipBookings.length} chuyến</small>
        </div>
        <div className="kpi-card purple">
          <span>Nhiệm vụ hoàn tất</span>
          <strong>
            {completedTasks}/{tasks.length}
          </strong>
          <small>1 Mặt Sàn • 28 Phòng ban</small>
        </div>
      </div>

      <div className="section-block">
        <div className="section-title">Chế độ bầu trời Dubai</div>
        <div className="segmented-3">
          <button
            className={timeOfDay === 'day' ? 'active' : ''}
            onClick={() => setTimeOfDay('day')}
          >
            <Sun size={15} /> Ban ngày
          </button>
          <button
            className={timeOfDay === 'sunset' ? 'active' : ''}
            onClick={() => setTimeOfDay('sunset')}
          >
            <Sunset size={15} /> Hoàng hôn
          </button>
          <button
            className={timeOfDay === 'night' ? 'active' : ''}
            onClick={() => setTimeOfDay('night')}
          >
            <Moon size={15} /> Ban đêm
          </button>
        </div>
      </div>

      <div className="section-block">
        <div className="section-title">Điều hành nhanh Ban Lãnh đạo</div>
        <div className="quick-actions-grid">
          <button className="btn-gold" onClick={() => onOpenModule('meeting')}>
            <Users size={15} /> Triệu tập Họp
          </button>
          <button className="btn-danger" onClick={() => onOpenModule('emergency')}>
            <AlertTriangle size={15} /> Họp Khẩn Cấp
          </button>
          <button className="btn-primary" onClick={onTriggerQuickPayroll}>
            <Wallet size={15} /> Trả Lương 3D
          </button>
          <button className="btn-secondary" onClick={() => onOpenModule('customers')}>
            <UserCheck size={15} /> Mô phỏng Khách
          </button>
          <button className="btn-secondary" onClick={() => onOpenModule('vip')}>
            <Car size={15} /> Điều xe VIP
          </button>
          <button className="btn-secondary" onClick={() => onSetBankView('open', null)}>
            <Layers size={15} /> Toàn cảnh 1 Sàn
          </button>
        </div>
      </div>

      <div className="section-block">
        <div className="section-title">Di chuyển Camera Thành phố</div>
        <div className="landmark-list">
          {CITY_LANDMARKS.map((lm) => (
            <button
              key={lm.id}
              className="landmark-item"
              onClick={() => onFlyToLandmark(lm.id)}
            >
              <MapPin size={15} className="text-gold" />
              <div>
                <div className="lm-name">{lm.name}</div>
                <div className="lm-desc">{lm.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Bank3DPanel({
  viewMode,
  isolatedFloor,
  selectedRoomId,
  employees,
  onSetBankView,
  onSelectRoom,
  onSelectEmployee,
  onFlyToLandmark,
}) {
  const [floorTab, setFloorTab] = useState(isolatedFloor || 1);
  const floorRooms = ROOMS.filter((r) => r.floor === floorTab);
  const director = employees.find((e) => e.id === 'exec-1');
  const deputy = employees.find((e) => e.id === 'exec-2');

  return (
    <div className="panel-body">
      <div className="section-block">
        <div className="section-title">Chế độ quan sát Tổ hợp 1 Sàn DUY QUANG BANK</div>
        <div className="quick-actions-grid">
          <button
            className={viewMode === 'open' ? 'btn-gold' : 'btn-secondary'}
            onClick={() => onSetBankView('open', null)}
          >
            <Layers size={15} /> Mở mái 1 Sàn
          </button>
          <button
            className={viewMode === 'exterior' ? 'btn-gold' : 'btn-secondary'}
            onClick={() => onSetBankView('exterior', null)}
          >
            <Building2 size={15} /> Đóng mái kính Dubai
          </button>
        </div>
      </div>

      <div className="section-block">
        <div className="section-title">Ban Lãnh đạo Cấp cao (Khu 4 – Cùng mặt sàn)</div>
        <div className="exec-pair">
          {director && (
            <button className="exec-card gold" onClick={() => onSelectEmployee(director)}>
              <Crown size={18} />
              <div>
                <div className="exec-role">GIÁM ĐỐC</div>
                <div className="exec-name">{director.name}</div>
              </div>
            </button>
          )}
          {deputy && (
            <button className="exec-card blue" onClick={() => onSelectEmployee(deputy)}>
              <Sparkles size={18} />
              <div>
                <div className="exec-role">PHÓ GIÁM ĐỐC</div>
                <div className="exec-name">{deputy.name}</div>
              </div>
            </button>
          )}
        </div>
      </div>

      <div className="section-block">
        <div className="section-title">4 Phân khu chức năng trên cùng 1 Sàn</div>
        <div className="floor-tabs">
          {FLOORS.map((f) => (
            <button
              key={f.id}
              className={`floor-tab ${floorTab === f.id ? 'active' : ''}`}
              onClick={() => {
                setFloorTab(f.id);
                onSetBankView('open', f.id);
              }}
            >
              <span>Khu {f.id}</span>
              <small>{ROOMS.filter((r) => r.floor === f.id).length} phòng</small>
            </button>
          ))}
        </div>

        <div className="floor-banner">
          {FLOORS.find((f) => f.id === floorTab)?.name}
        </div>

        <div className="room-list">
          {floorRooms.map((room) => {
            const staffInRoom = employees.filter((e) => e.roomId === room.id);
            return (
              <button
                key={room.id}
                className={`room-card ${selectedRoomId === room.id ? 'selected' : ''}`}
                onClick={() => onSelectRoom(room)}
              >
                <div className="room-card-top">
                  <span className="room-dot" style={{ background: room.accent }} />
                  <strong>{room.name}</strong>
                  <span className="room-code">{room.code}</span>
                </div>
                <div className="room-staff-line">
                  {staffInRoom.length > 0
                    ? staffInRoom.map((s) => `${s.name} (${s.title})`).join(', ')
                    : 'Khu vực chức năng tự động 24/7'}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function InteractiveMapPanel({
  onFlyToLandmark,
  onSelectRoom,
  activeVipRide,
}) {
  const [mapFloor, setMapFloor] = useState(1);
  const floorRooms = ROOMS.filter((r) => r.floor === mapFloor);

  // World coordinate [-120..120] -> SVG [0..340]
  const toSvg = (v) => ((v + 120) / 240) * 340;

  return (
    <div className="panel-body">
      <div className="section-block">
        <div className="section-title">
          <Compass size={15} /> Bản đồ Thành phố Dubai 3D (Nhấn để di chuyển Camera)
        </div>
        <div className="city-map-box">
          <svg viewBox="0 0 340 340" className="city-map-svg">
            {/* Background desert/urban */}
            <rect width="340" height="340" fill="#07152e" rx="12" />
            {/* Roads */}
            <rect x="0" y={toSvg(42)} width="340" height="16" fill="#1e293b" />
            <rect x="0" y={toSvg(-54)} width="340" height="16" fill="#1e293b" />
            <rect x={toSvg(-51)} y="0" width="15" height="340" fill="#1e293b" />
            <rect x={toSvg(41)} y="0" width="15" height="340" fill="#1e293b" />

            {/* Park & Lake */}
            <g className="map-node" onClick={() => onFlyToLandmark('emerald-park')}>
              <rect x={toSvg(-98)} y={toSvg(42)} width="68" height="56" rx="8" fill="#14532d" stroke="#22c55e" strokeWidth="1.5" />
              <circle cx={toSvg(-74)} cy={toSvg(62)} r="16" fill="#0284c7" />
              <text x={toSvg(-74)} y={toSvg(86)} textAnchor="middle" fill="#bbf7d0" fontSize="9" fontWeight="700">CÔNG VIÊN & HỒ</text>
            </g>

            {/* Grand Mall */}
            <g className="map-node" onClick={() => onFlyToLandmark('dubai-mall')}>
              <rect x={toSvg(-98)} y={toSvg(-64)} width="60" height="40" rx="6" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.5" />
              <text x={toSvg(-76)} y={toSvg(-44)} textAnchor="middle" fill="#e0f2fe" fontSize="9" fontWeight="700">GRAND MALL</text>
            </g>

            {/* 5-Star Hotel */}
            <g className="map-node" onClick={() => onFlyToLandmark('five-star-hotel')}>
              <rect x={toSvg(56)} y={toSvg(-72)} width="52" height="44" rx="8" fill="#451a03" stroke="#f59e0b" strokeWidth="1.5" />
              <text x={toSvg(76)} y={toSvg(-50)} textAnchor="middle" fill="#fde68a" fontSize="9" fontWeight="700">HOTEL 5★</text>
            </g>

            {/* Multi-story Parking */}
            <g className="map-node" onClick={() => onFlyToLandmark('vip-parking')}>
              <rect x={toSvg(-70)} y={toSvg(6)} width="34" height="40" rx="5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
              <text x={toSvg(-58)} y={toSvg(24)} textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontWeight="700">BÃI XE VIP</text>
            </g>

            {/* Entertainment District */}
            <g className="map-node" onClick={() => onFlyToLandmark('entertainment-district')}>
              <rect x={toSvg(58)} y={toSvg(30)} width="56" height="48" rx="8" fill="#3b0764" stroke="#f59e0b" strokeWidth="1.5" />
              <text x={toSvg(78)} y={toSvg(54)} textAnchor="middle" fill="#fde68a" fontSize="8.5" fontWeight="700">KHU GIẢI TRÍ</text>
            </g>

            {/* Central Fountain */}
            <g className="map-node" onClick={() => onFlyToLandmark('central-fountain')}>
              <circle cx={toSvg(0)} cy={toSvg(32)} r="13" fill="#0284c7" stroke="#f5d061" strokeWidth="2" />
              <text x={toSvg(0)} y={toSvg(34)} textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="700">ĐÀI PHUN</text>
            </g>

            {/* New City Venues: Gold Restaurant, Staff Resort, Fun Park */}
            <g className="map-node" onClick={() => onFlyToLandmark('gold-restaurant')}>
              <rect x={toSvg(-28)} y={toSvg(86)} width="32" height="22" rx="5" fill="#451a03" stroke="#f5d061" strokeWidth="1.2" />
              <text x={toSvg(-16)} y={toSvg(99)} textAnchor="middle" fill="#fde68a" fontSize="6.5" fontWeight="700">NHÀ HÀNG</text>
            </g>
            <g className="map-node" onClick={() => onFlyToLandmark('staff-resort')}>
              <rect x={toSvg(6)} y={toSvg(86)} width="32" height="22" rx="5" fill="#083344" stroke="#22d3ee" strokeWidth="1.2" />
              <text x={toSvg(18)} y={toSvg(99)} textAnchor="middle" fill="#a5f3fc" fontSize="6.5" fontWeight="700">RESORT NV</text>
            </g>
            <g className="map-node" onClick={() => onFlyToLandmark('dubai-fun-park')}>
              <circle cx={toSvg(90)} cy={toSvg(32)} r="13" fill="#3b0764" stroke="#f59e0b" strokeWidth="1.4" />
              <text x={toSvg(90)} y={toSvg(34)} textAnchor="middle" fill="#fde68a" fontSize="6.5" fontWeight="700">FUN PARK</text>
            </g>

            {/* DUY QUANG BANK AT EXACT CENTER */}
            <g className="map-node" onClick={() => onFlyToLandmark('dq-bank')}>
              <rect x={toSvg(-24)} y={toSvg(-18)} width="68" height="51" rx="6" fill="#0b2447" stroke="#f5d061" strokeWidth="2.8" />
              <text x={toSvg(0)} y={toSvg(-2)} textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="800">DQ BANK</text>
              <text x={toSvg(0)} y={toSvg(10)} textAnchor="middle" fill="#38bdf8" fontSize="7.5" fontWeight="600">TRUNG TÂM</text>
            </g>

            {activeVipRide && (
              <circle cx={toSvg(0)} cy={toSvg(22)} r="6" fill="#fde047">
                <animate attributeName="r" values="4;8;4" dur="1.2s" repeatCount="indefinite" />
              </circle>
            )}
          </svg>
        </div>
      </div>

      <div className="section-block">
        <div className="section-title">Sơ đồ mặt bằng 1 Sàn duy nhất (4 Phân khu)</div>
        <div className="floor-tabs">
          {FLOORS.map((f) => (
            <button
              key={f.id}
              className={`floor-tab ${mapFloor === f.id ? 'active' : ''}`}
              onClick={() => setMapFloor(f.id)}
            >
              Khu {f.id}
            </button>
          ))}
        </div>
        <div className="floor-plan-grid">
          {floorRooms.map((r) => (
            <button
              key={r.id}
              className="floor-plan-cell"
              style={{ borderColor: r.accent }}
              onClick={() => onSelectRoom(r)}
            >
              <span className="fp-code">{r.code}</span>
              <span className="fp-name">{r.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DepartmentsPanel({ employees, onSelectRoom, onSelectEmployee }) {
  const [activeFloor, setActiveFloor] = useState(0); // 0 = all
  const visibleRooms = activeFloor === 0 ? ROOMS : ROOMS.filter((r) => r.floor === activeFloor);

  return (
    <div className="panel-body">
      <div className="filter-pills">
        <button className={activeFloor === 0 ? 'active' : ''} onClick={() => setActiveFloor(0)}>
          Tất cả ({ROOMS.length})
        </button>
        {FLOORS.map((f) => (
          <button
            key={f.id}
            className={activeFloor === f.id ? 'active' : ''}
            onClick={() => setActiveFloor(f.id)}
          >
            Khu {f.id}
          </button>
        ))}
      </div>

      <div className="dept-list">
        {visibleRooms.map((room) => {
          const staff = employees.filter((e) => e.roomId === room.id);
          const avgKpi = staff.length
            ? Math.round(staff.reduce((s, e) => s + e.performance, 0) / staff.length)
            : 96;
          return (
            <div key={room.id} className="dept-card">
              <div className="dept-head">
                <div>
                  <span className="dept-badge" style={{ background: room.accent }}>
                    Khu {room.floor} • {room.code}
                  </span>
                  <h4>{room.name}</h4>
                </div>
                <button className="btn-xs" onClick={() => onSelectRoom(room)}>
                  <Eye size={13} /> Xem 3D
                </button>
              </div>
              <div className="dept-meta">
                <span>Nhân sự: <strong>{staff.length}</strong></span>
                <span>Hiệu suất: <strong className="text-cyan">{avgKpi}%</strong></span>
                {staff.length > 0 && (
                  <span>
                    Quỹ lương: <strong>{formatVND(staff.reduce((s, e) => s + e.totalSalary, 0))}</strong>
                  </span>
                )}
              </div>
              {staff.length > 0 && (
                <div className="dept-members">
                  {staff.map((m) => (
                    <button
                      key={m.id}
                      className="member-chip"
                      onClick={() => onSelectEmployee(m)}
                    >
                      <span className={`dot status-${m.status}`} />
                      {m.name} – <small>{m.title}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
