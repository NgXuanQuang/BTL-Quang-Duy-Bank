import React, { useState } from 'react';
import {
  CheckCircle2,
  Award,
  Calendar,
  UserPlus,
  BookOpen,
  Clock,
  Star,
  MessageSquareWarning,
  Wrench,
  Sparkles,
} from 'lucide-react';
import { VIP_FLEET } from '../../shared/bankData';
import { formatVND } from '../services/exportEngine';

// ===== EXTENDED HR SUB-TABS (Attendance, Leaves, Recruitment, Training, Shifts, Ranking & Honor 3D) =====
export function ExtendedHrTabs({
  subTab,
  employees,
  attendance,
  leaves,
  recruitment,
  training,
  shifts,
  honors,
  onCheckinAll,
  onCreateLeave,
  onApproveLeave,
  onCreateRecruitment,
  onAdvanceRecruitment,
  onCreateTraining,
  onCompleteTraining,
  onUpdateShift,
  onTriggerHonorCeremony,
}) {
  const aiStaff = employees.filter((e) => !e.isExecutive);
  const [leaveEmpId, setLeaveEmpId] = useState(aiStaff[0]?.id || 'emp-01');
  const [leaveReason, setLeaveReason] = useState('');
  const [candName, setCandName] = useState('');
  const [candPos, setCandPos] = useState('Chuyên viên Fintech AI');
  const [candDept, setCandDept] = useState('Phòng dữ liệu và AI');
  const [courseName, setCourseName] = useState('');
  const [awardTitle, setAwardTitle] = useState('Nhân viên Xuất sắc Tiêu biểu DUY QUANG BANK');

  if (subTab === 'attendance') {
    return (
      <div className="section-block">
        <button className="btn-gold full" onClick={onCheckinAll}>
          <Clock size={14} /> Chấm công Tự động cho Toàn bộ 30 Nhân sự AI
        </button>
        <div className="saved-list">
          {attendance.slice(0, 30).map((a) => (
            <div key={a.id} className="saved-item">
              <div>
                <strong>{a.employee_name}</strong>
                <div className="muted-sm">
                  {a.department} • {a.work_date} • Vào: {a.check_in} ({a.shift})
                </div>
              </div>
              <span className={`status-pill ${a.status === 'Đúng giờ' ? 'st-Online' : 'st-Nghỉ'}`}>
                {a.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subTab === 'leaves') {
    return (
      <div className="section-block">
        <form
          className="form-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (!leaveReason.trim()) return;
            onCreateLeave({ employeeId: leaveEmpId, reason: leaveReason.trim() });
            setLeaveReason('');
          }}
        >
          <div className="section-title"><Calendar size={14} /> Tạo đơn Nghỉ phép</div>
          <select value={leaveEmpId} onChange={(e) => setLeaveEmpId(e.target.value)}>
            {aiStaff.map((e) => (
              <option key={e.id} value={e.id}>{e.name} – {e.department}</option>
            ))}
          </select>
          <input
            required
            placeholder="Lý do nghỉ phép..."
            value={leaveReason}
            onChange={(e) => setLeaveReason(e.target.value)}
          />
          <button type="submit" className="btn-primary full">Gửi đơn nghỉ phép</button>
        </form>
        <div className="saved-list">
          {leaves.map((l) => (
            <div key={l.id} className="saved-item">
              <div>
                <strong>{l.employee_name} ({l.leave_type})</strong>
                <div className="muted-sm">{l.from_date} → {l.to_date} • {l.reason}</div>
              </div>
              {l.status === 'Chờ duyệt' ? (
                <button className="btn-xs gold" onClick={() => onApproveLeave(l.id, 'Đã duyệt')}>
                  Duyệt phép
                </button>
              ) : (
                <span className="status-pill st-Online">{l.status}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subTab === 'recruitment') {
    return (
      <div className="section-block">
        <form
          className="form-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (!candName.trim()) return;
            onCreateRecruitment({ candidateName: candName.trim(), position: candPos, department: candDept });
            setCandName('');
          }}
        >
          <div className="section-title"><UserPlus size={14} /> Thêm Hồ sơ Tuyển dụng (Dự bị)</div>
          <input required placeholder="Họ tên ứng viên..." value={candName} onChange={(e) => setCandName(e.target.value)} />
          <div className="two-col">
            <input value={candPos} onChange={(e) => setCandPos(e.target.value)} placeholder="Vị trí" />
            <input value={candDept} onChange={(e) => setCandDept(e.target.value)} placeholder="Phòng ban" />
          </div>
          <button type="submit" className="btn-primary full">Lưu hồ sơ ứng viên</button>
        </form>
        <div className="saved-list">
          {recruitment.map((r) => (
            <div key={r.id} className="saved-item">
              <div>
                <strong>{r.candidate_name} – {r.position}</strong>
                <div className="muted-sm">{r.department} • Điểm AI: {r.score}/100 • {r.stage}</div>
              </div>
              <button
                className="btn-xs gold"
                onClick={() =>
                  onAdvanceRecruitment(
                    r.id,
                    r.stage === 'Phỏng vấn AI' ? 'Phỏng vấn Ban Lãnh đạo' : 'Đề xuất nhận việc'
                  )
                }
              >
                Chuyển vòng
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subTab === 'training') {
    return (
      <div className="section-block">
        <form
          className="form-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (!courseName.trim()) return;
            onCreateTraining({ courseName: courseName.trim() });
            setCourseName('');
          }}
        >
          <div className="section-title"><BookOpen size={14} /> Mở Khóa Đào tạo Nội bộ</div>
          <input required placeholder="Tên chương trình đào tạo..." value={courseName} onChange={(e) => setCourseName(e.target.value)} />
          <button type="submit" className="btn-primary full">Tạo khóa học</button>
        </form>
        <div className="saved-list">
          {training.map((tr) => (
            <div key={tr.id} className="task-card">
              <div className="task-top">
                <strong>{tr.course_name}</strong>
                <span className="text-gold">{tr.progress}%</span>
              </div>
              <div className="muted-sm">Giảng viên: {tr.instructor} • {tr.participants} nhân sự</div>
              <div className="progress-track">
                <div className={`progress-fill ${tr.progress >= 100 ? 'done' : ''}`} style={{ width: `${tr.progress}%` }} />
              </div>
              {tr.progress < 100 && (
                <button className="btn-xs gold" onClick={() => onCompleteTraining(tr.id)}>
                  Hoàn tất khóa học (100%)
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subTab === 'shifts') {
    const shiftOpts = ['Ca Sáng (08:00-17:00)', 'Ca Chiều (10:00-19:00)', 'Ca Trực VIP 24/7'];
    return (
      <div className="saved-list">
        {shifts.map((sh) => (
          <div key={sh.employee_id} className="saved-item">
            <div>
              <strong>{sh.employee_name}</strong>
              <div className="muted-sm">{sh.department}</div>
            </div>
            <select
              style={{ width: 175 }}
              value={sh.shift_name}
              onChange={(e) => onUpdateShift(sh.employee_id, e.target.value)}
            >
              {shiftOpts.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    );
  }

  // Ranking & Honor Ceremony 3D
  const ranked = [...aiStaff].sort((a, b) => b.performance - a.performance);
  return (
    <div className="section-block">
      <div className="form-card gold-outline">
        <div className="section-title"><Award size={15} /> Xếp hạng KPI & Lễ Vinh Danh 3D</div>
        <label className="field-label">Danh hiệu vinh danh trên Sân khấu Dubai</label>
        <input value={awardTitle} onChange={(e) => setAwardTitle(e.target.value)} />
      </div>
      <div className="saved-list">
        {ranked.slice(0, 12).map((emp, idx) => (
          <div key={emp.id} className="saved-item">
            <div>
              <strong>
                #{idx + 1} {emp.name} <span className="text-gold">({emp.performance}% KPI)</span>
              </strong>
              <div className="muted-sm">{emp.title} • {emp.department}</div>
            </div>
            <button
              className="btn-xs gold"
              onClick={() => onTriggerHonorCeremony(emp, awardTitle)}
            >
              <Sparkles size={12} /> Vinh danh 3D
            </button>
          </div>
        ))}
      </div>
      {honors.length > 0 && (
        <div className="section-block">
          <div className="section-title">Bảng Vàng Vinh Danh ({honors.length})</div>
          {honors.slice(0, 6).map((h) => (
            <div key={h.id} className="saved-item">
              <div>
                <strong>🏆 {h.employee_name} – {h.award_title}</strong>
                <div className="muted-sm">{h.department} • Trao bởi {h.honored_by}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ===== EXTENDED CRM SUB-TABS (Customers, Appointments, Complaints, Surveys) =====
export function ExtendedCrmTabs({
  subTab,
  crmCustomers,
  crmAppointments,
  crmComplaints,
  crmSurveys,
  onCreateCustomer,
  onCreateAppointment,
  onCreateComplaint,
  onResolveComplaint,
  onCreateSurvey,
}) {
  const [cName, setCName] = useState('');
  const [cTier, setCTier] = useState('VIP Royal Gold');
  const [cAssets, setCAssets] = useState('12 Tỷ VNĐ (Mô phỏng)');
  const [aptTopic, setAptTopic] = useState('');
  const [cmpDetail, setCmpDetail] = useState('');
  const [srvComment, setSrvComment] = useState('');
  const [srvRating, setSrvRating] = useState(5);

  if (subTab === 'crm') {
    return (
      <div className="section-block">
        <form
          className="form-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (!cName.trim()) return;
            onCreateCustomer({ name: cName.trim(), tier: cTier, assetsLabel: cAssets });
            setCName('');
          }}
        >
          <div className="section-title">Thêm Hồ sơ Khách hàng CRM / VIP</div>
          <input required placeholder="Họ tên khách hàng..." value={cName} onChange={(e) => setCName(e.target.value)} />
          <div className="two-col">
            <select value={cTier} onChange={(e) => setCTier(e.target.value)}>
              <option value="VIP Black Diamond">VIP Black Diamond</option>
              <option value="VIP Royal Gold">VIP Royal Gold</option>
              <option value="VIP Platinum">VIP Platinum</option>
              <option value="Khách hàng Ưu tiên">Khách hàng Ưu tiên</option>
            </select>
            <input value={cAssets} onChange={(e) => setCAssets(e.target.value)} />
          </div>
          <button type="submit" className="btn-gold full">Lưu Khách hàng CRM</button>
        </form>
        <div className="saved-list">
          {crmCustomers.map((c) => (
            <div key={c.id} className="saved-item">
              <div>
                <strong>{c.code} • {c.name}</strong>
                <div className="muted-sm">{c.tier} • {c.assets_label} • Tư vấn: {c.advisor}</div>
              </div>
              <span className="text-gold">★ {c.satisfaction}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subTab === 'appointments') {
    return (
      <div className="section-block">
        <form
          className="form-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (!cName.trim() || !aptTopic.trim()) return;
            onCreateAppointment({ customerName: cName.trim(), serviceTopic: aptTopic.trim() });
            setCName('');
            setAptTopic('');
          }}
        >
          <div className="section-title"><Calendar size={14} /> Đặt lịch Tư vấn Khách hàng</div>
          <input required placeholder="Tên khách hàng..." value={cName} onChange={(e) => setCName(e.target.value)} />
          <input required placeholder="Nội dung tư vấn tài chính..." value={aptTopic} onChange={(e) => setAptTopic(e.target.value)} />
          <button type="submit" className="btn-primary full">Đặt lịch hẹn</button>
        </form>
        <div className="saved-list">
          {crmAppointments.map((a) => (
            <div key={a.id} className="saved-item">
              <div>
                <strong>{a.customer_name} – {a.scheduled_at}</strong>
                <div className="muted-sm">{a.service_topic} • Chuyên viên: {a.advisor}</div>
              </div>
              <span className="status-pill st-Online">{a.status}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subTab === 'complaints') {
    return (
      <div className="section-block">
        <form
          className="form-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (!cName.trim() || !cmpDetail.trim()) return;
            onCreateComplaint({ customerName: cName.trim(), detail: cmpDetail.trim() });
            setCName('');
            setCmpDetail('');
          }}
        >
          <div className="section-title"><MessageSquareWarning size={14} /> Ghi nhận Khiếu nại & CSKH</div>
          <input required placeholder="Tên khách hàng..." value={cName} onChange={(e) => setCName(e.target.value)} />
          <input required placeholder="Nội dung phản ánh..." value={cmpDetail} onChange={(e) => setCmpDetail(e.target.value)} />
          <button type="submit" className="btn-danger full">Tiếp nhận xử lý</button>
        </form>
        <div className="saved-list">
          {crmComplaints.map((c) => (
            <div key={c.id} className="dept-card">
              <div className="dept-head">
                <strong>{c.customer_name} ({c.category})</strong>
                {c.status !== 'Đã giải quyết' ? (
                  <button className="btn-xs gold" onClick={() => onResolveComplaint(c.id)}>
                    <CheckCircle2 size={12} /> Giải quyết
                  </button>
                ) : (
                  <span className="status-pill st-Online">Đã giải quyết</span>
                )}
              </div>
              <div className="muted-sm">{c.detail}</div>
              {c.resolution && <div className="task-result">✅ {c.resolution}</div>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Surveys
  const avgCsat = crmSurveys.length
    ? (crmSurveys.reduce((s, r) => s + r.rating, 0) / crmSurveys.length).toFixed(2)
    : '5.00';

  return (
    <div className="section-block">
      <div className="kpi-card gold">
        <span>Chỉ số Hài lòng Khách hàng (CSAT)</span>
        <strong>★ {avgCsat} / 5.00</strong>
        <small>Từ {crmSurveys.length} khảo sát thực tế đã lưu</small>
      </div>
      <form
        className="form-card"
        onSubmit={(e) => {
          e.preventDefault();
          if (!cName.trim() || !srvComment.trim()) return;
          onCreateSurvey({ customerName: cName.trim(), rating: srvRating, comment: srvComment.trim() });
          setCName('');
          setSrvComment('');
        }}
      >
        <div className="section-title"><Star size={14} /> Thêm Khảo sát Hài lòng</div>
        <div className="two-col">
          <input required placeholder="Tên khách hàng..." value={cName} onChange={(e) => setCName(e.target.value)} />
          <select value={srvRating} onChange={(e) => setSrvRating(Number(e.target.value))}>
            <option value={5}>★★★★★ (5 sao)</option>
            <option value={4}>★★★★☆ (4 sao)</option>
            <option value={3}>★★★☆☆ (3 sao)</option>
          </select>
        </div>
        <input required placeholder="Đánh giá trải nghiệm..." value={srvComment} onChange={(e) => setSrvComment(e.target.value)} />
        <button type="submit" className="btn-gold full">Lưu Khảo sát</button>
      </form>
      <div className="saved-list">
        {crmSurveys.map((s) => (
          <div key={s.id} className="saved-item">
            <div>
              <strong>{s.customer_name} • {'★'.repeat(s.rating)}</strong>
              <div className="muted-sm">{s.comment}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ===== FLEET MAINTENANCE SUB-TAB =====
export function FleetMaintenanceSection({
  fleetMaintenance,
  onCreateMaintenance,
  onCompleteMaintenance,
}) {
  const [vehicleId, setVehicleId] = useState(VIP_FLEET[0].id);
  const [mType, setMType] = useState('Bảo dưỡng định kỳ & kiểm tra an toàn');
  const [mDate, setMDate] = useState('2027-01-12');

  return (
    <div className="section-block">
      <form
        className="form-card"
        onSubmit={(e) => {
          e.preventDefault();
          onCreateMaintenance({ vehicleId, maintenanceType: mType, scheduledDate: mDate });
        }}
      >
        <div className="section-title"><Wrench size={14} /> Lập Lịch Bảo dưỡng Đội xe VIP</div>
        <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
          {VIP_FLEET.map((c) => (
            <option key={c.id} value={c.id}>{c.model} ({c.plate})</option>
          ))}
        </select>
        <div className="two-col">
          <input value={mType} onChange={(e) => setMType(e.target.value)} />
          <input type="date" value={mDate} onChange={(e) => setMDate(e.target.value)} />
        </div>
        <button type="submit" className="btn-primary full">Lưu Lịch Bảo dưỡng</button>
      </form>
      <div className="saved-list">
        {fleetMaintenance.map((m) => (
          <div key={m.id} className="saved-item">
            <div>
              <strong>{m.vehicle_model} ({m.plate})</strong>
              <div className="muted-sm">{m.maintenance_type} • Ngày: {m.scheduled_date} • {formatVND(m.cost_vnd)}</div>
            </div>
            {m.status !== 'Hoàn thành' ? (
              <button className="btn-xs gold" onClick={() => onCompleteMaintenance(m.id)}>Hoàn tất</button>
            ) : (
              <span className="status-pill st-Online">Hoàn thành</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
