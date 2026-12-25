import React, { useMemo, useState } from 'react';
import {
  Search,
  Crown,
  Eye,
  Send,
  CheckCircle2,
  Clock,
  Award,
  Briefcase,
  History,
} from 'lucide-react';
import { formatVND } from '../services/exportEngine';
import { ExtendedHrTabs } from './ExtendedHrAndCrmSubpanels';

const STATUS_OPTIONS = ['Online', 'Đang làm việc', 'Đang họp', 'Nghỉ'];

export function StaffPanel({
  employees,
  selectedEmployee,
  workHistory,
  initialSubTab,
  attendance = [],
  leaves = [],
  recruitment = [],
  training = [],
  shifts = [],
  honors = [],
  onSelectEmployee,
  onUpdateEmployeeStatus,
  onJumpToAssignTask,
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
  const [hrTab, setHrTab] = useState(initialSubTab || 'directory');
  React.useEffect(() => {
    if (initialSubTab) setHrTab(initialSubTab);
  }, [initialSubTab]);
  const [query, setQuery] = useState('');
  const [floorFilter, setFloorFilter] = useState(0);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = useMemo(() => {
    return employees.filter((e) => {
      if (floorFilter !== 0 && e.floor !== floorFilter) return false;
      if (statusFilter !== 'ALL' && e.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          e.name.toLowerCase().includes(q) ||
          e.title.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q) ||
          e.code.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [employees, floorFilter, statusFilter, query]);

  const empHistory = useMemo(() => {
    if (!selectedEmployee) return [];
    return workHistory.filter((h) => h.employee_id === selectedEmployee.id).slice(0, 8);
  }, [workHistory, selectedEmployee]);

  return (
    <div className="panel-body">
      <div className="filter-pills">
        {[
          { id: 'directory', label: 'Hồ sơ 32 NV' },
          { id: 'attendance', label: 'Chấm công' },
          { id: 'leaves', label: 'Nghỉ phép' },
          { id: 'recruitment', label: 'Tuyển dụng' },
          { id: 'training', label: 'Đào tạo' },
          { id: 'shifts', label: 'Phân ca' },
          { id: 'ranking', label: 'KPI & Vinh danh' },
        ].map((t) => (
          <button key={t.id} className={hrTab === t.id ? 'active' : ''} onClick={() => setHrTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {hrTab !== 'directory' ? (
        <ExtendedHrTabs
          subTab={hrTab}
          employees={employees}
          attendance={attendance}
          leaves={leaves}
          recruitment={recruitment}
          training={training}
          shifts={shifts}
          honors={honors}
          onCheckinAll={onCheckinAll}
          onCreateLeave={onCreateLeave}
          onApproveLeave={onApproveLeave}
          onCreateRecruitment={onCreateRecruitment}
          onAdvanceRecruitment={onAdvanceRecruitment}
          onCreateTraining={onCreateTraining}
          onCompleteTraining={onCompleteTraining}
          onUpdateShift={onUpdateShift}
          onTriggerHonorCeremony={onTriggerHonorCeremony}
        />
      ) : (
        <>
          <div className="search-row">
        <Search size={15} />
        <input
          type="text"
          placeholder="Tìm 30 nhân sự AI & Ban Lãnh đạo..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="filter-pills">
        {[0, 1, 2, 3, 4].map((fl) => (
          <button
            key={fl}
            className={floorFilter === fl ? 'active' : ''}
            onClick={() => setFloorFilter(fl)}
          >
            {fl === 0 ? `Tất cả (${employees.length})` : `Khu ${fl}`}
          </button>
        ))}
      </div>

      <div className="filter-pills small">
        <button className={statusFilter === 'ALL' ? 'active' : ''} onClick={() => setStatusFilter('ALL')}>
          Mọi trạng thái
        </button>
        {STATUS_OPTIONS.map((st) => (
          <button
            key={st}
            className={statusFilter === st ? 'active' : ''}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Selected Employee Full Dossier */}
      {selectedEmployee && (
        <div className="dossier-card">
          <div className="dossier-head">
            <div>
              <div className="dossier-code">
                {selectedEmployee.isExecutive ? <Crown size={13} className="text-gold" /> : null}
                {selectedEmployee.code} • Khu {selectedEmployee.floor} (1 Sàn)
              </div>
              <h4>{selectedEmployee.name}</h4>
              <div className="dossier-title">
                {selectedEmployee.title} – {selectedEmployee.department}
              </div>
            </div>
            <div className="kpi-ring">{selectedEmployee.performance}%</div>
          </div>

          <p className="dossier-bio">{selectedEmployee.bio}</p>

          <div className="dossier-meta-grid">
            <div>
              <small>Kỹ năng chính</small>
              <div>{selectedEmployee.skills}</div>
            </div>
            <div>
              <small>Thu nhập mô phỏng</small>
              <strong className="text-gold">{formatVND(selectedEmployee.totalSalary)}</strong>
            </div>
          </div>

          <div className="dossier-controls">
            <select
              value={selectedEmployee.status}
              onChange={(e) => onUpdateEmployeeStatus(selectedEmployee.id, e.target.value)}
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  Trạng thái: {st}
                </option>
              ))}
            </select>
            {!selectedEmployee.isExecutive && (
              <button
                className="btn-primary btn-sm"
                onClick={() => onJumpToAssignTask(selectedEmployee)}
              >
                <Send size={13} /> Giao nhiệm vụ
              </button>
            )}
          </div>

          {empHistory.length > 0 && (
            <div className="dossier-history">
              <div className="sub-label">
                <History size={13} /> Lịch sử công việc gần nhất
              </div>
              {empHistory.map((h) => (
                <div key={h.id} className="hist-item">
                  <strong>{h.action}</strong>
                  <span>{h.detail}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="staff-list">
        {filtered.map((emp) => (
          <button
            key={emp.id}
            className={`staff-row ${selectedEmployee?.id === emp.id ? 'selected' : ''} ${
              emp.isExecutive ? 'exec-row' : ''
            }`}
            onClick={() => onSelectEmployee(emp)}
          >
            <div className="staff-avatar" style={{ background: emp.suitColor, borderColor: emp.tieColor }}>
              {emp.isExecutive ? <Crown size={14} color="#fde68a" /> : emp.name.split(' ').slice(-1)[0][0]}
            </div>
            <div className="staff-info">
              <div className="staff-name">
                {emp.name}
                <span className={`status-pill st-${emp.status.replace(/\s+/g, '-')}`}>
                  {emp.status}
                </span>
              </div>
              <div className="staff-sub">
                {emp.title} • {emp.department} (Khu {emp.floor})
              </div>
            </div>
            <div className="staff-kpi">
              <Award size={12} /> {emp.performance}%
            </div>
          </button>
        ))}
      </div>
        </>
      )}
    </div>
  );
}

export function TaskAssignmentPanel({
  employees,
  tasks,
  preselectedEmployeeId,
  activeRole,
  onAssignTask,
  onFocusEmployee,
}) {
  const aiStaff = useMemo(() => employees.filter((e) => !e.isExecutive), [employees]);
  const departments = useMemo(
    () => Array.from(new Set(aiStaff.map((e) => e.department))),
    [aiStaff]
  );

  const [selectedDept, setSelectedDept] = useState('ALL');
  const [employeeId, setEmployeeId] = useState(preselectedEmployeeId || aiStaff[0]?.id || 'emp-01');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('2026-12-30');
  const [priority, setPriority] = useState('Cao');
  const [submitting, setSubmitting] = useState(false);

  const deptStaff = useMemo(() => {
    if (selectedDept === 'ALL') return aiStaff;
    return aiStaff.filter((e) => e.department === selectedDept);
  }, [aiStaff, selectedDept]);

  React.useEffect(() => {
    if (preselectedEmployeeId) {
      setEmployeeId(preselectedEmployeeId);
      setSelectedDept('ALL');
    }
  }, [preselectedEmployeeId]);

  const handleDeptChange = (dept) => {
    setSelectedDept(dept);
    const matches = dept === 'ALL' ? aiStaff : aiStaff.filter((e) => e.department === dept);
    if (matches.length > 0) setEmployeeId(matches[0].id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !employeeId) return;
    setSubmitting(true);
    try {
      await onAssignTask({
        employeeId,
        title: title.trim(),
        description: description.trim(),
        deadline,
        priority,
        assignedBy: activeRole === 'director' ? 'Nguyễn Xuân Quang' : 'Phạm Minh Duy',
      });
      setTitle('');
      setDescription('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="panel-body">
      <form className="form-card" onSubmit={handleSubmit}>
        <div className="section-title">
          <Briefcase size={15} /> Giao nhiệm vụ trực tiếp 3D ({activeRole === 'director' ? 'Giám đốc Nguyễn Xuân Quang' : 'Phó Giám đốc Phạm Minh Duy'})
        </div>

        <label className="field-label">Chọn phòng ban</label>
        <select value={selectedDept} onChange={(e) => handleDeptChange(e.target.value)}>
          <option value="ALL">Tất cả 30 nhân sự AI</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <label className="field-label">Chọn nhân viên phụ trách</label>
        <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
          {deptStaff.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.name} – {emp.title} (Khu {emp.floor})
            </option>
          ))}
        </select>

        <label className="field-label">Tên nhiệm vụ</label>
        <input
          type="text"
          required
          placeholder="VD: Kiểm định rủi ro danh mục tín dụng Quý IV..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label className="field-label">Mô tả yêu cầu chi tiết</label>
        <textarea
          rows={2}
          placeholder="Nhập mục tiêu, tiêu chuẩn chất lượng cần hoàn thành..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="two-col">
          <div>
            <label className="field-label">Thời hạn</label>
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </div>
          <div>
            <label className="field-label">Mức độ ưu tiên</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="Thấp">Thấp</option>
              <option value="Trung bình">Trung bình</option>
              <option value="Cao">Cao</option>
              <option value="Khẩn cấp">Khẩn cấp</option>
            </select>
          </div>
        </div>

        <button type="submit" className="btn-gold full" disabled={submitting}>
          <Send size={15} /> {submitting ? 'Đang điều phối 3D...' : 'Giao nhiệm vụ & Di chuyển Camera 3D'}
        </button>
      </form>

      <div className="section-block">
        <div className="section-title">Danh sách Nhiệm vụ ({tasks.length})</div>
        <div className="task-list">
          {tasks.map((t) => (
            <div key={t.id} className="task-card">
              <div className="task-top">
                <strong>{t.title}</strong>
                <span className={`prio-pill prio-${t.priority}`}>{t.priority}</span>
              </div>
              <div className="task-meta">
                <span>👤 {t.employee_name} ({t.department})</span>
                <span><Clock size={12} /> {t.deadline}</span>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill ${t.progress >= 100 ? 'done' : ''}`}
                  style={{ width: `${t.progress}%` }}
                />
              </div>
              <div className="task-foot">
                <span>
                  {t.progress >= 100 ? (
                    <span className="text-emerald"><CheckCircle2 size={13} /> Hoàn thành 100%</span>
                  ) : (
                    `AI đang thực hiện: ${t.progress}%`
                  )}
                </span>
                <button
                  className="btn-xs"
                  onClick={() => {
                    const emp = employees.find((e) => e.id === t.employee_id);
                    if (emp) onFocusEmployee(emp);
                  }}
                >
                  <Eye size={12} /> Tới nhân viên
                </button>
              </div>
              {t.result_summary && <div className="task-result">📄 {t.result_summary}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
