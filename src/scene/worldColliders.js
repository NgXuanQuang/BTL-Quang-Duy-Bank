import { ROOMS } from '../../shared/bankData';

// Customer First/Third-Person Spawn at Front Customer Parking Lot facing Grand Entrance
export const CUSTOMER_SPAWN = {
  x: -11.5,
  y: 0.4,
  z: 47.4,
  yaw: -0.42, // angled smoothly toward Main Entrance (0, 36.2)
};

// 16-Step Complete Interactive Real-World Customer Banking Journey (exact Section 9 spec)
export const CUSTOMER_JOURNEY_STEPS = [
  { id: 1, title: 'Khách xuất hiện ở bãi đỗ xe', hint: 'Dùng WASD đi bộ (hoặc F lái xe) hướng về cổng DUY QUANG BANK', target: [-10.0, 46.0] },
  { id: 2, title: 'Khách đi đến cửa ngân hàng', hint: 'Tiến lại gần cửa kính tự động phía trước mặt tiền', target: [0.0, 38.2] },
  { id: 3, title: 'Cửa tự động mở', hint: 'Bước qua cửa kính trượt tự động vào đại sảnh marble', target: [0.0, 33.8] },
  { id: 4, title: 'Nhân viên lễ tân chào hỏi', hint: 'Tiến tới quầy lễ tân nghe Nguyễn Văn Đức chào bằng AI Voice', target: [1.5, 29.5] },
  { id: 5, title: 'Khách chọn dịch vụ', hint: 'Nhấn [E] trò chuyện Lễ tân AI và chọn dịch vụ ngân hàng', target: [1.5, 29.2] },
  { id: 6, title: 'Khách lấy số thứ tự', hint: 'Đi sang Máy lấy số bên trái và nhấn [E] nhận phiếu số', target: [-8.0, 29.8] },
  { id: 7, title: 'Khách ngồi chờ', hint: 'Sang Khu vực chờ nhấn [E] ngồi xuống ghế sofa da', target: [-18.0, 29.2] },
  { id: 8, title: 'Hệ thống gọi số', hint: 'Nghe loa AI đọc gọi số thứ tự đến lượt giao dịch', target: [-18.0, 29.2] },
  { id: 9, title: 'Khách đi đến quầy', hint: 'Nhấn [E] đứng dậy và đi tới Quầy Giao dịch số 01', target: [0.0, 15.6] },
  { id: 10, title: 'Nhân viên AI tiếp nhận', hint: 'Nhấn [E] tại Quầy giao dịch để gặp giao dịch viên AI Dư Quốc Việt', target: [0.0, 15.6] },
  { id: 11, title: 'Khách nhập thông tin', hint: 'Điền đầy đủ thông tin khách hàng & dịch vụ mô phỏng vào biểu mẫu', target: [0.0, 15.6] },
  { id: 12, title: 'Khách xác nhận dịch vụ', hint: 'Kiểm tra lại thông tin và nhấn Xác nhận Giao dịch Mô phỏng', target: [0.0, 15.6] },
  { id: 13, title: 'Nhân viên AI xử lý', hint: 'Chờ hệ thống AI xác thực sinh trắc & hạch toán dữ liệu giả lập', target: [0.0, 15.6] },
  { id: 14, title: 'Hiển thị kết quả', hint: 'Xem trạng thái giao dịch thành công & mã chứng từ DQB-SIM', target: [0.0, 15.6] },
  { id: 15, title: 'Xuất hóa đơn', hint: 'Nhận Hóa đơn điện tử (có thể xuất PDF & xem lại trong kho Hóa đơn)', target: [0.0, 15.6] },
  { id: 16, title: 'Khách rời khỏi ngân hàng', hint: 'Bước ra cửa kính chính phía Nam để hoàn tất trọn vẹn 16 bước', target: [0.0, 41.0] },
];

