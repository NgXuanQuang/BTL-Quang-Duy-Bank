import React, { useState, useEffect } from 'react';
import {
  X,
  MessageSquare,
  CheckCircle2,
  CreditCard,
  Receipt,
  Printer,
  ShieldCheck,
  Ticket,
  Sparkles,
  ArrowRight,
  Building2,
  Eye,
  User,
  Globe,
  PlayCircle,
  Volume2,
  VolumeX,
  Music2,
  Landmark,
  Cpu,
} from 'lucide-react';
import { BANK_SERVICES } from '../../shared/bankData';
import voiceEngine from '../services/voiceEngine';
import { exportReceiptPDF } from '../services/exportEngine';

// Format VND cleanly
function formatVnd(num) {
  const n = Number(num) || 0;
  return `${n.toLocaleString('vi-VN')} VNĐ`;
}

// 1. RECEPTIONIST AI DIALOGUE & SERVICE SELECTION MODAL (Steps 5–6)
export function ReceptionDialogueModal({
  open,
  selectedServiceId,
  onSelectService,
  onClose,
}) {
  const [chatLog, setChatLog] = useState([
    {
      from: 'ai',
      name: 'Nguyễn Văn Đức (Lễ tân AI)',
      text: 'Kính chào Quý khách đến với DUY QUANG BANK! Em có thể hỗ trợ anh/chị chọn dịch vụ nào hôm nay ạ?',
    },
  ]);
  const [customInput, setCustomInput] = useState('');

  if (!open) return null;

  const askQuick = (question, answer) => {
    voiceEngine.playInteractPop();
    setChatLog((prev) => [
      ...prev,
      { from: 'user', name: 'Quý khách', text: question },
      { from: 'ai', name: 'Nguyễn Văn Đức (Lễ tân AI)', text: answer },
    ]);
    voiceEngine.speak({
      speaker: 'Nguyễn Văn Đức',
      role: 'Trưởng nhóm Lễ tân • DUY QUANG BANK',
      employeeId: 'emp-01',
      text: answer,
      pitch: 1.02,
      rate: 1.02,
      accent: '#f5d061',
      priority: true,
    });
  };

  const handleCustomSend = (e) => {
    e.preventDefault();
    const q = customInput.trim();
    if (!q) return;
    setCustomInput('');
    const lower = q.toLowerCase();
    let reply =
      'Dạ, Quý khách vui lòng chọn dịch vụ bên dưới, sau đó di chuyển sang Máy lấy số thứ tự bên trái quầy lễ tân để nhận phiếu ạ!';
    if (lower.includes('lãi suất') || lower.includes('tiết kiệm')) {
      reply =
        'Lãi suất tiết kiệm mô phỏng tại DUY QUANG BANK hiện lên tới 6,8%/năm cho kỳ hạn 12 tháng. Anh/chị chọn "Gửi tiết kiệm mô phỏng" bên dưới để giao dịch ngay ạ!';
    } else if (lower.includes('mở tài khoản') || lower.includes('thẻ')) {
      reply =
        'Mở tài khoản và phát hành Thẻ Đen VIP mô phỏng hoàn toàn miễn phí chỉ trong 2 phút. Anh/chị hãy chọn "Mở tài khoản mô phỏng" nhé!';
    } else if (lower.includes('chuyển tiền') || lower.includes('rút tiền')) {
      reply =
        'Quầy giao dịch thông minh của chúng tôi hỗ trợ chuyển tiền 24/7 và rút tiền sinh trắc học mô phỏng ngay lập tức. Mời anh/chị chọn dịch vụ bên dưới!';
    } else if (lower.includes('giám đốc') || lower.includes('lãnh đạo')) {
      reply =
        'Phòng Giám đốc Nguyễn Xuân Quang và Phó Giám đốc Phạm Minh Duy nằm ở Khu vực Ban Lãnh đạo phía cuối đại sảnh. Anh/chị có thể đi thẳng hành lang trung tâm lên tham quan ạ!';
    }
    askQuick(q, reply);
  };

  return (
    <div className="sim-modal-backdrop" onClick={onClose}>
      <div className="sim-modal glass-card" onClick={(e) => e.stopPropagation()}>
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-tag">BƯỚC 5–6 • HỘI THOẠI LỄ TÂN AI</div>
            <h3>Quầy Lễ Tân – Nguyễn Văn Đức</h3>
          </div>
          <button className="icon-circle" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="ai-chat-box">
          {chatLog.map((m, idx) => (
            <div key={idx} className={`ai-chat-msg ${m.from}`}>
              <div className="ai-chat-sender">{m.name}</div>
              <div>{m.text}</div>
            </div>
          ))}
        </div>

        <div className="quick-qa-chips">
          <button
            onClick={() =>
              askQuick(
                'Thủ tục mở tài khoản thế nào?',
                'Dạ rất nhanh ạ! Anh/chị chỉ cần chọn Mở tài khoản mô phỏng, lấy số thứ tự và cung cấp thông tin giả lập tại Quầy giao dịch.'
              )
            }
          >
            Thủ tục mở tài khoản?
          </button>
          <button
            onClick={() =>
              askQuick(
                'Lãi suất gửi tiết kiệm bao nhiêu?',
                'Hiện DUY QUANG BANK áp dụng lãi suất mô phỏng ưu đãi 6,8%/năm cho kỳ hạn 12 tháng và 7,2%/năm cho gói VIP.'
              )
            }
          >
            Lãi suất tiết kiệm?
          </button>
          <button
            onClick={() =>
              askQuick(
                'Quầy giao dịch ở đâu?',
                'Quầy giao dịch nằm ngay phía trước hành lang trung tâm sau khi anh/chị lấy số thứ tự ở máy bên trái và chờ gọi lượt ạ!'
              )
            }
          >
            Hướng dẫn đường đi?
          </button>
        </div>

        <form className="ai-chat-input-row" onSubmit={handleCustomSend}>
          <input
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Nhập câu hỏi trò chuyện với Lễ tân AI..."
          />
          <button type="submit" className="btn-secondary">
            Gửi
          </button>
        </form>

        <div className="sim-modal-section-title">Chọn dịch vụ cần thực hiện (Bước 6):</div>
        <div className="service-pick-grid">
          {BANK_SERVICES.map((svc) => (
            <button
              key={svc.id}
              className={`service-pick-card ${selectedServiceId === svc.id ? 'active' : ''}`}
              onClick={() => onSelectService(svc)}
            >
              <div className="svc-pick-name">{svc.name}</div>
              <div className="svc-pick-amt">{svc.amountLabel}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// 2. SMART QUEUE TICKET KIOSK MODAL (Steps 7–8)
export function QueueKioskModal({
  open,
  selectedService,
  ticketNumber,
  onIssueTicket,
  onClose,
}) {
  if (!open) return null;
  const svc = selectedService || BANK_SERVICES[0];

  return (
    <div className="sim-modal-backdrop" onClick={onClose}>
      <div className="sim-modal glass-card compact" onClick={(e) => e.stopPropagation()}>
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-tag">BƯỚC 7–8 • MÁY LẤY SỐ THỨ TỰ AI</div>
            <h3>Smart Queue Kiosk – DUY QUANG BANK</h3>
          </div>
          <button className="icon-circle" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="kiosk-display">
          <div className="kiosk-svc-label">Dịch vụ đã chọn:</div>
          <div className="kiosk-svc-name">{svc.name}</div>

          {ticketNumber ? (
            <div className="printed-ticket">
              <div className="ticket-top">DUY QUANG BANK • PHIẾU THỨ TỰ</div>
              <div className="ticket-big-num">{ticketNumber}</div>
              <div className="ticket-meta">
                <span>Quầy phục vụ: Quầy 01 – Dư Quốc Việt</span>
                <span>Trạng thái: Vui lòng ngồi tại Khu vực chờ</span>
              </div>
            </div>
          ) : (
            <div className="kiosk-placeholder">
              <Ticket size={40} className="text-gold" />
              <p>Chạm nút bên dưới để phát hành số thứ tự điện tử</p>
            </div>
          )}
        </div>

        <div className="sim-modal-footer">
          {!ticketNumber ? (
            <button className="btn-gold full-btn" onClick={() => onIssueTicket(svc)}>
              <Ticket size={16} /> Lấy Số Thứ Tự Ngay
            </button>
          ) : (
            <button className="btn-primary full-btn" onClick={onClose}>
              <ArrowRight size={16} /> Di chuyển sang Khu vực chờ (Bước 8)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// 3. PROFESSIONAL TRANSACTION & AI TELLER MODAL (Steps 10–14 — FULL SECTION 6 SPEC!)
export function TellerTransactionModal({
  open,
  initialService,
  ticketNumber,
  tellerEmployee,
  onSubmitTransaction,
  onClose,
}) {
  const [phase, setPhase] = useState('form'); // 'form' | 'processing' | 'done'
  const [customerName, setCustomerName] = useState('Nguyễn Minh Anh');
  const [customerIdCard, setCustomerIdCard] = useState('001098008899 (Mô phỏng)');
  const [customerPhone, setCustomerPhone] = useState('0909 888 999');
  const [serviceId, setServiceId] = useState(initialService?.id || 'transfer');
  const [amount, setAmount] = useState('50000000');
  const [targetAccount, setTargetAccount] = useState('DQB-8888-6868-9999');
  const [targetName, setTargetName] = useState('Trần Gia Bảo (Tài khoản mô phỏng)');
  const [termMonths, setTermMonths] = useState('12 tháng (6.8%/năm)');
  const [note, setNote] = useState('Giao dịch ngân hàng thông minh 3D mô phỏng');
  const [progress, setProgress] = useState(0);
  const [stageText, setStageText] = useState('');
  const [completedReceipt, setCompletedReceipt] = useState(null);
  const [tellerReply, setTellerReply] = useState(
    'Xin chào Quý khách! Em là giao dịch viên AI của DUY QUANG BANK. Anh/chị vui lòng kiểm tra và điền thông tin giao dịch mô phỏng bên dưới ạ!'
  );

  useEffect(() => {
    if (open) {
      setPhase('form');
      setProgress(0);
      setCompletedReceipt(null);
      if (initialService?.id) setServiceId(initialService.id);
    }
  }, [open, initialService]);

  if (!open) return null;

  const activeService = BANK_SERVICES.find((s) => s.id === serviceId) || BANK_SERVICES[0];
  const tellerName = tellerEmployee?.name || 'Dư Quốc Việt';
  const tellerRole = tellerEmployee?.title || 'Chuyên viên Giao dịch';

  const handleConfirm = async (e) => {
    e.preventDefault();
    voiceEngine.playInteractPop();
    setPhase('processing');
    setProgress(15);
    setStageText('1/4 • Xác thực thông tin khách hàng giả lập...');

    const stages = [
      { p: 38, txt: '2/4 • Kiểm tra định danh sinh trắc học & hạn mức mô phỏng...' },
      { p: 72, txt: '3/4 • Nhân viên AI thực hiện hạch toán trên sổ cái mô phỏng...' },
      { p: 94, txt: '4/4 • Phát hành mã giao dịch & Hóa đơn điện tử...' },
    ];

    voiceEngine.speak({
      speaker: tellerName,
      role: `${tellerRole} • DUY QUANG BANK`,
      employeeId: tellerEmployee?.id || 'emp-02',
      text: `Em đã tiếp nhận yêu cầu ${activeService.name} của Quý khách ${customerName}. Hệ thống AI đang xử lý dữ liệu mô phỏng trong giây lát ạ.`,
      pitch: tellerEmployee?.voicePitch || 0.96,
      rate: 1.02,
      accent: '#38bdf8',
      priority: true,
    });

    for (const st of stages) {
      await new Promise((r) => setTimeout(r, 750));
      setProgress(st.p);
      setStageText(st.txt);
    }

    const txCode = `DQB-SIM-${Date.now().toString().slice(-6)}`;
    const amountLabel =
      serviceId === 'open-account'
        ? '0 VNĐ (Tài khoản VIP DQ-998866 – Miễn phí)'
        : serviceId === 'advisory'
        ? `Gói Tư vấn Tài chính AI • Dự kiến ${formatVnd(amount)}`
        : serviceId === 'savings'
        ? `${formatVnd(amount)} • Kỳ hạn ${termMonths}`
        : formatVnd(amount);

    const receipt = {
      receiptCode: txCode,
      customerName: customerName.trim() || 'Khách hàng mô phỏng',
      customerIdCard,
      customerPhone,
      serviceName: activeService.name,
      serviceId: activeService.id,
      amountLabel,
      targetAccount: serviceId === 'transfer' ? `${targetAccount} (${targetName})` : 'Tài khoản DUY QUANG BANK (Giả lập)',
      note,
      ticketNumber: ticketNumber || 'A-101',
      staffName: tellerName,
      createdAt: new Date().toLocaleString('vi-VN'),
      status: 'HOÀN TẤT (DỮ LIỆU MÔ PHỎNG)',
    };

    setProgress(100);
    setStageText('Hoàn tất giao dịch mô phỏng!');
    setCompletedReceipt(receipt);
    setPhase('done');
    voiceEngine.playSuccessFanfare();

    if (onSubmitTransaction) {
      await onSubmitTransaction(receipt);
    }

    voiceEngine.speak({
      speaker: tellerName,
      role: `${tellerRole} • DUY QUANG BANK`,
      employeeId: tellerEmployee?.id || 'emp-02',
      text: `Giao dịch ${activeService.name} đã hoàn tất thành công! Mã giao dịch mô phỏng là ${txCode}. Mời Quý khách nhận hóa đơn điện tử trên màn hình. Cảm ơn Quý khách đã sử dụng dịch vụ DUY QUANG BANK!`,
      pitch: tellerEmployee?.voicePitch || 0.96,
      rate: 1.0,
      accent: '#22c55e',
      priority: true,
    });
  };

  return (
    <div className="sim-modal-backdrop" onClick={phase === 'processing' ? undefined : onClose}>
      <div className="sim-modal glass-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-tag">
              QUẦY GIAO DỊCH THÔNG MINH • {ticketNumber ? `SỐ ${ticketNumber}` : 'PHỤC VỤ TRỰC TIẾP'}
            </div>
            <h3>
              {tellerName} — {tellerRole}
            </h3>
          </div>
          {phase !== 'processing' && (
            <button className="icon-circle" onClick={onClose}>
              <X size={16} />
            </button>
          )}
        </div>

        <div className="sim-safety-banner">
          <ShieldCheck size={15} />
          <span>
            HỆ THỐNG MÔ PHỎNG 3D AN TOÀN — Toàn bộ số dư, tài khoản và giao dịch đều là dữ liệu giả lập, không kết nối ngân hàng hay tiền thật.
          </span>
        </div>

        {phase === 'form' && (
          <form className="tx-form" onSubmit={handleConfirm}>
            <div className="teller-bubble">
              <MessageSquare size={15} className="text-gold" />
              <span>“{tellerReply}”</span>
              <button
                type="button"
                className="btn-xs btn-secondary"
                onClick={() => {
                  const msg = `Dạ, với dịch vụ ${activeService.name}, hệ thống AI của DUY QUANG BANK xử lý tức thì và xuất hóa đơn điện tử ngay sau khi anh/chị nhấn Xác nhận ạ!`;
                  setTellerReply(msg);
                  voiceEngine.speak({
                    speaker: tellerName,
                    role: tellerRole,
                    employeeId: tellerEmployee?.id || 'emp-02',
                    text: msg,
                    accent: '#38bdf8',
                    priority: true,
                  });
                }}
              >
                Hỏi AI
              </button>
            </div>

            <div className="tx-grid">
              <label>
                <span>Họ tên khách hàng (Giả lập)</span>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </label>
              <label>
                <span>Số định danh / CCCD giả lập</span>
                <input
                  value={customerIdCard}
                  onChange={(e) => setCustomerIdCard(e.target.value)}
                />
              </label>
              <label>
                <span>Số điện thoại liên hệ</span>
                <input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </label>
              <label>
                <span>Loại dịch vụ ngân hàng</span>
                <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                  {BANK_SERVICES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>

              {serviceId !== 'open-account' && (
                <label>
                  <span>Số tiền giao dịch mô phỏng (VNĐ)</span>
                  <input
                    type="number"
                    min="10000"
                    step="10000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </label>
              )}

              {serviceId === 'transfer' && (
                <>
                  <label>
                    <span>Số tài khoản thụ hưởng (Giả lập)</span>
                    <input
                      value={targetAccount}
                      onChange={(e) => setTargetAccount(e.target.value)}
                    />
                  </label>
                  <label>
                    <span>Tên người nhận (Giả lập)</span>
                    <input
                      value={targetName}
                      onChange={(e) => setTargetName(e.target.value)}
                    />
                  </label>
                </>
              )}

              {serviceId === 'savings' && (
                <label>
                  <span>Kỳ hạn tiết kiệm mô phỏng</span>
                  <select value={termMonths} onChange={(e) => setTermMonths(e.target.value)}>
                    <option>6 tháng (5.8%/năm)</option>
                    <option>12 tháng (6.8%/năm)</option>
                    <option>24 tháng (7.2%/năm - VIP)</option>
                  </select>
                </label>
              )}

              <label className="span-2">
                <span>Nội dung / Ghi chú giao dịch</span>
                <input value={note} onChange={(e) => setNote(e.target.value)} />
              </label>
            </div>

            <div className="sim-modal-footer">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Đóng
              </button>
              <button type="submit" className="btn-gold">
                <CheckCircle2 size={16} /> Xác nhận Giao dịch Mô phỏng
              </button>
            </div>
          </form>
        )}

        {phase === 'processing' && (
          <div className="tx-processing-box">
            <div className="tx-spinner" />
            <h4>Nhân viên AI đang xử lý dữ liệu mô phỏng...</h4>
            <p>{stageText}</p>
            <div className="tx-progress-track">
              <div style={{ width: `${progress}%` }} />
            </div>
            <div className="tx-progress-pct">{progress}%</div>
          </div>
        )}

        {phase === 'done' && completedReceipt && (
          <div className="e-receipt-card">
            <div className="e-receipt-banner">
              <CheckCircle2 size={24} />
              <div>
                <h4>GIAO DỊCH MÔ PHỎNG THÀNH CÔNG</h4>
                <span>Mã giao dịch: {completedReceipt.receiptCode}</span>
              </div>
            </div>

            <div className="e-receipt-rows">
              <div><span>Ngân hàng:</span><strong>DUY QUANG BANK – AI Smart Banking</strong></div>
              <div><span>Khách hàng:</span><strong>{completedReceipt.customerName}</strong></div>
              <div><span>Dịch vụ:</span><strong>{completedReceipt.serviceName}</strong></div>
              <div><span>Giá trị / Gói:</span><strong className="text-gold">{completedReceipt.amountLabel}</strong></div>
              <div><span>Tài khoản liên quan:</span><strong>{completedReceipt.targetAccount}</strong></div>
              <div><span>Giao dịch viên AI:</span><strong>{completedReceipt.staffName}</strong></div>
              <div><span>Thời gian:</span><strong>{completedReceipt.createdAt}</strong></div>
              <div><span>Ghi chú:</span><strong>{completedReceipt.note}</strong></div>
            </div>

            <div className="sim-modal-footer">
              <button
                className="btn-secondary"
                onClick={() => exportReceiptPDF(completedReceipt)}
              >
                <Printer size={15} /> Xuất Hóa đơn PDF
              </button>
              <button className="btn-gold" onClick={onClose}>
                <ArrowRight size={15} /> Nhận Hóa đơn & Rời Quầy (Bước 15)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// 4. SMART ATM SIMULATOR MODAL
export function AtmSimulatorModal({ open, onCompleteAtmReceipt, onClose }) {
  const [balance, setBalance] = useState(185500000);
  const [statusMsg, setStatusMsg] = useState('Chào mừng Quý khách đến Máy ATM 24/7 DUY QUANG BANK (Mô phỏng)');
  const [lastReceipt, setLastReceipt] = useState(null);

  if (!open) return null;

  const doWithdraw = (amt) => {
    voiceEngine.playAtmBeep();
    if (amt > balance) {
      setStatusMsg('Số dư mô phỏng không đủ!');
      return;
    }
    const nextBal = balance - amt;
    setBalance(nextBal);
    const receipt = {
      receiptCode: `DQB-ATM-${Date.now().toString().slice(-6)}`,
      customerName: 'Khách hàng ATM (Giả lập)',
      serviceName: 'Rút tiền ATM 24/7 mô phỏng',
      amountLabel: formatVnd(amt),
      staffName: 'Hệ thống ATM Thông minh AI',
      createdAt: new Date().toLocaleString('vi-VN'),
      note: `Số dư mô phỏng còn lại: ${formatVnd(nextBal)}`,
    };
    setLastReceipt(receipt);
    setStatusMsg(`Đã rút thành công ${formatVnd(amt)} (dữ liệu mô phỏng)!`);
    voiceEngine.playSuccessFanfare();
    voiceEngine.speak({
      speaker: 'Máy ATM Thông minh DUY QUANG BANK',
      role: 'Khu ATM 24/7',
      text: `Quý khách đã rút mô phỏng ${amt.toLocaleString('vi-VN')} đồng thành công. Vui lòng nhận tiền giả lập và hóa đơn điện tử!`,
      accent: '#22d3ee',
      priority: true,
    });
    onCompleteAtmReceipt && onCompleteAtmReceipt(receipt);
  };

  return (
    <div className="sim-modal-backdrop" onClick={onClose}>
      <div className="sim-modal glass-card compact" onClick={(e) => e.stopPropagation()}>
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-tag">MÁY ATM THÔNG MINH 24/7 • GIẢ LẬP</div>
            <h3>DUY QUANG SMART ATM</h3>
          </div>
          <button className="icon-circle" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="atm-screen">
          <div className="atm-balance-label">Số dư tài khoản mô phỏng</div>
          <div className="atm-balance-val">{formatVnd(balance)}</div>
          <div className="atm-status-line">{statusMsg}</div>

          <div className="atm-btn-grid">
            {[2000000, 5000000, 10000000, 20000000].map((v) => (
              <button key={v} className="btn-primary" onClick={() => doWithdraw(v)}>
                <CreditCard size={14} /> Rút {formatVnd(v)}
              </button>
            ))}
          </div>

          {lastReceipt && (
            <div className="atm-mini-receipt">
              <span>Biên lai: <b>{lastReceipt.receiptCode}</b> ({lastReceipt.amountLabel})</span>
              <button className="btn-xs btn-gold" onClick={() => exportReceiptPDF(lastReceipt)}>
                PDF
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 5. TOUCHSCREEN EXCHANGE & INTEREST RATE MODAL
export function TouchscreenInfoModal({ open, onSelectServiceFromKiosk, onClose }) {
  if (!open) return null;
  const rates = [
    { pair: 'USD / VND', buy: '25.180', sell: '25.450' },
    { pair: 'EUR / VND', buy: '27.320', sell: '28.110' },
    { pair: 'AED / VND (Dubai)', buy: '6.840', sell: '7.010' },
    { pair: 'GBP / VND', buy: '31.940', sell: '32.780' },
  ];
  return (
    <div className="sim-modal-backdrop" onClick={onClose}>
      <div className="sim-modal glass-card compact" onClick={(e) => e.stopPropagation()}>
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-tag">MÀN HÌNH CẢM ỨNG ĐẠI SẢNH</div>
            <h3>Tỷ Giá Ngoại Tệ & Lãi Suất Mô Phỏng</h3>
          </div>
          <button className="icon-circle" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <table className="rate-table">
          <thead>
            <tr>
              <th>Ngoại tệ</th>
              <th>Mua vào</th>
              <th>Bán ra</th>
            </tr>
          </thead>
          <tbody>
            {rates.map((r) => (
              <tr key={r.pair}>
                <td><b>{r.pair}</b></td>
                <td>{r.buy}</td>
                <td className="text-gold">{r.sell}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="rate-interest-strip">
          <span>Tiết kiệm 6T: <b>5.8%/năm</b></span>
          <span>12T: <b>6.8%/năm</b></span>
          <span>VIP 24T: <b>7.2%/năm</b></span>
        </div>

        <div className="sim-modal-footer">
          <button
            className="btn-gold full-btn"
            onClick={() => {
              onSelectServiceFromKiosk && onSelectServiceFromKiosk(BANK_SERVICES[1]);
              onClose();
            }}
          >
            <Sparkles size={15} /> Đăng ký Gửi Tiết Kiệm Ngay
          </button>
        </div>
      </div>
    </div>
  );
}

// 6. SAVED E-RECEIPTS HISTORY MODAL
export function SavedReceiptsModal({ open, receipts = [], onClose }) {
  if (!open) return null;
  return (
    <div className="sim-modal-backdrop" onClick={onClose}>
      <div className="sim-modal glass-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-tag">KHO HÓA ĐƠN ĐIỆN TỬ MÔ PHỎNG</div>
            <h3>Xem Lại Hóa Đơn Giao Dịch ({receipts.length})</h3>
          </div>
          <button className="icon-circle" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {receipts.length === 0 ? (
          <div className="empty-receipt-state">
            <Receipt size={34} className="text-gold" />
            <p>Chưa có hóa đơn nào. Hãy thực hiện giao dịch tại Quầy giao dịch hoặc ATM!</p>
          </div>
        ) : (
          <div className="saved-receipts-list">
            {receipts.map((r, i) => (
              <div key={r.receiptCode || i} className="saved-receipt-item">
                <div>
                  <div className="sr-code">{r.receiptCode} • {r.serviceName}</div>
                  <div className="sr-meta">
                    {r.customerName} — <b className="text-gold">{r.amountLabel}</b> — {r.staffName}
                  </div>
                  <div className="sr-time">{r.createdAt}</div>
                </div>
                <button className="btn-secondary btn-xs" onClick={() => exportReceiptPDF(r)}>
                  <Printer size={13} /> PDF
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// 7. STAFF / EXECUTIVE INTERACTION MODAL ([E] near Director / Deputy / Accounting / Elevator)
export function StaffQuickChatModal({ open, employee, onAssignTask, onClose }) {
  if (!open || !employee) return null;
  return (
    <div className="sim-modal-backdrop" onClick={onClose}>
      <div className="sim-modal glass-card compact" onClick={(e) => e.stopPropagation()}>
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-tag">NHÂN SỰ AI • {employee.department}</div>
            <h3>{employee.name} — {employee.title}</h3>
          </div>
          <button className="icon-circle" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="staff-interact-card">
          <div className="si-row"><span>Trạng thái:</span><strong className="text-emerald">{employee.status}</strong></div>
          <div className="si-row"><span>Kỹ năng chuyên môn:</span><strong>{employee.skills}</strong></div>
          <div className="si-row"><span>Hiệu suất KPI:</span><strong className="text-gold">{employee.performance}%</strong></div>
          <p className="si-bio">“{employee.bio}”</p>
        </div>

        <div className="sim-modal-footer">
          <button
            className="btn-secondary"
            onClick={() => {
              voiceEngine.speak({
                speaker: employee.name,
                role: `${employee.title} – ${employee.department}`,
                employeeId: employee.id,
                text: `Xin chào! Tôi là ${employee.name}, ${employee.title} tại ${employee.department}. Hiện trạng thái của tôi là ${employee.status} với hiệu suất ${employee.performance} phần trăm. Rất hân hạnh được đồng hành cùng bạn!`,
                pitch: employee.voicePitch || 0.96,
                rate: employee.voiceRate || 1.0,
                accent: '#f5d061',
                priority: true,
              });
            }}
          >
            <Volume2 size={14} /> Nghe giới thiệu AI
          </button>
          {!employee.isExecutive && onAssignTask && (
            <button
              className="btn-gold"
              onClick={() => {
                onAssignTask(employee);
                onClose();
              }}
            >
              Giao nhiệm vụ ngay
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// 8. ESC QUICK MENU OVERLAY FOR FIRST/THIRD PERSON MODE
export function EscQuickMenuModal({
  open,
  cameraMode,
  voiceEnabled,
  sfxEnabled,
  onResume,
  onSwitchMode,
  onOpenSimCenter,
  onOpenReceipts,
  onOpenBirthdayEvent,
  onToggleVoice,
  onToggleSfx,
}) {
  if (!open) return null;
  return (
    <div className="sim-modal-backdrop" onClick={onResume}>
      <div className="sim-modal glass-card compact esc-menu" onClick={(e) => e.stopPropagation()}>
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-tag">DUY QUANG BANK 3D • MENU NHANH (ESC)</div>
            <h3>Điều Khiển Nhập Vai & Mô Phỏng</h3>
          </div>
          <button className="icon-circle" onClick={onResume}>
            <X size={16} />
          </button>
        </div>

        <div className="esc-btn-stack">
          <button className="btn-gold" onClick={onResume}>
            <PlayCircle size={16} /> Tiếp tục khám phá ({cameraMode === 'fp' ? 'First Person' : 'Third Person'})
          </button>
          <button
            className="bday-btn crimson full"
            onClick={() => {
              onResume();
              onOpenBirthdayEvent && onOpenBirthdayEvent();
            }}
          >
            🎂 TỔ CHỨC SINH NHẬT THẦY LÊ TRUNG HIẾU (29/12/2026)
          </button>
          <button
            className="btn-primary"
            onClick={() => {
              onSwitchMode(cameraMode === 'fp' ? 'tp' : 'fp');
              onResume();
            }}
          >
            {cameraMode === 'fp' ? <User size={16} /> : <Eye size={16} />}
            Chuyển sang {cameraMode === 'fp' ? 'Góc nhìn Thứ ba (Third Person)' : 'Góc nhìn Thứ nhất (First Person)'}
          </button>
          <button
            className="btn-secondary"
            onClick={() => {
              onOpenSimCenter();
              onResume();
            }}
          >
            <Cpu size={16} /> Mở Simulation Center (14 Kịch bản)
          </button>
          <button
            className="btn-secondary"
            onClick={() => {
              onOpenReceipts();
              onResume();
            }}
          >
            <Receipt size={16} /> Xem lại Hóa đơn Điện tử
          </button>
          <div className="esc-audio-row">
            <button className={`btn-secondary ${voiceEnabled ? 'active-chip' : ''}`} onClick={onToggleVoice}>
              {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />} Giọng AI: {voiceEnabled ? 'BẬT' : 'TẮT'}
            </button>
            <button className={`btn-secondary ${sfxEnabled ? 'active-chip' : ''}`} onClick={onToggleSfx}>
              <Music2 size={15} /> Âm thanh SFX: {sfxEnabled ? 'BẬT' : 'TẮT'}
            </button>
          </div>
          <button
            className="btn-secondary"
            onClick={() => {
              onSwitchMode('overview');
              onResume();
            }}
          >
            <Globe size={16} /> Trở về Camera Toàn cảnh Ngân hàng
          </button>
        </div>
      </div>
    </div>
  );
}

// 9. VIP ELEVATOR MODAL
export function ElevatorModal({ open, onSelectDestination, onClose }) {
  if (!open) return null;
  return (
    <div className="sim-modal-backdrop" onClick={onClose}>
      <div className="sim-modal glass-card compact" onClick={(e) => e.stopPropagation()}>
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-tag">THANG MÁY KÍNH VIP • DUY QUANG TOWER</div>
            <h3>Chọn Điểm Đến Quan Sát</h3>
          </div>
          <button className="icon-circle" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="esc-btn-stack">
          <button className="btn-gold" onClick={() => onSelectDestination('rooftop')}>
            <Building2 size={16} /> Lên Sân Thượng Helipad (Toàn cảnh Tòa nhà)
          </button>
          <button className="btn-primary" onClick={() => onSelectDestination('boardroom')}>
            <Landmark size={16} /> Tham quan Khu Ban Lãnh đạo & Phòng Họp
          </button>
          <button className="btn-secondary" onClick={() => onSelectDestination('lobby')}>
            <ArrowRight size={16} /> Về Đại Sảnh Lễ Tân
          </button>
        </div>
      </div>
    </div>
  );
}
