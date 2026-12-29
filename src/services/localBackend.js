import {
  FLOORS,
  ROOMS,
  CITY_LANDMARKS,
  BANK_SERVICES,
  VIP_FLEET,
  REPORT_TYPES,
  INITIAL_EMPLOYEES,
} from '../../shared/bankData.js';

const STORAGE_KEY = 'duy_quang_bank_3d_web_state_v1';

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function formatEmployee(e) {
  const baseSalary = Number(e.baseSalary || 0);
  const allowance = Number(e.allowance || 0);
  const bonus = Number(e.bonus || 0);
  return {
    id: e.id,
    code: e.code,
    name: e.name,
    title: e.title,
    isExecutive: Boolean(e.isExecutive),
    executiveRank: e.executiveRank || '',
    department: e.department,
    roomId: e.roomId,
    floor: e.floor,
    deskOffset: Array.isArray(e.deskOffset) ? [...e.deskOffset] : [0, 0],
    facingY: e.facingY || 0,
    status: e.status,
    skills: e.skills || '',
    baseSalary,
    allowance,
    bonus,
    totalSalary: baseSalary + allowance + bonus,
    workdays: Number(e.workdays ?? 26),
    hoursWorked: Number(e.hoursWorked ?? 208),
    performance: Number(e.performance ?? 95),
    suitColor: e.suitColor || '#1e3a5f',
    tieColor: e.tieColor || '#d4af37',
    hairColor: e.hairColor || '#111827',
    skinTone: e.skinTone || '#e8c3a5',
    voicePitch: Number(e.voicePitch ?? 1.0),
    voiceRate: Number(e.voiceRate ?? 1.0),
    bio: e.bio || '',
  };
}

function sortEmployees(list) {
  return [...list].sort((a, b) => {
    if (Boolean(a.isExecutive) !== Boolean(b.isExecutive)) {
      return a.isExecutive ? -1 : 1;
    }
    return String(a.code).localeCompare(String(b.code));
  });
}