// 6 Security CCTV Camera Feeds (Section 4E)
export const CCTV_CAMERAS = [
  { id: 'cam-01', code: 'CAM-01', name: 'Cổng Chính & Quảng Trường VIP', pos: [14, 7.5, 47], target: [0, 1.5, 36] },
  { id: 'cam-02', code: 'CAM-02', name: 'Đại Sảnh Lễ Tân (REC-103)', pos: [-11, 4.1, 33.5], target: [1.5, 1.4, 27.5] },
  { id: 'cam-03', code: 'CAM-03', name: 'Quầy Giao Dịch (TEL-106)', pos: [14, 4.1, 18.5], target: [0, 1.4, 12.2] },
  { id: 'cam-04', code: 'CAM-04', name: 'Bãi Đỗ Xe Khách Hàng & Làn VIP', pos: [-26, 8.2, 57], target: [-11, 1.2, 45] },
  { id: 'cam-05', code: 'CAM-05', name: 'Hành Lang Trung Tâm & Khu Chờ', pos: [-34, 4.1, 21], target: [0, 1.4, 6] },
  { id: 'cam-06', code: 'CAM-06', name: 'Phòng Họp Lớn & Ban Lãnh Đạo', pos: [-11, 4.1, -24], target: [-22, 1.3, -31] },
];

