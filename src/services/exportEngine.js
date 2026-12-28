// Vietnamese-safe PDF (via html2canvas + jsPDF) and Excel (.xlsx via SheetJS) exporter.
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';

export function formatVND(amount) {
  return `${Math.round(Number(amount || 0)).toLocaleString('vi-VN')} VNĐ`;
}

async function renderHtmlToPdf(htmlContent, filename) {
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-10000px';
  container.style.top = '0';
  container.style.width = '820px';
  container.style.background = '#ffffff';
  container.style.color = '#0f172a';
  container.style.fontFamily = "'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif";
  container.style.padding = '32px 36px';
  container.style.boxSizing = 'border-box';
  container.innerHTML = htmlContent;
  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const imgW = pageW - 16;
    const imgH = (canvas.height * imgW) / canvas.width;

    let heightLeft = imgH;
    let position = 8;
    pdf.addImage(imgData, 'PNG', 8, position, imgW, imgH);
    heightLeft -= pageH - 16;

    while (heightLeft > 0) {
      position = heightLeft - imgH + 8;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 8, position, imgW, imgH);
      heightLeft -= pageH - 16;
    }
    pdf.save(filename);
  } finally {
    document.body.removeChild(container);
  }
}

export async function exportReportPDF(report) {
  const m = report.metrics || {};
  const headers = m.tableHeaders || [];
  const rows = m.tableRows || [];
  const html = `
    <div style="border-bottom: 3px solid #d4af37; padding-bottom: 14px; margin-bottom: 18px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <div style="font-size:20px; font-weight:800; color:#0b1630; letter-spacing:0.6px;">DUY QUANG BANK</div>
        <div style="font-size:11px; color:#0284c7; font-weight:600;">NGÂN HÀNG THÔNG MINH AI – TRUNG TÂM TÀI CHÍNH DUBAI 3D</div>
      </div>
      <div style="text-align:right; font-size:11px; color:#475569;">
        <div>Ngày xuất: ${new Date().toLocaleString('vi-VN')}</div>
        <div>Giám đốc: Nguyễn Xuân Quang</div>
        <div>Phó Giám đốc: Phạm Minh Duy</div>
      </div>
    </div>
    <h1 style="font-size:18px; color:#0b1630; margin:0 0 10px 0;">${report.title}</h1>
    <div style="background:#f0f9ff; border-left:4px solid #0ea5e9; padding:12px 14px; font-size:12.5px; line-height:1.55; margin-bottom:16px;">
      <strong>Tóm tắt AI:</strong> ${report.summary}
    </div>
    <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:18px;">
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px;">
        <div style="font-size:10px; color:#64748b;">NHÂN SỰ AI</div>
        <div style="font-size:16px; font-weight:700; color:#0b1630;">${m.totalStaff || 30} NV + 2 LĐ</div>
      </div>
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px;">
        <div style="font-size:10px; color:#64748b;">HIỆU SUẤT TB</div>
        <div style="font-size:16px; font-weight:700; color:#0284c7;">${m.avgPerformance || 95}%</div>
      </div>
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px;">
        <div style="font-size:10px; color:#64748b;">DOANH THU MÔ PHỎNG</div>
        <div style="font-size:15px; font-weight:700; color:#059669;">${((m.simulatedRevenue || 0) / 1e9).toFixed(2)} tỷ</div>
      </div>
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px;">
        <div style="font-size:10px; color:#64748b;">GIAO DỊCH MÔ PHỎNG</div>
        <div style="font-size:16px; font-weight:700; color:#b45309;">${m.customerTransactions || 0} lượt</div>
      </div>
    </div>
    <table style="width:100%; border-collapse:collapse; font-size:11.5px;">
      <thead>
        <tr style="background:#0b1630; color:#ffffff;">
          ${headers.map((h) => `<th style="padding:8px; text-align:left; border:1px solid #1e293b;">${h}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (r, idx) => `
          <tr style="background:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
            <td style="padding:7px 8px; border:1px solid #e2e8f0;">${r.col1 || ''}</td>
            <td style="padding:7px 8px; border:1px solid #e2e8f0;">${r.col2 || ''}</td>
            <td style="padding:7px 8px; border:1px solid #e2e8f0;">${r.col3 || ''}</td>
            <td style="padding:7px 8px; border:1px solid #e2e8f0;">${r.col4 || ''}</td>
            <td style="padding:7px 8px; border:1px solid #e2e8f0;">${r.col5 || ''}</td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>
    <div style="margin-top:20px; font-size:10.5px; color:#64748b; text-align:center; border-top:1px solid #e2e8f0; padding-top:10px;">
      Hệ thống báo cáo mô phỏng tự động DUY QUANG BANK – Dữ liệu giả lập phục vụ quản trị 3D.
    </div>
  `;
  await renderHtmlToPdf(html, `DUY-QUANG-BANK-BaoCao-${report.reportType || 'tong-hop'}.pdf`);
}

