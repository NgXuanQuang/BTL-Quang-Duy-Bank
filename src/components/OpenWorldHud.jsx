import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Video,
  Car,
  Bike,
  Bookmark,
  Plus,
  Trash2,
  Eye,
  User,
  Compass,
  Shield,
  Lock,
  Unlock,
  Play,
  Sliders,
} from 'lucide-react';
import { CCTV_CAMERAS } from '../scene/worldColliders';
import { INITIAL_DRIVABLE_VEHICLES } from '../scene/DrivableVehicles';

// 1. LIVE GTA-5 STYLE 2D MINI-MAP RADAR (Top-Right HUD — zero React re-render lag via Canvas rAF!)
export function MiniMapRadar({
  playerStateRef,
  vehiclesPosRef,
  cameraMode,
  actionLabel = 'Sẵn sàng',
  drivingSpeedKmh = 0,
  drivingVehicleName = null,
  onClickMapOpen,
}) {
  const canvasRef = useRef();

  useEffect(() => {
    let rafId = 0;
    const draw = () => {
      const cvs = canvasRef.current;
      if (cvs) {
        const ctx = cvs.getContext('2d');
        const W = cvs.width;
        const H = cvs.height;

        // Expanded Metropolis coordinate mapper: X in [-195..195], Z in [-165..185]
        const toX = (wx) => ((wx + 195) / 390) * W;
        const toY = (wz) => ((wz + 165) / 350) * H;

        // Dark sleek radar background
        ctx.fillStyle = '#071329';
        ctx.fillRect(0, 0, W, H);

        // Inner & Outer Ring Roads
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, toY(64), W, Math.max(3, toY(76) - toY(64)));
        ctx.fillRect(0, toY(-66), W, Math.max(3, toY(-54) - toY(-66)));
        ctx.fillRect(toX(-67.5), 0, Math.max(3, toX(-56.5) - toX(-67.5)), H);
        ctx.fillRect(toX(56.5), 0, Math.max(3, toX(67.5) - toX(56.5)), H);
        // Outer Ring Boulevards
        ctx.fillStyle = '#152238';
        ctx.fillRect(0, toY(139), W, 3);
        ctx.fillRect(0, toY(-141), W, 3);
        ctx.fillRect(toX(-151), 0, 3, H);
        ctx.fillRect(toX(139), 0, 3, H);

        // Dubai Marina Canal (South-West Turquoise Basin)
        ctx.fillStyle = 'rgba(6, 182, 212, 0.55)';
        ctx.fillRect(toX(-195), toY(134), toX(-115) - toX(-195), toY(170) - toY(134));
        // Burj DQ Spire & Opera Dome & Twin Towers
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(toX(170), toY(-162), 7, 7);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(toX(166), toY(-30), 6, 18);
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(toX(158), toY(148), 5, 0, Math.PI * 2);
        ctx.fill();

        // DUY QUANG BANK 1-Floor Footprint (Gold border)
        const bx = toX(-46.5);
        const by = toY(-38.5);
        const bw = toX(46.5) - bx;
        const bh = toY(36.5) - by;
        ctx.fillStyle = 'rgba(14, 165, 233, 0.32)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = '#f5d061';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(bx, by, bw, bh);

        // Label DQ BANK
        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 7.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DQ BANK', toX(0), toY(-1));

        // Central Fountain
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(toX(0), toY(54.4), 3.6, 0, Math.PI * 2);
        ctx.fill();

        // DQ Coffee & Dubai Mart markers
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(toX(32), toY(82), 6, 5);
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(toX(-50), toY(82), 6, 5);

        // Drivable Vehicles (Gold dots)
        if (vehiclesPosRef?.current) {
          Object.values(vehiclesPosRef.current).forEach((v) => {
            ctx.fillStyle = v.kind === 'vip' ? '#f5d061' : v.kind === 'moto' ? '#38bdf8' : '#e2e8f0';
            ctx.beginPath();
            ctx.arc(toX(v.x), toY(v.z), 3.2, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // Player live position + directional triangle!
        const p = playerStateRef?.current;
        if (p) {
          const px = toX(p.x);
          const py = toY(p.z);
          ctx.save();
          ctx.translate(px, py);
          // yaw=0 faces North (-Z -> -Y on canvas!)
          ctx.rotate(-(p.yaw || 0));
          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.lineTo(4.2, 4.5);
          ctx.lineTo(0, 2.2);
          ctx.lineTo(-4.2, 4.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // North Compass Marker
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('N', W - 10, 12);
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [playerStateRef, vehiclesPosRef]);

  const modeNames = {
    tp: 'Third Person (T3)',
    fp: 'First Person (T1)',
    free: 'Free Camera',
    cinematic: 'Cinematic',
    cctv: 'Security CCTV',
    meeting: 'Phòng Họp',
    overview: 'Toàn Cảnh',
  };

  return (
    <div className="minimap-widget" onClick={onClickMapOpen} title="Bản đồ Radar trực tiếp DUY QUANG BANK">
      <div className="minimap-head">
        <span className="mm-mode">{modeNames[cameraMode] || 'Open World'}</span>
        <span className="mm-state">
          {drivingVehicleName ? `🚘 ${drivingSpeedKmh} km/h` : actionLabel}
        </span>
      </div>
      <canvas ref={canvasRef} width={152} height={116} className="minimap-canvas" />
      <div className="minimap-legend">
        <span><i style={{ background: '#22c55e' }} /> Bạn</span>
        <span><i style={{ background: '#f5d061' }} /> Xe lái</span>
        <span><i style={{ background: '#38bdf8' }} /> Hồ/Cà phê</span>
      </div>
    </div>
  );
}

// 2. SECURITY CCTV OVERLAY (Section 4E)
export function CctvSecurityOverlay({
  active,
  activeCctvIndex,
  onSelectCctv,
  onExitCctv,
}) {
  const [nowText, setNowText] = useState(() => new Date().toLocaleString('vi-VN'));

  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNowText(new Date().toLocaleString('vi-VN')), 1000);
    return () => clearInterval(t);
  }, [active]);

  if (!active) return null;
  const feed = CCTV_CAMERAS[activeCctvIndex % CCTV_CAMERAS.length] || CCTV_CAMERAS[0];

  return (
    <div className="cctv-overlay">
      <div className="cctv-scanlines" />
      <div className="cctv-top-bar">
        <div className="cctv-rec">
          <span className="rec-dot" /> REC • {feed.code} — {feed.name}
        </div>
        <div className="cctv-time">{nowText} • DUY QUANG BANK SECURITY</div>
      </div>

      <div className="cctv-switcher">
        {CCTV_CAMERAS.map((c, idx) => (
          <button
            key={c.id}
            className={`cctv-cam-btn ${activeCctvIndex === idx ? 'active' : ''}`}
            onClick={() => onSelectCctv(idx)}
          >
            <Shield size={12} /> {c.code}: {c.name}
          </button>
        ))}
        <button className="cctv-cam-btn exit" onClick={onExitCctv}>
          Thoát CCTV
        </button>
      </div>
    </div>
  );
}

// 3. DRIVABLE VEHICLES DRAWER PANEL (Menu: Vehicles — Section 7 & 13)
export function VehiclesControlPanel({
  drivingVehicleId,
  drivingSpeedKmh,
  vehiclesPosRef,
  onDriveVehicleNow,
  onExitVehicle,
  onTeleportToVehicle,
  onOpenVipDispatch,
}) {
  return (
    <div className="panel-body">
      <div className="section-block">
        <div className="section-title">Đội Xe Có Thể Lái Trực Tiếp (Phím F Lên/Xuống Xe)</div>
        <div className="veh-controls-tip">
          <b>W/S</b> Ga &amp; Phanh (sáng đèn phanh) • <b>A/D</b> Đánh lái • <b>Space</b> Phanh tay • <b>H</b> Còi xe • <b>L</b> Đèn pha • <b>F</b> Lên/Xuống xe • <b>C</b> Đổi Camera
        </div>

        {drivingVehicleId && (
          <div className="driving-active-banner">
            <div>
              <strong>Đang lái xe trực tiếp ({drivingSpeedKmh} km/h)</strong>
              <div style={{ fontSize: 11, color: '#bbf7d0' }}>Nhấn F hoặc nút bên phải để xuống xe đi bộ vào ngân hàng</div>
            </div>
            <button className="btn-danger btn-xs" onClick={onExitVehicle}>
              Xuống xe (F)
            </button>
          </div>
        )}

        <div className="vehicle-card-list">
          {INITIAL_DRIVABLE_VEHICLES.map((v) => {
            const live = vehiclesPosRef?.current?.[v.id] || v;
            const isActive = drivingVehicleId === v.id;
            const Icon = v.kind === 'moto' ? Bike : Car;
            return (
              <div key={v.id} className={`vehicle-item-card ${isActive ? 'active' : ''}`}>
                <div className="veh-head">
                  <Icon size={18} className="text-gold" />
                  <div>
                    <div className="veh-name">{v.name}</div>
                    <div className="veh-meta">
                      Biển số: <b>{v.plate}</b> • Tốc độ tối đa: {Math.round(v.maxSpeed * 3.6)} km/h
                    </div>
                  </div>
                </div>
                <div className="veh-pos-line">
                  Vị trí hiện tại: X={Math.round(live.x)}, Z={Math.round(live.z)}
                </div>
                <div className="veh-btn-row">
                  <button
                    className={isActive ? 'btn-danger btn-xs' : 'btn-gold btn-xs'}
                    onClick={() => (isActive ? onExitVehicle() : onDriveVehicleNow(v.id))}
                  >
                    <Play size={12} /> {isActive ? 'Đang lái — Xuống xe' : 'Lên xe lái ngay (F)'}
                  </button>
                  <button
                    className="btn-secondary btn-xs"
                    onClick={() => onTeleportToVehicle(v.id)}
                  >
                    Đi tới xe
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="section-block">
        <div className="section-title">Dịch vụ Điều phối Xe Đưa Đón VIP Tự Động</div>
        <button className="btn-primary full" onClick={onOpenVipDispatch}>
          <Car size={15} /> Mở Quản lý Lịch Đặt &amp; Bảo Dưỡng Đội Xe VIP
        </button>
      </div>
    </div>
  );
}

// 4. GTA-5 5-MODE CAMERA & BOOKMARK PANEL (Menu: Camera — Section 4 & 13)
export function CameraControlPanel({
  cameraMode,
  activeCctvIndex,
  tpHeightOffset,
  tpTargetLock,
  bookmarks = [],
  onSelectCameraMode,
  onSelectCctv,
  onSetTpHeightOffset,
  onToggleTpTargetLock,
  onSaveBookmark,
  onLoadBookmark,
  onDeleteBookmark,
}) {
  const [bmName, setBmName] = useState('');

  const modes = [
    { id: 'tp', label: 'A. Third Person (T3)', desc: 'Bám sát sau lưng nhân vật/xe, xoay 360°, cuộn zoom, chống xuyên tường.', icon: User },
    { id: 'fp', label: 'B. First Person (T1)', desc: 'Góc nhìn từ mắt khách hàng, thấy bàn tay tương tác trực tiếp.', icon: Eye },
    { id: 'free', label: 'C. Free Camera', desc: 'Bay tự do toàn thành phố (WASD + Q/E lên xuống) & lưu góc nhìn.', icon: Compass },
    { id: 'cinematic', label: 'D. Cinematic Camera', desc: 'Tự động bay quay kiến trúc DUY QUANG BANK & thành phố Dubai.', icon: Video },
    { id: 'cctv', label: 'E. Security CCTV', desc: 'Quan sát 6 kênh camera an ninh thời gian thực tại ngân hàng.', icon: Shield },
  ];

  return (
    <div className="panel-body">
      <div className="section-block">
        <div className="section-title">5 Chế Độ Camera Chuẩn GTA 5 (Phím C Chuyển Nhanh)</div>
        <div className="cam-mode-cards">
          {modes.map((m) => {
            const Icon = m.icon;
            const active = cameraMode === m.id;
            return (
              <button
                key={m.id}
                className={`cam-mode-card ${active ? 'active' : ''}`}
                onClick={() => onSelectCameraMode(m.id)}
              >
                <Icon size={17} className={active ? 'text-gold' : 'text-cyan'} />
                <div>
                  <div className="cmc-title">{m.label}</div>
                  <div className="cmc-desc">{m.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Third-Person Height & Target Lock Controls */}
      <div className="section-block">
        <div className="section-title"><Sliders size={13} /> Tùy Chỉnh Third Person Camera</div>
        <div className="tp-slider-row">
          <span>Độ cao Camera T3: <b>{(1.9 + tpHeightOffset).toFixed(2)}m</b></span>
          <input
            type="range"
            min="-0.5"
            max="1.2"
            step="0.05"
            value={tpHeightOffset}
            onChange={(e) => onSetTpHeightOffset(Number(e.target.value))}
          />
        </div>
        <button
          className={`btn-secondary full ${tpTargetLock ? 'active-chip' : ''}`}
          style={{ marginTop: 8 }}
          onClick={onToggleTpTargetLock}
        >
          {tpTargetLock ? <Lock size={14} /> : <Unlock size={14} />}
          {tpTargetLock ? 'Đang khóa Camera theo mục tiêu Ngân hàng' : 'Khóa Camera T3 theo mục tiêu'}
        </button>
      </div>

      {/* Security CCTV Feed Selector */}
      <div className="section-block">
        <div className="section-title"><Shield size={13} /> 6 Kênh Camera An Ninh (CCTV)</div>
        <div className="cctv-mini-grid">
          {CCTV_CAMERAS.map((c, idx) => (
            <button
              key={c.id}
              className={`btn-secondary btn-xs ${cameraMode === 'cctv' && activeCctvIndex === idx ? 'active-chip' : ''}`}
              onClick={() => {
                onSelectCameraMode('cctv');
                onSelectCctv(idx);
              }}
            >
              {c.code} • {c.name.split(' ')[0]} {c.name.split(' ')[1]}
            </button>
          ))}
        </div>
      </div>

      {/* Free Camera Bookmarks */}
      <div className="section-block">
        <div className="section-title"><Bookmark size={13} /> Lưu &amp; Tải Góc Nhìn (Free Camera)</div>
        <div className="bm-add-row">
          <input
            value={bmName}
            onChange={(e) => setBmName(e.target.value)}
            placeholder="Đặt tên góc nhìn (VD: Mặt tiền Dubai)..."
          />
          <button
            className="btn-gold btn-xs"
            onClick={() => {
              onSaveBookmark(bmName.trim() || `Góc nhìn #${bookmarks.length + 1}`);
              setBmName('');
            }}
          >
            <Plus size={13} /> Lưu
          </button>
        </div>
        <div className="bm-list">
          {bookmarks.map((bm) => (
            <div key={bm.id} className="bm-item">
              <button className="bm-jump" onClick={() => onLoadBookmark(bm)}>
                <Camera size={12} /> {bm.name}
              </button>
              <button className="icon-circle" onClick={() => onDeleteBookmark(bm.id)} title="Xóa góc nhìn">
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