// All Interactive 3D Objects across DUY QUANG BANK (exact Section 8 prompts)
export const INTERACTABLES = [
  {
    id: 'auto-door',
    type: 'door',
    label: 'Cửa kính tự động DUY QUANG BANK',
    prompt: 'NHẤN E ĐỂ MỞ / ĐÓNG CỬA',
    x: 0,
    z: 36.2,
    radius: 5.5,
  },
  {
    id: 'reception-desk',
    type: 'reception',
    label: 'Nhân viên Lễ tân – Nguyễn Văn Đức',
    prompt: 'NHẤN E ĐỂ TRÒ CHUYỆN',
    x: 1.5,
    z: 28.9,
    radius: 5.0,
    employeeId: 'emp-01',
    roomId: 'f1-reception',
  },
  {
    id: 'queue-kiosk',
    type: 'kiosk',
    label: 'Máy lấy số thứ tự thông minh',
    prompt: 'NHẤN E ĐỂ LẤY SỐ',
    x: -8.0,
    z: 29.1,
    radius: 3.8,
    roomId: 'f1-reception',
  },
  {
    id: 'touch-kiosk',
    type: 'touchscreen',
    label: 'Máy tính & Màn hình cảm ứng Tỷ giá',
    prompt: 'NHẤN E ĐỂ SỬ DỤNG',
    x: 11.0,
    z: 29.1,
    radius: 3.8,
    roomId: 'f1-reception',
  },
  {
    id: 'waiting-sofa-1',
    type: 'seat',
    label: 'Ghế chờ Sảnh Khách hàng',
    prompt: 'NHẤN E ĐỂ NGỒI',
    x: -17.9,
    z: 29.0,
    radius: 3.8,
    seatPos: [-17.9, 0.4, 29.6],
    seatRotY: 0,
    roomId: 'f1-waiting',
  },
  {
    id: 'waiting-sofa-2',
    type: 'seat',
    label: 'Ghế chờ Khu vực VIP',
    prompt: 'NHẤN E ĐỂ NGỒI',
    x: -25.1,
    z: 29.0,
    radius: 3.8,
    seatPos: [-25.1, 0.4, 29.6],
    seatRotY: 0,
    roomId: 'f1-waiting',
  },
  {
    id: 'teller-counter',
    type: 'teller',
    label: 'Quầy Giao dịch – Dư Quốc Việt',
    prompt: 'NHẤN E ĐỂ GIAO DỊCH',
    x: 0.0,
    z: 14.3,
    radius: 6.2,
    employeeId: 'emp-02',
    roomId: 'f1-tellers',
  },
  {
    id: 'advisory-desk',
    type: 'advisory',
    label: 'Quầy Tư vấn – Nguyễn Vũ Anh Tuấn',
    prompt: 'NHẤN E ĐỂ TRÒ CHUYỆN',
    x: 25.2,
    z: 13.6,
    radius: 5.0,
    employeeId: 'emp-04',
    roomId: 'f1-advisory',
  },
  {
    id: 'atm-machine',
    type: 'atm',
    label: 'Máy ATM & Máy tính tự phục vụ 24/7',
    prompt: 'NHẤN E ĐỂ SỬ DỤNG',
    x: 28.5,
    z: 25.2,
    radius: 5.5,
    roomId: 'f1-atm',
  },
  {
    id: 'vip-elevator',
    type: 'elevator',
    label: 'Thang máy VIP lên Tháp Trụ sở',
    prompt: 'NHẤN E ĐỂ MỞ THANG MÁY',
    x: 42.2,
    z: 4.7,
    radius: 4.2,
  },
  {
    id: 'meeting-door',
    type: 'meeting-door',
    label: 'Cửa Phòng Họp Lớn Hội đồng',
    prompt: 'NHẤN E ĐỂ MỞ',
    x: -21.2,
    z: -25.2,
    radius: 4.4,
    roomId: 'f4-boardroom',
  },
  {
    id: 'emergency-door',
    type: 'emergency-door',
    label: 'Cửa Phòng Họp Khẩn Cấp',
    prompt: 'NHẤN E ĐỂ MỞ',
    x: -4.2,
    z: -25.2,
    radius: 4.4,
    roomId: 'f4-emergency',
  },
  {
    id: 'director-desk',
    type: 'office-desk',
    label: 'Giám đốc Nguyễn Xuân Quang',
    prompt: 'NHẤN E ĐỂ TRÒ CHUYỆN',
    x: -37.2,
    z: -28.8,
    radius: 4.6,
    employeeId: 'exec-1',
    roomId: 'f4-director',
  },
  {
    id: 'deputy-desk',
    type: 'office-desk',
    label: 'Phó Giám đốc Phạm Minh Duy',
    prompt: 'NHẤN E ĐỂ TRÒ CHUYỆN',
    x: 38.6,
    z: -28.8,
    radius: 4.6,
    employeeId: 'exec-2',
    roomId: 'f4-deputy',
  },
  {
    id: 'accounting-desk',
    type: 'office-desk',
    label: 'Máy tính Kế toán – Đào Hải Phong',
    prompt: 'NHẤN E ĐỂ SỬ DỤNG',
    x: -38.4,
    z: -1.4,
    radius: 4.5,
    employeeId: 'emp-11',
    roomId: 'f2-accounting',
  },
];