export function exportReportExcel(report) {
  const m = report.metrics || {};
  const headers = m.tableHeaders || ['Cột 1', 'Cột 2', 'Cột 3', 'Cột 4', 'Cột 5'];
  const rows = (m.tableRows || []).map((r) => ({
    [headers[0]]: r.col1,
    [headers[1]]: r.col2,
    [headers[2]]: r.col3,
    [headers[3]]: r.col4,
    [headers[4]]: r.col5,
  }));

  const wb = XLSX.utils.book_new();
  const summarySheet = XLSX.utils.json_to_sheet([
    { 'Chỉ số': 'Tên báo cáo', 'Giá trị': report.title },
    { 'Chỉ số': 'Tóm tắt AI', 'Giá trị': report.summary },
    { 'Chỉ số': 'Nhân sự AI', 'Giá trị': `${m.totalStaff || 30} nhân viên + 2 Ban Lãnh đạo` },
    { 'Chỉ số': 'Hiệu suất trung bình', 'Giá trị': `${m.avgPerformance || 95}%` },
    { 'Chỉ số': 'Doanh thu mô phỏng', 'Giá trị': formatVND(m.simulatedRevenue || 0) },
    { 'Chỉ số': 'Quỹ lương hàng tháng', 'Giá trị': formatVND(m.monthlyPayroll || 0) },
    { 'Chỉ số': 'Thời gian xuất', 'Giá trị': new Date().toLocaleString('vi-VN') },
  ]);
  XLSX.utils.book_append_sheet(wb, summarySheet, 'TongQuan');

  const detailSheet = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, detailSheet, 'ChiTiet');

  XLSX.writeFile(wb, `DUY-QUANG-BANK-BaoCao-${report.reportType || 'tong-hop'}.xlsx`);
}

export async function exportPayslipPDF(emp, period = `Tháng ${new Date().getMonth() + 1}/${new Date().getFullYear()}`) {
  const proratedBase = Math.round(((emp.baseSalary || 0) / 26) * (emp.workdays || 26));
  const total = proratedBase + (emp.allowance || 0) + (emp.bonus || 0);
  const html = `
    <div style="border:2px solid #0b1630; border-radius:10px; padding:24px;">
      <div style="display:flex; justify-content:space-between; border-bottom:2px solid #d4af37; padding-bottom:12px; margin-bottom:18px;">
        <div>
          <div style="font-size:20px; font-weight:800; color:#0b1630;">DUY QUANG BANK</div>
          <div style="font-size:11px; color:#0284c7; font-weight:600;">PHIẾU LƯƠNG NHÂN SỰ ĐIỆN TỬ (MÔ PHỎNG)</div>
        </div>
        <div style="text-align:right; font-size:12px;">
          <div><strong>Kỳ lương:</strong> ${period}</div>
          <div><strong>Mã nhân viên:</strong> ${emp.code}</div>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:13px; margin-bottom:18px; background:#f8fafc; padding:12px; border-radius:8px;">
        <div><strong>Họ và tên:</strong> ${emp.name}</div>
        <div><strong>Chức vụ:</strong> ${emp.title}</div>
        <div><strong>Phòng ban:</strong> ${emp.department}</div>
        <div><strong>Ngày công / Giờ làm:</strong> ${emp.workdays} ngày / ${emp.hoursWorked} giờ</div>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:13px; margin-bottom:18px;">
        <thead>
          <tr style="background:#0b1630; color:#ffffff;">
            <th style="padding:10px; text-align:left;">Khoản mục thu nhập</th>
            <th style="padding:10px; text-align:right;">Số tiền (Mô phỏng)</th>
          </tr>
        </thead>
        <tbody>
          <tr><td style="padding:9px; border-bottom:1px solid #e2e8f0;">Lương cơ bản theo ngày công (${emp.workdays}/26 công)</td><td style="padding:9px; border-bottom:1px solid #e2e8f0; text-align:right;">${formatVND(proratedBase)}</td></tr>
          <tr><td style="padding:9px; border-bottom:1px solid #e2e8f0;">Phụ cấp chức vụ & trách nhiệm</td><td style="padding:9px; border-bottom:1px solid #e2e8f0; text-align:right;">${formatVND(emp.allowance)}</td></tr>
          <tr><td style="padding:9px; border-bottom:1px solid #e2e8f0;">Thưởng hiệu suất KPI (${emp.performance}%)</td><td style="padding:9px; border-bottom:1px solid #e2e8f0; text-align:right;">${formatVND(emp.bonus)}</td></tr>
          <tr style="background:#fef9c3; font-weight:800; font-size:15px;">
            <td style="padding:12px; color:#0b1630;">TỔNG THỰC LĨNH (MÔ PHỎNG)</td>
            <td style="padding:12px; text-align:right; color:#b45309;">${formatVND(total)}</td>
          </tr>
        </tbody>
      </table>
      <div style="display:flex; justify-content:space-between; margin-top:26px; font-size:12px; text-align:center;">
        <div>
          <div><strong>Kế toán trưởng</strong></div>
          <div style="margin-top:24px; color:#0284c7; font-weight:700;">Đào Hải Phong</div>
        </div>
        <div>
          <div><strong>Phê duyệt Giám đốc</strong></div>
          <div style="margin-top:24px; color:#0b1630; font-weight:700;">Nguyễn Xuân Quang</div>
        </div>
      </div>
    </div>
  `;
  await renderHtmlToPdf(html, `PhieuLuong-${emp.code}-${emp.name.replace(/\s+/g, '-')}.pdf`);
}