function createSeedState() {
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const today = nowIso.slice(0, 10);

  const employees = sortEmployees(INITIAL_EMPLOYEES.map(formatEmployee));
  const staffOnly = employees.filter((e) => !e.isExecutive);

  const tasks = [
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
      created_at: new Date(now - 86400000 * 2).toISOString(),
      completed_at: new Date(now - 86400000).toISOString(),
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
      created_at: new Date(now - 43200000).toISOString(),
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
      created_at: new Date(now - 28800000).toISOString(),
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
      created_at: new Date(now - 86400000 * 3).toISOString(),
      completed_at: new Date(now - 86400000).toISOString(),
    },
  ].sort((a, b) => b.created_at.localeCompare(a.created_at));

  const workHistory = [];
  employees.forEach((e, i) => {
    workHistory.push({
      id: `wh-${e.id}-1`,
      employee_id: e.id,
      action: 'Báo cáo đầu ca',
      detail: `Hoàn tất kiểm tra hệ thống tại ${e.department}, trạng thái sẵn sàng phục vụ.`,
      created_at: new Date(now - 3600000 * ((i % 6) + 1)).toISOString(),
    });
    workHistory.push({
      id: `wh-${e.id}-2`,
      employee_id: e.id,
      action: 'Cập nhật hiệu suất AI',
      detail: `Đạt điểm hiệu suất ${e.performance}% trong kỳ đánh giá hiện tại.`,
      created_at: new Date(now - 86400000).toISOString(),
    });
  });
  workHistory.sort((a, b) => b.created_at.localeCompare(a.created_at));

  const meetings = [
    {
      id: 'meet-seed-1',
      type: 'standard',
      title: 'Họp giao ban chiến lược tăng trưởng ngân hàng số AI',
      reason: 'Đánh giá tiến độ vận hành 4 tầng và nâng cao chất lượng dịch vụ VIP.',
      priority: 'Cao',
      host: 'Nguyễn Xuân Quang (Giám đốc)',
      attendees: [
        'Nguyễn Xuân Quang',
        'Phạm Minh Duy',
        'Phạm Minh Dương',
        'Đào Hải Phong',
        'Bùi Duy Khánh',
        'Hoàng Việt Anh',
        'Nguyễn Việt Cường',
      ],
      transcript: [
        {
          speaker: 'Nguyễn Xuân Quang',
          role: 'Giám đốc',
          text: 'Chào toàn thể ban lãnh đạo và các trưởng phòng. Hôm nay chúng ta đánh giá kế hoạch bứt phá trải nghiệm khách hàng thông minh.',
        },
        {
          speaker: 'Phạm Minh Duy',
          role: 'Phó Giám đốc',
          text: 'Báo cáo Giám đốc, 4 tầng vận hành ổn định 100%, thời gian xử lý giao dịch trung bình giảm 28%.',
        },
        {
          speaker: 'Phạm Minh Dương',
          role: 'Trưởng phòng Kinh doanh',
          text: 'Khối kinh doanh đề xuất mở rộng gói dịch vụ đưa đón VIP kết hợp tư vấn tài chính cá nhân hóa.',
        },
        {
          speaker: 'Hoàng Việt Anh',
          role: 'Kiến trúc sư Dữ liệu & AI',
          text: 'Hệ thống phân tích dữ liệu AI đã sẵn sàng tổng hợp báo cáo tự động theo thời gian thực cho Ban Lãnh đạo.',
        },
      ],
      conclusion: 'Thông qua kế hoạch nâng cấp dịch vụ khách hàng VIP và tự động hóa 100% quy trình báo cáo, tính lương.',
      minutes:
        'BIÊN BẢN CUỘC HỌP HỘI ĐỒNG QUẢN TRỊ DUY QUANG BANK\n- Chủ trì: Giám đốc Nguyễn Xuân Quang\n- Đồng chủ trì: Phó Giám đốc Phạm Minh Duy\n- Quyết nghị: Giao Phòng Kinh doanh, Phòng Dữ liệu & AI và Phòng Kế toán phối hợp triển khai gói vận hành thông minh toàn diện.',
      created_at: new Date(now - 86400000).toISOString(),
    },
  ];

  const customerSims = [
    {
      id: 'sim-3',
      receipt_code: 'DQB-2026-0003',
      customer_name: 'Nguyễn Hoàng Gia Bảo',
      service_id: 'open-account',
      service_name: 'Mở tài khoản mô phỏng',
      amount_label: 'Tài khoản Số đẹp DQ VIP',
      handled_by: 'Mai Danh Đức',
      room_name: 'Quầy giao dịch',
      status: 'Hoàn tất',
      note: 'Dữ liệu giả lập - không kết nối tiền thật',
      created_at: new Date(now - 3600000).toISOString(),
    },
    {
      id: 'sim-2',
      receipt_code: 'DQB-2026-0002',
      customer_name: 'Lê Thị Thu Hà',
      service_id: 'advisory',
      service_name: 'Tư vấn tài chính',
      amount_label: 'Gói Tư vấn AI Premium',
      handled_by: 'Nguyễn Vũ Anh Tuấn',
      room_name: 'Phòng tư vấn khách hàng',
      status: 'Hoàn tất',
      note: 'Dữ liệu giả lập - không kết nối tiền thật',
      created_at: new Date(now - 5400000).toISOString(),
    },
    {
      id: 'sim-1',
      receipt_code: 'DQB-2026-0001',
      customer_name: 'Trần Minh Khôi',
      service_id: 'savings',
      service_name: 'Gửi tiết kiệm mô phỏng',
      amount_label: '350.000.000 VNĐ (Mô phỏng)',
      handled_by: 'Dư Quốc Việt',
      room_name: 'Quầy giao dịch',
      status: 'Hoàn tất',
      note: 'Dữ liệu giả lập - không kết nối tiền thật',
      created_at: new Date(now - 7200000).toISOString(),
    },
  ];

  const vipBookings = [
    {
      id: 'vip-2',
      customer_name: 'Bà Nguyễn Phương Thảo',
      customer_tier: 'VIP Platinum',
      pickup_location: 'Trung tâm Thương mại Grand Mall',
      vehicle_id: VIP_FLEET[1].id,
      vehicle_model: VIP_FLEET[1].model,
      plate: VIP_FLEET[1].plate,
      driver_name: VIP_FLEET[1].driver,
      scheduled_time: '14:00 hôm nay',
      status: 'Đã đặt lịch',
      assigned_advisor: 'Nguyễn Anh Tuấn',
      created_at: new Date(now - 1800000).toISOString(),
    },
    {
      id: 'vip-1',
      customer_name: 'Doanh nhân Lê Quang Khải',
      customer_tier: 'VIP Black Diamond',
      pickup_location: 'Khách sạn 5 sao Burj Royal Hotel',
      vehicle_id: VIP_FLEET[0].id,
      vehicle_model: VIP_FLEET[0].model,
      plate: VIP_FLEET[0].plate,
      driver_name: VIP_FLEET[0].driver,
      scheduled_time: '09:30 hôm nay',
      status: 'Hoàn thành',
      assigned_advisor: 'Phan Bá Định',
      created_at: new Date(now - 5000000).toISOString(),
    },
  ];

  const totalBase = employees.reduce((s, e) => s + e.baseSalary, 0);
  const totalAllowance = employees.reduce((s, e) => s + e.allowance, 0);
  const totalBonus = employees.reduce((s, e) => s + e.bonus, 0);
  const payrollRuns = [
    {
      id: 'pay-seed-2026-11',
      period: 'Tháng 11/2026',
      total_employees: employees.length,
      total_base: totalBase,
      total_allowance: totalAllowance,
      total_bonus: totalBonus,
      total_payout: totalBase + totalAllowance + totalBonus,
      processed_by: 'Đào Hải Phong (Kế toán trưởng) & Nguyễn Ngọc Vương',
      details: employees.map((e) => ({
        id: e.id,
        code: e.code,
        name: e.name,
        title: e.title,
        department: e.department,
        workdays: e.workdays,
        hoursWorked: e.hoursWorked,
        baseSalary: e.baseSalary,
        allowance: e.allowance,
        bonus: e.bonus,
        totalSalary: e.totalSalary,
      })),
      status: 'Đã chi trả (Mô phỏng)',
      created_at: new Date(now - 86400000 * 15).toISOString(),
    },
  ];

  const attendance = staffOnly.map((e, idx) => ({
    id: `att-seed-${idx + 1}`,
    employee_id: e.id,
    employee_name: e.name,
    department: e.department,
    work_date: today,
    check_in: `07:${String(45 + (idx % 14)).padStart(2, '0')}`,
    check_out: '',
    shift:
      idx % 3 === 0
        ? 'Ca Sáng (08:00-17:00)'
        : idx % 3 === 1
        ? 'Ca Hành chính (08:00-17:30)'
        : 'Ca VIP (08:30-18:00)',
    status: e.status === 'Nghỉ' ? 'Nghỉ phép' : 'Đúng giờ',
    created_at: nowIso,
  }));

  const shifts = staffOnly.map((e, idx) => ({
    employee_id: e.id,
    employee_name: e.name,
    department: e.department,
    shift_name:
      idx % 3 === 0
        ? 'Ca Sáng (08:00-17:00)'
        : idx % 3 === 1
        ? 'Ca Chiều (10:00-19:00)'
        : 'Ca Trực VIP 24/7',
    note: 'Phân ca chuẩn hệ thống',
  }));

  const leaves = [
    {
      id: 'lv-1',
      employee_id: 'emp-26',
      employee_name: 'Nguyễn Hữu Huy',
      leave_type: 'Nghỉ phép năm',
      from_date: today,
      to_date: today,
      reason: 'Giải quyết việc gia đình',
      status: 'Đã duyệt',
      approved_by: 'Nguyễn Xuân Quang',
      created_at: nowIso,
    },
    {
      id: 'lv-2',
      employee_id: 'emp-20',
      employee_name: 'Nguyễn Minh Đức',
      leave_type: 'Công tác ngoài',
      from_date: '2026-12-28',
      to_date: '2026-12-29',
      reason: 'Tham dự hội thảo tuyển dụng Fintech Dubai',
      status: 'Chờ duyệt',
      approved_by: '',
      created_at: nowIso,
    },
  ];

  const recruitment = [
    {
      id: 'rec-1',
      candidate_name: 'Trần Quốc Bảo',
      position: 'Kỹ sư An ninh Mạng AI',
      department: 'Phòng công nghệ thông tin IT',
      experience: '5 năm Fintech',
      stage: 'Phỏng vấn chuyên môn',
      score: 93,
      created_at: nowIso,
    },
    {
      id: 'rec-2',
      candidate_name: 'Nguyễn Thảo Vy',
      position: 'Chuyên viên Private Banking',
      department: 'Phòng VIP',
      experience: '4 năm Ngân hàng Quốc tế',
      stage: 'Đề xuất nhận việc',
      score: 95,
      created_at: nowIso,
    },
    {
      id: 'rec-3',
      candidate_name: 'Lê Minh Quân',
      position: 'Chuyên viên Phân tích Dữ liệu',
      department: 'Phòng dữ liệu và AI',
      experience: '3 năm Big Data',
      stage: 'Đánh giá hồ sơ',
      score: 89,
      created_at: nowIso,
    },
  ];

  const training = [
    {
      id: 'trn-1',
      course_name: 'Ứng dụng AI Tạo sinh trong Thẩm định Tín dụng',
      instructor: 'Hoàng Việt Anh',
      department: 'Khu Kinh doanh & Tài chính',
      participants: 12,
      progress: 85,
      status: 'Đang đào tạo',
      created_at: nowIso,
    },
    {
      id: 'trn-2',
      course_name: 'Chuẩn mực Phục vụ Khách hàng VIP 5 Sao Dubai',
      instructor: 'Phan Bá Định',
      department: 'Khu Giao dịch & CSKH',
      participants: 10,
      progress: 100,
      status: 'Hoàn thành',
      created_at: nowIso,
    },
    {
      id: 'trn-3',
      course_name: 'Phòng thủ An ninh Mạng Zero-Trust Core Banking',
      instructor: 'Bùi Duy Khánh',
      department: 'Phòng IT & Kiểm soát GD',
      participants: 8,
      progress: 65,
      status: 'Đang đào tạo',
      created_at: nowIso,
    },
  ];

  const honors = [
    {
      id: 'hon-1',
      employee_id: 'emp-27',
      employee_name: 'Hoàng Việt Anh',
      title: 'Kiến trúc sư Dữ liệu & AI',
      department: 'Phòng dữ liệu và AI',
      award_title: 'Ngôi sao Sáng tạo AI Tháng 12',
      kpi_score: 99,
      honored_by: 'Nguyễn Xuân Quang (Giám đốc)',
      created_at: nowIso,
    },
    {
      id: 'hon-2',
      employee_id: 'emp-11',
      employee_name: 'Đào Hải Phong',
      title: 'Kế toán trưởng',
      department: 'Phòng kế toán',
      award_title: 'Lãnh đạo Tài chính Xuất sắc',
      kpi_score: 98,
      honored_by: 'Nguyễn Xuân Quang (Giám đốc)',
      created_at: nowIso,
    },
  ];

  const crmCustomers = [
    {
      id: 'crm-1',
      code: 'VIP-001',
      name: 'Doanh nhân Lê Quang Khải',
      phone: '0909 888 999',
      tier: 'VIP Black Diamond',
      advisor: 'Phan Bá Định',
      assets_label: '45 Tỷ VNĐ (Mô phỏng)',
      satisfaction: 5.0,
      status: 'Ưu tiên đặc biệt',
      created_at: nowIso,
    },
    {
      id: 'crm-2',
      code: 'VIP-002',
      name: 'Bà Nguyễn Phương Thảo',
      phone: '0912 666 888',
      tier: 'VIP Royal Gold',
      advisor: 'Nguyễn Anh Tuấn',
      assets_label: '28 Tỷ VNĐ (Mô phỏng)',
      satisfaction: 4.9,
      status: 'Đang hoạt động',
      created_at: nowIso,
    },
    {
      id: 'crm-3',
      code: 'CUS-003',
      name: 'Trần Minh Khôi',
      phone: '0988 123 456',
      tier: 'VIP Platinum',
      advisor: 'Nguyễn Vũ Anh Tuấn',
      assets_label: '8.5 Tỷ VNĐ (Mô phỏng)',
      satisfaction: 4.8,
      status: 'Đang hoạt động',
      created_at: nowIso,
    },
    {
      id: 'crm-4',
      code: 'CUS-004',
      name: 'Lê Thị Thu Hà',
      phone: '0933 456 789',
      tier: 'Khách hàng Ưu tiên',
      advisor: 'Hoàng Nhật Anh',
      assets_label: '3.2 Tỷ VNĐ (Mô phỏng)',
      satisfaction: 4.9,
      status: 'Đang hoạt động',
      created_at: nowIso,
    },
  ];

  const crmAppointments = [
    {
      id: 'apt-1',
      customer_name: 'Doanh nhân Lê Quang Khải',
      service_topic: 'Hoạch định danh mục tài sản Private Banking',
      advisor: 'Phan Bá Định',
      scheduled_at: '10:30 hôm nay',
      room_name: 'Phòng VIP',
      status: 'Đã xác nhận',
      created_at: nowIso,
    },
    {
      id: 'apt-2',
      customer_name: 'Bà Nguyễn Phương Thảo',
      service_topic: 'Tư vấn gói tiết kiệm & thẻ đen quốc tế',
      advisor: 'Nguyễn Vũ Anh Tuấn',
      scheduled_at: '15:00 hôm nay',
      room_name: 'Phòng tư vấn khách hàng',
      status: 'Chờ tiếp đón',
      created_at: nowIso,
    },
  ];

  const crmComplaints = [
    {
      id: 'cmp-1',
      customer_name: 'Nguyễn Hoàng Gia Bảo',
      category: 'Thẻ & ATM',
      detail: 'Đề nghị nâng hạn mức rút tiền nhanh tại Khu ATM thông minh.',
      assigned_to: 'Hoàng Nhật Anh',
      priority: 'Trung bình',
      status: 'Đã giải quyết',
      resolution: 'Đã nâng hạn mức mô phỏng và hướng dẫn sinh trắc học.',
      created_at: nowIso,
    },
    {
      id: 'cmp-2',
      customer_name: 'Phạm Quốc Hưng',
      category: 'Đặt lịch xe VIP',
      detail: 'Yêu cầu xác nhận sớm tài xế đón từ Grand Mall trước 30 phút.',
      assigned_to: 'Nguyễn Anh Tuấn',
      priority: 'Cao',
      status: 'Đang xử lý',
      resolution: 'Đang điều phối Rolls-Royce 30A-999.99.',
      created_at: nowIso,
    },
  ];

  const crmSurveys = [
    {
      id: 'srv-1',
      customer_name: 'Doanh nhân Lê Quang Khải',
      service_name: 'Đưa đón xe sang & Phòng VIP',
      rating: 5,
      comment: 'Đẳng cấp 5 sao phong cách Dubai, nhân viên tiếp đón vô cùng chu đáo!',
      created_at: nowIso,
    },
    {
      id: 'srv-2',
      customer_name: 'Trần Minh Khôi',
      service_name: 'Gửi tiết kiệm mô phỏng',
      rating: 5,
      comment: 'Giao dịch nhanh chóng, hóa đơn điện tử rõ ràng.',
      created_at: nowIso,
    },
    {
      id: 'srv-3',
      customer_name: 'Lê Thị Thu Hà',
      service_name: 'Tư vấn tài chính AI',
      rating: 5,
      comment: 'Chuyên viên tư vấn nhiệt tình, hệ thống phân tích rất trực quan.',
      created_at: nowIso,
    },
  ];

  const fleetMaintenance = [
    {
      id: 'mnt-1',
      vehicle_id: VIP_FLEET[0].id,
      vehicle_model: VIP_FLEET[0].model,
      plate: VIP_FLEET[0].plate,
      maintenance_type: 'Bảo dưỡng định kỳ 10.000km & Phủ Ceramic',
      scheduled_date: '2026-12-30',
      cost_vnd: 24000000,
      status: 'Đã lên lịch',
      created_at: nowIso,
    },
    {
      id: 'mnt-2',
      vehicle_id: VIP_FLEET[1].id,
      vehicle_model: VIP_FLEET[1].model,
      plate: VIP_FLEET[1].plate,
      maintenance_type: 'Kiểm tra hệ thống phanh & vệ sinh nội thất VIP',
      scheduled_date: '2027-01-05',
      cost_vnd: 16500000,
      status: 'Đã lên lịch',
      created_at: nowIso,
    },
    {
      id: 'mnt-3',
      vehicle_id: VIP_FLEET[2].id,
      vehicle_model: VIP_FLEET[2].model,
      plate: VIP_FLEET[2].plate,
      maintenance_type: 'Thay dầu tổng hợp & cân bằng động',
      scheduled_date: '2026-12-20',
      cost_vnd: 14000000,
      status: 'Hoàn thành',
      created_at: nowIso,
    },
  ];

  const enterpriseRecords = [
    ['ent-1', 'finance', 'FIN-Q4-01', 'Ngân sách Vận hành & Công nghệ AI Quý IV', 'Tạ Quang Sơn', 12500000000, 'Ngân sách', 'Đã phê duyệt', 'Phân bổ ngân sách cho hạ tầng AI, an ninh mạng và dịch vụ VIP.'],
    ['ent-2', 'cashflow', 'CF-IN-01', 'Thu phí Dịch vụ Tài chính & Tư vấn VIP', 'Đào Hải Phong', 6850000000, 'Thu', 'Hoàn tất', 'Nguồn thu mô phỏng từ khối khách hàng cá nhân & doanh nghiệp.'],
    ['ent-3', 'cashflow', 'CF-OUT-01', 'Chi vận hành Tòa nhà LED & Quỹ Lương Tháng', 'Đào Hải Phong', 2450000000, 'Chi', 'Hoàn tất', 'Chi phí mô phỏng vận hành điện LED, bảo trì và phúc lợi.'],
    ['ent-4', 'assets', 'AST-001', 'Tổ hợp Trụ sở 1 Sàn DUY QUANG BANK & Hệ thống Máy chủ AI', 'Đỗ Đức Duy', 450000000000, 'Bất động sản & CNTT', 'Đang sử dụng', 'Tài sản cố định mô phỏng đặt tại trung tâm thành phố Dubai.'],
    ['ent-5', 'assets', 'AST-002', 'Đội 4 Xe Sang Đưa Đón VIP (Rolls-Royce, Maybach, Bentley, Range Rover)', 'Nguyễn Anh Tuấn', 92000000000, 'Phương tiện', 'Hoạt động tốt', 'Bảo quản tại Khu đỗ xe VIP thông minh.'],
    ['ent-6', 'vendors', 'VND-001', 'Emirates Quantum Cloud & Security Systems', 'Bùi Duy Khánh', 3200000000, 'Công nghệ AI', 'Đối tác chiến lược', 'Cung cấp hạ tầng GPU AI và bảo mật Zero-Trust.'],
    ['ent-7', 'contracts', 'CTR-2026-09', 'Hợp đồng Liên kết Dịch vụ VIP – Burj Royal 5★ Hotel', 'Lưu Xuân Đại', 5400000000, 'Hợp tác VIP', 'Đang hiệu lực', 'Đặc quyền đưa đón và phòng chờ VIP liên kết 2 chiều.'],
    ['ent-8', 'documents', 'DOC-2026-88', 'Quyết định Ban hành Quy chuẩn Vận hành Ngân hàng Thông minh AI', 'Nguyễn Xuân Quang', 0, 'Quyết định GĐ', 'Đã ban hành', 'Áp dụng cho toàn bộ 34 phòng ban và 30 nhân sự AI.'],
    ['ent-9', 'branches', 'BRN-HQ-01', 'Hội sở Chính DUY QUANG BANK – Trung tâm Tài chính Dubai', 'Nguyễn Xuân Quang', 0, 'Hội sở chính', 'Hoạt động 24/7', 'Tổ hợp 1 sàn trung tâm, 34 phòng chức năng.'],
    ['ent-10', 'branches', 'BRN-MALL-02', 'Phòng Giao dịch Vệ tinh – Dubai Grand Mall', 'Phạm Minh Duy', 0, 'Chi nhánh', 'Hoạt động', 'Điểm giao dịch thông minh kết nối trực tiếp về Hội sở.'],
    ['ent-11', 'incidents', 'INC-2026-01', 'Cảnh báo lưu lượng đỉnh tại cổng thanh toán tự động', 'Thân Thành Đạt', 0, 'Rủi ro kỹ thuật', 'Đã khắc phục', 'Phòng IT & Phòng Rủi ro tự động cân bằng tải trong 12 giây.'],
    ['ent-12', 'security', 'SEC-2026-01', 'Hệ thống Giám sát Sinh trắc học & An ninh 360° Toàn Sàn', 'Đặng Trịnh Hải Nam', 0, 'An ninh AI', 'An toàn 100%', 'Giám sát cổng chính, ATM, Phòng VIP và bãi xe 24/7.'],
  ].map(([id, category, code, title, owner, amount_vnd, record_type, status, detail]) => ({
    id,
    category,
    code,
    title,
    owner,
    amount_vnd,
    record_type,
    status,
    detail,
    created_at: nowIso,
  }));

  return {
    employees,
    tasks,
    meetings,
    reports: [],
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
    autoModeLogs: [],
  };
}

