import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { initDatabase, queryAll, queryOne, runSql, seedInitialData, saveDb, getDbInfo } from './db.js';
import { FLOORS, ROOMS, CITY_LANDMARKS, BANK_SERVICES, VIP_FLEET, REPORT_TYPES } from '../shared/bankData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';

app.set('trust proxy', 1);

// Strict CORS configuration driven by environment variables (CORS_ORIGINS / FRONTEND_URL)
const configuredOrigins = [
  ...(process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : []),
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
  ...(process.env.RENDER_EXTERNAL_URL ? [process.env.RENDER_EXTERNAL_URL] : []),
  ...(process.env.RAILWAY_PUBLIC_DOMAIN ? [`https://${process.env.RAILWAY_PUBLIC_DOMAIN}`] : []),
]
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const defaultDevOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  `http://localhost:${PORT}`,
  `http://127.0.0.1:${PORT}`,
];

const allowedOrigins = new Set([...defaultDevOrigins, ...configuredOrigins]);

function isOriginAllowed(origin, req) {
  if (!origin) return true; // non-browser requests, health checks, curl
  const normalized = origin.replace(/\/+$/, '');
  // Always allow exact same-origin requests when serving frontend & API together
  const hostHeader = req?.get?.('host');
  if (hostHeader) {
    const reqProto = req.protocol || 'https';
    if (normalized === `${reqProto}://${hostHeader}` || normalized === `https://${hostHeader}`) {
      return true;
    }
  }
  if (allowedOrigins.has(normalized)) return true;
  // Support wildcard patterns like https://*.vercel.app when explicitly configured
  for (const entry of configuredOrigins) {
    if (entry.includes('*')) {
      const escaped = entry.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^.]+');
      if (new RegExp(`^${escaped}$`, 'i').test(normalized)) return true;
    }
  }
  return false;
}

app.use(
  cors((req, callback) => {
    const origin = req.header('Origin');
    if (isOriginAllowed(origin, req)) {
      return callback(null, { origin: true, credentials: false });
    }
    const err = new Error(`CORS blocked for origin: ${origin}`);
    err.status = 403;
    return callback(err);
  })
);
app.use(express.json({ limit: '5mb' }));

// Helper to map DB employee row to camelCase frontend object
function formatEmployee(row) {
  if (!row) return null;
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    title: row.title,
    isExecutive: Boolean(row.is_executive),
    executiveRank: row.executive_rank || '',
    department: row.department,
    roomId: row.room_id,
    floor: row.floor,
    deskOffset: [row.desk_x, row.desk_z],
    facingY: row.facing_y,
    status: row.status,
    skills: row.skills,
    baseSalary: row.base_salary,
    allowance: row.allowance,
    bonus: row.bonus,
    totalSalary: row.base_salary + row.allowance + row.bonus,
    workdays: row.workdays,
    hoursWorked: row.hours_worked,
    performance: row.performance,
    suitColor: row.suit_color,
    tieColor: row.tie_color,
    hairColor: row.hair_color,
    skinTone: row.skin_tone,
    voicePitch: row.voice_pitch,
    voiceRate: row.voice_rate,
    bio: row.bio,
  };
}