export function exportPayrollExcel(employees, period) {
  const rows = employees.map((e, idx) => {
    const proratedBase = Math.round((e.baseSalary / 26) * e.workdays);
    return {
      STT: idx + 1,
      'Mã NV': e.code,
      'Họ và tên': e.name,
      'Chức vụ': e.title,
      'Phòng ban': e.department,
      'Ngày công': e.workdays,
      'Giờ làm': e.hoursWorked,
      'Lương cơ bản': proratedBase,
      'Phụ cấp': e.allowance,
      'Thưởng KPI': e.bonus,
      'Tổng lương': proratedBase + e.allowance + e.bonus,
    };
  });
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'BangLuong');
  XLSX.writeFile(wb, `DUY-QUANG-BANK-BangLuong-${period.replace(/[^0-9a-zA-Z]+/g, '-')}.xlsx`);
}

export async function exportReceiptPDF(sim) {
  const code = sim.receipt_code || sim.receiptCode || `DQB-${Date.now()}`;
  const customer = sim.customer_name || sim.customerName || 'Khách hàng mô phỏng';
  const service = sim.service_name || sim.serviceName || 'Dịch vụ ngân hàng mô phỏng';
  const amount = sim.amount_label || sim.amountLabel || 'Dữ liệu mô phỏng';
  const room = sim.room_name || sim.roomName || 'Quầy Giao dịch DUY QUANG BANK';
  const staff = sim.handled_by || sim.staffName || 'Dư Quốc Việt';
  const status = sim.status || 'HOÀN TẤT (MÔ PHỎNG)';
  const createdRaw = sim.created_at || sim.createdAt;
  const createdStr = createdRaw
    ? Number.isNaN(Date.parse(createdRaw))
      ? String(createdRaw)
      : new Date(createdRaw).toLocaleString('vi-VN')
    : new Date().toLocaleString('vi-VN');

  const html = `
    <div style="border:2px dashed #0284c7; border-radius:12px; padding:24px; max-width:560px; margin:0 auto;">
      <div style="text-align:center; border-bottom:2px solid #d4af37; padding-bottom:12px; margin-bottom:16px;">
        <div style="font-size:20px; font-weight:800; color:#0b1630;">DUY QUANG BANK</div>
        <div style="font-size:11px; color:#0284c7; font-weight:700;">HÓA ĐƠN GIAO DỊCH MÔ PHỎNG (GIẢ LẬP)</div>
        <div style="font-size:11px; color:#64748b; margin-top:4px;">Mã chứng từ: <strong>${code}</strong></div>
      </div>
      <div style="font-size:13px; line-height:2;">
        <div><strong>Khách hàng:</strong> ${customer}</div>
        <div><strong>Loại dịch vụ:</strong> ${service}</div>
        <div><strong>Nội dung / Giá trị:</strong> ${amount}</div>
        <div><strong>Quầy / Phòng xử lý:</strong> ${room}</div>
        <div><strong>Nhân viên tiếp nhận:</strong> ${staff}</div>
        <div><strong>Thời gian:</strong> ${createdStr}</div>
        <div><strong>Trạng thái:</strong> <span style="color:#059669; font-weight:700;">${status}</span></div>
      </div>
      <div style="margin-top:16px; padding:10px; background:#fef3c7; border-radius:6px; font-size:11px; color:#92400e; text-align:center;">
        LƯU Ý: Đây là chứng từ mô phỏng trong hệ thống thành phố 3D, không kết nối tài khoản hay giao dịch tiền thật.
      </div>
    </div>
  `;
  await renderHtmlToPdf(html, `HoaDonMoPhong-${code}.pdf`);
}
