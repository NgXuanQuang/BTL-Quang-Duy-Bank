import React, { useState } from 'react';
import {
  Award,
  Calendar,
  GraduationCap,
  Heart,
  Users,
  Sparkles,
  Trophy,
  History,
  Mic,
  CheckCircle2,
  X,
} from 'lucide-react';
import { BIRTHDAY_EVENT_INFO } from './BirthdayScriptController';

/**
 * Event Intro, Honorary Shareholder Profile, Manchester United Corner,
 * 32-Guest List (with 1-click individual AI wish trigger) & SQLite Saved History.
 */
export default function HonoraryShareholderProfile({
  open,
  onClose,
  staffWishes = [],
  activeSpeakerId = null,
  eventHistory = [],
  onPlaySingleWish,
  onJumpCamera,
  onStartEvent,
  programStatus,
}) {
  const [tab, setTab] = useState('intro'); // 'intro' | 'honorary' | 'mu' | 'guests' | 'history'

  if (!open) return null;

  return (
    <aside className="bday-profile-drawer">
      <div className="bday-drawer-head">
        <div className="bday-drawer-title">
          <Award size={16} className="text-gold" />
          <span>Hồ Sơ Sự Kiện & Vinh Danh</span>
        </div>
        <button className="bday-icon-btn" onClick={onClose} title="Thu gọn bảng hồ sơ">
          <X size={15} />
        </button>
      </div>

      <div className="bday-tab-strip">
        <button className={tab === 'intro' ? 'active' : ''} onClick={() => setTab('intro')}>
          Giới thiệu
        </button>
        <button className={tab === 'honorary' ? 'active' : ''} onClick={() => setTab('honorary')}>
          Vinh danh
        </button>
        <button className={tab === 'mu' ? 'active' : ''} onClick={() => setTab('mu')}>
          ⚽ MU
        </button>
        <button className={tab === 'guests' ? 'active' : ''} onClick={() => setTab('guests')}>
          Khách ({staffWishes.length + 3})
        </button>
        <button className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')}>
          Lịch sử ({eventHistory.length})
        </button>
      </div>

      <div className="bday-drawer-body">
        {tab === 'intro' && (
          <div className="bday-card-stack">
            <div className="bday-hero-card">
              <div className="bday-date-pill">
                <Calendar size={12} /> {BIRTHDAY_EVENT_INFO.eventDate} • DUY QUANG BANK
              </div>
              <h3>{BIRTHDAY_EVENT_INFO.eventName}</h3>
              <p>
                Sự kiện 3D tổ chức trang trọng ngay trong đại sảnh 1 mặt sàn <b>DUY QUANG BANK</b>, kính chúc{' '}
                <b>{BIRTHDAY_EVENT_INFO.honoree}</b> tuổi mới rực rỡ, mạnh khỏe và thành công!
              </p>
              {programStatus === 'idle' && (
                <button className="bday-btn gold full" onClick={onStartEvent}>
                  <Sparkles size={14} /> BẮT ĐẦU ĐẠI TIỆC SINH NHẬT NGAY
                </button>
              )}
            </div>

            <div className="bday-info-grid">
              <div className="bday-info-row">
                <GraduationCap size={14} className="text-gold" />
                <div>
                  <small>Nhân vật chính</small>
                  <b>{BIRTHDAY_EVENT_INFO.honoree}</b>
                  <span>{BIRTHDAY_EVENT_INFO.profession}</span>
                </div>
              </div>
              <div className="bday-info-row">
                <Heart size={14} style={{ color: '#ef4444' }} />
                <div>
                  <small>Đội bóng yêu thích</small>
                  <b>{BIRTHDAY_EVENT_INFO.hobby}</b>
                  <span>Sân vận động Old Trafford • Quỷ Đỏ</span>
                </div>
              </div>
              <div className="bday-info-row">
                <Award size={14} className="text-gold" />
                <div>
                  <small>Đơn vị tổ chức & Ban Lãnh đạo</small>
                  <b>{BIRTHDAY_EVENT_INFO.organizer}</b>
                  <span>
                    Giám đốc: {BIRTHDAY_EVENT_INFO.director} • Phó GĐ: {BIRTHDAY_EVENT_INFO.deputyDirector}
                  </span>
                </div>
              </div>
            </div>

            <div className="bday-quick-cam-row">
              <button className="bday-mini-btn" onClick={() => onJumpCamera('stage')}>
                Sân khấu 3D
              </button>
              <button className="bday-mini-btn" onClick={() => onJumpCamera('cake')}>
                🎂 Bánh sinh nhật
              </button>
              <button className="bday-mini-btn" onClick={() => onJumpCamera('honorary')}>
                🏆 Bảng vinh danh
              </button>
              <button className="bday-mini-btn" onClick={() => onJumpCamera('mu')}>
                ⚽ Khu vực MU
              </button>
            </div>
          </div>
        )}

        {tab === 'honorary' && (
          <div className="bday-card-stack">
            <div className="bday-certificate-card">
              <div className="cert-kicker">DUY QUANG BANK TRÂN TRỌNG VINH DANH</div>
              <div className="cert-name">THẦY LÊ TRUNG HIẾU</div>
              <div className="cert-badge">
                <Trophy size={14} /> {BIRTHDAY_EVENT_INFO.honoraryTitle}
              </div>
              <div className="cert-org">{BIRTHDAY_EVENT_INFO.profession}</div>
              <div className="cert-date">Ngày vinh danh: {BIRTHDAY_EVENT_INFO.eventDate}</div>
              <div className="cert-sigs">
                <div>
                  <small>Giám đốc</small>
                  <b>Nguyễn Xuân Quang</b>
                </div>
                <div>
                  <small>Phó Giám đốc</small>
                  <b>Phạm Minh Duy</b>
                </div>
              </div>
              <div className="cert-disclaimer">
                * {BIRTHDAY_EVENT_INFO.disclaimer}
              </div>
            </div>

            <button className="bday-btn gold full" onClick={() => onJumpCamera('honorary')}>
              <Award size={14} /> Di chuyển Camera tới Bảng Vinh Danh 3D
            </button>
          </div>
        )}

        {tab === 'mu' && (
          <div className="bday-card-stack">
            <div className="bday-mu-card">
              <div className="mu-crest-tag">⚽ RED DEVILS TRIBUTE • OLD TRAFFORD</div>
              <h4>MANCHESTER UNITED</h4>
              <div className="mu-sub">HAPPY BIRTHDAY THẦY HIẾU! (#29)</div>
              <p>
                Khu vực bất ngờ dành riêng cho người hâm mộ Quỷ Đỏ với mô hình sân vận động Old Trafford 3D thu nhỏ,
                áo đấu kỷ niệm số 29 mang tên <b>THẦY HIẾU</b>, quả bóng xoay 3D và dàn âm thanh cổ vũ sân vận động!
              </p>
              <button className="bday-btn crimson full" onClick={() => onJumpCamera('mu')}>
                ⚽ Zoom Camera tới Khu Manchester United 3D
              </button>
            </div>
          </div>
        )}

        {tab === 'guests' && (
          <div className="bday-guest-list">
            <div className="bday-guest-item honoree">
              <div>
                <b>👑 Thầy Lê Trung Hiếu</b>
                <span>Nhân vật chính • Cổ Đông Danh Dự • ĐH Đại Nam</span>
              </div>
              <button className="bday-mini-btn" onClick={() => onJumpCamera('stage')}>
                Xem
              </button>
            </div>
            <div className="bday-guest-item exec">
              <div>
                <b>⭐ Nguyễn Xuân Quang</b>
                <span>Giám đốc DUY QUANG BANK (Chủ trì)</span>
              </div>
              <button className="bday-mini-btn" onClick={() => onJumpCamera('director')}>
                Xem
              </button>
            </div>
            <div className="bday-guest-item exec">
              <div>
                <b>⭐ Phạm Minh Duy</b>
                <span>Phó Giám đốc DUY QUANG BANK</span>
              </div>
              <button className="bday-mini-btn" onClick={() => onJumpCamera('deputy')}>
                Xem
              </button>
            </div>

            <div className="bday-section-sep">
              <Users size={12} /> 30 Nhân sự AI Chúc Mừng (Nhấn để nghe chúc riêng)
            </div>
            {staffWishes.map((sw, idx) => (
              <div
                key={sw.employeeId}
                className={`bday-guest-item ${activeSpeakerId === sw.employeeId ? 'speaking' : ''}`}
              >
                <div>
                  <b>
                    {idx + 1}. {sw.name}
                  </b>
                  <span>{sw.department}</span>
                </div>
                <button
                  className="bday-mini-btn"
                  onClick={() => onPlaySingleWish && onPlaySingleWish(sw)}
                  title="Nghe nhân viên này chúc mừng thầy Hiếu"
                >
                  <Mic size={11} /> Chúc
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'history' && (
          <div className="bday-card-stack">
            <div className="bday-section-sep">
              <History size={12} /> Lịch sử tổ chức lưu trong SQLite
            </div>
            {eventHistory.length === 0 ? (
              <div className="bday-empty-note">
                Chưa có bản ghi lưu trữ. Hãy chạy hoặc hoàn tất chương trình để hệ thống tự động lưu lịch sử sự kiện vào SQLite!
              </div>
            ) : (
              eventHistory.map((ev) => (
                <div key={ev.id} className="bday-history-item">
                  <div className="bh-top">
                    <b>
                      <CheckCircle2 size={12} style={{ color: '#4ade80' }} /> {ev.event_name}
                    </b>
                    <span>{ev.event_date}</span>
                  </div>
                  <div className="bh-meta">
                    Trạng thái: <b>{ev.status}</b> • {ev.phases_completed}/8 phần • {ev.wishes_count} lời chúc AI
                  </div>
                  <div className="bh-meta">
                    Thổi nến: {ev.candles_blown ? '✅ Đã thổi' : '⏳ Chưa'} • Cắt bánh:{' '}
                    {ev.cake_cut ? '✅ Đã cắt' : '⏳ Chưa'}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
