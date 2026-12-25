import React, { useEffect, useState } from 'react';
import {
  FileSpreadsheet,
  FileDown,
  Volume2,
  Save,
  Wallet,
  CheckCircle2,
  Edit3,
  BarChart3,
  Calculator,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { REPORT_TYPES } from '../../shared/bankData';
import { api } from '../services/api';
import {
  exportReportExcel,
  exportReportPDF,
  exportPayslipPDF,
  exportPayrollExcel,
  formatVND,
} from '../services/exportEngine';

export function ReportsPanel({
  savedReports,
  initialReportType,
  onSaveReport,
  onReadReportAloud,
}) {
  const [selectedType, setSelectedType] = useState(initialReportType || 'daily');
  useEffect(() => {
    if (initialReportType) setSelectedType(initialReportType);
  }, [initialReportType]);
  const [liveReport, setLiveReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getLiveReport(selectedType)
      .then((data) => {
        if (active) setLiveReport(data);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedType]);

  const m = liveReport?.metrics || {};

  const handleExportPdf = async () => {
    if (!liveReport) return;
    setExporting(true);
    try {
      await exportReportPDF(liveReport);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="panel-body">
      <div className="section-title">
        <BarChart3 size={15} /> Trung tâm Báo cáo Tự động AI (10 loại báo cáo)
      </div>

      <div className="report-type-grid">
        {REPORT_TYPES.map((rt) => (
          <button
            key={rt.id}
            className={`report-chip ${selectedType === rt.id ? 'active' : ''}`}
            onClick={() => setSelectedType(rt.id)}
          >
            {rt.name}
          </button>
        ))}
      </div>

      {loading || !liveReport ? (
        <div className="empty-box">AI đang tổng hợp số liệu từ SQLite...</div>
      ) : (
        <>
          <div className="ai-summary-card">
            <div className="ai-summary-top">
              <strong>{liveReport.title}</strong>
              <button
                className="btn-xs gold"
                onClick={() => onReadReportAloud(liveReport)}
              >
                <Volume2 size={13} /> AI Đọc tóm tắt
              </button>
            </div>
            <p>{liveReport.summary}</p>
            <div className="export-row">
              <button className="btn-primary btn-sm" onClick={() => onSaveReport(selectedType)}>
                <Save size={13} /> Lưu báo cáo
              </button>
              <button className="btn-gold btn-sm" disabled={exporting} onClick={handleExportPdf}>
                <FileDown size={13} /> {exporting ? 'Đang xuất...' : 'Xuất PDF'}
              </button>
              <button
                className="btn-emerald btn-sm"
                onClick={() => exportReportExcel(liveReport)}
              >
                <FileSpreadsheet size={13} /> Xuất Excel
              </button>
            </div>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card gold">
              <span>Doanh thu mô phỏng</span>
              <strong>{((m.simulatedRevenue || 0) / 1e9).toFixed(2)} Tỷ</strong>
            </div>
            <div className="kpi-card blue">
              <span>Hiệu suất TB</span>
              <strong>{m.avgPerformance || 95}%</strong>
            </div>
            <div className="kpi-card emerald">
              <span>Quỹ lương tháng</span>
              <strong>{((m.monthlyPayroll || 0) / 1e6).toFixed(0)} Tr</strong>
            </div>
            <div className="kpi-card purple">
              <span>Nhiệm vụ xong</span>
              <strong>
                {m.completedTasks || 0}/{(m.completedTasks || 0) + (m.pendingTasks || 0)}
              </strong>
            </div>
          </div>

          {/* Interactive Recharts Chart */}
          <div className="chart-box">
            <div className="sub-label">Biểu đồ Doanh thu mô phỏng (Tỷ VNĐ) & Giao dịch trong tuần</div>
            <div style={{ width: '100%', height: 175 }}>
              <ResponsiveContainer>
                {selectedType === 'department' || selectedType === 'hr' ? (
                  <BarChart data={(m.departmentBreakdown || []).slice(0, 7)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                    <XAxis dataKey="floor" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        background: '#0b1630',
                        border: '1px solid #d4af37',
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="avgPerformance" name="Hiệu suất (%)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="budgetMillions" name="Quỹ lương (Triệu)" fill="#d4af37" radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : (
                  <AreaChart data={m.chartSeries || []}>
                    <defs>
                      <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#d4af37" stopOpacity={0.65} />
                        <stop offset="95%" stopColor="#d4af37" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        background: '#0b1630',
                        border: '1px solid #38bdf8',
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Doanh thu (Tỷ)"
                      stroke="#f5d061"
                      fill="url(#goldGrad)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Statistical Data Table */}
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {(m.tableHeaders || []).map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(m.tableRows || []).slice(0, 12).map((row, idx) => (
                  <tr key={idx}>
                    <td>{row.col1}</td>
                    <td>{row.col2}</td>
                    <td>{row.col3}</td>
                    <td className="text-cyan">{row.col4}</td>
                    <td className="text-gold">{row.col5}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {savedReports.length > 0 && (
        <div className="section-block">
          <div className="section-title">Kho Báo cáo đã Lưu ({savedReports.length})</div>
          <div className="saved-list">
            {savedReports.slice(0, 6).map((r) => (
              <div key={r.id} className="saved-item">
                <div>
                  <strong>{r.title}</strong>
                  <div className="muted-sm">{new Date(r.created_at).toLocaleString('vi-VN')}</div>
                </div>
                <button
                  className="btn-xs"
                  onClick={() => exportReportPDF({ ...r, reportType: r.report_type })}
                >
                  PDF
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function PayrollPanel({
  employees,
  payrollRuns,
  payrollActive,
  onRunPayroll3D,
  onUpdateEmployeeSalary,
}) {
  const [period, setPeriod] = useState('Tháng 12/2026');
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({});

  const totalPayout = employees.reduce((sum, e) => {
    const base = Math.round((e.baseSalary / 26) * e.workdays);
    return sum + base + e.allowance + e.bonus;
  }, 0);

  const startEdit = (emp) => {
    setEditingId(emp.id);
    setDraft({
      workdays: emp.workdays,
      hoursWorked: emp.hoursWorked,
      baseSalary: emp.baseSalary,
      allowance: emp.allowance,
      bonus: emp.bonus,
    });
  };

  const saveEdit = async (id) => {
    await onUpdateEmployeeSalary(id, draft);
    setEditingId(null);
  };

  return (
    <div className="panel-body">
      <div className="form-card gold-outline">
        <div className="section-title">
          <Calculator size={15} /> Hệ thống Tính Lương & Chi Trả Tự Động (Phòng Kế toán T2)
        </div>
        <div className="payroll-hero-row">
          <div>
            <small>Tổng quỹ lương dự chi ({employees.length} người)</small>
            <div className="big-gold">{formatVND(totalPayout)}</div>
          </div>
          <input
            className="period-input"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          />
        </div>
        <div className="two-col">
          <button
            className="btn-gold"
            disabled={payrollActive}
            onClick={() => onRunPayroll3D(period)}
          >
            <Wallet size={15} /> {payrollActive ? 'Kế toán đang xử lý 3D...' : 'TRẢ LƯƠNG (Mô phỏng 3D)'}
          </button>
          <button
            className="btn-emerald"
            onClick={() => exportPayrollExcel(employees, period)}
          >
            <FileSpreadsheet size={15} /> Xuất Excel Bảng lương
          </button>
        </div>
      </div>

      <div className="section-block">
        <div className="section-title">Bảng Lương Chi Tiết 32 Nhân Sự (Chỉnh sửa & Xuất phiếu lương PDF)</div>
        <div className="payroll-list">
          {employees.map((emp) => {
            const prorated = Math.round((emp.baseSalary / 26) * emp.workdays);
            const total = prorated + emp.allowance + emp.bonus;
            const isEdit = editingId === emp.id;

            return (
              <div key={emp.id} className="payroll-card">
                <div className="payroll-top">
                  <div>
                    <strong>{emp.name}</strong>
                    <div className="muted-sm">
                      {emp.code} • {emp.title} ({emp.department})
                    </div>
                  </div>
                  <div className="payroll-actions">
                    <button className="btn-xs" onClick={() => (isEdit ? saveEdit(emp.id) : startEdit(emp))}>
                      <Edit3 size={12} /> {isEdit ? 'Lưu' : 'Sửa'}
                    </button>
                    <button
                      className="btn-xs gold"
                      onClick={() => exportPayslipPDF(emp, period)}
                    >
                      <FileDown size={12} /> Phiếu PDF
                    </button>
                  </div>
                </div>

                {isEdit ? (
                  <div className="inline-edit-grid">
                    <label>
                      Ngày công
                      <input
                        type="number"
                        min={1}
                        max={31}
                        value={draft.workdays}
                        onChange={(e) => setDraft({ ...draft, workdays: Number(e.target.value) })}
                      />
                    </label>
                    <label>
                      Giờ làm
                      <input
                        type="number"
                        value={draft.hoursWorked}
                        onChange={(e) => setDraft({ ...draft, hoursWorked: Number(e.target.value) })}
                      />
                    </label>
                    <label>
                      Lương CB
                      <input
                        type="number"
                        step={500000}
                        value={draft.baseSalary}
                        onChange={(e) => setDraft({ ...draft, baseSalary: Number(e.target.value) })}
                      />
                    </label>
                    <label>
                      Phụ cấp
                      <input
                        type="number"
                        step={500000}
                        value={draft.allowance}
                        onChange={(e) => setDraft({ ...draft, allowance: Number(e.target.value) })}
                      />
                    </label>
                    <label>
                      Thưởng
                      <input
                        type="number"
                        step={500000}
                        value={draft.bonus}
                        onChange={(e) => setDraft({ ...draft, bonus: Number(e.target.value) })}
                      />
                    </label>
                  </div>
                ) : (
                  <div className="payroll-numbers">
                    <span>Công: <strong>{emp.workdays}/26</strong> ({emp.hoursWorked}h)</span>
                    <span>CB: {(prorated / 1e6).toFixed(1)}tr</span>
                    <span>PC: {(emp.allowance / 1e6).toFixed(1)}tr</span>
                    <span>Thưởng: {(emp.bonus / 1e6).toFixed(1)}tr</span>
                    <strong className="text-gold">{formatVND(total)}</strong>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="section-block">
        <div className="section-title">Lịch sử Kỳ Trả Lương ({payrollRuns.length})</div>
        <div className="saved-list">
          {payrollRuns.map((run) => (
            <div key={run.id} className="saved-item">
              <div>
                <strong>
                  <CheckCircle2 size={13} className="text-emerald" /> {run.period} – {run.status}
                </strong>
                <div className="muted-sm">
                  {run.processed_by} • {run.total_employees} nhân sự • Tổng: {formatVND(run.total_payout)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
