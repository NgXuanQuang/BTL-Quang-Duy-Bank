import React, { useMemo, useState } from 'react';
import {
  Activity,
  Play,
  Pause,
  FastForward,
  Square,
  AlertTriangle,
  Eye,
  Crosshair,
  Building2,
  ShieldCheck,
  Plus,
  CheckCircle2,
  DollarSign,
  FileText,
  Truck,
  Landmark,
  Wrench,
} from 'lucide-react';
import { ROOMS, VIP_FLEET } from '../../shared/bankData';
import { formatVND } from '../services/exportEngine';

export function CommandCenterPanel({
  employees,
  tasks,
  customerSims,
  vipBookings,
  activeVipRide,
  activeCustomerSim,
  autoModeState,
  autoModeLogs,
  followedEmployeeId,
  onStartAutoMode,
  onPauseAutoMode,
  onResumeAutoMode,
  onStopAutoMode,
  onCycleAutoSpeed,
  onSelectEmployee,
  onToggleFollowEmployee,
  onFlyCommandRoom,
  onFlyToLandmark,
  onRemindOverdueTask,
}) {
  const aiStaff = employees.filter((e) => !e.isExecutive);
  const onlineCount = aiStaff.filter((e) => e.status === 'Online').length;
  const workingCount = aiStaff.filter((e) => e.status === 'Đang làm việc').length;
  const meetingCount = aiStaff.filter((e) => e.status === 'Đang họp').length;
  const offCount = aiStaff.filter((e) => e.status === 'Nghỉ').length;

  const today = new Date().toISOString().slice(0, 10);
  const overdueTasks = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.status !== 'Hoàn thành' &&
          (t.deadline < today || t.priority === 'Khẩn cấp')
      ),
    [tasks, today]
  );

  const avgProgress = tasks.length
    ? Math.round(tasks.reduce((s, t) => s + (t.progress || 0), 0) / tasks.length)
    : 100;

  return (
    <div className="panel-body">
      {/* AUTO MODE CONTROL DECK */}
      <div className="form-card gold-outline">
        <div className="section-title">
          <Activity size={15} /> AUTO MODE – TỰ ĐỘNG VẬN HÀNH TOÀN NGÂN HÀNG
        </div>
        <div className="auto-status-banner">
          <div>
            <strong>
              {autoModeState.running
                ? autoModeState.paused
                  ? '⏸ Đang tạm dừng Auto Mode'
                  : `⚡ Đang vận hành tự động (${autoModeState.speed}x)`
                : '⏹ Sẵn sàng kích hoạt chu trình 1 ngày làm việc'}
            </strong>
            <div className="muted-sm">
              {autoModeState.phaseLabel ||
                'Chấm công → Họp giao ban → Giao & làm việc → Khách 3D → Xe VIP → Báo cáo AI → Kết thúc ngày'}
            </div>
          </div>
        </div>

        <div className="auto-btn-row">
          {!autoModeState.running ? (
            <button className="btn-gold grow" onClick={onStartAutoMode}>
              <Play size={14} /> Bật Tự Động
            </button>
          ) : autoModeState.paused ? (
            <button className="btn-emerald grow" onClick={onResumeAutoMode}>
              <Play size={14} /> Tiếp tục
            </button>
          ) : (
            <button className="btn-secondary grow" onClick={onPauseAutoMode}>
              <Pause size={14} /> Tạm dừng
            </button>
          )}
          <button className="btn-primary" onClick={onCycleAutoSpeed}>
            <FastForward size={14} /> Tăng tốc ({autoModeState.speed}x)
          </button>
          {autoModeState.running && (
            <button className="btn-danger" onClick={onStopAutoMode} title="Dừng hẳn">
              <Square size={14} />
            </button>
          )}
        </div>
      </div>

      {/* COMMAND CENTER LIVE METRICS */}
      <div className="section-block">
        <div className="section-title" style={{ justifyContent: 'space-between' }}>
          <span>Trung tâm Điều hành 30 Nhân sự (Real-time)</span>
          <button className="btn-xs gold" onClick={onFlyCommandRoom}>
            <Eye size={12} /> Vào phòng Command
          </button>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card emerald">
            <span>Trạng thái 30 NV</span>
            <strong>{onlineCount + workingCount}/30 Active</strong>
            <small>Online: {onlineCount} • Làm việc: {workingCount}</small>
          </div>
          <div className="kpi-card gold">
            <span>Đang họp / Nghỉ</span>
            <strong>{meetingCount} họp • {offCount} nghỉ</strong>
            <small>34 Phòng ban trên 1 Sàn</small>
          </div>
          <div className="kpi-card blue">
            <span>Tiến độ Công việc</span>
            <strong>{avgProgress}%</strong>
            <small>{tasks.filter((t) => t.status === 'Hoàn thành').length}/{tasks.length} hoàn tất</small>
          </div>
          <div className="kpi-card purple">
            <span>Khách & Xe VIP</span>
            <strong>{activeCustomerSim ? '1 Khách 3D' : `${customerSims.length} GD`}</strong>
            <small>{activeVipRide ? '1 Xe đang chạy GPS' : `${VIP_FLEET.length} xe sẵn sàng`}</small>
          </div>
        </div>
      </div>

      {/* OVERDUE & URGENT TASK ALERTS */}
      <div className="section-block">
        <div className="section-title text-red">
          <AlertTriangle size={15} /> Cảnh báo Nhiệm vụ Quá hạn / Khẩn cấp ({overdueTasks.length})
        </div>
        {overdueTasks.length === 0 ? (
          <div className="empty-box">✅ Không có nhiệm vụ quá hạn. Toàn hệ thống đúng tiến độ!</div>
        ) : (
          <div className="saved-list">
            {overdueTasks.map((t) => (
              <div key={t.id} className="saved-item" style={{ borderColor: 'rgba(239,68,68,0.55)' }}>
                <div>
                  <strong>{t.title}</strong>
                  <div className="muted-sm">
                    {t.employee_name} • Hạn: {t.deadline} • Tiến độ: {t.progress}%
                  </div>
                </div>
                <button className="btn-xs gold" onClick={() => onRemindOverdueTask(t)}>
                  Nhắc AI
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CAMERA FOLLOW EMPLOYEE SELECTOR */}
      <div className="section-block">
        <div className="section-title">
          <Crosshair size={15} /> Camera Bám Theo Nhân Viên 3D
        </div>
        <div className="follow-chips">
          {followedEmployeeId && (
            <button className="btn-danger btn-sm full" onClick={() => onToggleFollowEmployee(null)}>
              Tắt chế độ bám theo nhân viên
            </button>
          )}
          <div className="attendee-grid">
            {employees.map((e) => (
              <button
                key={e.id}
                className={`attendee-pill ${followedEmployeeId === e.id ? 'selected' : ''}`}
                onClick={() => {
                  onSelectEmployee(e);
                  onToggleFollowEmployee(followedEmployeeId === e.id ? null : e.id);
                }}
              >
                {followedEmployeeId === e.id ? '🎯 ' : ''}
                {e.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CITY-WIDE ACTIVITY SUMMARY */}
      <div className="section-block">
        <div className="section-title">
          <Building2 size={15} /> Thống kê Hoạt động Toàn Thành phố Dubai
        </div>
        <div className="city-stat-grid">
          {[
            { id: 'dq-bank', name: 'DUY QUANG BANK (1 Sàn)', stat: `${ROOMS.length} phòng • 32 nhân sự` },
            { id: 'five-star-hotel', name: 'Khách sạn 5★ Burj Royal', stat: 'Công suất 94% • Kết nối VIP' },
            { id: 'dubai-mall', name: 'Trung tâm Grand Mall', stat: '1.250 lượt khách mô phỏng' },
            { id: 'gold-restaurant', name: 'Nhà hàng Gold 5★', stat: 'Đang phục vụ đối tác VIP' },
            { id: 'staff-resort', name: 'Khu Nghỉ dưỡng Nhân viên', stat: 'Hồ bơi & Spa đang mở' },
            { id: 'dubai-fun-park', name: 'Khu Vui chơi Fun Park', stat: 'Vòng quay LED đang chạy' },
          ].map((c) => (
            <button key={c.id} className="room-card" onClick={() => onFlyToLandmark(c.id)}>
              <strong>{c.name}</strong>
              <span className="muted-sm">{c.stat}</span>
            </button>
          ))}
        </div>
      </div>

      {/* AUTO MODE EXECUTION LOG */}
      {autoModeLogs.length > 0 && (
        <div className="section-block">
          <div className="section-title">Nhật ký Vận hành Tự động ({autoModeLogs.length})</div>
          <div className="saved-list">
            {autoModeLogs.slice(0, 8).map((l) => (
              <div key={l.id} className="saved-item">
                <div>
                  <strong className="text-cyan">{l.phase}</strong>
                  <div className="muted-sm">{l.message}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const ENTERPRISE_CATEGORIES = [
  { id: 'finance', label: 'Tài chính & Ngân sách', icon: DollarSign },
  { id: 'cashflow', label: 'Thu chi mô phỏng', icon: Activity },
  { id: 'assets', label: 'Tài sản', icon: Landmark },
  { id: 'vendors', label: 'Nhà cung cấp', icon: Truck },
  { id: 'contracts', label: 'Hợp đồng', icon: FileText },
  { id: 'documents', label: 'Văn bản', icon: FileText },
  { id: 'branches', label: 'Chi nhánh', icon: Building2 },
  { id: 'incidents', label: 'Sự cố', icon: Wrench },
  { id: 'security', label: 'An ninh', icon: ShieldCheck },
];

export function EnterprisePanel({
  records,
  employees,
  initialCategory,
  onCreateRecord,
  onUpdateRecordStatus,
}) {
  const [cat, setCat] = useState(initialCategory || 'finance');
  React.useEffect(() => {
    if (initialCategory) setCat(initialCategory);
  }, [initialCategory]);
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState('Nguyễn Xuân Quang');
  const [amountVnd, setAmountVnd] = useState('');
  const [recordType, setRecordType] = useState('Thu');
  const [detail, setDetail] = useState('');

  const filtered = useMemo(() => records.filter((r) => r.category === cat), [records, cat]);

  const cashStats = useMemo(() => {
    const cf = records.filter((r) => r.category === 'cashflow');
    const totalIn = cf.filter((r) => r.record_type === 'Thu').reduce((s, r) => s + (r.amount_vnd || 0), 0);
    const totalOut = cf.filter((r) => r.record_type === 'Chi').reduce((s, r) => s + (r.amount_vnd || 0), 0);
    return { totalIn, totalOut, balance: totalIn - totalOut };
  }, [records]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onCreateRecord({
      category: cat,
      title: title.trim(),
      owner,
      amountVnd: Number(amountVnd || 0),
      recordType: cat === 'cashflow' ? recordType : ENTERPRISE_CATEGORIES.find((c) => c.id === cat)?.label || 'Hồ sơ',
      status: cat === 'incidents' ? 'Đang xử lý' : 'Đang hiệu lực',
      detail: detail.trim(),
    });
    setTitle('');
    setAmountVnd('');
    setDetail('');
  };

  return (
    <div className="panel-body">
      <div className="section-title">Quản lý Doanh nghiệp Toàn diện (Lưu SQLite)</div>
      <div className="report-type-grid">
        {ENTERPRISE_CATEGORIES.map((c) => (
          <button
            key={c.id}
            className={`report-chip ${cat === c.id ? 'active' : ''}`}
            onClick={() => setCat(c.id)}
          >
            {c.label} ({records.filter((r) => r.category === c.id).length})
          </button>
        ))}
      </div>

      {cat === 'cashflow' && (
        <div className="kpi-grid">
          <div className="kpi-card emerald">
            <span>Tổng Thu mô phỏng</span>
            <strong>{(cashStats.totalIn / 1e9).toFixed(2)} Tỷ</strong>
          </div>
          <div className="kpi-card gold">
            <span>Số dư ròng</span>
            <strong>{(cashStats.balance / 1e9).toFixed(2)} Tỷ</strong>
            <small>Chi: {(cashStats.totalOut / 1e9).toFixed(2)} Tỷ</small>
          </div>
        </div>
      )}

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="section-title">
          <Plus size={14} /> Thêm mục {ENTERPRISE_CATEGORIES.find((c) => c.id === cat)?.label}
        </div>
        <input
          required
          placeholder="Tiêu đề hạng mục, hợp đồng, văn bản hoặc sự cố..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="two-col">
          <select value={owner} onChange={(e) => setOwner(e.target.value)}>
            {employees.slice(0, 20).map((e) => (
              <option key={e.id} value={e.name}>
                Phụ trách: {e.name}
              </option>
            ))}
          </select>
          {cat === 'cashflow' ? (
            <select value={recordType} onChange={(e) => setRecordType(e.target.value)}>
              <option value="Thu">Khoản Thu (Mô phỏng)</option>
              <option value="Chi">Khoản Chi (Mô phỏng)</option>
            </select>
          ) : (
            <input
              type="number"
              placeholder="Giá trị VNĐ (nếu có)"
              value={amountVnd}
              onChange={(e) => setAmountVnd(e.target.value)}
            />
          )}
        </div>
        {cat === 'cashflow' && (
          <input
            type="number"
            placeholder="Số tiền mô phỏng (VNĐ)"
            value={amountVnd}
            onChange={(e) => setAmountVnd(e.target.value)}
          />
        )}
        <input
          placeholder="Ghi chú / Mô tả chi tiết..."
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
        />
        <button type="submit" className="btn-gold full">
          Lưu vào Hệ thống SQLite
        </button>
      </form>

      <div className="saved-list">
        {filtered.map((rec) => (
          <div key={rec.id} className="dept-card">
            <div className="dept-head">
              <div>
                <span className="dept-badge" style={{ background: rec.record_type === 'Chi' ? '#ef4444' : '#0284c7' }}>
                  {rec.code} • {rec.record_type}
                </span>
                <h4>{rec.title}</h4>
              </div>
              <button
                className="btn-xs gold"
                onClick={() =>
                  onUpdateRecordStatus(
                    rec.id,
                    rec.status === 'Hoàn tất' || rec.status === 'Đã khắc phục' ? 'Đang hiệu lực' : 'Hoàn tất'
                  )
                }
              >
                <CheckCircle2 size={12} /> {rec.status}
              </button>
            </div>
            <div className="muted-sm" style={{ marginTop: 4 }}>
              Phụ trách: <strong>{rec.owner}</strong>
              {rec.amount_vnd > 0 ? ` • Giá trị: ${formatVND(rec.amount_vnd)}` : ''}
            </div>
            {rec.detail && <div className="muted-sm">{rec.detail}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
