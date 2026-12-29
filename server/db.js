import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import initSqlJs from 'sql.js';
import { INITIAL_EMPLOYEES, ROOMS, VIP_FLEET } from '../shared/bankData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : DEFAULT_DATA_DIR, 'duyquangbank.sqlite');
const DATA_DIR = path.dirname(DB_PATH);

let dbInstance = null;

export function getDbInfo() {
  const exists = fs.existsSync(DB_PATH);
  const sizeBytes = exists ? fs.statSync(DB_PATH).size : 0;
  return {
    ready: Boolean(dbInstance),
    dbPath: DB_PATH,
    dataDir: DATA_DIR,
    sizeBytes,
  };
}

export function saveDb() {
  if (!dbInstance) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const binary = dbInstance.export();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, Buffer.from(binary));
  fs.renameSync(tmpPath, DB_PATH);
}

export function queryAll(sql, params = []) {
  const stmt = dbInstance.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function runSql(sql, params = []) {
  const stmt = dbInstance.prepare(sql);
  stmt.run(params);
  stmt.free();
  saveDb();
}

export async function initDatabase() {
  if (dbInstance) return dbInstance;
  const SQL = await initSqlJs();
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(fileBuffer);
  } else {
    dbInstance = new SQL.Database();
  }

  dbInstance.run(`
    CREATE TABLE IF NOT EXISTS departments (
      id TEXT PRIMARY KEY,
      floor INTEGER NOT NULL,
      name TEXT NOT NULL,
      code TEXT NOT NULL,
      room_type TEXT NOT NULL,
      accent TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS employees (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      title TEXT NOT NULL,
      is_executive INTEGER DEFAULT 0,
      executive_rank TEXT DEFAULT '',
      department TEXT NOT NULL,
      room_id TEXT NOT NULL,
      floor INTEGER NOT NULL,
      desk_x REAL DEFAULT 0,
      desk_z REAL DEFAULT 0,
      facing_y REAL DEFAULT 0,
      status TEXT DEFAULT 'Online',
      skills TEXT DEFAULT '',
      base_salary INTEGER DEFAULT 20000000,
      allowance INTEGER DEFAULT 3000000,
      bonus INTEGER DEFAULT 4000000,
      workdays INTEGER DEFAULT 26,
      hours_worked INTEGER DEFAULT 208,
      performance INTEGER DEFAULT 95,
      suit_color TEXT DEFAULT '#1e3a5f',
      tie_color TEXT DEFAULT '#d4af37',
      hair_color TEXT DEFAULT '#111827',
      skin_tone TEXT DEFAULT '#e8c3a5',
      voice_pitch REAL DEFAULT 1.0,
      voice_rate REAL DEFAULT 1.0,
      bio TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      employee_id TEXT NOT NULL,
      employee_name TEXT NOT NULL,
      department TEXT NOT NULL,
      room_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      deadline TEXT NOT NULL,
      priority TEXT NOT NULL,
      status TEXT DEFAULT 'Đang thực hiện',
      progress INTEGER DEFAULT 0,
      assigned_by TEXT DEFAULT 'Nguyễn Xuân Quang',
      result_summary TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      completed_at TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS meetings (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      reason TEXT DEFAULT '',
      priority TEXT DEFAULT 'Bình thường',
      host TEXT NOT NULL,
      attendees_json TEXT NOT NULL,
      transcript_json TEXT NOT NULL,
      conclusion TEXT NOT NULL,
      minutes TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      report_type TEXT NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      metrics_json TEXT NOT NULL,
      created_by TEXT DEFAULT 'AI Analytics Engine',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payroll_runs (
      id TEXT PRIMARY KEY,
      period TEXT NOT NULL,
      total_employees INTEGER NOT NULL,
      total_base INTEGER NOT NULL,
      total_allowance INTEGER NOT NULL,
      total_bonus INTEGER NOT NULL,
      total_payout INTEGER NOT NULL,
      processed_by TEXT NOT NULL,
      details_json TEXT NOT NULL,
      status TEXT DEFAULT 'Đã chi trả (Mô phỏng)',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customer_simulations (
      id TEXT PRIMARY KEY,
      receipt_code TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      service_id TEXT NOT NULL,
      service_name TEXT NOT NULL,
      amount_label TEXT NOT NULL,
      handled_by TEXT NOT NULL,
      room_name TEXT NOT NULL,
      status TEXT DEFAULT 'Hoàn tất',
      note TEXT DEFAULT 'Giao dịch mô phỏng dữ liệu giả lập',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS vip_bookings (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      customer_tier TEXT DEFAULT 'VIP Diamond',
      pickup_location TEXT NOT NULL,
      vehicle_id TEXT NOT NULL,
      vehicle_model TEXT NOT NULL,
      plate TEXT NOT NULL,
      driver_name TEXT NOT NULL,
      scheduled_time TEXT NOT NULL,
      status TEXT DEFAULT 'Hoàn thành',
      assigned_advisor TEXT DEFAULT 'Phan Bá Định',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS work_history (
      id TEXT PRIMARY KEY,
      employee_id TEXT NOT NULL,
      action TEXT NOT NULL,
      detail TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    -- ===== NEW ADDITIVE TABLES (Command Center, Auto Mode, HR, CRM, Maintenance, Enterprise) =====
    CREATE TABLE IF NOT EXISTS hr_attendance (
      id TEXT PRIMARY KEY,
      employee_id TEXT NOT NULL,
      employee_name TEXT NOT NULL,
      department TEXT NOT NULL,
      work_date TEXT NOT NULL,
      check_in TEXT NOT NULL,
      check_out TEXT DEFAULT '',
      shift TEXT DEFAULT 'Ca Sáng (08:00-17:00)',
      status TEXT DEFAULT 'Đúng giờ',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hr_leaves (
      id TEXT PRIMARY KEY,
      employee_id TEXT NOT NULL,
      employee_name TEXT NOT NULL,
      leave_type TEXT NOT NULL,
      from_date TEXT NOT NULL,
      to_date TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT DEFAULT 'Chờ duyệt',
      approved_by TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hr_recruitment (
      id TEXT PRIMARY KEY,
      candidate_name TEXT NOT NULL,
      position TEXT NOT NULL,
      department TEXT NOT NULL,
      experience TEXT NOT NULL,
      stage TEXT DEFAULT 'Phỏng vấn AI',
      score INTEGER DEFAULT 88,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hr_training (
      id TEXT PRIMARY KEY,
      course_name TEXT NOT NULL,
      instructor TEXT NOT NULL,
      department TEXT NOT NULL,
      participants INTEGER DEFAULT 10,
      progress INTEGER DEFAULT 50,
      status TEXT DEFAULT 'Đang đào tạo',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hr_shifts (
      employee_id TEXT PRIMARY KEY,
      employee_name TEXT NOT NULL,
      department TEXT NOT NULL,
      shift_name TEXT NOT NULL,
      note TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS hr_honors (
      id TEXT PRIMARY KEY,
      employee_id TEXT NOT NULL,
      employee_name TEXT NOT NULL,
      title TEXT NOT NULL,
      department TEXT NOT NULL,
      award_title TEXT NOT NULL,
      kpi_score INTEGER NOT NULL,
      honored_by TEXT DEFAULT 'Nguyễn Xuân Quang (Giám đốc)',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS crm_customers (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      tier TEXT DEFAULT 'VIP Platinum',
      advisor TEXT NOT NULL,
      assets_label TEXT NOT NULL,
      satisfaction REAL DEFAULT 4.9,
      status TEXT DEFAULT 'Đang hoạt động',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS crm_appointments (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      service_topic TEXT NOT NULL,
      advisor TEXT NOT NULL,
      scheduled_at TEXT NOT NULL,
      room_name TEXT DEFAULT 'Phòng tư vấn khách hàng',
      status TEXT DEFAULT 'Đã đặt lịch',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS crm_complaints (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      category TEXT NOT NULL,
      detail TEXT NOT NULL,
      assigned_to TEXT DEFAULT 'Hoàng Nhật Anh',
      priority TEXT DEFAULT 'Cao',
      status TEXT DEFAULT 'Đang xử lý',
      resolution TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS crm_surveys (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      service_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS fleet_maintenance (
      id TEXT PRIMARY KEY,
      vehicle_id TEXT NOT NULL,
      vehicle_model TEXT NOT NULL,
      plate TEXT NOT NULL,
      maintenance_type TEXT NOT NULL,
      scheduled_date TEXT NOT NULL,
      cost_vnd INTEGER DEFAULT 12000000,
      status TEXT DEFAULT 'Đã lên lịch',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enterprise_records (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      owner TEXT NOT NULL,
      amount_vnd INTEGER DEFAULT 0,
      record_type TEXT DEFAULT '',
      status TEXT DEFAULT 'Đang hiệu lực',
      detail TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS auto_mode_logs (
      id TEXT PRIMARY KEY,
      phase TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS birthday_events (
      id TEXT PRIMARY KEY,
      event_name TEXT NOT NULL,
      honoree TEXT NOT NULL,
      event_date TEXT NOT NULL,
      status TEXT NOT NULL,
      phases_completed INTEGER DEFAULT 0,
      candles_blown INTEGER DEFAULT 0,
      cake_cut INTEGER DEFAULT 0,
      wishes_count INTEGER DEFAULT 0,
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
  `);

  seedInitialData();
  saveDb();
  return dbInstance;
}