// Build Static Solid AABB Colliders (walls, counters, sofas, pools, central island)
function buildStaticColliders() {
  const boxes = [];
  const addBox = (cx, cz, w, d, tag = 'wall') => {
    boxes.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      tag,
    });
  };

  // 1. Bank Outer Perimeter Walls (leaving wide 8.2m opening at X in [-4.1, 4.1], Z = 36.2 for main auto doors!)
  addBox(-46.2, -1.0, 0.7, 74.6, 'perimeter');
  addBox(46.2, -1.0, 0.7, 74.6, 'perimeter');
  addBox(0, -38.2, 92.8, 0.7, 'perimeter');
  addBox(-25.15, 36.2, 42.1, 0.7, 'perimeter');
  addBox(25.15, 36.2, 42.1, 0.7, 'perimeter');

  // 2. Front Reflecting Pools (prevent walking into water!)
  addBox(-29.5, 37.9, 30.6, 2.9, 'pool');
  addBox(29.5, 37.9, 30.6, 2.9, 'pool');

  // 3. Central Circular Marble Water & Tree Island at (0, 4.7)
  addBox(0, 4.7, 6.4, 6.4, 'island');

  // 4. All 28 Rooms Back Walls, Side Partitions & Front Glass Walls (100% synced with 3D open walkways & archways!)
  const openFrontTypes = new Set(['reception', 'tellers', 'atm', 'waiting', 'security', 'advisory']);
  const passThroughIds = new Set(['f2-credit', 'f2-risk', 'f3-recruitment', 'f3-legal']);

  ROOMS.forEach((room) => {
    // Back wall matching DuyQuangBank.jsx exact portals:
    // - Reception: 10.6m central feature wall -> leaves TWO 8.4m grand walkways directly into Quầy Giao Dịch!
    // - Tellers: 23.6m central wall -> leaves TWO 4.2m passages straight to Central Fountain & Operations!
    // - Pass-through rooms: split back wall leaving a 3.6m central archway connecting all 4 zones seamlessly!
    if (passThroughIds.has(room.id)) {
      const segW = (room.w - 0.16 - 3.6) / 2;
      const offsetX = 1.8 + segW / 2;
      addBox(room.x - offsetX, room.z - room.d / 2 + 0.08, segW, 0.34, 'room-wall');
      addBox(room.x + offsetX, room.z - room.d / 2 + 0.08, segW, 0.34, 'room-wall');
    } else {
      const backW =
        room.type === 'reception'
          ? 10.6
          : room.type === 'tellers'
          ? 23.6
          : room.w - 0.16;
      addBox(room.x, room.z - room.d / 2 + 0.08, backW, 0.34, 'room-wall');
    }

    // Left & Right glass partitions (Reception & Tellers are open concourses; front concourse rooms have half-depth dividers)
    if (room.type !== 'reception' && room.type !== 'tellers') {
      const sideD = openFrontTypes.has(room.type) ? 4.2 : room.d - 0.3;
      const sideOffsetZ = openFrontTypes.has(room.type) ? -room.d / 2 + sideD / 2 + 0.14 : 0;
      addBox(room.x - room.w / 2 + 0.08, room.z + sideOffsetZ, 0.3, sideD, 'room-wall');
      addBox(room.x + room.w / 2 - 0.08, room.z + sideOffsetZ, 0.3, sideD, 'room-wall');
    }

    // Front glass walls with wide center doorway opening for enclosed rooms
    if (!openFrontTypes.has(room.type)) {
      const panelW = room.w * 0.28;
      addBox(room.x - room.w * 0.35, room.z + room.d / 2 - 0.08, panelW, 0.32, 'room-wall');
      addBox(room.x + room.w * 0.35, room.z + room.d / 2 - 0.08, panelW, 0.32, 'room-wall');
    }

    // Major Interior Furniture Colliders (counters, tables, ATM row, sofas, desks)
    if (room.type === 'reception') {
      addBox(room.x, room.z - 0.5, 12.6, 1.7, 'furniture');
    } else if (room.type === 'tellers') {
      addBox(room.x, room.z - 0.4, 24.0, 1.7, 'furniture');
    } else if (room.type === 'atm') {
      addBox(room.x, room.z - 3.4, 21.0, 1.3, 'furniture');
    } else if (room.type === 'waiting') {
      addBox(room.x - 3.6, room.z - 2.0, 4.2, 1.0, 'furniture');
      addBox(room.x + 3.6, room.z - 2.0, 4.2, 1.0, 'furniture');
      addBox(room.x - 3.6, room.z + 0.2, 2.4, 1.0, 'furniture');
      addBox(room.x + 3.6, room.z + 0.2, 2.4, 1.0, 'furniture');
    } else if (room.type === 'meeting' || room.type === 'emergency') {
      addBox(room.x, room.z, 4.6, 6.2, 'furniture');
    } else if (room.type === 'executive') {
      addBox(room.x, room.z + 0.6, 3.3, 1.5, 'furniture');
    } else if (room.type === 'office' || room.type === 'security') {
      addBox(room.x, room.z - 0.3, 2.4, 1.2, 'furniture');
    } else if (room.type === 'accounting') {
      addBox(room.x - 2.5, room.z - 0.3, 2.3, 1.2, 'furniture');
      addBox(room.x + 2.5, room.z - 0.3, 2.3, 1.2, 'furniture');
    } else if (room.type === 'advisory') {
      addBox(room.x - 5.8, room.z - 0.4, 3.2, 1.4, 'furniture');
      addBox(room.x + 5.8, room.z - 0.4, 3.2, 1.4, 'furniture');
    }
  });

  // 5. Front Plaza Fountain (at 0, 54.4 radius 9.2 -> box approximation)
  addBox(0, 54.4, 17.6, 17.6, 'fountain');

  return boxes;
}