let memoryState = null;

function loadState() {
  if (memoryState) return memoryState;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.employees) && parsed.employees.length > 0) {
          memoryState = parsed;
          return memoryState;
        }
      }
    }
  } catch {
    // ignore storage errors and fall back to fresh seed
  }
  memoryState = createSeedState();
  saveState();
  return memoryState;
}

function saveState() {
  if (!memoryState) return;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
    }
  } catch {
    // ignore quota errors
  }
}

function buildReportPayload(state, reportType) {
  const employees = state.employees;
  const staffOnly = employees.filter((e) => !e.isExecutive);
  const tasks = state.tasks;
  const meetings = state.meetings;
  const sims = state.customerSims;
  const vipBookings = state.vipBookings;
  const payrolls = state.payrollRuns;

  const avgPerf = Math.round(
    staffOnly.reduce((s, e) => s + e.performance, 0) / Math.max(1, staffOnly.length)
  );
  const completedTasks = tasks.filter((t) => t.status === 'Hoàn thành').length;
  const pendingTasks = tasks.filter((t) => t.status !== 'Hoàn thành').length;
  const monthlyPayroll = employees.reduce((s, e) => s + e.totalSalary, 0);
  const simulatedRevenue = 18650000000 + sims.length * 420000000 + completedTasks * 185000000;
  const simulatedProfit = Math.round(simulatedRevenue * 0.34 - monthlyPayroll);

  const deptStatsMap = {};
  for (const e of staffOnly) {
    if (!deptStatsMap[e.department]) {
      deptStatsMap[e.department] = {
        department: e.department,
        floor: e.floor,
        staffCount: 0,
        totalPerf: 0,
        totalSalary: 0,
      };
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

export const localBackend = {
  async bootstrap() {
    const s = loadState();
    return clone({
      floors: FLOORS,
      rooms: ROOMS,
      landmarks: CITY_LANDMARKS,
      services: BANK_SERVICES,
      vipFleet: VIP_FLEET,
      reportTypes: REPORT_TYPES,
      employees: s.employees,
      tasks: s.tasks,
      meetings: s.meetings,
      reports: s.reports,
      payrollRuns: s.payrollRuns,
      customerSims: s.customerSims,
      vipBookings: s.vipBookings,
      workHistory: s.workHistory.slice(0, 200),
      attendance: s.attendance.slice(0, 120),
      leaves: s.leaves,
      recruitment: s.recruitment,
      training: s.training,
      shifts: s.shifts,
      honors: s.honors,
      crmCustomers: s.crmCustomers,
      crmAppointments: s.crmAppointments,
      crmComplaints: s.crmComplaints,
      crmSurveys: s.crmSurveys,
      fleetMaintenance: s.fleetMaintenance,
      enterpriseRecords: s.enterpriseRecords,
      autoModeLogs: s.autoModeLogs.slice(0, 60),
    });
  },

  async getEmployees() {
    return clone(loadState().employees);
  },

  async getEmployeeHistory(id) {
    return clone(loadState().workHistory.filter((w) => w.employee_id === id).slice(0, 30));
  },

  async updateEmployee(id, payload = {}) {
    const s = loadState();
    const idx = s.employees.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Không tìm thấy nhân viên');
    const emp = s.employees[idx];
    const baseSalary = payload.baseSalary !== undefined ? Number(payload.baseSalary) : emp.baseSalary;
    const allowance = payload.allowance !== undefined ? Number(payload.allowance) : emp.allowance;
    const bonus = payload.bonus !== undefined ? Number(payload.bonus) : emp.bonus;
    const updated = {
      ...emp,
      status: payload.status ?? emp.status,
      title: payload.title ?? emp.title,
      baseSalary,
      allowance,
      bonus,
      totalSalary: baseSalary + allowance + bonus,
      workdays: payload.workdays !== undefined ? Number(payload.workdays) : emp.workdays,
      hoursWorked: payload.hoursWorked !== undefined ? Number(payload.hoursWorked) : emp.hoursWorked,
      performance: payload.performance !== undefined ? Number(payload.performance) : emp.performance,
    };
    s.employees[idx] = updated;
    saveState();
    return clone(updated);
  },

  async getTasks() {
    return clone(loadState().tasks);
  },

  async createTask(payload = {}) {
    const s = loadState();
    const { employeeId, title, description = '', deadline, priority = 'Cao', assignedBy = 'Nguyễn Xuân Quang' } = payload;
    const emp = s.employees.find((e) => e.id === employeeId);
    if (!emp) throw new Error('Không tìm thấy nhân viên được giao việc');
    if (!title || !title.trim()) throw new Error('Vui lòng nhập nội dung nhiệm vụ');

    const now = new Date().toISOString();
    const task = {
      id: `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      employee_id: emp.id,
      employee_name: emp.name,
      department: emp.department,
      room_id: emp.roomId,
      title: title.trim(),
      description: String(description).trim(),
      deadline: deadline || new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
      priority,
      status: 'Đang thực hiện',
      progress: 10,
      assigned_by: assignedBy,
      result_summary: '',
      created_at: now,
      completed_at: '',
    };
    s.tasks.unshift(task);
    emp.status = 'Đang làm việc';
    s.workHistory.unshift({
      id: `wh-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      employee_id: emp.id,
      action: 'Nhận nhiệm vụ mới',
      detail: `${assignedBy} giao nhiệm vụ: "${task.title}" (Ưu tiên: ${priority})`,
      created_at: now,
    });
    saveState();
    return clone(task);
  },

  async updateTask(id, payload = {}) {
    const s = loadState();
    const task = s.tasks.find((t) => t.id === id);
    if (!task) throw new Error('Không tìm thấy nhiệm vụ');

    const progress =
      payload.progress !== undefined ? Math.min(100, Math.max(0, Number(payload.progress))) : task.progress;
    const status = payload.status || (progress >= 100 ? 'Hoàn thành' : 'Đang thực hiện');
    const resultSummary = payload.resultSummary !== undefined ? payload.resultSummary : task.result_summary;
    const completedAt = status === 'Hoàn thành' ? task.completed_at || new Date().toISOString() : '';

    task.progress = progress;
    task.status = status;
    task.result_summary = resultSummary;
    task.completed_at = completedAt;

    if (status === 'Hoàn thành') {
      const emp = s.employees.find((e) => e.id === task.employee_id);
      if (emp) {
        emp.status = 'Online';
        emp.performance = Math.min(100, emp.performance + 1);
        s.workHistory.unshift({
          id: `wh-${Date.now()}-${Math.floor(Math.random() * 999)}`,
          employee_id: emp.id,
          action: 'Hoàn thành nhiệm vụ',
          detail: `Đã nộp kết quả nhiệm vụ "${task.title}": ${resultSummary}`,
          created_at: new Date().toISOString(),
        });
      }
    }
    saveState();
    return clone(task);
  },

  async getMeetings() {
    return clone(loadState().meetings);
  },

  async saveMeeting(payload = {}) {
    const s = loadState();
    const meeting = {
      id: `meet-${Date.now()}`,
      type: payload.type || 'standard',
      title: payload.title || 'Cuộc họp Ban Lãnh đạo',
      reason: payload.reason || '',
      priority: payload.priority || 'Cao',
      host: payload.host || 'Nguyễn Xuân Quang (Giám đốc)',
      attendees: payload.attendees || [],
      transcript: payload.transcript || [],
      conclusion: payload.conclusion || '',
      minutes: payload.minutes || '',
      created_at: new Date().toISOString(),
    };
    s.meetings.unshift(meeting);
    saveState();
    return clone(meeting);
  },

  async getLiveReport(type) {
    return clone(buildReportPayload(loadState(), type));
  },

  async generateReport(payload = {}) {
    const s = loadState();
    const reportType = payload.reportType || 'daily';
    const createdBy = payload.createdBy || 'AI Analytics Engine – DUY QUANG BANK';
    const built = buildReportPayload(s, reportType);
    const saved = {
      id: `rep-${Date.now()}`,
      report_type: built.reportType,
      title: built.title,
      summary: built.summary,
      metrics: built.metrics,
      created_by: createdBy,
      created_at: new Date().toISOString(),
    };
    s.reports.unshift(saved);
    saveState();
    return clone(saved);
  },

  async getPayroll() {
    return clone(loadState().payrollRuns);
  },

  async runPayroll(payload = {}) {
    const s = loadState();
    const period = payload.period || `Tháng ${new Date().getMonth() + 1}/${new Date().getFullYear()}`;
    const processedBy = payload.processedBy || 'Đào Hải Phong (Kế toán trưởng) & Nguyễn Ngọc Vương';
    const details = s.employees.map((e) => {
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
    const totalBase = details.reduce((acc, d) => acc + d.baseSalary, 0);
    const totalAllowance = details.reduce((acc, d) => acc + d.allowance, 0);
    const totalBonus = details.reduce((acc, d) => acc + d.bonus, 0);
    const totalPayout = details.reduce((acc, d) => acc + d.totalSalary, 0);
    const now = new Date().toISOString();

    const run = {
      id: `pay-${Date.now()}`,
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
    };
    s.payrollRuns.unshift(run);
    s.workHistory.unshift({
      id: `wh-pay-${Date.now()}`,
      employee_id: 'emp-11',
      action: 'Chi trả bảng lương mô phỏng',
      detail: `Hoàn tất kỳ lương ${period} với tổng ngân sách ${(totalPayout / 1e6).toFixed(1)} triệu VNĐ.`,
      created_at: now,
    });
    saveState();
    return clone(run);
  },

  async createCustomerSim(payload = {}) {
    const s = loadState();
    const {
      customerName = 'Khách hàng Nguyễn Minh Anh',
      serviceId = 'savings',
      handledBy = 'Dư Quốc Việt',
      roomName = 'Quầy giao dịch',
      customAmount,
    } = payload;
    const service = BANK_SERVICES.find((srv) => srv.id === serviceId) || BANK_SERVICES[0];
    const sim = {
      id: `sim-${Date.now()}`,
      receipt_code: `DQB-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
      customer_name: customerName,
      service_id: service.id,
      service_name: service.name,
      amount_label: customAmount || service.amountLabel,
      handled_by: handledBy,
      room_name: roomName,
      status: 'Hoàn tất',
      note: 'Giao dịch mô phỏng dữ liệu giả lập - không kết nối tài khoản thật',
      created_at: new Date().toISOString(),
    };
    s.customerSims.unshift(sim);
    saveState();
    return clone(sim);
  },

  async createVipBooking(payload = {}) {
    const s = loadState();
    const {
      customerName = 'Khách hàng VIP Trần Gia Hưng',
      customerTier = 'VIP Black Diamond',
      pickupLocation = 'Khách sạn 5 sao Burj Royal Hotel',
      vehicleId = 'car-1',
      scheduledTime = 'Ngay bây giờ',
      assignedAdvisor = 'Phan Bá Định',
    } = payload;
    const car = VIP_FLEET.find((v) => v.id === vehicleId) || VIP_FLEET[0];
    const booking = {
      id: `vip-${Date.now()}`,
      customer_name: customerName,
      customer_tier: customerTier,
      pickup_location: pickupLocation,
      vehicle_id: car.id,
      vehicle_model: car.model,
      plate: car.plate,
      driver_name: car.driver,
      scheduled_time: scheduledTime,
      status: 'Đang đưa đón',
      assigned_advisor: assignedAdvisor,
      created_at: new Date().toISOString(),
    };
    s.vipBookings.unshift(booking);
    saveState();
    return clone(booking);
  },

  async updateVipBooking(id, payload = {}) {
    const s = loadState();
    const booking = s.vipBookings.find((b) => b.id === id);
    if (!booking) return null;
    booking.status = payload.status || 'Hoàn thành';
    saveState();
    return clone(booking);
  },

  async resetSystem() {
    memoryState = createSeedState();
    saveState();
    return { ok: true, message: 'Đã khôi phục toàn bộ dữ liệu chuẩn DUY QUANG BANK' };
  },

  async checkinAll() {
    const s = loadState();
    const nowIso = new Date().toISOString();
    const workDate = nowIso.slice(0, 10);
    const nowTime = new Date().toTimeString().slice(0, 5);
    const staffOnly = s.employees.filter((e) => !e.isExecutive);
    const added = [];
    for (const e of staffOnly) {
      const row = {
        id: `att-${Date.now()}-${e.id}`,
        employee_id: e.id,
        employee_name: e.name,
        department: e.department,
        work_date: workDate,
        check_in: nowTime,
        check_out: '',
        shift: 'Ca Hành chính (08:00-17:30)',
        status: e.status === 'Nghỉ' ? 'Nghỉ phép' : 'Đúng giờ',
        created_at: nowIso,
      };
      added.push(row);
      if (e.status !== 'Nghỉ') {
        e.workdays = Math.min(31, e.workdays + 1);
        e.hoursWorked += 8;
      }
    }
    s.attendance.unshift(...added);
    saveState();
    return clone(s.attendance.slice(0, 60));
  },

  async checkinEmployee(payload = {}) {
    const s = loadState();
    const { employeeId, status = 'Đúng giờ', shift = 'Ca Sáng (08:00-17:00)' } = payload;
    const emp = s.employees.find((e) => e.id === employeeId);
    if (!emp) throw new Error('Không tìm thấy nhân viên');
    const nowIso = new Date().toISOString();
    const row = {
      id: `att-${Date.now()}`,
      employee_id: emp.id,
      employee_name: emp.name,
      department: emp.department,
      work_date: nowIso.slice(0, 10),
      check_in: nowIso.slice(11, 16),
      check_out: '',
      shift,
      status,
      created_at: nowIso,
    };
    s.attendance.unshift(row);
    saveState();
    return clone(row);
  },

  async createLeave(payload = {}) {
    const s = loadState();
    const { employeeId, leaveType = 'Nghỉ phép năm', fromDate, toDate, reason = 'Việc cá nhân' } = payload;
    const emp = s.employees.find((e) => e.id === employeeId);
    if (!emp) throw new Error('Không tìm thấy nhân viên');
    const nowIso = new Date().toISOString();
    const today = nowIso.slice(0, 10);
    const leave = {
      id: `lv-${Date.now()}`,
      employee_id: emp.id,
      employee_name: emp.name,
      leave_type: leaveType,
      from_date: fromDate || today,
      to_date: toDate || today,
      reason,
      status: 'Chờ duyệt',
      approved_by: '',
      created_at: nowIso,
    };
    s.leaves.unshift(leave);
    saveState();
    return clone(leave);
  },

  async updateLeave(id, payload = {}) {
    const s = loadState();
    const leave = s.leaves.find((l) => l.id === id);
    if (!leave) throw new Error('Không tìm thấy đơn nghỉ phép');
    leave.status = payload.status || 'Đã duyệt';
    leave.approved_by = payload.approvedBy || 'Nguyễn Xuân Quang';
    if (leave.status === 'Đã duyệt') {
      const emp = s.employees.find((e) => e.id === leave.employee_id);
      if (emp) emp.status = 'Nghỉ';
    }
    saveState();
    return clone(leave);
  },

  async createRecruitment(payload = {}) {
    const s = loadState();
    const row = {
      id: `rec-${Date.now()}`,
      candidate_name: payload.candidateName,
      position: payload.position,
      department: payload.department,
      experience: payload.experience || '3 năm',
      stage: 'Phỏng vấn AI',
      score: Number(payload.score ?? 90),
      created_at: new Date().toISOString(),
    };
    s.recruitment.unshift(row);
    saveState();
    return clone(row);
  },

  async updateRecruitment(id, payload = {}) {
    const s = loadState();
    const row = s.recruitment.find((r) => r.id === id);
    if (!row) return null;
    row.stage = payload.stage || 'Đề xuất nhận việc';
    saveState();
    return clone(row);
  },

  async createTraining(payload = {}) {
    const s = loadState();
    const row = {
      id: `trn-${Date.now()}`,
      course_name: payload.courseName,
      instructor: payload.instructor || 'Hoàng Việt Anh',
      department: payload.department || 'Toàn ngân hàng',
      participants: Number(payload.participants ?? 15),
      progress: 25,
      status: 'Đang đào tạo',
      created_at: new Date().toISOString(),
    };
    s.training.unshift(row);
    saveState();
    return clone(row);
  },

  async updateTraining(id, payload = {}) {
    const s = loadState();
    const row = s.training.find((t) => t.id === id);
    if (!row) return null;
    row.progress = Number(payload.progress ?? 100);
    row.status = payload.status || 'Hoàn thành';
    saveState();
    return clone(row);
  },

  async updateShift(employeeId, payload = {}) {
    const s = loadState();
    const row = s.shifts.find((sh) => sh.employee_id === employeeId);
    if (!row) return null;
    row.shift_name = payload.shiftName;
    row.note = payload.note || 'Cập nhật phân ca';
    saveState();
    return clone(row);
  },

  async createHonor(payload = {}) {
    const s = loadState();
    const {
      employeeId,
      awardTitle = 'Nhân viên Xuất sắc Tiêu biểu DUY QUANG BANK',
      honoredBy = 'Nguyễn Xuân Quang (Giám đốc)',
    } = payload;
    const emp = s.employees.find((e) => e.id === employeeId);
    if (!emp) throw new Error('Không tìm thấy nhân viên');
    const nowIso = new Date().toISOString();
    const row = {
      id: `hon-${Date.now()}`,
      employee_id: emp.id,
      employee_name: emp.name,
      title: emp.title,
      department: emp.department,
      award_title: awardTitle,
      kpi_score: emp.performance,
      honored_by: honoredBy,
      created_at: nowIso,
    };
    emp.bonus += 3000000;
    emp.totalSalary = emp.baseSalary + emp.allowance + emp.bonus;
    emp.performance = Math.min(100, emp.performance + 1);
    s.honors.unshift(row);
    s.workHistory.unshift({
      id: `wh-hon-${Date.now()}`,
      employee_id: emp.id,
      action: 'Vinh danh xuất sắc',
      detail: `Được ${honoredBy} trao danh hiệu "${awardTitle}" (+3.000.000 VNĐ thưởng mô phỏng).`,
      created_at: nowIso,
    });
    saveState();
    return clone(row);
  },

  async createCrmCustomer(payload = {}) {
    const s = loadState();
    const row = {
      id: `crm-${Date.now()}`,
      code: `VIP-${String(Math.floor(100 + Math.random() * 900))}`,
      name: payload.name,
      phone: payload.phone || '0909 123 456',
      tier: payload.tier || 'VIP Platinum',
      advisor: payload.advisor || 'Phan Bá Định',
      assets_label: payload.assetsLabel || '10 Tỷ VNĐ (Mô phỏng)',
      satisfaction: 5.0,
      status: 'Đang hoạt động',
      created_at: new Date().toISOString(),
    };
    s.crmCustomers.unshift(row);
    saveState();
    return clone(row);
  },

  async createAppointment(payload = {}) {
    const s = loadState();
    const row = {
      id: `apt-${Date.now()}`,
      customer_name: payload.customerName,
      service_topic: payload.serviceTopic,
      advisor: payload.advisor || 'Nguyễn Vũ Anh Tuấn',
      scheduled_at: payload.scheduledAt || '14:30 hôm nay',
      room_name: payload.roomName || 'Phòng tư vấn khách hàng',
      status: 'Đã đặt lịch',
      created_at: new Date().toISOString(),
    };
    s.crmAppointments.unshift(row);
    saveState();
    return clone(row);
  },

  async createComplaint(payload = {}) {
    const s = loadState();
    const row = {
      id: `cmp-${Date.now()}`,
      customer_name: payload.customerName,
      category: payload.category || 'Dịch vụ giao dịch',
      detail: payload.detail,
      assigned_to: payload.assignedTo || 'Hoàng Nhật Anh',
      priority: payload.priority || 'Cao',
      status: 'Đang xử lý',
      resolution: '',
      created_at: new Date().toISOString(),
    };
    s.crmComplaints.unshift(row);
    saveState();
    return clone(row);
  },

  async updateComplaint(id, payload = {}) {
    const s = loadState();
    const row = s.crmComplaints.find((c) => c.id === id);
    if (!row) return null;
    row.status = payload.status || 'Đã giải quyết';
    row.resolution =
      payload.resolution || 'Phòng CSKH đã liên hệ và xử lý thỏa đáng cho khách hàng.';
    saveState();
    return clone(row);
  },

  async createSurvey(payload = {}) {
    const s = loadState();
    const row = {
      id: `srv-${Date.now()}`,
      customer_name: payload.customerName,
      service_name: payload.serviceName || 'Giao dịch tại quầy',
      rating: Number(payload.rating ?? 5),
      comment: payload.comment || 'Rất hài lòng với dịch vụ 5 sao!',
      created_at: new Date().toISOString(),
    };
    s.crmSurveys.unshift(row);
    saveState();
    return clone(row);
  },

  async createMaintenance(payload = {}) {
    const s = loadState();
    const car = VIP_FLEET.find((v) => v.id === (payload.vehicleId || 'car-1')) || VIP_FLEET[0];
    const row = {
      id: `mnt-${Date.now()}`,
      vehicle_id: car.id,
      vehicle_model: car.model,
      plate: car.plate,
      maintenance_type: payload.maintenanceType || 'Bảo dưỡng định kỳ VIP',
      scheduled_date: payload.scheduledDate || '2027-01-10',
      cost_vnd: Number(payload.costVnd ?? 15000000),
      status: 'Đã lên lịch',
      created_at: new Date().toISOString(),
    };
    s.fleetMaintenance.unshift(row);
    saveState();
    return clone(row);
  },

  async updateMaintenance(id, payload = {}) {
    const s = loadState();
    const row = s.fleetMaintenance.find((m) => m.id === id);
    if (!row) return null;
    row.status = payload.status || 'Hoàn thành';
    saveState();
    return clone(row);
  },

  async createEnterpriseRecord(payload = {}) {
    const s = loadState();
    const category = payload.category || 'ENT';
    const row = {
      id: `ent-${Date.now()}`,
      category,
      code: `${category.slice(0, 3).toUpperCase()}-${String(Math.floor(100 + Math.random() * 900))}`,
      title: payload.title,
      owner: payload.owner || 'Nguyễn Xuân Quang',
      amount_vnd: Number(payload.amountVnd || 0),
      record_type: payload.recordType || 'Chuẩn',
      status: payload.status || 'Đang hiệu lực',
      detail: payload.detail || '',
      created_at: new Date().toISOString(),
    };
    s.enterpriseRecords.unshift(row);
    saveState();
    return clone(row);
  },

  async updateEnterpriseRecord(id, payload = {}) {
    const s = loadState();
    const row = s.enterpriseRecords.find((r) => r.id === id);
    if (!row) return null;
    row.status = payload.status || 'Hoàn tất';
    saveState();
    return clone(row);
  },

  async logAutoMode(payload = {}) {
    const s = loadState();
    const row = {
      id: `auto-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      phase: payload.phase,
      message: payload.message,
      created_at: new Date().toISOString(),
    };
    s.autoModeLogs.unshift(row);
    if (s.autoModeLogs.length > 200) s.autoModeLogs.length = 200;
    saveState();
    return clone(row);
  },

  async getBirthdayEvents() {
    const s = loadState();
    if (!Array.isArray(s.birthdayEvents)) s.birthdayEvents = [];
    return clone(s.birthdayEvents);
  },

  async saveBirthdayEvent(payload = {}) {
    const s = loadState();
    if (!Array.isArray(s.birthdayEvents)) s.birthdayEvents = [];
    const row = {
      id: `bday-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      event_name: payload.eventName || 'ĐẠI TIỆC SINH NHẬT THẦY LÊ TRUNG HIẾU',
      honoree: payload.honoree || 'Thầy Lê Trung Hiếu',
      event_date: payload.eventDate || '29/12/2026',
      status: payload.status || 'Hoàn thành',
      phases_completed: Number(payload.phasesCompleted || 8),
      candles_blown: payload.candlesBlown ? 1 : 0,
      cake_cut: payload.cakeCut ? 1 : 0,
      wishes_count: Number(payload.wishesCount || 30),
      notes: payload.notes || '',
      created_at: new Date().toISOString(),
    };
    s.birthdayEvents.unshift(row);
    saveState();
    return clone(row);
  },
};
