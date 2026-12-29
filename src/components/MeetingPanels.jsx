import React, { useState } from 'react';
import {
  Users,
  AlertTriangle,
  Play,
  Square,
  FileText,
  CheckCircle2,
  ShieldAlert,
  Volume2,
} from 'lucide-react';

const MEETING_PRESETS = [
  {
    id: 'briefing',
    label: 'Họp giao ban',
    topic: 'Họp giao ban đầu ngày toàn DUY QUANG BANK',
    reason: 'Kiểm tra quân số 30 nhân sự AI, chỉ tiêu giao dịch và lịch xe VIP trong ngày.',
    attendees: ['exec-1', 'exec-2', 'emp-01', 'emp-10', 'emp-11', 'emp-17', 'emp-19', 'emp-22', 'emp-28'],
  },
  {
    id: 'department',
    label: 'Họp phòng ban',
    topic: 'Họp chuyên môn Khối Kinh doanh – Tài chính – Tín dụng',
    reason: 'Tháo gỡ vướng mắc hồ sơ tín dụng, tối ưu quy trình xử lý chứng từ.',
    attendees: ['exec-1', 'exec-2', 'emp-10', 'emp-11', 'emp-13', 'emp-14', 'emp-15', 'emp-16', 'emp-17'],
  },
  {
    id: 'leadership',
    label: 'Họp lãnh đạo',
    topic: 'Họp Ban Lãnh đạo & Hội đồng Điều hành Cấp cao',
    reason: 'Phê duyệt ngân sách Quý IV, kiểm soát rủi ro và bổ nhiệm dự án trọng điểm.',
    attendees: ['exec-1', 'exec-2', 'emp-13', 'emp-15', 'emp-19', 'emp-25', 'emp-26', 'emp-29'],
  },
  {
    id: 'strategy',
    label: 'Họp chiến lược',
    topic: 'Họp Chiến lược Phát triển Ngân hàng Số AI Dubai 2027',
    reason: 'Hoạch định mở rộng hệ sinh thái khách hàng VIP, công nghệ AI và đối tác 5 sao.',
    attendees: ['exec-1', 'exec-2', 'emp-10', 'emp-22', 'emp-23', 'emp-24', 'emp-27', 'emp-29', 'emp-30'],
  },
  {
    id: 'evaluation',
    label: 'Họp đánh giá nhân viên',
    topic: 'Họp Đánh giá Hiệu suất KPI & Xét thưởng 30 Nhân sự AI',
    reason: 'Rà soát bảng điểm KPI, đề xuất vinh danh nhân viên xuất sắc và kế hoạch đào tạo.',
    attendees: ['exec-1', 'exec-2', 'emp-19', 'emp-20', 'emp-21', 'emp-11', 'emp-12', 'emp-28'],
  },
  {
    id: 'emergency',
    label: 'Họp khẩn cấp',
    topic: 'HỌP KHẨN CẤP – Ứng phó Sự cố Toàn Ngân hàng',
    reason: 'Kích hoạt cảnh báo an ninh & thanh khoản tức thời tại Phòng họp khẩn cấp.',
    attendees: ['exec-1', 'exec-2', 'emp-15', 'emp-22', 'emp-16', 'emp-08', 'emp-13', 'emp-28', 'emp-27'],
  },
];