export const STATIC_COLLIDERS = buildStaticColliders();

// Smooth Circle-vs-AABB Collision Solver (prevents clipping through walls, counters, desks, pools)
export function resolvePlayerCollision(
  currX,
  currZ,
  targetX,
  targetZ,
  {
    radius = 0.55,
    doorsOpen = true,
    meetingDoorOpen = true,
    emergencyDoorOpen = true,
  } = {}
) {
  // Clamp to full Open-World city bounds so player can walk freely to DQ Coffee, Dubai Mart, Parks & Bank!
  let nx = Math.max(-128, Math.min(128, targetX));
  let nz = Math.max(-78, Math.min(102, targetZ));

  // Build active colliders including closed sliding doors if closed
  const activeDynamic = [];
  if (!doorsOpen) {
    activeDynamic.push({ minX: -4.2, maxX: 4.2, minZ: 35.85, maxZ: 36.55 });
  }
  if (!meetingDoorOpen) {
    activeDynamic.push({ minX: -24.5, maxX: -17.9, minZ: -25.6, maxZ: -24.9 });
  }
  if (!emergencyDoorOpen) {
    activeDynamic.push({ minX: -7.5, maxX: -0.9, minZ: -25.6, maxZ: -24.9 });
  }

  const hitsAny = (px, pz) => {
    for (let i = 0; i < STATIC_COLLIDERS.length; i++) {
      const b = STATIC_COLLIDERS[i];
      const closestX = Math.max(b.minX, Math.min(px, b.maxX));
      const closestZ = Math.max(b.minZ, Math.min(pz, b.maxZ));
      const dx = px - closestX;
      const dz = pz - closestZ;
      if (dx * dx + dz * dz < radius * radius) return true;
    }
    for (let i = 0; i < activeDynamic.length; i++) {
      const b = activeDynamic[i];
      const closestX = Math.max(b.minX, Math.min(px, b.maxX));
      const closestZ = Math.max(b.minZ, Math.min(pz, b.maxZ));
      const dx = px - closestX;
      const dz = pz - closestZ;
      if (dx * dx + dz * dz < radius * radius) return true;
    }
    return false;
  };

  if (!hitsAny(nx, nz)) {
    return { x: nx, z: nz, collided: false };
  }
  // Slide smoothly along X axis only
  if (!hitsAny(nx, currZ)) {
    return { x: nx, z: currZ, collided: true };
  }
  // Slide smoothly along Z axis only
  if (!hitsAny(currX, nz)) {
    return { x: currX, z: nz, collided: true };
  }
  return { x: currX, z: currZ, collided: true };
}

export function findNearestInteractable(px, pz) {
  let best = null;
  let bestDistSq = Infinity;
  for (let i = 0; i < INTERACTABLES.length; i++) {
    const it = INTERACTABLES[i];
    const dx = px - it.x;
    const dz = pz - it.z;
    const d2 = dx * dx + dz * dz;
    if (d2 <= it.radius * it.radius && d2 < bestDistSq) {
      bestDistSq = d2;
      best = { ...it, distance: Math.sqrt(d2) };
    }
  }
  return best;
}
