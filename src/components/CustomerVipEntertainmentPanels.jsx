import React, { useState } from 'react';
import {
  UserCheck,
  Play,
  FileDown,
  Car,
  Music,
  Pause,
  SkipForward,
  SkipBack,
  Sparkles,
  Volume2,
  VolumeX,
  Sun,
  Sunset,
  Moon,
  RotateCcw,
  Shield,
  Sliders,
  MapPin,
} from 'lucide-react';
import { BANK_SERVICES, VIP_FLEET } from '../../shared/bankData';
import { MUSIC_TRACKS } from '../services/musicEngine';
import { exportReceiptPDF } from '../services/exportEngine';
import { ExtendedCrmTabs, FleetMaintenanceSection } from './ExtendedHrAndCrmSubpanels';

export function CustomerSimulationPanel({
  customerSims,
  activeCustomerSim,
  initialSubTab,
  crmCustomers = [],
  crmAppointments = [],
  crmComplaints = [],
  crmSurveys = [],
  onStartCustomerSim,
  onCreateCustomer,
  onCreateAppointment,
  onCreateComplaint,
  onResolveComplaint,
  onCreateSurvey,
}) {
  const [custTab, setCustTab] = useState(initialSubTab || 'sim3d');
  React.useEffect(() => {
    if (initialSubTab) setCustTab(initialSubTab);
  }, [initialSubTab]);
  const [customerName, setCustomerName] = useState('Nguyễn Hoàng Minh Khôi');
  const [serviceId, setServiceId] = useState(BANK_SERVICES[1].id);
  const [customAmount, setCustomAmount] = useState('');

  const steps = [
    'Khách xuất hiện trước quảng trường',
    'Đi vào cổng chính DUY QUANG BANK',
    'Lễ tân Nguyễn Văn Đức chào đón AI',
    'Chọn dịch vụ mô phỏng tại sảnh',
    'Hướng dẫn di chuyển đến quầy',
    'Nhân viên giao dịch tiếp nhận',
    'Xử lý hồ sơ & xác thực mô phỏng',
    'Hoàn tất giao dịch thành công',
    'In hóa đơn mô phỏng (giả lập)',
    'Khách nhận hóa đơn và rời ngân hàng',
  ];

  return (
    <div className="panel-body">
      <div className="filter-pills">
        {[
          { id: 'sim3d', label: 'Mô phỏng 3D' },
          { id: 'crm', label: `CRM & VIP (${crmCustomers.length})` },
          { id: 'appointments', label: 'Lịch tư vấn' },
          { id: 'complaints', label: 'Khiếu nại' },
          { id: 'surveys', label: 'Khảo sát' },
        ].map((t) => (
          <button key={t.id} className={custTab === t.id ? 'active' : ''} onClick={() => setCustTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {custTab !== 'sim3d' ? (
        <ExtendedCrmTabs
          subTab={custTab}
          crmCustomers={crmCustomers}
          crmAppointments={crmAppointments}
          crmComplaints={crmComplaints}
          crmSurveys={crmSurveys}
          onCreateCustomer={onCreateCustomer}
          onCreateAppointment={onCreateAppointment}
          onCreateComplaint={onCreateComplaint}
          onResolveComplaint={onResolveComplaint}
          onCreateSurvey={onCreateSurvey}
        />
      ) : (
        <>
          <div className="form-card">
        <div className="section-title">
          <UserCheck size={15} /> Mô phỏng Khách hàng 3D (Quy trình 10 bước)
        </div>
        <div className="sim-disclaimer">
          Toàn bộ giao dịch chỉ sử dụng dữ liệu giả lập mô phỏng 3D, không kết nối tài khoản hay giao dịch tiền thật.
        </div>

        <label className="field-label">Tên khách hàng mô phỏng</label>
        <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} />

        <label className="field-label">Chọn loại dịch vụ ngân hàng</label>
        <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
          {BANK_SERVICES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <label className="field-label">Giá trị / Ghi chú mô phỏng (tùy chọn)</label>
        <input
          placeholder="Để trống để dùng giá trị mẫu của dịch vụ"
          value={customAmount}
          onChange={(e) => setCustomAmount(e.target.value)}
        />

        <button
          className="btn-gold full"
          disabled={Boolean(activeCustomerSim)}
          onClick={() =>
            onStartCustomerSim({
              customerName: customerName.trim() || 'Khách hàng DUY QUANG BANK',
              serviceId,
              customAmount: customAmount.trim() || undefined,
            })
          }
        >
          <Play size={15} /> {activeCustomerSim ? 'Đang chạy mô phỏng 3D...' : 'Bắt đầu Mô phỏng Khách hàng 3D'}
        </button>
      </div>

      {activeCustomerSim && (
        <div className="live-meeting-box">
          <div className="live-badge">
            TIẾN TRÌNH KHÁCH HÀNG 3D – BƯỚC {activeCustomerSim.stepIndex + 1}/10
          </div>
          <div className="step-tracker">
            {steps.map((st, idx) => (
              <div
                key={idx}
                className={`step-row ${
                  idx < activeCustomerSim.stepIndex
                    ? 'done'
                    : idx === activeCustomerSim.stepIndex
                    ? 'current'
                    : ''
                }`}
              >
                <span>{idx + 1}.</span> {st}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="section-block">
        <div className="section-title">Lịch sử Giao dịch & Hóa đơn Mô phỏng ({customerSims.length})</div>
        <div className="saved-list">
          {customerSims.map((s) => (
            <div key={s.id} className="saved-item">
              <div>
                <strong>
                  {s.receipt_code} – {s.customer_name}
                </strong>
                <div className="muted-sm">
                  {s.service_name} • {s.amount_label}
                </div>
                <div className="muted-sm">
                  Xử lý: {s.handled_by} ({s.room_name})
                </div>
              </div>
              <button className="btn-xs gold" onClick={() => exportReceiptPDF(s)}>
                <FileDown size={12} /> Hóa đơn PDF
              </button>
            </div>
          ))}
        </div>
      </div>
        </>
      )}
    </div>
  );
}

export function VipShuttlePanel({
  vipBookings,
  activeVipRide,
  fleetMaintenance = [],
  onDispatchVipCar,
  onFlyToParking,
  onCreateMaintenance,
  onCompleteMaintenance,
}) {
  const [vipTab, setVipTab] = useState('dispatch');
  const [customerName, setCustomerName] = useState('Doanh nhân Phạm Gia Bảo');
  const [customerTier, setCustomerTier] = useState('VIP Black Diamond');
  const [pickupLocation, setPickupLocation] = useState('Khách sạn 5 sao Burj Royal Hotel');
  const [vehicleId, setVehicleId] = useState(VIP_FLEET[0].id);

  const pickupPoints = [
    'Khách sạn 5 sao Burj Royal Hotel',
    'Trung tâm Thương mại Grand Mall',
    'Khu giải trí & Biểu diễn Dubai',
    'Công viên & Hồ nước Trung tâm',
  ];

  return (
    <div className="panel-body">
      <div className="filter-pills">
        <button className={vipTab === 'dispatch' ? 'active' : ''} onClick={() => setVipTab('dispatch')}>
          Đặt & Điều xe 3D
        </button>
        <button className={vipTab === 'maintenance' ? 'active' : ''} onClick={() => setVipTab('maintenance')}>
          Lịch bảo dưỡng ({fleetMaintenance.length})
        </button>
      </div>

      {vipTab === 'maintenance' ? (
        <FleetMaintenanceSection
          fleetMaintenance={fleetMaintenance}
          onCreateMaintenance={onCreateMaintenance}
          onCompleteMaintenance={onCompleteMaintenance}
        />
      ) : (
        <>
          <div className="form-card gold-outline">
        <div className="section-title">
          <Car size={15} /> Dịch vụ Xe Sang Đưa Đón Khách Hàng VIP
        </div>

        <label className="field-label">Tên khách hàng VIP</label>
        <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} />

        <div className="two-col">
          <div>
            <label className="field-label">Hạng thẻ VIP</label>
            <select value={customerTier} onChange={(e) => setCustomerTier(e.target.value)}>
              <option value="VIP Black Diamond">VIP Black Diamond</option>
              <option value="VIP Royal Gold">VIP Royal Gold</option>
              <option value="VIP Platinum">VIP Platinum</option>
            </select>
          </div>
          <div>
            <label className="field-label">Chọn xe sang</label>
            <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
              {VIP_FLEET.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.model} ({c.plate})
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="field-label">Điểm đón trong thành phố Dubai</label>
        <select value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)}>
          {pickupPoints.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <div className="two-col">
          <button
            className="btn-gold"
            disabled={Boolean(activeVipRide)}
            onClick={() =>
              onDispatchVipCar({
                customerName: customerName.trim() || 'Khách VIP DUY QUANG BANK',
                customerTier,
                pickupLocation,
                vehicleId,
              })
            }
          >
            <Play size={15} /> {activeVipRide ? 'Xe đang di chuyển...' : 'Điều Xe VIP & Theo dõi 3D'}
          </button>
          <button className="btn-secondary" onClick={onFlyToParking}>
            <MapPin size={15} /> Xem Bãi xe VIP
          </button>
        </div>
      </div>

      {activeVipRide && (
        <div className="live-meeting-box">
          <div className="live-badge">
            🚘 ĐANG ĐƯA ĐÓN VIP – {Math.round((activeVipRide.carProgress || 0) * 100)}% LỘ TRÌNH
          </div>
          <p className="hint-text">
            Khách: <strong>{activeVipRide.customerName}</strong> • Từ: {activeVipRide.pickupLocation} → Sảnh chính DUY QUANG BANK → Phòng VIP Tầng 1.
          </p>
        </div>
      )}

      <div className="section-block">
        <div className="section-title">Đội Xe Sang & Tài xế Chuyên trách</div>
        <div className="fleet-list">
          {VIP_FLEET.map((c) => {
            const busy = activeVipRide && activeVipRide.vehicleId === c.id;
            return (
              <div key={c.id} className="fleet-card">
                <div>
                  <strong>{c.model}</strong>
                  <div className="muted-sm">
                    Biển số: {c.plate} • Tài xế: {c.driver}
                  </div>
                </div>
                <span className={`status-pill ${busy ? 'st-Đang-họp' : 'st-Online'}`}>
                  {busy ? 'Đang đón khách' : 'Sẵn sàng'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="section-block">
        <div className="section-title">Lịch sử Đặt xe VIP ({vipBookings.length})</div>
        <div className="saved-list">
          {vipBookings.map((b) => (
            <div key={b.id} className="saved-item">
              <div>
                <strong>
                  {b.customer_name} ({b.customer_tier})
                </strong>
                <div className="muted-sm">
                  {b.vehicle_model} • Đón tại: {b.pickup_location}
                </div>
                <div className="muted-sm">
                  Tư vấn VIP tiếp nhận: {b.assigned_advisor} • {b.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
        </>
      )}
    </div>
  );
}

export function EntertainmentPanel({
  employees = [],
  musicState,
  stageEffectsEnabled,
  honorEvent,
  onTogglePlay,
  onNextTrack,
  onPrevTrack,
  onSetMusicVolume,
  onToggleStageEffects,
  onFlyToStage,
  onFlyToLandmark,
  onTriggerMusicEvent,
  onTriggerHonorCeremony,
}) {
  const aiStaff = employees.filter((e) => !e.isExecutive);
  const [honorEmpId, setHonorEmpId] = useState(aiStaff[26]?.id || 'emp-27');
  return (
    <div className="panel-body">
      <div className="panel-hero entertainment-hero">
        <div className="hero-badge">
          <Sparkles size={14} /> DUBAI LUXURY LOUNGE & STAGE
        </div>
        <h3>Khu Giải Trí, Sự Kiện & Nghỉ Dưỡng 3D</h3>
        <p>Sân khấu LED, DJ, 3 Vũ công AI, Sự kiện âm nhạc, Lễ vinh danh nhân viên cùng Nhà hàng 5★, Khu vui chơi & Khu nghỉ dưỡng nhân viên.</p>
        <div className="two-col">
          <button className="btn-gold" onClick={onFlyToStage}>
            <MapPin size={14} /> Tới Sân khấu
          </button>
          <button className="btn-primary" onClick={onTriggerMusicEvent}>
            <Sparkles size={14} /> Sự kiện Âm nhạc
          </button>
        </div>
      </div>

      <div className="form-card gold-outline">
        <div className="section-title">🏆 Tổ chức Lễ Vinh Danh Nhân Viên Xuất Sắc 3D</div>
        <select value={honorEmpId} onChange={(e) => setHonorEmpId(e.target.value)}>
          {aiStaff.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name} – {e.title} ({e.performance}% KPI)
            </option>
          ))}
        </select>
        <button
          className="btn-gold full"
          onClick={() => {
            const emp = aiStaff.find((e) => e.id === honorEmpId);
            if (emp && onTriggerHonorCeremony) {
              onTriggerHonorCeremony(emp, 'Nhân viên Xuất sắc Tiêu biểu DUY QUANG BANK');
            }
          }}
        >
          <Sparkles size={15} /> {honorEvent ? 'Đang Vinh danh trên Sân khấu...' : 'Khai mạc Lễ Vinh Danh 3D'}
        </button>
      </div>

      <div className="section-block">
        <div className="section-title">Tiện ích Giải trí & Nghỉ dưỡng Thành phố Dubai</div>
        <div className="quick-actions-grid">
          <button className="btn-secondary" onClick={() => onFlyToLandmark && onFlyToLandmark('dubai-fun-park')}>
            🎡 Khu Vui Chơi Fun Park
          </button>
          <button className="btn-secondary" onClick={() => onFlyToLandmark && onFlyToLandmark('gold-restaurant')}>
            🍽 Nhà Hàng Gold 5★
          </button>
          <button className="btn-secondary" onClick={() => onFlyToLandmark && onFlyToLandmark('staff-resort')}>
            🏊 Khu Nghỉ Dưỡng NV
          </button>
          <button className="btn-secondary" onClick={() => onFlyToLandmark && onFlyToLandmark('five-star-hotel')}>
            🏨 Khách Sạn Burj 5★
          </button>
        </div>
      </div>

      <div className="form-card">
        <div className="section-title">
          <Music size={15} /> Bảng điều khiển Âm nhạc & Vũ đạo AI
        </div>
        <div className="now-playing">
          <div className="track-name">{musicState.track.title}</div>
          <div className="track-sub">
            {musicState.track.artist} • {musicState.track.genre} ({musicState.track.bpm} BPM)
          </div>
          <div className={`play-state-badge ${musicState.isPlaying ? 'playing' : ''}`}>
            {musicState.isPlaying
              ? '🎵 Đang phát nhạc – 3 Nữ nghệ sĩ AI đang biểu diễn theo nhịp!'
              : '⏸ Đang tạm dừng (Nhạc không tự động phát khi bạn chưa nhấn Phát)'}
          </div>
        </div>

        <div className="music-controls">
          <button className="btn-secondary" onClick={onPrevTrack} title="Bài trước">
            <SkipBack size={16} />
          </button>
          <button className="btn-gold grow" onClick={onTogglePlay}>
            {musicState.isPlaying ? (
              <>
                <Pause size={16} /> Tạm dừng
              </>
            ) : (
              <>
                <Play size={16} /> Phát nhạc
              </>
            )}
          </button>
          <button className="btn-secondary" onClick={onNextTrack} title="Chuyển bài">
            <SkipForward size={16} /> Chuyển bài
          </button>
        </div>

        <label className="field-label">
          Âm lượng nhạc sân khấu: {Math.round(musicState.volume * 100)}%
        </label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={musicState.volume}
          onChange={(e) => onSetMusicVolume(Number(e.target.value))}
        />

        <div className="toggle-row">
          <span>Hiệu ứng đèn LED & Laser sân khấu</span>
          <button
            className={stageEffectsEnabled ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            onClick={onToggleStageEffects}
          >
            {stageEffectsEnabled ? 'ĐANG BẬT' : 'ĐANG TẮT'}
          </button>
        </div>
      </div>

      <div className="section-block">
        <div className="section-title">Danh sách Bản nhạc Sân khấu ({MUSIC_TRACKS.length})</div>
        <div className="saved-list">
          {MUSIC_TRACKS.map((tr, idx) => (
            <div
              key={tr.id}
              className={`saved-item ${idx === musicState.trackIndex ? 'active-track' : ''}`}
            >
              <div>
                <strong>
                  {idx + 1}. {tr.title}
                </strong>
                <div className="muted-sm">
                  {tr.genre} • {tr.bpm} BPM
                </div>
              </div>
              {idx === musicState.trackIndex && <span className="text-gold">Đang chọn</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SettingsPanel({
  timeOfDay,
  setTimeOfDay,
  weather = 'sunny',
  setWeather,
  activeRole,
  setActiveRole,
  voiceEnabled,
  setVoiceEnabled,
  voiceVolume,
  setVoiceVolume,
  onTestVoice,
  graphicsQuality,
  setGraphicsQuality,
  cameraSensitivity,
  setCameraSensitivity,
  showAllLabels,
  setShowAllLabels,
  onResetDatabase,
}) {
  return (
    <div className="panel-body">
      <div className="form-card">
        <div className="section-title">
          <Shield size={15} /> Quyền Điều Hành Ban Lãnh Đạo
        </div>
        <div className="role-cards">
          <button
            className={`role-btn ${activeRole === 'director' ? 'active gold' : ''}`}
            onClick={() => setActiveRole('director')}
          >
            <strong>GIÁM ĐỐC: Nguyễn Xuân Quang</strong>
            <small>Toàn quyền: Xem toàn bộ ngân hàng, Giao việc, Họp, Họp khẩn cấp, Trả lương, Doanh thu</small>
          </button>
          <button
            className={`role-btn ${activeRole === 'deputy' ? 'active blue' : ''}`}
            onClick={() => setActiveRole('deputy')}
          >
            <strong>PHÓ GIÁM ĐỐC: Phạm Minh Duy</strong>
            <small>Quản lý & điều hành các phòng ban, giao việc, theo dõi hiệu suất và báo cáo theo phân quyền</small>
          </button>
        </div>
      </div>

      <div className="form-card">
        <div className="section-title">
          <Volume2 size={15} /> Giọng nói AI Tiếng Việt & Phụ đề
        </div>
        <div className="toggle-row">
          <span>Bật giọng nói AI toàn ngân hàng</span>
          <button
            className={voiceEnabled ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            onClick={() => setVoiceEnabled(!voiceEnabled)}
          >
            {voiceEnabled ? <><Volume2 size={14} /> BẬT</> : <><VolumeX size={14} /> TẮT</>}
          </button>
        </div>
        <label className="field-label">Âm lượng giọng nói AI: {Math.round(voiceVolume * 100)}%</label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={voiceVolume}
          onChange={(e) => setVoiceVolume(Number(e.target.value))}
        />
        <button className="btn-secondary full" onClick={onTestVoice}>
          <Volume2 size={14} /> Kiểm tra giọng Giám đốc Nguyễn Xuân Quang
        </button>
      </div>

      <div className="form-card">
        <div className="section-title">
          <Sliders size={15} /> Thời gian (5 mốc), Thời tiết (4 chế độ) &amp; Đồ họa 3D
        </div>
        <label className="field-label">Thời gian trong ngày</label>
        <div className="env-pill-group wide-pills">
          {[
            ['morning', 'Sáng'],
            ['noon', 'Trưa'],
            ['afternoon', 'Chiều'],
            ['evening', 'Tối'],
            ['night', 'Đêm'],
          ].map(([id, label]) => (
            <button key={id} className={timeOfDay === id ? 'active' : ''} onClick={() => setTimeOfDay(id)}>
              {label}
            </button>
          ))}
        </div>

        {setWeather && (
          <>
            <label className="field-label" style={{ marginTop: 10 }}>Thời tiết thế giới mở</label>
            <div className="env-pill-group wide-pills">
              {[
                ['sunny', 'Trời nắng'],
                ['cloudy', 'Nhiều mây'],
                ['rain', 'Mưa 3D'],
                ['fog', 'Sương mù'],
              ].map(([id, label]) => (
                <button key={id} className={weather === id ? 'active' : ''} onClick={() => setWeather(id)}>
                  {label}
                </button>
              ))}
            </div>
          </>
        )}

        <label className="field-label" style={{ marginTop: 10 }}>Chất lượng đồ họa 3D (Tối ưu FPS)</label>
        <div className="segmented-3">
          <button className={graphicsQuality === 'low' ? 'active' : ''} onClick={() => setGraphicsQuality('low')}>
            Thấp (Mượt)
          </button>
          <button className={graphicsQuality === 'medium' ? 'active' : ''} onClick={() => setGraphicsQuality('medium')}>
            Trung bình
          </button>
          <button className={graphicsQuality === 'high' ? 'active' : ''} onClick={() => setGraphicsQuality('high')}>
            Cao (PBR)
          </button>
        </div>

        <div className="toggle-row">
          <span>Luôn hiện tên 32 nhân sự 3D</span>
          <button
            className={showAllLabels ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
            onClick={() => setShowAllLabels(!showAllLabels)}
          >
            {showAllLabels ? 'ĐANG HIỆN' : 'CHỈ KHI CHỌN'}
          </button>
        </div>

        <label className="field-label">Độ nhạy Camera 3D: {cameraSensitivity.toFixed(1)}x</label>
        <input
          type="range"
          min={0.5}
          max={2.0}
          step={0.1}
          value={cameraSensitivity}
          onChange={(e) => setCameraSensitivity(Number(e.target.value))}
        />
      </div>

      <div className="form-card">
        <div className="section-title">Cơ sở dữ liệu SQLite</div>
        <button className="btn-danger full" onClick={onResetDatabase}>
          <RotateCcw size={14} /> Khôi phục dữ liệu mẫu chuẩn DUY QUANG BANK
        </button>
      </div>
    </div>
  );
}