// Health check endpoints (/health for cloud monitors and /api/health for frontend)
function handleHealth(req, res) {
  try {
    const dbInfo = getDbInfo();
    const empRow = queryOne('SELECT COUNT(*) as count FROM employees');
    res.status(200).json({
      ok: true,
      service: 'DUY QUANG BANK 3D API',
      env: NODE_ENV,
      uptimeSec: Math.round(process.uptime()),
      database: {
        connected: dbInfo.ready,
        employeesCount: empRow ? empRow.count : 0,
        sizeBytes: dbInfo.sizeBytes,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Health check failed:', err);
    res.status(503).json({
      ok: false,
      service: 'DUY QUANG BANK 3D API',
      error: 'Database unavailable',
      timestamp: new Date().toISOString(),
    });
  }
}

app.get('/health', handleHealth);
app.get('/api/health', handleHealth);

// Bootstrap endpoint for full initial state
app.get('/api/bootstrap', (req, res) => {
  try {
    const employees = queryAll('SELECT * FROM employees ORDER BY is_executive DESC, code ASC').map(formatEmployee);
    const tasks = queryAll('SELECT * FROM tasks ORDER BY created_at DESC');
    const meetings = queryAll('SELECT * FROM meetings ORDER BY created_at DESC').map((m) => ({
      ...m,
      attendees: JSON.parse(m.attendees_json || '[]'),
      transcript: JSON.parse(m.transcript_json || '[]'),
    }));
    const reports = queryAll('SELECT * FROM reports ORDER BY created_at DESC').map((r) => ({
      ...r,
      metrics: JSON.parse(r.metrics_json || '{}'),
    }));
    const payrollRuns = queryAll('SELECT * FROM payroll_runs ORDER BY created_at DESC').map((p) => ({
      ...p,
      details: JSON.parse(p.details_json || '[]'),
    }));
    const customerSims = queryAll('SELECT * FROM customer_simulations ORDER BY created_at DESC');
    const vipBookings = queryAll('SELECT * FROM vip_bookings ORDER BY created_at DESC');
    const workHistory = queryAll('SELECT * FROM work_history ORDER BY created_at DESC LIMIT 200');
    const attendance = queryAll('SELECT * FROM hr_attendance ORDER BY created_at DESC LIMIT 120');
    const leaves = queryAll('SELECT * FROM hr_leaves ORDER BY created_at DESC');
    const recruitment = queryAll('SELECT * FROM hr_recruitment ORDER BY created_at DESC');
    const training = queryAll('SELECT * FROM hr_training ORDER BY created_at DESC');
    const shifts = queryAll('SELECT * FROM hr_shifts ORDER BY employee_id ASC');
    const honors = queryAll('SELECT * FROM hr_honors ORDER BY created_at DESC');
    const crmCustomers = queryAll('SELECT * FROM crm_customers ORDER BY created_at DESC');
    const crmAppointments = queryAll('SELECT * FROM crm_appointments ORDER BY created_at DESC');
    const crmComplaints = queryAll('SELECT * FROM crm_complaints ORDER BY created_at DESC');
    const crmSurveys = queryAll('SELECT * FROM crm_surveys ORDER BY created_at DESC');
    const fleetMaintenance = queryAll('SELECT * FROM fleet_maintenance ORDER BY created_at DESC');
    const enterpriseRecords = queryAll('SELECT * FROM enterprise_records ORDER BY created_at DESC');
    const autoModeLogs = queryAll('SELECT * FROM auto_mode_logs ORDER BY created_at DESC LIMIT 60');

    res.json({
      floors: FLOORS,
      rooms: ROOMS,
      landmarks: CITY_LANDMARKS,
      services: BANK_SERVICES,
      vipFleet: VIP_FLEET,
      reportTypes: REPORT_TYPES,
      employees,
      tasks,
      meetings,
      reports,
      payrollRuns,
      customerSims,
      vipBookings,
      workHistory,
      attendance,
      leaves,
      recruitment,
      training,
      shifts,
      honors,
      crmCustomers,
      crmAppointments,
      crmComplaints,
      crmSurveys,
      fleetMaintenance,
      enterpriseRecords,
      autoModeLogs,
    });
  } catch (err) {
    console.error('Bootstrap error:', err);
    res.status(500).json({ error: 'Không thể tải dữ liệu khởi tạo ngân hàng' });
  }
});

// ================= EMPLOYEES =================
app.get('/api/employees', (req, res) => {
  const rows = queryAll('SELECT * FROM employees ORDER BY is_executive DESC, code ASC').map(formatEmployee);
  res.json(rows);
});

app.get('/api/employees/:id/history', (req, res) => {
  const history = queryAll(
    'SELECT * FROM work_history WHERE employee_id = ? ORDER BY created_at DESC LIMIT 30',
    [req.params.id]
  );
  res.json(history);
});

app.patch('/api/employees/:id', (req, res) => {
  try {
    const emp = queryOne('SELECT * FROM employees WHERE id = ?', [req.params.id]);
    if (!emp) return res.status(404).json({ error: 'Không tìm thấy nhân viên' });

    const {
      status = emp.status,
      title = emp.title,
      baseSalary = emp.base_salary,
      allowance = emp.allowance,
      bonus = emp.bonus,
      workdays = emp.workdays,
      hoursWorked = emp.hours_worked,
      performance = emp.performance,
    } = req.body;

    runSql(
      `UPDATE employees SET status = ?, title = ?, base_salary = ?, allowance = ?, bonus = ?, workdays = ?, hours_worked = ?, performance = ? WHERE id = ?`,
      [status, title, Number(baseSalary), Number(allowance), Number(bonus), Number(workdays), Number(hoursWorked), Number(performance), req.params.id]
    );

    const updated = formatEmployee(queryOne('SELECT * FROM employees WHERE id = ?', [req.params.id]));
    res.json(updated);
  } catch (err) {
    console.error('Update employee error:', err);
    res.status(500).json({ error: 'Lỗi cập nhật nhân viên' });
  }
});

// ================= TASKS =================
app.get('/api/tasks', (req, res) => {
  res.json(queryAll('SELECT * FROM tasks ORDER BY created_at DESC'));
});

app.post('/api/tasks', (req, res) => {
  try {
    const { employeeId, title, description = '', deadline, priority = 'Cao', assignedBy = 'Nguyễn Xuân Quang' } = req.body;
    const emp = queryOne('SELECT * FROM employees WHERE id = ?', [employeeId]);
    if (!emp) return res.status(404).json({ error: 'Không tìm thấy nhân viên được giao việc' });
    if (!title || !title.trim()) return res.status(400).json({ error: 'Vui lòng nhập nội dung nhiệm vụ' });

    const id = `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const now = new Date().toISOString();
    const safeDeadline = deadline || new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10);

    runSql(
      `INSERT INTO tasks (id, employee_id, employee_name, department, room_id, title, description, deadline, priority, status, progress, assigned_by, result_summary, created_at, completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Đang thực hiện', 10, ?, '', ?, '')`,
      [id, emp.id, emp.name, emp.department, emp.room_id, title.trim(), description.trim(), safeDeadline, priority, assignedBy, now]
    );

    runSql(`UPDATE employees SET status = 'Đang làm việc' WHERE id = ?`, [emp.id]);
    runSql(
      `INSERT INTO work_history (id, employee_id, action, detail, created_at) VALUES (?, ?, ?, ?, ?)`,
      [`wh-${Date.now()}-${Math.floor(Math.random() * 999)}`, emp.id, 'Nhận nhiệm vụ mới', `${assignedBy} giao nhiệm vụ: "${title.trim()}" (Ưu tiên: ${priority})`, now]
    );

    res.status(201).json(queryOne('SELECT * FROM tasks WHERE id = ?', [id]));
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ error: 'Lỗi tạo nhiệm vụ' });
  }
});

app.patch('/api/tasks/:id', (req, res) => {
  try {
    const task = queryOne('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (!task) return res.status(404).json({ error: 'Không tìm thấy nhiệm vụ' });

    const progress = req.body.progress !== undefined ? Math.min(100, Math.max(0, Number(req.body.progress))) : task.progress;
    const status = req.body.status || (progress >= 100 ? 'Hoàn thành' : 'Đang thực hiện');
    const resultSummary = req.body.resultSummary !== undefined ? req.body.resultSummary : task.result_summary;
    const completedAt = status === 'Hoàn thành' ? (task.completed_at || new Date().toISOString()) : '';

    runSql(
      `UPDATE tasks SET progress = ?, status = ?, result_summary = ?, completed_at = ? WHERE id = ?`,
      [progress, status, resultSummary, completedAt, req.params.id]
    );

    if (status === 'Hoàn thành') {
      const emp = queryOne('SELECT * FROM employees WHERE id = ?', [task.employee_id]);
      if (emp) {
        const boosted = Math.min(100, emp.performance + 1);
        runSql(`UPDATE employees SET status = 'Online', performance = ? WHERE id = ?`, [boosted, emp.id]);
        runSql(
          `INSERT INTO work_history (id, employee_id, action, detail, created_at) VALUES (?, ?, ?, ?, ?)`,
          [`wh-${Date.now()}-${Math.floor(Math.random() * 999)}`, emp.id, 'Hoàn thành nhiệm vụ', `Đã nộp kết quả nhiệm vụ "${task.title}": ${resultSummary}`, new Date().toISOString()]
        );
      }
    }

    res.json(queryOne('SELECT * FROM tasks WHERE id = ?', [req.params.id]));
  } catch (err) {
    console.error('Update task error:', err);
    res.status(500).json({ error: 'Lỗi cập nhật nhiệm vụ' });
  }
});

// ================= MEETINGS =================
app.get('/api/meetings', (req, res) => {
  const rows = queryAll('SELECT * FROM meetings ORDER BY created_at DESC').map((m) => ({
    ...m,
    attendees: JSON.parse(m.attendees_json || '[]'),
    transcript: JSON.parse(m.transcript_json || '[]'),
  }));
  res.json(rows);
});

app.post('/api/meetings', (req, res) => {
  try {
    const {
      type = 'standard',
      title,
      reason = '',
      priority = 'Cao',
      host = 'Nguyễn Xuân Quang (Giám đốc)',
      attendees = [],
      transcript = [],
      conclusion = '',
      minutes = '',
    } = req.body;

    const id = `meet-${Date.now()}`;
    const now = new Date().toISOString();

    runSql(
      `INSERT INTO meetings (id, type, title, reason, priority, host, attendees_json, transcript_json, conclusion, minutes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, type, title || 'Cuộc họp Ban Lãnh đạo', reason, priority, host, JSON.stringify(attendees), JSON.stringify(transcript), conclusion, minutes, now]
    );

    res.status(201).json({
      id,
      type,
      title,
      reason,
      priority,
      host,
      attendees,
      transcript,
      conclusion,
      minutes,
      created_at: now,
    });
  } catch (err) {
    console.error('Save meeting error:', err);
    res.status(500).json({ error: 'Lỗi lưu biên bản cuộc họp' });
  }
});

// ================= REPORTS =================
function buildReportPayload(reportType) {
  const employees = queryAll('SELECT * FROM employees').map(formatEmployee);
  const staffOnly = employees.filter((e) => !e.isExecutive);
  const tasks = queryAll('SELECT * FROM tasks');
  const meetings = queryAll('SELECT * FROM meetings');
  const sims = queryAll('SELECT * FROM customer_simulations');
  const vipBookings = queryAll('SELECT * FROM vip_bookings');
  const payrolls = queryAll('SELECT * FROM payroll_runs ORDER BY created_at DESC');

  const avgPerf = Math.round(staffOnly.reduce((s, e) => s + e.performance, 0) / Math.max(1, staffOnly.length));
  const completedTasks = tasks.filter((t) => t.status === 'Hoàn thành').length;
  const pendingTasks = tasks.filter((t) => t.status !== 'Hoàn thành').length;
  const monthlyPayroll = employees.reduce((s, e) => s + e.totalSalary, 0);
  const simulatedRevenue = 18650000000 + sims.length * 420000000 + completedTasks * 185000000;
  const simulatedProfit = Math.round(simulatedRevenue * 0.34 - monthlyPayroll);

  const deptStatsMap = {};
  for (const e of staffOnly) {
    if (!deptStatsMap[e.department]) {
      deptStatsMap[e.department] = { department: e.department, floor: e.floor, staffCount: 0, totalPerf: 0, totalSalary: 0 };
    }
    deptStatsMap[e.department].staffCount += 1;
    deptStatsMap[e.department].totalPerf += e.performance;
    deptStatsMap[e.department].totalSalary += e.totalSalary;
  }
  const departmentBreakdown = Object.values(deptStatsMap).map((d) => ({
    department: d.department,
    floor: `Tầng ${d.floor}`,
    staffCount: d.staffCount,
    avgPerformance: Math.round(d.totalPerf / d.staffCount),
    budgetMillions: Math.round(d.totalSalary / 1000000),
  }));

  const chartSeries = [
    { name: 'T2', revenue: 2.8, transactions: 142, efficiency: 93 },
    { name: 'T3', revenue: 3.1, transactions: 168, efficiency: 94 },
    { name: 'T4', revenue: 3.4, transactions: 195, efficiency: 95 },
    { name: 'T5', revenue: 3.9, transactions: 214, efficiency: 96 },
    { name: 'T6', revenue: 4.5, transactions: 248, efficiency: 97 },
    { name: 'T7', revenue: 3.6 + sims.length * 0.15, transactions: 185 + sims.length * 4, efficiency: avgPerf },
  ];

  const meta = REPORT_TYPES.find((r) => r.id === reportType) || REPORT_TYPES[0];
  const titles = {
    daily: 'Báo cáo Vận hành Hàng ngày – DUY QUANG BANK',
    weekly: 'Báo cáo Tổng hợp Tuần – Hiệu quả 4 Tầng',
    monthly: 'Báo cáo Tổng kết Tháng – Kết quả Kinh doanh & Nhân sự',
    financial: 'Báo cáo Tài chính Mô phỏng (Dữ liệu Giả lập)',
    hr: 'Báo cáo Quản trị Nhân sự – 30 Nhân sự AI & Ban Lãnh đạo',
    performance: 'Báo cáo Hiệu suất KPI Toàn Ngân hàng',
    customer: 'Báo cáo Giao dịch & Trải nghiệm Khách hàng 3D',
    department: 'Báo cáo Hoạt động Chi tiết các Phòng ban',
    backlog: 'Báo cáo Công việc Tồn đọng & Tiến độ Nhiệm vụ',
    incident: 'Báo cáo Giám sát An ninh & Sự cố Khẩn cấp',
  };

  const summaries = {
    daily: `Hôm nay toàn bộ 4 tầng DUY QUANG BANK vận hành thông suốt với hiệu suất bình quân ${avgPerf}%. Đã ghi nhận ${sims.length} lượt giao dịch mô phỏng khách hàng, ${vipBookings.length} lịch đưa đón VIP và ${completedTasks}/${tasks.length} nhiệm vụ hoàn thành.`,
    weekly: `Trong tuần qua, doanh thu mô phỏng đạt ${(simulatedRevenue / 1e9).toFixed(2)} tỷ đồng, khối giao dịch và phòng AI duy trì mức độ hài lòng 98.6%. Đã tổ chức ${meetings.length} phiên họp điều hành.`,
    monthly: `Tổng kết tháng: Tổng quỹ lương mô phỏng là ${(monthlyPayroll / 1e6).toFixed(1)} triệu đồng cho ${employees.length} nhân sự (gồm 2 Lãnh đạo và 30 nhân viên AI). Lợi nhuận ròng mô phỏng đạt ${(simulatedProfit / 1e9).toFixed(2)} tỷ đồng.`,
    financial: `Báo cáo tài chính mô phỏng ghi nhận doanh thu ước tính ${(simulatedRevenue / 1e9).toFixed(2)} tỷ đồng, chi phí quỹ lương ${(monthlyPayroll / 1e9).toFixed(2)} tỷ đồng, lợi nhuận trước thuế mô phỏng ${(simulatedProfit / 1e9).toFixed(2)} tỷ đồng. Toàn bộ số liệu là dữ liệu giả lập phục vụ mô hình 3D.`,
    hr: `Hệ thống nhân sự gồm 2 lãnh đạo cấp cao (Giám đốc Nguyễn Xuân Quang, Phó Giám đốc Phạm Minh Duy) và đầy đủ 30 nhân sự AI bố trí trên 4 tầng. Tỷ lệ chuyên cần đạt 98.4%, hiệu suất trung bình ${avgPerf}%.`,
    performance: `Hiệu suất toàn ngân hàng đạt ${avgPerf}%. Các phòng dẫn đầu gồm Phòng Dữ liệu & AI (99%), Phòng Kế toán (97%), Phòng IT (98%) và Khối Kinh doanh (97%).`,
    customer: `Hệ thống mô phỏng khách hàng 3D đã phục vụ thành công ${sims.length} giao dịch và ${vipBookings.length} lượt đưa đón xe sang VIP. Thời gian chờ trung bình dưới 90 giây.`,
    department: `Tất cả 34 phòng/khu vực thuộc 4 tầng đang hoạt động đồng bộ. Phòng ban có năng suất cao nhất thuộc Khối Tài chính Tầng 2 và Khối Dữ liệu AI Tầng 3.`,
    backlog: `Hiện có ${pendingTasks} nhiệm vụ đang triển khai và ${completedTasks} nhiệm vụ đã hoàn tất. Ban Lãnh đạo đề nghị đôn đốc các nhiệm vụ ưu tiên cao để đảm bảo đúng hạn 100%.`,
    incident: `Hệ thống kiểm soát rủi ro và an ninh tầng 1 hoạt động ổn định 24/7. Ghi nhận ${meetings.filter((m) => m.type === 'emergency').length} phiên họp khẩn cấp đã được xử lý triệt để, không có sự cố gián đoạn vận hành.`,
  };

  const tableRows =
    reportType === 'backlog'
      ? tasks.map((t) => ({
          col1: t.title,
          col2: t.employee_name,
          col3: t.department,
          col4: `${t.progress}% (${t.status})`,
          col5: t.priority,
        }))
      : reportType === 'customer'
      ? sims.map((s) => ({
          col1: s.receipt_code,
          col2: s.customer_name,
          col3: s.service_name,
          col4: s.handled_by,
          col5: s.amount_label,
        }))
      : reportType === 'hr' || reportType === 'performance'
      ? staffOnly.map((e) => ({
          col1: e.code,
          col2: e.name,
          col3: e.department,
          col4: `${e.performance}%`,
          col5: `${(e.totalSalary / 1e6).toFixed(1)} triệu VNĐ`,
        }))
      : departmentBreakdown.map((d) => ({
          col1: d.department,
          col2: d.floor,
          col3: `${d.staffCount} nhân sự`,
          col4: `${d.avgPerformance}% KPI`,
          col5: `${d.budgetMillions} triệu VNĐ`,
        }));

  const tableHeaders =
    reportType === 'backlog'
      ? ['Nhiệm vụ', 'Nhân sự phụ trách', 'Phòng ban', 'Tiến độ', 'Ưu tiên']
      : reportType === 'customer'
      ? ['Mã hóa đơn', 'Khách hàng', 'Dịch vụ mô phỏng', 'Nhân viên xử lý', 'Giá trị mô phỏng']
      : reportType === 'hr' || reportType === 'performance'
      ? ['Mã NV', 'Họ và tên', 'Phòng ban', 'Hiệu suất', 'Tổng lương']
      : ['Phòng ban', 'Tầng', 'Quy mô', 'Hiệu suất TB', 'Quỹ lương'];

  return {
    reportType: meta.id,
    title: titles[meta.id] || meta.name,
    summary: summaries[meta.id] || summaries.daily,
    metrics: {
      totalStaff: staffOnly.length,
      totalExecutives: 2,
      avgPerformance: avgPerf,
      completedTasks,
      pendingTasks,
      totalMeetings: meetings.length,
      emergencyMeetings: meetings.filter((m) => m.type === 'emergency').length,
      customerTransactions: sims.length,
      vipTrips: vipBookings.length,
      payrollBatches: payrolls.length,
      monthlyPayroll,
      simulatedRevenue,
      simulatedProfit,
      chartSeries,
      departmentBreakdown,
      tableHeaders,
      tableRows,
    },
  };
}

app.get('/api/reports/live/:type', (req, res) => {
  try {
    res.json(buildReportPayload(req.params.type));
  } catch (err) {
    console.error('Live report error:', err);
    res.status(500).json({ error: 'Lỗi tổng hợp báo cáo' });
  }
});

app.post('/api/reports/generate', (req, res) => {
  try {
    const { reportType = 'daily', createdBy = 'AI Analytics Engine – DUY QUANG BANK' } = req.body;
    const payload = buildReportPayload(reportType);
    const id = `rep-${Date.now()}`;
    const now = new Date().toISOString();

    runSql(
      `INSERT INTO reports (id, report_type, title, summary, metrics_json, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, payload.reportType, payload.title, payload.summary, JSON.stringify(payload.metrics), createdBy, now]
    );

    res.status(201).json({
      id,
      report_type: payload.reportType,
      title: payload.title,
      summary: payload.summary,
      metrics: payload.metrics,
      created_by: createdBy,
      created_at: now,
    });
  } catch (err) {
    console.error('Generate report error:', err);
    res.status(500).json({ error: 'Lỗi tạo báo cáo tự động' });
  }
});

// ================= PAYROLL =================
app.get('/api/payroll', (req, res) => {
  const runs = queryAll('SELECT * FROM payroll_runs ORDER BY created_at DESC').map((p) => ({
    ...p,
    details: JSON.parse(p.details_json || '[]'),
  }));
  res.json(runs);
});

app.post('/api/payroll/run', (req, res) => {
  try {
    const period = req.body.period || `Tháng ${new Date().getMonth() + 1}/${new Date().getFullYear()}`;
    const processedBy = req.body.processedBy || 'Đào Hải Phong (Kế toán trưởng) & Nguyễn Ngọc Vương';
    const emps = queryAll('SELECT * FROM employees ORDER BY is_executive DESC, code ASC').map(formatEmployee);

    const details = emps.map((e) => {
      const proratedBase = Math.round((e.baseSalary / 26) * e.workdays);
      const totalSalary = proratedBase + e.allowance + e.bonus;
      return {
        id: e.id,
        code: e.code,
        name: e.name,
        title: e.title,
        department: e.department,
        workdays: e.workdays,
        hoursWorked: e.hoursWorked,
        baseSalary: proratedBase,
        allowance: e.allowance,
        bonus: e.bonus,
        totalSalary,
      };
    });

    const totalBase = details.reduce((s, d) => s + d.baseSalary, 0);
    const totalAllowance = details.reduce((s, d) => s + d.allowance, 0);
    const totalBonus = details.reduce((s, d) => s + d.bonus, 0);
    const totalPayout = details.reduce((s, d) => s + d.totalSalary, 0);

    const id = `pay-${Date.now()}`;
    const now = new Date().toISOString();

    runSql(
      `INSERT INTO payroll_runs (id, period, total_employees, total_base, total_allowance, total_bonus, total_payout, processed_by, details_json, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Đã chi trả (Mô phỏng)', ?)`,
      [id, period, details.length, totalBase, totalAllowance, totalBonus, totalPayout, processedBy, JSON.stringify(details), now]
    );

    runSql(
      `INSERT INTO work_history (id, employee_id, action, detail, created_at) VALUES (?, ?, ?, ?, ?)`,
      [`wh-pay-${Date.now()}`, 'emp-11', 'Chi trả bảng lương mô phỏng', `Hoàn tất kỳ lương ${period} với tổng ngân sách ${(totalPayout / 1e6).toFixed(1)} triệu VNĐ.`, now]
    );

    res.status(201).json({
      id,
      period,
      total_employees: details.length,
      total_base: totalBase,
      total_allowance: totalAllowance,
      total_bonus: totalBonus,
      total_payout: totalPayout,
      processed_by: processedBy,
      details,
      status: 'Đã chi trả (Mô phỏng)',
      created_at: now,
    });
  } catch (err) {
    console.error('Payroll run error:', err);
    res.status(500).json({ error: 'Lỗi thực hiện bảng lương' });
  }
});

// ================= CUSTOMER SIMULATIONS =================
app.post('/api/customers/simulate', (req, res) => {
  try {
    const {
      customerName = 'Khách hàng Nguyễn Minh Anh',
      serviceId = 'savings',
      handledBy = 'Dư Quốc Việt',
      roomName = 'Quầy giao dịch',
      customAmount,
    } = req.body;

    const service = BANK_SERVICES.find((s) => s.id === serviceId) || BANK_SERVICES[0];
    const id = `sim-${Date.now()}`;
    const receiptCode = `DQB-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const amountLabel = customAmount || service.amountLabel;
    const now = new Date().toISOString();

    runSql(
      `INSERT INTO customer_simulations (id, receipt_code, customer_name, service_id, service_name, amount_label, handled_by, room_name, status, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Hoàn tất', 'Giao dịch mô phỏng dữ liệu giả lập - không kết nối tài khoản thật', ?)`,
      [id, receiptCode, customerName, service.id, service.name, amountLabel, handledBy, roomName, now]
    );

    res.status(201).json(queryOne('SELECT * FROM customer_simulations WHERE id = ?', [id]));
  } catch (err) {
    console.error('Customer sim error:', err);
    res.status(500).json({ error: 'Lỗi lưu giao dịch mô phỏng' });
  }
});

// ================= VIP SHUTTLE BOOKINGS =================
app.post('/api/vip-bookings', (req, res) => {
  try {
    const {
      customerName = 'Khách hàng VIP Trần Gia Hưng',
      customerTier = 'VIP Black Diamond',
      pickupLocation = 'Khách sạn 5 sao Burj Royal Hotel',
      vehicleId = 'car-1',
      scheduledTime = 'Ngay bây giờ',
      assignedAdvisor = 'Phan Bá Định',
    } = req.body;

    const car = VIP_FLEET.find((v) => v.id === vehicleId) || VIP_FLEET[0];
    const id = `vip-${Date.now()}`;
    const now = new Date().toISOString();

    runSql(
      `INSERT INTO vip_bookings (id, customer_name, customer_tier, pickup_location, vehicle_id, vehicle_model, plate, driver_name, scheduled_time, status, assigned_advisor, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Đang đưa đón', ?, ?)`,
      [id, customerName, customerTier, pickupLocation, car.id, car.model, car.plate, car.driver, scheduledTime, assignedAdvisor, now]
    );

    res.status(201).json(queryOne('SELECT * FROM vip_bookings WHERE id = ?', [id]));
  } catch (err) {
    console.error('VIP booking error:', err);
    res.status(500).json({ error: 'Lỗi đặt xe VIP' });
  }
});

app.patch('/api/vip-bookings/:id', (req, res) => {
  try {
    const { status = 'Hoàn thành' } = req.body;
    runSql(`UPDATE vip_bookings SET status = ? WHERE id = ?`, [status, req.params.id]);
    res.json(queryOne('SELECT * FROM vip_bookings WHERE id = ?', [req.params.id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi cập nhật trạng thái xe VIP' });
  }
});

// ================= SYSTEM RESET =================
app.post('/api/system/reset', (req, res) => {
  try {
    seedInitialData(true);
    saveDb();
    res.json({ ok: true, message: 'Đã khôi phục toàn bộ dữ liệu chuẩn DUY QUANG BANK' });
  } catch (err) {
    console.error('Reset error:', err);
    res.status(500).json({ error: 'Không thể khôi phục dữ liệu' });
  }
});

// ================= EXTENDED HR (Attendance, Leaves, Recruitment, Training, Shifts, Honors) =================
app.post('/api/hr/attendance/checkin-all', (req, res) => {
  try {
    const workDate = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toTimeString().slice(0, 5);
    const nowIso = new Date().toISOString();
    const emps = queryAll('SELECT * FROM employees WHERE is_executive = 0');
    for (const e of emps) {
      const id = `att-${Date.now()}-${e.id}`;
      runSql(
        'INSERT INTO hr_attendance (id, employee_id, employee_name, department, work_date, check_in, check_out, shift, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [id, e.id, e.name, e.department, workDate, nowTime, '', 'Ca Hành chính (08:00-17:30)', e.status === 'Nghỉ' ? 'Nghỉ phép' : 'Đúng giờ', nowIso]
      );
      if (e.status !== 'Nghỉ') {
        runSql('UPDATE employees SET workdays = MIN(31, workdays + 1), hours_worked = hours_worked + 8 WHERE id = ?', [e.id]);
      }
    }
    res.status(201).json(queryAll('SELECT * FROM hr_attendance ORDER BY created_at DESC LIMIT 60'));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi chấm công tự động' });
  }
});

app.post('/api/hr/attendance', (req, res) => {
  try {
    const { employeeId, status = 'Đúng giờ', shift = 'Ca Sáng (08:00-17:00)' } = req.body;
    const emp = queryOne('SELECT * FROM employees WHERE id = ?', [employeeId]);
    if (!emp) return res.status(404).json({ error: 'Không tìm thấy nhân viên' });
    const id = `att-${Date.now()}`;
    const nowIso = new Date().toISOString();
    runSql(
      'INSERT INTO hr_attendance (id, employee_id, employee_name, department, work_date, check_in, check_out, shift, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, emp.id, emp.name, emp.department, nowIso.slice(0, 10), nowIso.slice(11, 16), '', shift, status, nowIso]
    );
    res.status(201).json(queryOne('SELECT * FROM hr_attendance WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi chấm công' });
  }
});

app.post('/api/hr/leaves', (req, res) => {
  try {
    const { employeeId, leaveType = 'Nghỉ phép năm', fromDate, toDate, reason = 'Việc cá nhân' } = req.body;
    const emp = queryOne('SELECT * FROM employees WHERE id = ?', [employeeId]);
    if (!emp) return res.status(404).json({ error: 'Không tìm thấy nhân viên' });
    const id = `lv-${Date.now()}`;
    const today = new Date().toISOString().slice(0, 10);
    runSql(
      'INSERT INTO hr_leaves (id, employee_id, employee_name, leave_type, from_date, to_date, reason, status, approved_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, emp.id, emp.name, leaveType, fromDate || today, toDate || today, reason, 'Chờ duyệt', '', new Date().toISOString()]
    );
    res.status(201).json(queryOne('SELECT * FROM hr_leaves WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi tạo đơn nghỉ phép' });
  }
});

app.patch('/api/hr/leaves/:id', (req, res) => {
  try {
    const leave = queryOne('SELECT * FROM hr_leaves WHERE id = ?', [req.params.id]);
    if (!leave) return res.status(404).json({ error: 'Không tìm thấy đơn nghỉ phép' });
    const { status = 'Đã duyệt', approvedBy = 'Nguyễn Xuân Quang' } = req.body;
    runSql('UPDATE hr_leaves SET status = ?, approved_by = ? WHERE id = ?', [status, approvedBy, req.params.id]);
    if (status === 'Đã duyệt') {
      runSql("UPDATE employees SET status = 'Nghỉ' WHERE id = ?", [leave.employee_id]);
    }
    res.json(queryOne('SELECT * FROM hr_leaves WHERE id = ?', [req.params.id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi duyệt nghỉ phép' });
  }
});

app.post('/api/hr/recruitment', (req, res) => {
  try {
    const { candidateName, position, department, experience = '3 năm', score = 90 } = req.body;
    const id = `rec-${Date.now()}`;
    runSql(
      'INSERT INTO hr_recruitment (id, candidate_name, position, department, experience, stage, score, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, candidateName, position, department, experience, 'Phỏng vấn AI', Number(score), new Date().toISOString()]
    );
    res.status(201).json(queryOne('SELECT * FROM hr_recruitment WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi thêm ứng viên' });
  }
});

app.patch('/api/hr/recruitment/:id', (req, res) => {
  try {
    const { stage = 'Đề xuất nhận việc' } = req.body;
    runSql('UPDATE hr_recruitment SET stage = ? WHERE id = ?', [stage, req.params.id]);
    res.json(queryOne('SELECT * FROM hr_recruitment WHERE id = ?', [req.params.id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi cập nhật tuyển dụng' });
  }
});

app.post('/api/hr/training', (req, res) => {
  try {
    const { courseName, instructor = 'Hoàng Việt Anh', department = 'Toàn ngân hàng', participants = 15 } = req.body;
    const id = `trn-${Date.now()}`;
    runSql(
      'INSERT INTO hr_training (id, course_name, instructor, department, participants, progress, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, courseName, instructor, department, Number(participants), 25, 'Đang đào tạo', new Date().toISOString()]
    );
    res.status(201).json(queryOne('SELECT * FROM hr_training WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi tạo khóa đào tạo' });
  }
});

app.patch('/api/hr/training/:id', (req, res) => {
  try {
    const { progress = 100, status = 'Hoàn thành' } = req.body;
    runSql('UPDATE hr_training SET progress = ?, status = ? WHERE id = ?', [Number(progress), status, req.params.id]);
    res.json(queryOne('SELECT * FROM hr_training WHERE id = ?', [req.params.id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi cập nhật đào tạo' });
  }
});

app.patch('/api/hr/shifts/:employeeId', (req, res) => {
  try {
    const { shiftName, note = 'Cập nhật phân ca' } = req.body;
    runSql('UPDATE hr_shifts SET shift_name = ?, note = ? WHERE employee_id = ?', [shiftName, note, req.params.employeeId]);
    res.json(queryOne('SELECT * FROM hr_shifts WHERE employee_id = ?', [req.params.employeeId]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi cập nhật phân ca' });
  }
});

app.post('/api/hr/honors', (req, res) => {
  try {
    const { employeeId, awardTitle = 'Nhân viên Xuất sắc Tiêu biểu DUY QUANG BANK', honoredBy = 'Nguyễn Xuân Quang (Giám đốc)' } = req.body;
    const emp = queryOne('SELECT * FROM employees WHERE id = ?', [employeeId]);
    if (!emp) return res.status(404).json({ error: 'Không tìm thấy nhân viên' });
    const id = `hon-${Date.now()}`;
    const nowIso = new Date().toISOString();
    runSql(
      'INSERT INTO hr_honors (id, employee_id, employee_name, title, department, award_title, kpi_score, honored_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, emp.id, emp.name, emp.title, emp.department, awardTitle, emp.performance, honoredBy, nowIso]
    );
    runSql('UPDATE employees SET bonus = bonus + 3000000, performance = MIN(100, performance + 1) WHERE id = ?', [emp.id]);
    runSql(
      'INSERT INTO work_history (id, employee_id, action, detail, created_at) VALUES (?, ?, ?, ?, ?)',
      [`wh-hon-${Date.now()}`, emp.id, 'Vinh danh xuất sắc', `Được ${honoredBy} trao danh hiệu "${awardTitle}" (+3.000.000 VNĐ thưởng mô phỏng).`, nowIso]
    );
    res.status(201).json(queryOne('SELECT * FROM hr_honors WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi vinh danh nhân viên' });
  }
});

// ================= EXTENDED CRM =================
app.post('/api/crm/customers', (req, res) => {
  try {
    const { name, phone = '0909 123 456', tier = 'VIP Platinum', advisor = 'Phan Bá Định', assetsLabel = '10 Tỷ VNĐ (Mô phỏng)' } = req.body;
    const id = `crm-${Date.now()}`;
    const code = `VIP-${String(Math.floor(100 + Math.random() * 900))}`;
    runSql(
      'INSERT INTO crm_customers (id, code, name, phone, tier, advisor, assets_label, satisfaction, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, code, name, phone, tier, advisor, assetsLabel, 5.0, 'Đang hoạt động', new Date().toISOString()]
    );
    res.status(201).json(queryOne('SELECT * FROM crm_customers WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi thêm khách hàng CRM' });
  }
});

app.post('/api/crm/appointments', (req, res) => {
  try {
    const { customerName, serviceTopic, advisor = 'Nguyễn Vũ Anh Tuấn', scheduledAt = '14:30 hôm nay', roomName = 'Phòng tư vấn khách hàng' } = req.body;
    const id = `apt-${Date.now()}`;
    runSql(
      'INSERT INTO crm_appointments (id, customer_name, service_topic, advisor, scheduled_at, room_name, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, customerName, serviceTopic, advisor, scheduledAt, roomName, 'Đã đặt lịch', new Date().toISOString()]
    );
    res.status(201).json(queryOne('SELECT * FROM crm_appointments WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi đặt lịch tư vấn' });
  }
});

app.post('/api/crm/complaints', (req, res) => {
  try {
    const { customerName, category = 'Dịch vụ giao dịch', detail, assignedTo = 'Hoàng Nhật Anh', priority = 'Cao' } = req.body;
    const id = `cmp-${Date.now()}`;
    runSql(
      'INSERT INTO crm_complaints (id, customer_name, category, detail, assigned_to, priority, status, resolution, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, customerName, category, detail, assignedTo, priority, 'Đang xử lý', '', new Date().toISOString()]
    );
    res.status(201).json(queryOne('SELECT * FROM crm_complaints WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi tiếp nhận khiếu nại' });
  }
});

app.patch('/api/crm/complaints/:id', (req, res) => {
  try {
    const { status = 'Đã giải quyết', resolution = 'Phòng CSKH đã liên hệ và xử lý thỏa đáng cho khách hàng.' } = req.body;
    runSql('UPDATE crm_complaints SET status = ?, resolution = ? WHERE id = ?', [status, resolution, req.params.id]);
    res.json(queryOne('SELECT * FROM crm_complaints WHERE id = ?', [req.params.id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi cập nhật khiếu nại' });
  }
});

app.post('/api/crm/surveys', (req, res) => {
  try {
    const { customerName, serviceName = 'Giao dịch tại quầy', rating = 5, comment = 'Rất hài lòng với dịch vụ 5 sao!' } = req.body;
    const id = `srv-${Date.now()}`;
    runSql(
      'INSERT INTO crm_surveys (id, customer_name, service_name, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, customerName, serviceName, Number(rating), comment, new Date().toISOString()]
    );
    res.status(201).json(queryOne('SELECT * FROM crm_surveys WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lưu khảo sát hài lòng' });
  }
});

// ================= FLEET MAINTENANCE =================
app.post('/api/fleet/maintenance', (req, res) => {
  try {
    const { vehicleId = 'car-1', maintenanceType = 'Bảo dưỡng định kỳ VIP', scheduledDate = '2027-01-10', costVnd = 15000000 } = req.body;
    const car = VIP_FLEET.find((v) => v.id === vehicleId) || VIP_FLEET[0];
    const id = `mnt-${Date.now()}`;
    runSql(
      'INSERT INTO fleet_maintenance (id, vehicle_id, vehicle_model, plate, maintenance_type, scheduled_date, cost_vnd, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, car.id, car.model, car.plate, maintenanceType, scheduledDate, Number(costVnd), 'Đã lên lịch', new Date().toISOString()]
    );
    res.status(201).json(queryOne('SELECT * FROM fleet_maintenance WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi tạo lịch bảo dưỡng xe' });
  }
});

app.patch('/api/fleet/maintenance/:id', (req, res) => {
  try {
    const { status = 'Hoàn thành' } = req.body;
    runSql('UPDATE fleet_maintenance SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json(queryOne('SELECT * FROM fleet_maintenance WHERE id = ?', [req.params.id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi cập nhật bảo dưỡng' });
  }
});

// ================= ENTERPRISE MANAGEMENT =================
app.post('/api/enterprise', (req, res) => {
  try {
    const { category, title, owner = 'Nguyễn Xuân Quang', amountVnd = 0, recordType = 'Chuẩn', status = 'Đang hiệu lực', detail = '' } = req.body;
    const id = `ent-${Date.now()}`;
    const code = `${(category || 'ENT').slice(0, 3).toUpperCase()}-${String(Math.floor(100 + Math.random() * 900))}`;
    runSql(
      'INSERT INTO enterprise_records (id, category, code, title, owner, amount_vnd, record_type, status, detail, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, category, code, title, owner, Number(amountVnd || 0), recordType, status, detail, new Date().toISOString()]
    );
    res.status(201).json(queryOne('SELECT * FROM enterprise_records WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lưu hồ sơ doanh nghiệp' });
  }
});

app.patch('/api/enterprise/:id', (req, res) => {
  try {
    const { status = 'Hoàn tất' } = req.body;
    runSql('UPDATE enterprise_records SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json(queryOne('SELECT * FROM enterprise_records WHERE id = ?', [req.params.id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi cập nhật hồ sơ doanh nghiệp' });
  }
});

// ================= BIRTHDAY EVENT HISTORY =================
app.get('/api/birthday-events', (req, res) => {
  try {
    const rows = queryAll('SELECT * FROM birthday_events ORDER BY created_at DESC LIMIT 50');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi tải lịch sử sự kiện sinh nhật' });
  }
});

app.post('/api/birthday-events', (req, res) => {
  try {
    const {
      eventName = 'ĐẠI TIỆC SINH NHẬT THẦY LÊ TRUNG HIẾU',
      honoree = 'Thầy Lê Trung Hiếu (Giảng viên Trường Đại học Đại Nam)',
      eventDate = '29/12/2026',
      status = 'Hoàn thành',
      phasesCompleted = 8,
      candlesBlown = 1,
      cakeCut = 1,
      wishesCount = 30,
      notes = '',
    } = req.body || {};
    const id = `bday-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    runSql(
      `INSERT INTO birthday_events
        (id, event_name, honoree, event_date, status, phases_completed, candles_blown, cake_cut, wishes_count, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        eventName,
        honoree,
        eventDate,
        status,
        Number(phasesCompleted) || 0,
        candlesBlown ? 1 : 0,
        cakeCut ? 1 : 0,
        Number(wishesCount) || 0,
        notes,
        new Date().toISOString(),
      ]
    );
    res.status(201).json(queryOne('SELECT * FROM birthday_events WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lưu lịch sử đại tiệc sinh nhật' });
  }
});

// ================= AUTO MODE LOGS =================
app.post('/api/auto-mode/log', (req, res) => {
  try {
    const { phase, message } = req.body;
    const id = `auto-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    runSql('INSERT INTO auto_mode_logs (id, phase, message, created_at) VALUES (?, ?, ?, ?)', [id, phase, message, new Date().toISOString()]);
    res.status(201).json(queryOne('SELECT * FROM auto_mode_logs WHERE id = ?', [id]));
  } catch (err) {
    res.status(500).json({ error: 'Lỗi ghi nhật ký Auto Mode' });
  }
});

// API 404 handler
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint không tồn tại' });
});

// Serve public/audio directly as well so audio tracks always resolve in dev & production
const publicAudioDir = path.join(__dirname, '..', 'public', 'audio');
if (fs.existsSync(publicAudioDir)) {
  app.use('/audio', express.static(publicAudioDir, { maxAge: '7d' }));
}

// Serve built production frontend if dist exists
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      maxAge: NODE_ENV === 'production' ? '7d' : 0,
      setHeaders(res, filePath) {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        }
      },
    })
  );
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path === '/health') return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Global error handler (including CORS rejections & malformed JSON)
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || (err.type === 'entity.parse.failed' ? 400 : 500);
  if (status >= 500) {
    console.error('Unhandled server error:', err);
  }
  res.status(status).json({ error: err.message || 'Lỗi máy chủ nội bộ' });
});

let serverInstance = null;

function gracefulShutdown(signal) {
  console.log(`Received ${signal}. Flushing SQLite database and shutting down safely...`);
  try {
    saveDb();
  } catch (err) {
    console.error('Error saving DB during shutdown:', err);
  }
  if (serverInstance) {
    serverInstance.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  } else {
    process.exit(0);
  }
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

initDatabase()
  .then(() => {
    const dbInfo = getDbInfo();
    serverInstance = app.listen(PORT, HOST, () => {
      console.log(`DUY QUANG BANK 3D Backend running at http://${HOST}:${PORT} (${NODE_ENV})`);
      console.log(`SQLite storage: ${dbInfo.dbPath}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize SQLite database:', err);
    process.exit(1);
  });