export function seedInitialData(forceReset = false) {
  if (forceReset) {
    const tables = [
      'departments', 'employees', 'tasks', 'meetings',
      'reports', 'payroll_runs', 'customer_simulations',
      'vip_bookings', 'work_history',
      'hr_attendance', 'hr_leaves', 'hr_recruitment', 'hr_training',
      'hr_shifts', 'hr_honors', 'crm_customers', 'crm_appointments',
      'crm_complaints', 'crm_surveys', 'fleet_maintenance',
      'enterprise_records', 'auto_mode_logs',
    ];
    for (const t of tables) {
      dbInstance.run(`DELETE FROM ${t}`);
    }
  }

  const deptCount = queryOne('SELECT COUNT(*) as c FROM departments').c;
  if (deptCount === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO departments (id, floor, name, code, room_type, accent) VALUES (?, ?, ?, ?, ?, ?)'
    );
    for (const r of ROOMS) {
      stmt.run([r.id, r.floor, r.name, r.code, r.type, r.accent]);
    }
    stmt.free();
  }

  const empCount = queryOne('SELECT COUNT(*) as c FROM employees').c;
  if (empCount === 0) {
    const stmt = dbInstance.prepare(`
      INSERT INTO employees (
        id, code, name, title, is_executive, executive_rank, department, room_id, floor,
        desk_x, desk_z, facing_y, status, skills, base_salary, allowance, bonus,
        workdays, hours_worked, performance, suit_color, tie_color, hair_color,
        skin_tone, voice_pitch, voice_rate, bio
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const e of INITIAL_EMPLOYEES) {
      stmt.run([
        e.id, e.code, e.name, e.title, e.isExecutive || 0, e.executiveRank || '',
        e.department, e.roomId, e.floor, e.deskOffset[0], e.deskOffset[1], e.facingY || 0,
        e.status, e.skills, e.baseSalary, e.allowance, e.bonus, e.workdays, e.hoursWorked,
        e.performance, e.suitColor, e.tieColor, e.hairColor, e.skinTone,
        e.voicePitch, e.voiceRate, e.bio,
      ]);
    }
    stmt.free();
  }

  const taskCount = queryOne('SELECT COUNT(*) as c FROM tasks').c;
  if (taskCount === 0) {
    const now = new Date();
    const seedTasks = [
      {
        id: 'task-seed-1',
        employee_id: 'emp-10',
        employee_name: 'Phạm Minh Dương',
        department: 'Phòng kinh doanh',
        room_id: 'f2-sales',
        title: 'Tối ưu gói tín dụng doanh nghiệp Quý IV',
        description: 'Xây dựng đề xuất ưu đãi lãi suất mô phỏng cho khối doanh nghiệp đối tác khu trung tâm.',
        deadline: '2026-12-30',
        priority: 'Cao',
        status: 'Hoàn thành',
        progress: 100,
        assigned_by: 'Nguyễn Xuân Quang',
        result_summary: 'Đã hoàn tất bảng đề xuất 3 gói ưu đãi và gửi báo cáo lên Ban Lãnh đạo.',
        created_at: new Date(now.getTime() - 86400000 * 2).toISOString(),
        completed_at: new Date(now.getTime() - 86400000).toISOString(),
      },
      {
        id: 'task-seed-2',
        employee_id: 'emp-22',
        employee_name: 'Bùi Duy Khánh',
        department: 'Phòng công nghệ thông tin IT',
        room_id: 'f3-it',
        title: 'Kiểm tra bảo mật Core AI Banking & hệ thống ATM',
        description: 'Rà soát tường lửa lớp 7 và mã hóa đầu cuối cho 5 trạm ATM Tầng 1.',
        deadline: '2026-12-28',
        priority: 'Khẩn cấp',
        status: 'Đang thực hiện',
        progress: 72,
        assigned_by: 'Nguyễn Xuân Quang',
        result_summary: 'Đã quét 100% node lõi, đang hoàn tất báo cáo kiểm thử tải.',
        created_at: new Date(now.getTime() - 43200000).toISOString(),
        completed_at: '',
      },
      {
        id: 'task-seed-3',
        employee_id: 'emp-11',
        employee_name: 'Đào Hải Phong',
        department: 'Phòng kế toán',
        room_id: 'f2-accounting',
        title: 'Đối chiếu quỹ lương & thưởng hiệu suất tháng 12',
        description: 'Kiểm tra số ngày công, phụ cấp chức vụ và thưởng KPI của toàn bộ 30 nhân sự.',
        deadline: '2026-12-29',
        priority: 'Cao',
        status: 'Đang thực hiện',
        progress: 85,
        assigned_by: 'Phạm Minh Duy',
        result_summary: 'Đã kiểm khớp 30/30 hồ sơ lương, sẵn sàng trình Giám đốc phê duyệt.',
        created_at: new Date(now.getTime() - 28800000).toISOString(),
        completed_at: '',
      },
      {
        id: 'task-seed-4',
        employee_id: 'emp-27',
        employee_name: 'Hoàng Việt Anh',
        department: 'Phòng dữ liệu và AI',
        room_id: 'f3-dataai',
        title: 'Nâng cấp mô hình AI dự báo dòng tiền thanh khoản',
        description: 'Huấn luyện tập dữ liệu mô phỏng giao dịch mới nhằm tăng độ chính xác dự báo.',
        deadline: '2026-12-31',
        priority: 'Trung bình',
        status: 'Hoàn thành',
        progress: 100,
        assigned_by: 'Nguyễn Xuân Quang',
        result_summary: 'Độ chính xác mô hình đạt 98.4%, đã tích hợp vào Trung tâm báo cáo.',
        created_at: new Date(now.getTime() - 86400000 * 3).toISOString(),
        completed_at: new Date(now.getTime() - 86400000).toISOString(),
      },
    ];
    const stmt = dbInstance.prepare(`
      INSERT INTO tasks (id, employee_id, employee_name, department, room_id, title, description, deadline, priority, status, progress, assigned_by, result_summary, created_at, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const t of seedTasks) {
      stmt.run([
        t.id, t.employee_id, t.employee_name, t.department, t.room_id, t.title, t.description,
        t.deadline, t.priority, t.status, t.progress, t.assigned_by, t.result_summary,
        t.created_at, t.completed_at,
      ]);
    }
    stmt.free();
  }

  const histCount = queryOne('SELECT COUNT(*) as c FROM work_history').c;
  if (histCount === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO work_history (id, employee_id, action, detail, created_at) VALUES (?, ?, ?, ?, ?)'
    );
    const now = Date.now();
    for (let i = 0; i < INITIAL_EMPLOYEES.length; i++) {
      const e = INITIAL_EMPLOYEES[i];
      stmt.run([
        `wh-${e.id}-1`,
        e.id,
        'Báo cáo đầu ca',
        `Hoàn tất kiểm tra hệ thống tại ${e.department}, trạng thái sẵn sàng phục vụ.`,
        new Date(now - 3600000 * (i % 6 + 1)).toISOString(),
      ]);
      stmt.run([
        `wh-${e.id}-2`,
        e.id,
        'Cập nhật hiệu suất AI',
        `Đạt điểm hiệu suất ${e.performance}% trong kỳ đánh giá hiện tại.`,
        new Date(now - 86400000).toISOString(),
      ]);
    }
    stmt.free();
  }

  const meetingCount = queryOne('SELECT COUNT(*) as c FROM meetings').c;
  if (meetingCount === 0) {
    const seedMeeting = {
      id: 'meet-seed-1',
      type: 'standard',
      title: 'Họp giao ban chiến lược tăng trưởng ngân hàng số AI',
      reason: 'Đánh giá tiến độ vận hành 4 tầng và nâng cao chất lượng dịch vụ VIP.',
      priority: 'Cao',
      host: 'Nguyễn Xuân Quang (Giám đốc)',
      attendees: ['Nguyễn Xuân Quang', 'Phạm Minh Duy', 'Phạm Minh Dương', 'Đào Hải Phong', 'Bùi Duy Khánh', 'Hoàng Việt Anh', 'Nguyễn Việt Cường'],
      transcript: [
        { speaker: 'Nguyễn Xuân Quang', role: 'Giám đốc', text: 'Chào toàn thể ban lãnh đạo và các trưởng phòng. Hôm nay chúng ta đánh giá kế hoạch bứt phá trải nghiệm khách hàng thông minh.' },
        { speaker: 'Phạm Minh Duy', role: 'Phó Giám đốc', text: 'Báo cáo Giám đốc, 4 tầng vận hành ổn định 100%, thời gian xử lý giao dịch trung bình giảm 28%.' },
        { speaker: 'Phạm Minh Dương', role: 'Trưởng phòng Kinh doanh', text: 'Khối kinh doanh đề xuất mở rộng gói dịch vụ đưa đón VIP kết hợp tư vấn tài chính cá nhân hóa.' },
        { speaker: 'Hoàng Việt Anh', role: 'Kiến trúc sư Dữ liệu & AI', text: 'Hệ thống phân tích dữ liệu AI đã sẵn sàng tổng hợp báo cáo tự động theo thời gian thực cho Ban Lãnh đạo.' },
      ],
      conclusion: 'Thông qua kế hoạch nâng cấp dịch vụ khách hàng VIP và tự động hóa 100% quy trình báo cáo, tính lương.',
      minutes: 'BIÊN BẢN CUỘC HỌP HỘI ĐỒNG QUẢN TRỊ DUY QUANG BANK\n- Chủ trì: Giám đốc Nguyễn Xuân Quang\n- Đồng chủ trì: Phó Giám đốc Phạm Minh Duy\n- Quyết nghị: Giao Phòng Kinh doanh, Phòng Dữ liệu & AI và Phòng Kế toán phối hợp triển khai gói vận hành thông minh toàn diện.',
      created_at: new Date(Date.now() - 86400000).toISOString(),
    };
    const stmt = dbInstance.prepare(`
      INSERT INTO meetings (id, type, title, reason, priority, host, attendees_json, transcript_json, conclusion, minutes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run([
      seedMeeting.id, seedMeeting.type, seedMeeting.title, seedMeeting.reason,
      seedMeeting.priority, seedMeeting.host, JSON.stringify(seedMeeting.attendees),
      JSON.stringify(seedMeeting.transcript), seedMeeting.conclusion, seedMeeting.minutes,
      seedMeeting.created_at,
    ]);
    stmt.free();
  }

  const simCount = queryOne('SELECT COUNT(*) as c FROM customer_simulations').c;
  if (simCount === 0) {
    const stmt = dbInstance.prepare(`
      INSERT INTO customer_simulations (id, receipt_code, customer_name, service_id, service_name, amount_label, handled_by, room_name, status, note, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = Date.now();
    const rows = [
      ['sim-1', 'DQB-2026-0001', 'Trần Minh Khôi', 'savings', 'Gửi tiết kiệm mô phỏng', '350.000.000 VNĐ (Mô phỏng)', 'Dư Quốc Việt', 'Quầy giao dịch', 'Hoàn tất', 'Dữ liệu giả lập - không kết nối tiền thật', new Date(now - 7200000).toISOString()],
      ['sim-2', 'DQB-2026-0002', 'Lê Thị Thu Hà', 'advisory', 'Tư vấn tài chính', 'Gói Tư vấn AI Premium', 'Nguyễn Vũ Anh Tuấn', 'Phòng tư vấn khách hàng', 'Hoàn tất', 'Dữ liệu giả lập - không kết nối tiền thật', new Date(now - 5400000).toISOString()],
      ['sim-3', 'DQB-2026-0003', 'Nguyễn Hoàng Gia Bảo', 'open-account', 'Mở tài khoản mô phỏng', 'Tài khoản Số đẹp DQ VIP', 'Mai Danh Đức', 'Quầy giao dịch', 'Hoàn tất', 'Dữ liệu giả lập - không kết nối tiền thật', new Date(now - 3600000).toISOString()],
    ];
    for (const r of rows) stmt.run(r);
    stmt.free();
  }

  const vipCount = queryOne('SELECT COUNT(*) as c FROM vip_bookings').c;
  if (vipCount === 0) {
    const stmt = dbInstance.prepare(`
      INSERT INTO vip_bookings (id, customer_name, customer_tier, pickup_location, vehicle_id, vehicle_model, plate, driver_name, scheduled_time, status, assigned_advisor, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const now = Date.now();
    stmt.run([
      'vip-1', 'Doanh nhân Lê Quang Khải', 'VIP Black Diamond', 'Khách sạn 5 sao Burj Royal Hotel',
      VIP_FLEET[0].id, VIP_FLEET[0].model, VIP_FLEET[0].plate, VIP_FLEET[0].driver,
      '09:30 hôm nay', 'Hoàn thành', 'Phan Bá Định', new Date(now - 5000000).toISOString(),
    ]);
    stmt.run([
      'vip-2', 'Bà Nguyễn Phương Thảo', 'VIP Platinum', 'Trung tâm Thương mại Grand Mall',
      VIP_FLEET[1].id, VIP_FLEET[1].model, VIP_FLEET[1].plate, VIP_FLEET[1].driver,
      '14:00 hôm nay', 'Đã đặt lịch', 'Nguyễn Anh Tuấn', new Date(now - 1800000).toISOString(),
    ]);
    stmt.free();
  }

  const payCount = queryOne('SELECT COUNT(*) as c FROM payroll_runs').c;
  if (payCount === 0) {
    const emps = queryAll('SELECT * FROM employees');
    const totalBase = emps.reduce((s, e) => s + e.base_salary, 0);
    const totalAllowance = emps.reduce((s, e) => s + e.allowance, 0);
    const totalBonus = emps.reduce((s, e) => s + e.bonus, 0);
    const totalPayout = totalBase + totalAllowance + totalBonus;
    const stmt = dbInstance.prepare(`
      INSERT INTO payroll_runs (id, period, total_employees, total_base, total_allowance, total_bonus, total_payout, processed_by, details_json, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run([
      'pay-seed-2026-11',
      'Tháng 11/2026',
      emps.length,
      totalBase,
      totalAllowance,
      totalBonus,
      totalPayout,
      'Đào Hải Phong (Kế toán trưởng) & Nguyễn Ngọc Vương',
      JSON.stringify(emps.map((e) => ({
        id: e.id,
        code: e.code,
        name: e.name,
        title: e.title,
        department: e.department,
        workdays: e.workdays,
        hoursWorked: e.hours_worked,
        baseSalary: e.base_salary,
        allowance: e.allowance,
        bonus: e.bonus,
        totalSalary: e.base_salary + e.allowance + e.bonus,
      }))),
      'Đã chi trả (Mô phỏng)',
      new Date(Date.now() - 86400000 * 15).toISOString(),
    ]);
    stmt.free();
  }

  // ===== SEED NEW ADDITIVE MODULES (only if empty — never overwrites existing data) =====
  const today = new Date().toISOString().slice(0, 10);
  const nowIso = new Date().toISOString();

  if (queryOne('SELECT COUNT(*) as c FROM hr_attendance').c === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO hr_attendance (id, employee_id, employee_name, department, work_date, check_in, check_out, shift, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const staffOnly = INITIAL_EMPLOYEES.filter((e) => !e.isExecutive);
    staffOnly.forEach((e, idx) => {
      stmt.run([
        `att-seed-${idx + 1}`,
        e.id,
        e.name,
        e.department,
        today,
        `07:${String(45 + (idx % 14)).padStart(2, '0')}`,
        '',
        idx % 3 === 0 ? 'Ca Sáng (08:00-17:00)' : idx % 3 === 1 ? 'Ca Hành chính (08:00-17:30)' : 'Ca VIP (08:30-18:00)',
        e.status === 'Nghỉ' ? 'Nghỉ phép' : 'Đúng giờ',
        nowIso,
      ]);
    });
    stmt.free();
  }

  if (queryOne('SELECT COUNT(*) as c FROM hr_shifts').c === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO hr_shifts (employee_id, employee_name, department, shift_name, note) VALUES (?, ?, ?, ?, ?)'
    );
    INITIAL_EMPLOYEES.filter((e) => !e.isExecutive).forEach((e, idx) => {
      stmt.run([
        e.id,
        e.name,
        e.department,
        idx % 3 === 0 ? 'Ca Sáng (08:00-17:00)' : idx % 3 === 1 ? 'Ca Chiều (10:00-19:00)' : 'Ca Trực VIP 24/7',
        'Phân ca chuẩn hệ thống',
      ]);
    });
    stmt.free();
  }

  if (queryOne('SELECT COUNT(*) as c FROM hr_leaves').c === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO hr_leaves (id, employee_id, employee_name, leave_type, from_date, to_date, reason, status, approved_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    stmt.run(['lv-1', 'emp-26', 'Nguyễn Hữu Huy', 'Nghỉ phép năm', today, today, 'Giải quyết việc gia đình', 'Đã duyệt', 'Nguyễn Xuân Quang', nowIso]);
    stmt.run(['lv-2', 'emp-20', 'Nguyễn Minh Đức', 'Công tác ngoài', '2026-12-28', '2026-12-29', 'Tham dự hội thảo tuyển dụng Fintech Dubai', 'Chờ duyệt', '', nowIso]);
    stmt.free();
  }

  if (queryOne('SELECT COUNT(*) as c FROM hr_recruitment').c === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO hr_recruitment (id, candidate_name, position, department, experience, stage, score, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    stmt.run(['rec-1', 'Trần Quốc Bảo', 'Kỹ sư An ninh Mạng AI', 'Phòng công nghệ thông tin IT', '5 năm Fintech', 'Phỏng vấn chuyên môn', 93, nowIso]);
    stmt.run(['rec-2', 'Nguyễn Thảo Vy', 'Chuyên viên Private Banking', 'Phòng VIP', '4 năm Ngân hàng Quốc tế', 'Đề xuất nhận việc', 95, nowIso]);
    stmt.run(['rec-3', 'Lê Minh Quân', 'Chuyên viên Phân tích Dữ liệu', 'Phòng dữ liệu và AI', '3 năm Big Data', 'Đánh giá hồ sơ', 89, nowIso]);
    stmt.free();
  }

  if (queryOne('SELECT COUNT(*) as c FROM hr_training').c === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO hr_training (id, course_name, instructor, department, participants, progress, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    stmt.run(['trn-1', 'Ứng dụng AI Tạo sinh trong Thẩm định Tín dụng', 'Hoàng Việt Anh', 'Khu Kinh doanh & Tài chính', 12, 85, 'Đang đào tạo', nowIso]);
    stmt.run(['trn-2', 'Chuẩn mực Phục vụ Khách hàng VIP 5 Sao Dubai', 'Phan Bá Định', 'Khu Giao dịch & CSKH', 10, 100, 'Hoàn thành', nowIso]);
    stmt.run(['trn-3', 'Phòng thủ An ninh Mạng Zero-Trust Core Banking', 'Bùi Duy Khánh', 'Phòng IT & Kiểm soát GD', 8, 65, 'Đang đào tạo', nowIso]);
    stmt.free();
  }

  if (queryOne('SELECT COUNT(*) as c FROM hr_honors').c === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO hr_honors (id, employee_id, employee_name, title, department, award_title, kpi_score, honored_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    stmt.run(['hon-1', 'emp-27', 'Hoàng Việt Anh', 'Kiến trúc sư Dữ liệu & AI', 'Phòng dữ liệu và AI', 'Ngôi sao Sáng tạo AI Tháng 12', 99, 'Nguyễn Xuân Quang (Giám đốc)', nowIso]);
    stmt.run(['hon-2', 'emp-11', 'Đào Hải Phong', 'Kế toán trưởng', 'Phòng kế toán', 'Lãnh đạo Tài chính Xuất sắc', 98, 'Nguyễn Xuân Quang (Giám đốc)', nowIso]);
    stmt.free();
  }

  if (queryOne('SELECT COUNT(*) as c FROM crm_customers').c === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO crm_customers (id, code, name, phone, tier, advisor, assets_label, satisfaction, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    stmt.run(['crm-1', 'VIP-001', 'Doanh nhân Lê Quang Khải', '0909 888 999', 'VIP Black Diamond', 'Phan Bá Định', '45 Tỷ VNĐ (Mô phỏng)', 5.0, 'Ưu tiên đặc biệt', nowIso]);
    stmt.run(['crm-2', 'VIP-002', 'Bà Nguyễn Phương Thảo', '0912 666 888', 'VIP Royal Gold', 'Nguyễn Anh Tuấn', '28 Tỷ VNĐ (Mô phỏng)', 4.9, 'Đang hoạt động', nowIso]);
    stmt.run(['crm-3', 'CUS-003', 'Trần Minh Khôi', '0988 123 456', 'VIP Platinum', 'Nguyễn Vũ Anh Tuấn', '8.5 Tỷ VNĐ (Mô phỏng)', 4.8, 'Đang hoạt động', nowIso]);
    stmt.run(['crm-4', 'CUS-004', 'Lê Thị Thu Hà', '0933 456 789', 'Khách hàng Ưu tiên', 'Hoàng Nhật Anh', '3.2 Tỷ VNĐ (Mô phỏng)', 4.9, 'Đang hoạt động', nowIso]);
    stmt.free();
  }

  if (queryOne('SELECT COUNT(*) as c FROM crm_appointments').c === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO crm_appointments (id, customer_name, service_topic, advisor, scheduled_at, room_name, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    stmt.run(['apt-1', 'Doanh nhân Lê Quang Khải', 'Hoạch định danh mục tài sản Private Banking', 'Phan Bá Định', '10:30 hôm nay', 'Phòng VIP', 'Đã xác nhận', nowIso]);
    stmt.run(['apt-2', 'Bà Nguyễn Phương Thảo', 'Tư vấn gói tiết kiệm & thẻ đen quốc tế', 'Nguyễn Vũ Anh Tuấn', '15:00 hôm nay', 'Phòng tư vấn khách hàng', 'Chờ tiếp đón', nowIso]);
    stmt.free();
  }

  if (queryOne('SELECT COUNT(*) as c FROM crm_complaints').c === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO crm_complaints (id, customer_name, category, detail, assigned_to, priority, status, resolution, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    stmt.run(['cmp-1', 'Nguyễn Hoàng Gia Bảo', 'Thẻ & ATM', 'Đề nghị nâng hạn mức rút tiền nhanh tại Khu ATM thông minh.', 'Hoàng Nhật Anh', 'Trung bình', 'Đã giải quyết', 'Đã nâng hạn mức mô phỏng và hướng dẫn sinh trắc học.', nowIso]);
    stmt.run(['cmp-2', 'Phạm Quốc Hưng', 'Đặt lịch xe VIP', 'Yêu cầu xác nhận sớm tài xế đón từ Grand Mall trước 30 phút.', 'Nguyễn Anh Tuấn', 'Cao', 'Đang xử lý', 'Đang điều phối Rolls-Royce 30A-999.99.', nowIso]);
    stmt.free();
  }

  if (queryOne('SELECT COUNT(*) as c FROM crm_surveys').c === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO crm_surveys (id, customer_name, service_name, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    stmt.run(['srv-1', 'Doanh nhân Lê Quang Khải', 'Đưa đón xe sang & Phòng VIP', 5, 'Đẳng cấp 5 sao phong cách Dubai, nhân viên tiếp đón vô cùng chu đáo!', nowIso]);
    stmt.run(['srv-2', 'Trần Minh Khôi', 'Gửi tiết kiệm mô phỏng', 5, 'Giao dịch nhanh chóng, hóa đơn điện tử rõ ràng.', nowIso]);
    stmt.run(['srv-3', 'Lê Thị Thu Hà', 'Tư vấn tài chính AI', 5, 'Chuyên viên tư vấn nhiệt tình, hệ thống phân tích rất trực quan.', nowIso]);
    stmt.free();
  }

  if (queryOne('SELECT COUNT(*) as c FROM fleet_maintenance').c === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO fleet_maintenance (id, vehicle_id, vehicle_model, plate, maintenance_type, scheduled_date, cost_vnd, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    stmt.run(['mnt-1', VIP_FLEET[0].id, VIP_FLEET[0].model, VIP_FLEET[0].plate, 'Bảo dưỡng định kỳ 10.000km & Phủ Ceramic', '2026-12-30', 24000000, 'Đã lên lịch', nowIso]);
    stmt.run(['mnt-2', VIP_FLEET[1].id, VIP_FLEET[1].model, VIP_FLEET[1].plate, 'Kiểm tra hệ thống phanh & vệ sinh nội thất VIP', '2027-01-05', 16500000, 'Đã lên lịch', nowIso]);
    stmt.run(['mnt-3', VIP_FLEET[2].id, VIP_FLEET[2].model, VIP_FLEET[2].plate, 'Thay dầu tổng hợp & cân bằng động', '2026-12-20', 14000000, 'Hoàn thành', nowIso]);
    stmt.free();
  }

  if (queryOne('SELECT COUNT(*) as c FROM enterprise_records').c === 0) {
    const stmt = dbInstance.prepare(
      'INSERT INTO enterprise_records (id, category, code, title, owner, amount_vnd, record_type, status, detail, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const seedEnt = [
      ['ent-1', 'finance', 'FIN-Q4-01', 'Ngân sách Vận hành & Công nghệ AI Quý IV', 'Tạ Quang Sơn', 12500000000, 'Ngân sách', 'Đã phê duyệt', 'Phân bổ ngân sách cho hạ tầng AI, an ninh mạng và dịch vụ VIP.', nowIso],
      ['ent-2', 'cashflow', 'CF-IN-01', 'Thu phí Dịch vụ Tài chính & Tư vấn VIP', 'Đào Hải Phong', 6850000000, 'Thu', 'Hoàn tất', 'Nguồn thu mô phỏng từ khối khách hàng cá nhân & doanh nghiệp.', nowIso],
      ['ent-3', 'cashflow', 'CF-OUT-01', 'Chi vận hành Tòa nhà LED & Quỹ Lương Tháng', 'Đào Hải Phong', 2450000000, 'Chi', 'Hoàn tất', 'Chi phí mô phỏng vận hành điện LED, bảo trì và phúc lợi.', nowIso],
      ['ent-4', 'assets', 'AST-001', 'Tổ hợp Trụ sở 1 Sàn DUY QUANG BANK & Hệ thống Máy chủ AI', 'Đỗ Đức Duy', 450000000000, 'Bất động sản & CNTT', 'Đang sử dụng', 'Tài sản cố định mô phỏng đặt tại trung tâm thành phố Dubai.', nowIso],
      ['ent-5', 'assets', 'AST-002', 'Đội 4 Xe Sang Đưa Đón VIP (Rolls-Royce, Maybach, Bentley, Range Rover)', 'Nguyễn Anh Tuấn', 92000000000, 'Phương tiện', 'Hoạt động tốt', 'Bảo quản tại Khu đỗ xe VIP thông minh.', nowIso],
      ['ent-6', 'vendors', 'VND-001', 'Emirates Quantum Cloud & Security Systems', 'Bùi Duy Khánh', 3200000000, 'Công nghệ AI', 'Đối tác chiến lược', 'Cung cấp hạ tầng GPU AI và bảo mật Zero-Trust.', nowIso],
      ['ent-7', 'contracts', 'CTR-2026-09', 'Hợp đồng Liên kết Dịch vụ VIP – Burj Royal 5★ Hotel', 'Lưu Xuân Đại', 5400000000, 'Hợp tác VIP', 'Đang hiệu lực', 'Đặc quyền đưa đón và phòng chờ VIP liên kết 2 chiều.', nowIso],
      ['ent-8', 'documents', 'DOC-2026-88', 'Quyết định Ban hành Quy chuẩn Vận hành Ngân hàng Thông minh AI', 'Nguyễn Xuân Quang', 0, 'Quyết định GĐ', 'Đã ban hành', 'Áp dụng cho toàn bộ 34 phòng ban và 30 nhân sự AI.', nowIso],
      ['ent-9', 'branches', 'BRN-HQ-01', 'Hội sở Chính DUY QUANG BANK – Trung tâm Tài chính Dubai', 'Nguyễn Xuân Quang', 0, 'Hội sở chính', 'Hoạt động 24/7', 'Tổ hợp 1 sàn trung tâm, 34 phòng chức năng.', nowIso],
      ['ent-10', 'branches', 'BRN-MALL-02', 'Phòng Giao dịch Vệ tinh – Dubai Grand Mall', 'Phạm Minh Duy', 0, 'Chi nhánh', 'Hoạt động', 'Điểm giao dịch thông minh kết nối trực tiếp về Hội sở.', nowIso],
      ['ent-11', 'incidents', 'INC-2026-01', 'Cảnh báo lưu lượng đỉnh tại cổng thanh toán tự động', 'Thân Thành Đạt', 0, 'Rủi ro kỹ thuật', 'Đã khắc phục', 'Phòng IT & Phòng Rủi ro tự động cân bằng tải trong 12 giây.', nowIso],
      ['ent-12', 'security', 'SEC-2026-01', 'Hệ thống Giám sát Sinh trắc học & An ninh 360° Toàn Sàn', 'Đặng Trịnh Hải Nam', 0, 'An ninh AI', 'An toàn 100%', 'Giám sát cổng chính, ATM, Phòng VIP và bãi xe 24/7.', nowIso],
    ];
    for (const row of seedEnt) stmt.run(row);
    stmt.free();
  }
}