export function SmartMeetingPanel({
  employees,
  meetings,
  activeMeeting,
  meetingWaitingState,
  liveTranscript,
  onStartMeeting,
  onEndMeeting,
}) {
  const [meetingKind, setMeetingKind] = useState('briefing');
  const [topic, setTopic] = useState(MEETING_PRESETS[0].topic);
  const [reason, setReason] = useState(MEETING_PRESETS[0].reason);
  const [selectedIds, setSelectedIds] = useState(MEETING_PRESETS[0].attendees);
  const [expandedId, setExpandedId] = useState(null);

  const selectPreset = (preset) => {
    setMeetingKind(preset.id);
    setTopic(preset.topic);
    setReason(preset.reason);
    setSelectedIds(preset.attendees);
  };

  const toggleAttendee = (id) => {
    if (id === 'exec-1' || id === 'exec-2') return; // Executives always present
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 12
        ? [...prev, id]
        : prev
    );
  };

  const standardHistory = meetings.filter((m) => m.type !== 'emergency');

  return (
    <div className="panel-body">
      <div className="form-card">
        <div className="section-title">
          <Users size={15} /> Hệ thống 6 Quy trình Họp Thông minh 3D
        </div>
        <div className="report-type-grid">
          {MEETING_PRESETS.map((p) => (
            <button
              type="button"
              key={p.id}
              className={`report-chip ${meetingKind === p.id ? 'active' : ''}`}
              onClick={() => selectPreset(p)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <p className="hint-text">
          Giám đốc <strong>Nguyễn Xuân Quang</strong> chủ trì. Camera tự bay tới phòng họp, nhân viên di chuyển ngồi đúng ghế, phát biểu bằng giọng AI và lưu biên bản.
        </p>

        <label className="field-label">Chủ đề cuộc họp</label>
        <input value={topic} onChange={(e) => setTopic(e.target.value)} />

        <label className="field-label">Mục tiêu thảo luận</label>
        <input value={reason} onChange={(e) => setReason(e.target.value)} />

        <label className="field-label">Thành phần triệu tập ({selectedIds.length}/12 chỗ ngồi)</label>
        <div className="attendee-grid">
          {employees.slice(0, 18).map((e) => {
            const active = selectedIds.includes(e.id);
            return (
              <button
                type="button"
                key={e.id}
                className={`attendee-pill ${active ? 'selected' : ''}`}
                onClick={() => toggleAttendee(e.id)}
              >
                {e.name}
              </button>
            );
          })}
        </div>

        <div className="two-col">
          <button
            className="btn-gold"
            disabled={Boolean(activeMeeting)}
            onClick={() =>
              onStartMeeting({
                type: meetingKind === 'emergency' ? 'emergency' : 'standard',
                meetingKind,
                title: topic,
                reason,
                priority: meetingKind === 'emergency' ? 'KHẨN CẤP CAO' : 'Cao',
                attendeeIds: selectedIds,
              })
            }
          >
            <Play size={15} /> Bắt đầu HỌP 3D
          </button>
          <button
            className="btn-secondary"
            disabled={!activeMeeting}
            onClick={onEndMeeting}
          >
            <Square size={15} /> Kết thúc / Giải tán
          </button>
        </div>
      </div>

      {activeMeeting && activeMeeting.type === 'standard' && (
        <div className="live-meeting-box">
          <div className="live-badge">
            <Volume2 size={14} />{' '}
            {meetingWaitingState && !meetingWaitingState.allSeated
              ? `ĐANG CHỜ NHÂN SỰ NGỒI VÀO GHẾ (${meetingWaitingState.seated}/${meetingWaitingState.total})...`
              : 'ĐANG HỌP TRỰC TIẾP – PHÒNG HỌP HỘI ĐỒNG QUẢN TRỊ'}
          </div>
          {meetingWaitingState && !meetingWaitingState.allSeated && (
            <div className="hint-text" style={{ marginBottom: 8 }}>
              Chờ toàn bộ thành viên ngồi ổn định vào ghế rồi mới bắt đầu phát biểu.
              {meetingWaitingState.pendingNames?.length > 0 && (
                <div style={{ marginTop: 4 }}>
                  <strong>Còn đang đi vào:</strong> {meetingWaitingState.pendingNames.join(', ')}
                </div>
              )}
            </div>
          )}
          <div className="transcript-feed">
            {liveTranscript.map((line, i) => (
              <div key={i} className="transcript-line">
                <strong>{line.speaker}</strong> <small>({line.role})</small>
                <p>{line.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="section-block">
        <div className="section-title">
          <FileText size={15} /> Lịch sử & Biên bản Cuộc họp ({standardHistory.length})
        </div>
        <div className="meeting-history">
          {standardHistory.map((m) => (
            <div key={m.id} className="meeting-item">
              <div
                className="meeting-item-head"
                onClick={() => setExpandedId(expandedId === m.id ? null : m.id)}
              >
                <div>
                  <strong>{m.title}</strong>
                  <div className="muted-sm">
                    {new Date(m.created_at).toLocaleString('vi-VN')} • {m.attendees?.length || 0} người dự
                  </div>
                </div>
                <CheckCircle2 size={16} className="text-emerald" />
              </div>
              <div className="meeting-conclusion">
                <strong>Kết luận AI:</strong> {m.conclusion}
              </div>
              {expandedId === m.id && (
                <pre className="minutes-pre">{m.minutes}</pre>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EmergencyMeetingPanel({
  meetings,
  activeMeeting,
  meetingWaitingState,
  liveTranscript,
  onStartMeeting,
  onEndMeeting,
}) {
  const [reason, setReason] = useState(
    'Phát hiện lưu lượng giao dịch cao bất thường tại cổng thanh toán & yêu cầu kiểm soát rủi ro thanh khoản tức thời.'
  );
  const [priority, setPriority] = useState('KHẨN CẤP ĐẶC BIỆT');

  const emergencyIds = ['exec-1', 'exec-2', 'emp-15', 'emp-22', 'emp-16', 'emp-08', 'emp-13', 'emp-28', 'emp-27'];
  const emergencyHistory = meetings.filter((m) => m.type === 'emergency');

  return (
    <div className="panel-body">
      <div className="form-card danger-card">
        <div className="section-title text-red">
          <ShieldAlert size={16} /> TRUNG TÂM HỌP KHẨN CẤP TOÀN NGÂN HÀNG
        </div>
        <p className="hint-text">
          Kích hoạt chuông cảnh báo toàn ngân hàng, đèn đỏ Phòng họp khẩn cấp Tầng 4, triệu tập ban ứng phó, nghe báo cáo nhanh từng khối và tự động giao nhiệm vụ xử lý!
        </p>

        <label className="field-label">Lý do triệu tập khẩn cấp</label>
        <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />

        <label className="field-label">Mức độ ưu tiên</label>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="KHẨN CẤP ĐẶC BIỆT">Cấp độ 1 – KHẨN CẤP ĐẶC BIỆT</option>
          <option value="KHẨN CẤP CAO">Cấp độ 2 – KHẨN CẤP CAO</option>
          <option value="CẢNH BÁO RỦI RO">Cấp độ 3 – CẢNH BÁO RỦI RO</option>
        </select>

        <div className="two-col">
          <button
            className="btn-danger"
            disabled={Boolean(activeMeeting)}
            onClick={() =>
              onStartMeeting({
                type: 'emergency',
                title: `HỌP KHẨN CẤP – ${priority}`,
                reason,
                priority,
                attendeeIds: emergencyIds,
              })
            }
          >
            <AlertTriangle size={15} /> KÍCH HOẠT HỌP KHẨN CẤP
          </button>
          <button
            className="btn-secondary"
            disabled={!activeMeeting}
            onClick={onEndMeeting}
          >
            <Square size={15} /> Tắt báo động / Kết thúc
          </button>
        </div>
      </div>

      {activeMeeting && activeMeeting.type === 'emergency' && (
        <div className="live-meeting-box emergency">
          <div className="live-badge red">
            <AlertTriangle size={14} />{' '}
            {meetingWaitingState && !meetingWaitingState.allSeated
              ? `BÁO ĐỘNG ĐỎ – ĐANG CHỜ VÀO GHẾ (${meetingWaitingState.seated}/${meetingWaitingState.total})...`
              : 'BÁO ĐỘNG ĐỎ – ĐANG HỌP KHẨN CẤP TẦNG 4'}
          </div>
          {meetingWaitingState && !meetingWaitingState.allSeated && (
            <div className="hint-text" style={{ marginBottom: 8 }}>
              Chờ toàn bộ Ban Ứng phó ngồi ổn định vào ghế rồi Giám đốc mới bắt đầu chỉ đạo.
              {meetingWaitingState.pendingNames?.length > 0 && (
                <div style={{ marginTop: 4 }}>
                  <strong>Còn đang đi vào:</strong> {meetingWaitingState.pendingNames.join(', ')}
                </div>
              )}
            </div>
          )}
          <div className="transcript-feed">
            {liveTranscript.map((line, i) => (
              <div key={i} className="transcript-line">
                <strong>{line.speaker}</strong> <small>({line.role})</small>
                <p>{line.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="section-block">
        <div className="section-title">Lịch sử Phiên Họp Khẩn Cấp ({emergencyHistory.length})</div>
        {emergencyHistory.length === 0 ? (
          <div className="empty-box">Chưa có phiên họp khẩn cấp nào được ghi nhận. Nhấn nút trên để diễn tập hoặc kích hoạt thực tế!</div>
        ) : (
          <div className="meeting-history">
            {emergencyHistory.map((m) => (
              <div key={m.id} className="meeting-item emergency">
                <strong>{m.title}</strong>
                <div className="muted-sm">{new Date(m.created_at).toLocaleString('vi-VN')}</div>
                <div className="meeting-conclusion">
                  <strong>Lý do:</strong> {m.reason}
                  <br />
                  <strong>Chỉ đạo Giám đốc:</strong> {m.conclusion}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
