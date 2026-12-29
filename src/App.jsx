import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  BANK_SERVICES,
  CITY_LANDMARKS,
  ROOMS,
  ROOM_MAP,
  VIP_FLEET,
  getFloorY,
} from '../shared/bankData';
import { api } from './services/api';
import { voiceEngine } from './services/voiceEngine';
import { musicEngine } from './services/musicEngine';
import { exportReportExcel, exportReportPDF, formatVND } from './services/exportEngine';
import CityScene from './scene/CityScene';
import {
  TopHeader,
  LeftNavRail,
  Bottom3DControlBar,
  SubtitleBar,
  EmergencyBanner,
  ToastNotice,
  SimulationLiveHud,
  NAV_MODULES,
} from './components/HudOverlays';
import {
  OverviewPanel,
  Bank3DPanel,
  InteractiveMapPanel,
  DepartmentsPanel,
} from './components/OverviewAndMapPanels';
import { StaffPanel, TaskAssignmentPanel } from './components/StaffAndTaskPanels';
import { SmartMeetingPanel, EmergencyMeetingPanel } from './components/MeetingPanels';
import { ReportsPanel, PayrollPanel } from './components/ReportsAndPayrollPanels';
import {
  CustomerSimulationPanel,
  VipShuttlePanel,
  EntertainmentPanel,
  SettingsPanel,
} from './components/CustomerVipEntertainmentPanels';
import {
  CommandCenterPanel,
  EnterprisePanel,
} from './components/CommandAndEnterprisePanels';
import { RoomInfoPopup } from './components/ControlHub52';
import FirstPersonHud from './components/FirstPersonHud';
import SimulationCenterPanel, { SIMULATION_SCENARIOS } from './components/SimulationCenterPanel';
import {
  ReceptionDialogueModal,
  QueueKioskModal,
  TellerTransactionModal,
  AtmSimulatorModal,
  TouchscreenInfoModal,
  SavedReceiptsModal,
  StaffQuickChatModal,
  EscQuickMenuModal,
  ElevatorModal,
} from './components/CustomerInteractiveModals';
import { CUSTOMER_SPAWN, CUSTOMER_JOURNEY_STEPS } from './scene/worldColliders';
import { SIMULATION_WORKFLOWS } from './services/simulationWorkflows';
import { INITIAL_DRIVABLE_VEHICLES } from './scene/DrivableVehicles';
import {
  MiniMapRadar,
  CctvSecurityOverlay,
  VehiclesControlPanel,
  CameraControlPanel,
} from './components/OpenWorldHud';
import BirthdayEvent from './birthday/BirthdayEvent';
import { X } from 'lucide-react';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const buildInitialSimStates = () =>
  Object.fromEntries(
    SIMULATION_SCENARIOS.map((s) => [
      s.id,
      {
        status: 'idle',
        progress: 0,
        stepIndex: -1,
        totalSteps: SIMULATION_WORKFLOWS[s.id]?.steps?.length || 12,
        log: 'Sẵn sàng — Nhấn START để khởi chạy đủ 12–13 quy trình chậm rõ nét.',
      },
    ])
  );

export default function App() {
  // Core Backend-Synced Data
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [reports, setReports] = useState([]);
  const [payrollRuns, setPayrollRuns] = useState([]);
  const [customerSims, setCustomerSims] = useState([]);
  const [vipBookings, setVipBookings] = useState([]);
  const [workHistory, setWorkHistory] = useState([]);
  // Additive Extended Modules State (SQLite persisted)
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [recruitment, setRecruitment] = useState([]);
  const [training, setTraining] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [honors, setHonors] = useState([]);
  const [crmCustomers, setCrmCustomers] = useState([]);
  const [crmAppointments, setCrmAppointments] = useState([]);
  const [crmComplaints, setCrmComplaints] = useState([]);
  const [crmSurveys, setCrmSurveys] = useState([]);
  const [fleetMaintenance, setFleetMaintenance] = useState([]);
  const [enterpriseRecords, setEnterpriseRecords] = useState([]);
  const [autoModeLogs, setAutoModeLogs] = useState([]);

  // UI & Navigation State (Start cleanly with unobstructed 3D viewport! Also supports ?birthday=1 direct link)
  const [birthdayMode, setBirthdayMode] = useState(
    () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('birthday') === '1'
  );
  const [activeModule, setActiveModule] = useState('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [overviewSubTab, setOverviewSubTab] = useState('city'); // 'city' | 'rooms' | 'map'
  const [financeSubTab, setFinanceSubTab] = useState('payroll'); // 'payroll' | 'reports' | 'enterprise'
  const [customerMainTab, setCustomerMainTab] = useState('sim'); // 'sim' | 'vip'
  const [meetingSubTab, setMeetingSubTab] = useState('standard'); // 'standard' | 'emergency'
  const [activeRole, setActiveRole] = useState('director'); // 'director' | 'deputy'
  const [toast, setToast] = useState(null);
  const [preselectedTaskEmpId, setPreselectedTaskEmpId] = useState(null);

  // 3D Scene, Time-of-Day (5 stages), Weather (4 modes) & 3-Tier Graphics Quality
  const [timeOfDay, setTimeOfDay] = useState('noon'); // 'morning' | 'noon' | 'afternoon' | 'evening' | 'night'
  const [weather, setWeather] = useState('sunny'); // 'sunny' | 'cloudy' | 'rain' | 'fog'
  const [graphicsQuality, setGraphicsQuality] = useState('high'); // 'low' | 'medium' | 'high'
  const [cameraSensitivity, setCameraSensitivity] = useState(1.0);
  const [showAllLabels, setShowAllLabels] = useState(false);
  const [viewMode, setViewMode] = useState('exterior'); // 'exterior' (tòa nhà hoàn chỉnh) | 'open' (mở xem 28 phòng bên trong)
  const [showInterior, setShowInterior] = useState(true);
  const [autoOrbit360, setAutoOrbit360] = useState(false);
  const [autoCameraTour, setAutoCameraTour] = useState(false);
  const [cameraCommand, setCameraCommand] = useState(null);
  const [roomCycleIndex, setRoomCycleIndex] = useState(0);
  const [hrSubTab, setHrSubTab] = useState('directory');
  const [crmSubTab, setCrmSubTab] = useState('sim3d');
  const [reportSubType, setReportSubType] = useState('daily');
  const [enterpriseSubCat, setEnterpriseSubCat] = useState('finance');
  const [isolatedFloor, setIsolatedFloor] = useState(null);
  const [cameraGoal, setCameraGoal] = useState({
    pos: [0, 38, 114],
    target: [0, 14, 2],
    ts: 0,
  });

  // Selection & Interactive Simulation State
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const [followedEmployeeId, setFollowedEmployeeId] = useState(null);
  const followedEmpPosRef = useRef(new THREE.Vector3(0, 0.4, 0));
  const [honorEvent, setHonorEvent] = useState(null);
  const [autoModeState, setAutoModeState] = useState({
    running: false,
    paused: false,
    speed: 1,
    phaseLabel: '',
  });
  const autoRef = useRef({ running: false, paused: false, speed: 1 });
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [taskHighlightId, setTaskHighlightId] = useState(null);
  const [activeTaskFx, setActiveTaskFx] = useState(null);
  const [activeMeeting, setActiveMeeting] = useState(null);
  const [meetingWaitingState, setMeetingWaitingState] = useState(null);
  const meetingSeatedIdsRef = useRef(new Set());
  const employeesRef = useRef([]);
  const [liveTranscript, setLiveTranscript] = useState([]);
  const [emergencyBanner, setEmergencyBanner] = useState(null);
  const [payrollActive, setPayrollActive] = useState(false);
  const [payrollStage, setPayrollStage] = useState(null);
  const [activeCustomerSim, setActiveCustomerSim] = useState(null);
  const [latestReceipt, setLatestReceipt] = useState(null);
  const [activeVipRide, setActiveVipRide] = useState(null);
  const [activeVipGuest, setActiveVipGuest] = useState(null);
  const vipCarPosRef = useRef(new THREE.Vector3(0, 0.1, 21.5));

  // Audio & Voice State (Independent Voice & SFX toggles!)
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [voiceVolume, setVoiceVolume] = useState(0.85);
  const [subtitle, setSubtitle] = useState(null);
  const [musicState, setMusicState] = useState(musicEngine.getState());
  const [stageEffectsEnabled, setStageEffectsEnabled] = useState(true);

  // === 5-MODE GTA-5 CAMERA, VEHICLES (F), CCTV, BOOKMARKS & 16-STEP CUSTOMER STATE ===
  const [cameraMode, setCameraMode] = useState('free'); // 'tp' | 'fp' | 'free' | 'cinematic' | 'cctv' | 'meeting'
  const [activeCctvIndex, setActiveCctvIndex] = useState(0);
  const [tpHeightOffset, setTpHeightOffset] = useState(0);
  const [tpTargetLock, setTpTargetLock] = useState(false);
  const [cameraBookmarks, setCameraBookmarks] = useState([
    { id: 'bm-front', name: 'Mặt tiền DUY QUANG BANK', pos: [0, 38, 114], target: [0, 14, 2] },
    { id: 'bm-street', name: 'Đại lộ & DQ Coffee / Mart', pos: [52, 22, 112], target: [0, 6, 68] },
  ]);
  const cameraLiveRef = useRef({ pos: [0, 38, 114], target: [0, 14, 2] });
  const [drivingVehicleId, setDrivingVehicleId] = useState(null);
  const [drivingSpeedKmh, setDrivingSpeedKmh] = useState(0);
  const [nearestVehicle, setNearestVehicle] = useState(null);
  const [playerActionLabel, setPlayerActionLabel] = useState('Sẵn sàng');
  const vehiclesPosRef = useRef(
    Object.fromEntries(INITIAL_DRIVABLE_VEHICLES.map((v) => [v.id, { ...v, speedKmh: 0 }]))
  );
  const [pointerLocked, setPointerLocked] = useState(false);
  const [playerDoorsOpen, setPlayerDoorsOpen] = useState(false);
  const [meetingDoorOpen, setMeetingDoorOpen] = useState(false);
  const [emergencyDoorOpen, setEmergencyDoorOpen] = useState(false);
  const [elevatorOpen, setElevatorOpen] = useState(false);
  const [nearestInteractable, setNearestInteractable] = useState(null);
  const [playerSeated, setPlayerSeated] = useState(false);
  const [playerSeatTransform, setPlayerSeatTransform] = useState(null);
  const [playerGreetingPulse, setPlayerGreetingPulse] = useState(0);
  const [journeyStep, setJourneyStep] = useState(1);
  const [selectedCustomerService, setSelectedCustomerService] = useState(BANK_SERVICES[0]);
  const [customerTicketNumber, setCustomerTicketNumber] = useState(null);
  const [savedReceipts, setSavedReceipts] = useState([]);
  const [activeModal, setActiveModal] = useState(null); // 'reception' | 'kiosk' | 'teller' | 'atm' | 'touchscreen' | 'receipts' | 'staff' | 'esc' | 'elevator'
  const [chatStaffEmployee, setChatStaffEmployee] = useState(null);

  const mobileInputRef = useRef({ moveX: 0, moveY: 0, sprint: false, lookDeltaX: 0, lookDeltaY: 0 });
  const playerTeleportRef = useRef(null);
  const playerStateRef = useRef({ x: CUSTOMER_SPAWN.x, y: 0.4, z: CUSTOMER_SPAWN.z, yaw: CUSTOMER_SPAWN.yaw });
  const greetedReceptionRef = useRef(false);
  const prevDoorOpenRef = useRef(false);
  const waitingCallTimerRef = useRef(null);
  const ticketCounterRef = useRef(101);

  // === SIMULATION CENTER (12 INDEPENDENT SCENARIOS — 9–10 STEPS EACH, NONE AUTO-START ON LOAD!) ===
  const [simStates, setSimStates] = useState(buildInitialSimStates);
  const [simSpeed, setSimSpeed] = useState(1);
  const [simFollowThirdPerson, setSimFollowThirdPerson] = useState(false);
  const simSpeedRef = useRef(1);
  const simFollowT3Ref = useRef(false);
  const simActorPosRef = useRef({ x: 0, y: 0.4, z: 38, rotY: Math.PI, active: false });
  const simCtrlRefs = useRef({});

  useEffect(() => {
    simSpeedRef.current = simSpeed;
  }, [simSpeed]);

  useEffect(() => {
    simFollowT3Ref.current = simFollowThirdPerson;
  }, [simFollowThirdPerson]);

  const meetingAbortRef = useRef(false);

  useEffect(() => {
    employeesRef.current = employees;
  }, [employees]);

  // Wait strictly until EVERY summoned meeting attendee has physically walked to their chair, turned inward, and settled seated
  const waitForMeetingAttendeesSeated = useCallback(
    async (attendeeIds = [], { isAborted = () => false, isPaused = () => false, onProgress = null } = {}) => {
      const empMap = new Map(employeesRef.current.map((e) => [e.id, e]));
      const targetIds = [...new Set(attendeeIds)].filter((id) => empMap.size === 0 || empMap.has(id));
      const total = targetIds.length;
      if (total === 0) return true;

      let lastSignature = '';
      while (true) {
        if (isAborted()) {
          setMeetingWaitingState(null);
          return false;
        }
        if (isPaused()) {
          await wait(120);
          continue;
        }
        const pendingIds = targetIds.filter((id) => !meetingSeatedIdsRef.current.has(id));
        const seatedCount = total - pendingIds.length;
        const pendingNames = pendingIds.map((id) => empMap.get(id)?.name || id);
        const signature = `${seatedCount}:${pendingIds.join(',')}`;
        if (signature !== lastSignature) {
          lastSignature = signature;
          const status = {
            seated: seatedCount,
            total,
            pendingNames,
            allSeated: pendingIds.length === 0,
          };
          setMeetingWaitingState(status);
          if (onProgress) onProgress(status);
        }
        if (pendingIds.length === 0) {
          setMeetingWaitingState({ seated: total, total, pendingNames: [], allSeated: true });
          return true;
        }
        await wait(120);
      }
    },
    []
  );

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((curr) => (curr && curr.message === message ? null : curr));
    }, 3600);
  }, []);

  const flyCamera = useCallback((pos, target) => {
    setCameraGoal({ pos, target, ts: Date.now() });
  }, []);

  const loadBootstrap = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await api.bootstrap();
      setEmployees(data.employees || []);
      setTasks(data.tasks || []);
      setMeetings(data.meetings || []);
      setReports(data.reports || []);
      setPayrollRuns(data.payrollRuns || []);
      setCustomerSims(data.customerSims || []);
      // Populate saved e-receipt archive from existing simulated transactions
      setSavedReceipts((prev) => {
        const fromDb = (data.customerSims || []).map((c) => ({
          receiptCode: c.receipt_code || `DQB-${c.id}`,
          customerName: c.customer_name,
          serviceName: c.service_name || 'Dịch vụ ngân hàng mô phỏng',
          amountLabel: c.amount_label || 'Dữ liệu mô phỏng',
          staffName: c.handled_by || 'Dư Quốc Việt',
          roomName: c.room_name || 'Quầy giao dịch',
          createdAt: c.created_at ? new Date(c.created_at).toLocaleString('vi-VN') : new Date().toLocaleString('vi-VN'),
          note: c.note || 'Giao dịch mô phỏng lưu trên hệ thống',
        }));
        const existingCodes = new Set(prev.map((r) => r.receiptCode));
        return [...prev, ...fromDb.filter((r) => !existingCodes.has(r.receiptCode))];
      });
      setVipBookings(data.vipBookings || []);
      setWorkHistory(data.workHistory || []);
      setAttendance(data.attendance || []);
      setLeaves(data.leaves || []);
      setRecruitment(data.recruitment || []);
      setTraining(data.training || []);
      setShifts(data.shifts || []);
      setHonors(data.honors || []);
      setCrmCustomers(data.crmCustomers || []);
      setCrmAppointments(data.crmAppointments || []);
      setCrmComplaints(data.crmComplaints || []);
      setCrmSurveys(data.crmSurveys || []);
      setFleetMaintenance(data.fleetMaintenance || []);
      setEnterpriseRecords(data.enterpriseRecords || []);
      setAutoModeLogs(data.autoModeLogs || []);
    } catch (err) {
      setLoadError(err.message || 'Không thể kết nối máy chủ DUY QUANG BANK');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
    const unsubVoice = voiceEngine.subscribe(setSubtitle);
    const unsubMusic = musicEngine.subscribe(setMusicState);
    return () => {
      unsubVoice();
      unsubMusic();
      voiceEngine.stopAll();
      musicEngine.pause();
    };
  }, [loadBootstrap]);

  useEffect(() => {
    voiceEngine.setEnabled(voiceEnabled);
  }, [voiceEnabled]);

  useEffect(() => {
    voiceEngine.setSfxEnabled(sfxEnabled);
  }, [sfxEnabled]);

  useEffect(() => {
    voiceEngine.setVolume(voiceVolume);
  }, [voiceVolume]);

  useEffect(() => {
    return () => {
      if (waitingCallTimerRef.current) clearTimeout(waitingCallTimerRef.current);
    };
  }, []);

  // Scenic Auto Camera Tour interval ("Camera tự động")
  useEffect(() => {
    if (!autoCameraTour) return;
    const tourStops = [
      { pos: [0, 54, 92], target: [0, 2, -2], label: 'Toàn cảnh 1 Sàn DUY QUANG BANK' },
      { pos: [0, 22, 50], target: [0, 1.5, 16], label: 'Khu Giao dịch & Sảnh lễ tân' },
      { pos: [-26, 22, 22], target: [-18, 1.5, -3], label: 'Khu Nghiệp vụ & Phòng Kế toán' },
      { pos: [26, 22, 8], target: [16, 1.5, -16.8], label: 'Khu Quản trị, IT & Phòng Dữ liệu AI' },
      { pos: [-16, 22, -6], target: [-18, 1.5, -31], label: 'Khu Lãnh đạo & Phòng họp lớn' },
      { pos: [96, 66, 118], target: [0, 6, 0], label: 'Toàn cảnh Thành phố Dubai 3D' },
    ];
    let idx = 0;
    const runStop = () => {
      const stop = tourStops[idx % tourStops.length];
      setViewMode('open');
      flyCamera(stop.pos, stop.target);
      showToast(`🎥 Camera tự động: ${stop.label}`);
      idx += 1;
    };
    runStop();
    const timer = setInterval(runStop, 5500);
    return () => clearInterval(timer);
  }, [autoCameraTour, flyCamera, showToast]);

  // Camera Helpers
  const handleFlyToLandmark = useCallback(
    (landmarkId) => {
      const lm = CITY_LANDMARKS.find((l) => l.id === landmarkId);
      if (!lm) return;
      if (landmarkId === 'dq-bank') {
        setViewMode('open');
        setIsolatedFloor(null);
      }
      flyCamera(lm.camPos, lm.camTarget);
      showToast(`Di chuyển camera tới: ${lm.name}`);
    },
    [flyCamera, showToast]
  );

  const handleSetBankView = useCallback(
    (mode, zone = null) => {
      setViewMode(mode);
      setIsolatedFloor(zone);
      if (mode === 'exterior') {
        flyCamera([0, 38, 114], [0, 14, 2]);
      } else if (zone === 1) {
        flyCamera([0, 30, 56], [0, 1, 18]);
      } else if (zone === 2) {
        flyCamera([0, 30, 28], [0, 1, -3]);
      } else if (zone === 3) {
        flyCamera([0, 30, 14], [0, 1, -16.5]);
      } else if (zone === 4) {
        flyCamera([0, 28, 2], [0, 1, -29.8]);
      } else {
        flyCamera([0, 56, 90], [0, 2, -2]);
      }
    },
    [flyCamera]
  );

  const handleSelectRoom = useCallback(
    (room) => {
      if (!room) return;
      setSelectedRoomId(room.id);
      setViewMode('open');
      setIsolatedFloor(room.floor);
      const fy = getFloorY(room.floor);
      flyCamera([room.x + 5, fy + 12.5, room.z + 15.5], [room.x, fy + 1.2, room.z]);
      showToast(`Đang xem: ${room.name} (Khu ${room.floor})`);
    },
    [flyCamera, showToast]
  );

  const handleSelectEmployee = useCallback(
    (emp) => {
      if (!emp) return;
      setSelectedEmployeeId(emp.id);
      const room = ROOM_MAP[emp.roomId];
      const rx = (room ? room.x : 0) + (emp.deskOffset?.[0] || 0);
      const rz = (room ? room.z : 0) + (emp.deskOffset?.[1] || 0);
      const fy = getFloorY(emp.floor);
      setViewMode('open');
      setIsolatedFloor(emp.floor);
      setSelectedRoomId(emp.roomId);
      flyCamera([rx + 4.5, fy + 8.0, rz + 10.5], [rx, fy + 1.4, rz]);
      setActiveModule('staff');
      setDrawerOpen(true);
    },
    [flyCamera]
  );

  const handleSelectBuilding = useCallback(
    (building) => {
      flyCamera([building.x + 24, building.h * 0.75 + 14, building.z + 32], [building.x, building.h * 0.4, building.z]);
      showToast(`Công trình Dubai: ${building.name}`);
    },
    [flyCamera, showToast]
  );

  // Employee Status & Salary Updates
  const handleUpdateEmployeeStatus = async (id, status) => {
    try {
      const updated = await api.updateEmployee(id, { status });
      setEmployees((prev) => prev.map((e) => (e.id === id ? updated : e)));
      showToast(`Đã cập nhật trạng thái ${updated.name}: ${status}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateEmployeeSalary = async (id, draft) => {
    try {
      const updated = await api.updateEmployee(id, draft);
      setEmployees((prev) => prev.map((e) => (e.id === id ? updated : e)));
      showToast(`Đã lưu bảng lương mới cho ${updated.name}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // ================= 7. TASK ASSIGNMENT 3D WORKFLOW =================
  const handleAssignTask = async (payload) => {
    try {
      const created = await api.createTask(payload);
      setTasks((prev) => [created, ...prev]);

      const emp = employees.find((e) => e.id === payload.employeeId);
      if (!emp) return;

      // Update employee status locally & fly camera right to them
      setEmployees((prev) =>
        prev.map((e) => (e.id === emp.id ? { ...e, status: 'Đang làm việc' } : e))
      );
      setSelectedEmployeeId(emp.id);
      setTaskHighlightId(emp.id);

      const room = ROOM_MAP[emp.roomId];
      const rx = (room ? room.x : 0) + (emp.deskOffset?.[0] || 0);
      const rz = (room ? room.z : 0) + (emp.deskOffset?.[1] || 0);
      const fy = getFloorY(emp.floor);
      const senderRoom = ROOM_MAP[activeRole === 'director' ? 'f4-director' : 'f4-deputy'];
      const fromPos = [senderRoom?.x || -36, fy, senderRoom?.z || -29.8];
      const toPos = [rx, fy, rz];

      setActiveTaskFx({
        employeeId: emp.id,
        employeeName: emp.name,
        department: emp.department,
        title: created.title,
        fromPos,
        toPos,
        progress: 10,
        stageLabel: 'Tiếp nhận chỉ đạo AI',
      });

      setViewMode('open');
      setIsolatedFloor(emp.floor);
      flyCamera([rx + 4.2, fy + 7.2, rz + 9.2], [rx, fy + 1.4, rz]);

      voiceEngine.playChime();
      await voiceEngine.speak({
        speaker: emp.name,
        role: `${emp.title} – ${emp.department}`,
        employeeId: emp.id,
        text: `Thưa ${payload.assignedBy}, tôi là ${emp.name}. Tôi đã nhận nhiệm vụ ${payload.title} với mức ưu tiên ${payload.priority} và đang triển khai ngay lập tức.`,
        pitch: emp.voicePitch,
        rate: emp.voiceRate,
        accent: '#38bdf8',
        priority: true,
      });

      // Detailed multi-stage AI execution persisted to SQLite
      const stages = [
        { prog: 35, label: 'Thu thập & phân tích dữ liệu' },
        { prog: 68, label: 'Xử lý nghiệp vụ & đối soát AI' },
        { prog: 90, label: 'Kiểm định chất lượng & lập báo cáo' },
        { prog: 100, label: 'Hoàn tất & nộp nghiệm thu' },
      ];
      for (const st of stages) {
        await wait(1900);
        setActiveTaskFx((curr) => (curr ? { ...curr, progress: st.prog, stageLabel: st.label } : null));
        const resultText =
          st.prog >= 100
            ? `Đã hoàn thành xuất sắc nhiệm vụ "${created.title}" và gửi báo cáo nghiệm thu cho ${payload.assignedBy}.`
            : `${st.label} (${st.prog}%).`;
        const updatedTask = await api.updateTask(created.id, {
          progress: st.prog,
          status: st.prog >= 100 ? 'Hoàn thành' : 'Đang thực hiện',
          resultSummary: resultText,
        });
        setTasks((prev) => prev.map((t) => (t.id === created.id ? updatedTask : t)));

        if (st.prog >= 100) {
          setTaskHighlightId(null);
          const refreshedEmps = await api.getEmployees();
          setEmployees(refreshedEmps);
          const hist = await api.getEmployeeHistory(emp.id);
          setWorkHistory((prev) => [...hist.slice(0, 2), ...prev]);
          voiceEngine.playChime();
          voiceEngine.speak({
            speaker: emp.name,
            role: `${emp.title} – ${emp.department}`,
            employeeId: emp.id,
            text: `Báo cáo lãnh đạo, tôi là ${emp.name} đã hoàn thành 100 phần trăm nhiệm vụ ${created.title} và cập nhật kết quả lên hệ thống.`,
            pitch: emp.voicePitch,
            rate: emp.voiceRate,
            accent: '#22c55e',
          });
          showToast(`${emp.name} đã hoàn thành nhiệm vụ!`, 'success');
          setTimeout(() => setActiveTaskFx(null), 2600);
        }
      }
    } catch (err) {
      setTaskHighlightId(null);
      showToast(err.message, 'error');
    }
  };

  // ================= 6. SMART MEETING & EMERGENCY MEETING 3D =================
  const handleStartMeeting = async ({ type, title, reason, priority, attendeeIds }) => {
    meetingAbortRef.current = false;
    voiceEngine.stopAll();
    setLiveTranscript([]);

    const isEmergency = type === 'emergency';
    const targetRoomId = isEmergency ? 'f4-emergency' : 'f4-boardroom';
    const targetRoom = ROOM_MAP[targetRoomId];
    const fy = getFloorY(4);

    // Move camera directly into Boardroom / Emergency War Room framing doorway + all conference chairs
    setViewMode('open');
    setIsolatedFloor(4);
    setSelectedRoomId(targetRoomId);
    flyCamera(
      [targetRoom.x + 1.5, fy + 13.5, targetRoom.z + 16.5],
      [targetRoom.x, fy + 1.0, targetRoom.z]
    );

    if (isEmergency) {
      setEmergencyBanner({ reason, priority });
      voiceEngine.playEmergencyAlarm();
    } else {
      voiceEngine.playChime();
    }

    const uniqueAttendeeIds = [...new Set(attendeeIds)];
    const initialPendingNames = uniqueAttendeeIds.map(
      (id) => employeesRef.current.find((e) => e.id === id)?.name || id
    );
    meetingSeatedIdsRef.current = new Set();
    setMeetingWaitingState({
      seated: 0,
      total: uniqueAttendeeIds.length,
      pendingNames: initialPendingNames,
      allSeated: false,
    });
    setActiveMeeting({
      type,
      title,
      reason,
      priority,
      attendeeIds: uniqueAttendeeIds,
      startedAt: Date.now(),
    });
    setEmployees((prev) =>
      prev.map((e) => (uniqueAttendeeIds.includes(e.id) ? { ...e, status: 'Đang vào họp' } : e))
    );

    showToast(`⏳ Đang chờ ${uniqueAttendeeIds.length} thành viên ngồi vào ghế phòng họp...`);

    // Strictly wait until EVERY attendee has walked in and sat down before anyone starts talking
    const readyToSpeak = await waitForMeetingAttendeesSeated(uniqueAttendeeIds, {
      isAborted: () => meetingAbortRef.current,
    });
    if (!readyToSpeak || meetingAbortRef.current) {
      setMeetingWaitingState(null);
      return;
    }

    setEmployees((prev) =>
      prev.map((e) => (uniqueAttendeeIds.includes(e.id) ? { ...e, status: 'Đang họp' } : e))
    );
    voiceEngine.playChime();
    showToast(`✅ Đủ ${uniqueAttendeeIds.length}/${uniqueAttendeeIds.length} thành viên đã ngồi ổn định — Bắt đầu cuộc họp!`, 'success');

    const findEmp = (id) => employeesRef.current.find((e) => e.id === id);
    const director = findEmp('exec-1');
    const deputy = findEmp('exec-2');

    // Construct realistic multi-speaker Vietnamese script
    const script = isEmergency
      ? [
          {
            emp: director,
            text: `Thông báo khẩn cấp toàn DUY QUANG BANK! Mức độ ${priority}. Lý do triệu tập: ${reason}. Đề nghị các trưởng khối báo cáo tình trạng ngay lập tức.`,
            accent: '#ef4444',
          },
          {
            emp: findEmp('emp-15'),
            text: 'Báo cáo Giám đốc Nguyễn Xuân Quang, Phòng Quản lý Rủi ro đã kích hoạt lá chắn kiểm soát thanh khoản và khoanh vùng toàn bộ giao dịch biến động trong vòng 30 giây.',
            accent: '#f97316',
          },
          {
            emp: findEmp('emp-22'),
            text: 'Báo cáo từ Phòng Công nghệ Thông tin IT: Hạ tầng máy chủ lõi và 5 trạm ATM Tầng 1 an toàn tuyệt đối, tường lửa AI đang lọc toàn bộ lưu lượng bất thường.',
            accent: '#06b6d4',
          },
          {
            emp: findEmp('emp-08'),
            text: 'Đội An ninh Bảo vệ tầng 1 đã tăng cường giám sát cổng chính, bãi xe VIP và sảnh giao dịch. Mọi hoạt động phục vụ khách hàng vẫn diễn ra ổn định.',
            accent: '#38bdf8',
          },
          {
            emp: deputy,
            text: 'Thưa Giám đốc, Phó Giám đốc Phạm Minh Duy đề xuất phân luồng trực chiến 24 giờ cho Khối Rủi ro, IT và Kiểm soát giao dịch cho đến khi chỉ số về mức bình thường.',
            accent: '#38bdf8',
          },
          {
            emp: director,
            text: 'Kết luận chỉ đạo khẩn cấp: Nhất trí phương án của Phó Giám đốc Phạm Minh Duy. Giao Phòng IT và Phòng Rủi ro giám sát liên tục, báo cáo lại sau mỗi giờ. Các đơn vị thực hiện ngay!',
            accent: '#fde047',
          },
        ]
      : [
          {
            emp: director,
            text: `Chào mừng Ban Lãnh đạo và các Trưởng phòng đến phiên họp hôm nay với chủ đề: ${title}. Mời Phó Giám đốc Phạm Minh Duy báo cáo tổng quan trước.`,
            accent: '#f5d061',
          },
          {
            emp: deputy,
            text: 'Kính thưa Giám đốc Nguyễn Xuân Quang, hiện 4 tầng ngân hàng và 30 nhân sự AI đang đạt hiệu suất trung bình trên 95 phần trăm. Tôi đề xuất đẩy mạnh đồng bộ dịch vụ VIP và quy trình số hóa.',
            accent: '#38bdf8',
          },
          {
            emp: findEmp(attendeeIds[2] || 'emp-10'),
            text: 'Đề xuất từ khối Kinh doanh: Mở rộng chương trình xe sang đưa đón khách hàng VIP từ khách sạn 5 sao và Grand Mall để tăng tỷ lệ mở tài khoản cao cấp.',
            accent: '#10b981',
          },
          {
            emp: findEmp(attendeeIds[3] || 'emp-11'),
            text: 'Phòng Kế toán báo cáo nguồn vốn mô phỏng dồi dào, bảng lương và thưởng KPI cho 30 nhân sự đã sẵn sàng chi trả minh bạch đúng hạn.',
            accent: '#f59e0b',
          },
          {
            emp: findEmp(attendeeIds[4] || 'emp-27'),
            text: 'Phòng Dữ liệu và AI kiến nghị kích hoạt mô hình tự động hóa báo cáo thời gian thực giúp Ban Lãnh đạo ra quyết định nhanh gấp ba lần.',
            accent: '#22d3ee',
          },
          {
            emp: director,
            text: `Tổng kết cuộc họp: Tôi phê duyệt toàn bộ đề xuất triển khai ${title}. Giao Phó Giám đốc Phạm Minh Duy điều phối các phòng ban thực thi đúng tiến độ. Hệ thống AI vui lòng xuất biên bản cuộc họp.`,
            accent: '#f5d061',
          },
        ];

    const recorded = [];
    for (const turn of script) {
      if (meetingAbortRef.current) break;
      if (!turn.emp) continue;
      const line = {
        speaker: turn.emp.name,
        role: turn.emp.title,
        text: turn.text,
      };
      recorded.push(line);
      setLiveTranscript((prev) => [...prev, line]);
      await voiceEngine.speak({
        speaker: turn.emp.name,
        role: `${turn.emp.title} – ${turn.emp.department}`,
        employeeId: turn.emp.id,
        text: turn.text,
        pitch: turn.emp.voicePitch,
        rate: turn.emp.voiceRate,
        accent: turn.accent,
      });
    }

    if (!meetingAbortRef.current) {
      const attendeeNames = attendeeIds.map((id) => findEmp(id)?.name).filter(Boolean);
      const conclusion = isEmergency
        ? `Kích hoạt trực chiến kiểm soát rủi ro và bảo mật hệ thống IT/An ninh theo chỉ đạo Giám đốc Nguyễn Xuân Quang về sự việc: ${reason}`
        : `Thông qua kế hoạch "${title}". Phân công Phó Giám đốc Phạm Minh Duy điều phối triển khai cùng các trưởng phòng.`;
      const minutes = [
        `BIÊN BẢN ${isEmergency ? 'HỌP KHẨN CẤP' : 'CUỘC HỌP HỘI ĐỒNG QUẢN TRỊ'} – DUY QUANG BANK`,
        `Thời gian: ${new Date().toLocaleString('vi-VN')}`,
        `Chủ trì: Giám đốc Nguyễn Xuân Quang | Đồng chủ trì: Phó Giám đốc Phạm Minh Duy`,
        `Chủ đề: ${title}`,
        `Thành phần (${attendeeNames.length}): ${attendeeNames.join(', ')}`,
        `--- NỘI DUNG THẢO LUẬN ---`,
        ...recorded.map((r, idx) => `${idx + 1}. ${r.speaker} (${r.role}): ${r.text}`),
        `--- KẾT LUẬN AI TỔNG HỢP ---`,
        conclusion,
      ].join('\n');

      try {
        const saved = await api.saveMeeting({
          type,
          title,
          reason,
          priority,
          host: 'Nguyễn Xuân Quang (Giám đốc)',
          attendees: attendeeNames,
          transcript: recorded,
          conclusion,
          minutes,
        });
        setMeetings((prev) => [saved, ...prev]);

        // Auto-assign follow-up task on Emergency Meeting!
        if (isEmergency) {
          const emgTask = await api.createTask({
            employeeId: 'emp-15',
            title: `[KHẨN CẤP] Xử lý ứng phó: ${reason.slice(0, 65)}`,
            description: conclusion,
            deadline: new Date().toISOString().slice(0, 10),
            priority: 'Khẩn cấp',
            assignedBy: 'Nguyễn Xuân Quang',
          });
          setTasks((prev) => [emgTask, ...prev]);
        }
        showToast('AI đã tổng hợp kết luận & lưu biên bản cuộc họp vào SQLite!', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    // Return staff back to desks gracefully after meeting ends
    setTimeout(() => {
      setActiveMeeting(null);
      setMeetingWaitingState(null);
      meetingSeatedIdsRef.current = new Set();
      setEmergencyBanner(null);
      api.getEmployees().then(setEmployees).catch(() => {});
    }, 2200);
  };

  const handleEndMeeting = () => {
    meetingAbortRef.current = true;
    voiceEngine.stopAll();
    setActiveMeeting(null);
    setMeetingWaitingState(null);
    meetingSeatedIdsRef.current = new Set();
    setEmergencyBanner(null);
    api.getEmployees().then(setEmployees).catch(() => {});
    showToast('Đã kết thúc cuộc họp, nhân sự trở về phòng ban.');
  };

  // ================= 8. REPORTS =================
  const handleSaveReport = async (reportType) => {
    try {
      const saved = await api.generateReport({ reportType });
      setReports((prev) => [saved, ...prev]);
      showToast(`Đã lưu "${saved.title}" vào CSDL SQLite!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleReadReportAloud = (report) => {
    voiceEngine.speak({
      speaker: 'AI Phân tích Báo cáo – Hoàng Việt Anh',
      role: 'Phòng Dữ liệu và AI',
      employeeId: 'emp-27',
      text: `${report.title}. ${report.summary}`,
      pitch: 1.0,
      rate: 1.02,
      accent: '#22d3ee',
      priority: true,
    });
  };

  // ================= 9. TRẢ LƯƠNG 3D ACCOUNTING SIMULATION =================
  const handleRunPayroll3D = async (period = 'Tháng 12/2026') => {
    setActiveModule('finance');
    setFinanceSubTab('payroll');
    setDrawerOpen(true);
    setPayrollActive(true);
    setPayrollStage({ period, label: 'Bước 1/4: Kiểm duyệt ngày công & giờ làm (32/32 nhân sự)', percent: 25 });

    // Move camera directly into Phòng kế toán on the single floor
    const accRoom = ROOM_MAP['f2-accounting'];
    const fy = getFloorY(2);
    setViewMode('open');
    setIsolatedFloor(2);
    setSelectedRoomId('f2-accounting');
    flyCamera([accRoom.x + 3, fy + 10.5, accRoom.z + 13.0], [accRoom.x, fy + 1.2, accRoom.z]);

    voiceEngine.playChime();
    const totalEst = employees.reduce(
      (s, e) => s + Math.round((e.baseSalary / 26) * e.workdays) + e.allowance + e.bonus,
      0
    );

    await voiceEngine.speak({
      speaker: 'Đào Hải Phong',
      role: 'Kế toán trưởng – Phòng kế toán',
      employeeId: 'emp-11',
      text: `Thưa Giám đốc Nguyễn Xuân Quang, Phòng Kế toán đã nhận lệnh trả lương kỳ ${period}. Chúng tôi đang kiểm duyệt bảng công, phụ cấp và thưởng hiệu suất của toàn bộ 32 nhân sự.`,
      pitch: 0.91,
      rate: 0.98,
      accent: '#f59e0b',
      priority: true,
    });

    setPayrollStage({ period, label: 'Bước 2/4: Tính lương cơ bản, phụ cấp & thưởng KPI AI', percent: 55 });
    // Pull camera slightly wider so user sees the glowing golden payment beams flying to all 32 desks!
    flyCamera([0, 44, 52], [0, 2, -6]);
    await wait(1200);
    setPayrollStage({ period, label: 'Bước 3/4: Giải ngân mô phỏng tới toàn bộ 32 nhân sự 3D...', percent: 82 });

    await voiceEngine.speak({
      speaker: 'Nguyễn Ngọc Vương',
      role: 'Chuyên viên Kế toán Tiền lương',
      employeeId: 'emp-12',
      text: `Đã hoàn tất hạch toán bảng lương mô phỏng với tổng ngân sách ${formatVND(totalEst)}. Hệ thống đã giải ngân mô phỏng tới 32 nhân sự và phát hành phiếu lương điện tử PDF.`,
      pitch: 0.99,
      rate: 1.02,
      accent: '#10b981',
    });

    try {
      const savedRun = await api.runPayroll({ period });
      setPayrollRuns((prev) => [savedRun, ...prev]);
      setPayrollStage({ period, label: `Bước 4/4: Hoàn tất chi trả mô phỏng (${formatVND(savedRun.total_payout)})`, percent: 100 });
      showToast(`Hoàn tất trả lương mô phỏng ${period} (${formatVND(savedRun.total_payout)})!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setTimeout(() => {
        setPayrollActive(false);
        setPayrollStage(null);
      }, 2800);
    }
  };

  // ================= 12. 3D CUSTOMER 10-STEP SIMULATION =================
  const handleStartCustomerSim = async ({ customerName, serviceId, customAmount }) => {
    const service = BANK_SERVICES.find((s) => s.id === serviceId) || BANK_SERVICES[0];
    const targetRoom = ROOM_MAP[service.roomId] || ROOM_MAP['f1-tellers'];
    const tellerEmp =
      employees.find((e) => e.roomId === service.roomId) ||
      employees.find((e) => e.id === 'emp-02');
    const receptionEmp = employees.find((e) => e.id === 'emp-01');
    const guideEmp = employees.find((e) => e.id === 'emp-09');

    setViewMode('open');
    setIsolatedFloor(1);
    flyCamera([4, 19.5, 52], [0, 1.5, 24]);

    const updateStep = (stepIndex, stepLabel, targetPos) => {
      setActiveCustomerSim({
        customerName,
        serviceName: service.name,
        serviceRoomId: service.roomId,
        stepIndex,
        stepLabel,
        targetPos,
      });
    };

    // 1. Spawn outside bank plaza
    updateStep(0, 'Xuất hiện ngoài quảng trường', [0, 0.4, 42.5]);
    await wait(1600);

    // 2. Walk through main entrance
    updateStep(1, 'Bước vào cổng chính', [0, 0.4, 34.0]);
    await wait(1500);

    // 3. Reception greets customer by AI voice
    updateStep(2, 'Lễ tân chào đón', [0, 0.4, 28.0]);
    voiceEngine.playChime();
    await voiceEngine.speak({
      speaker: receptionEmp?.name || 'Nguyễn Văn Đức',
      role: 'Trưởng nhóm Lễ tân – Sảnh lễ tân',
      employeeId: receptionEmp?.id || 'emp-01',
      text: `DUY QUANG BANK xin kính chào quý khách ${customerName}! Mời quý khách chọn dịch vụ trên màn hình thông minh tại sảnh.`,
      pitch: 1.05,
      rate: 1.02,
      accent: '#d4af37',
      priority: true,
    });

    // 4. Customer selects service
    updateStep(3, `Chọn: ${service.name}`, [10.0, 0.4, 26.5]);
    await wait(1400);

    // 5. Guided to service counter
    updateStep(4, `Hướng dẫn tới ${targetRoom.name}`, [targetRoom.x, 0.4, targetRoom.z + 4.5]);
    flyCamera([targetRoom.x + 5, 13.0, targetRoom.z + 15], [targetRoom.x, 1.2, targetRoom.z]);
    await voiceEngine.speak({
      speaker: guideEmp?.name || 'Huỳnh Tuấn Anh',
      role: 'Hướng dẫn khách hàng',
      employeeId: guideEmp?.id || 'emp-09',
      text: `Mời quý khách di chuyển vào ${targetRoom.name}, chuyên viên ${tellerEmp?.name || 'Dư Quốc Việt'} đã sẵn sàng phục vụ.`,
      pitch: 1.04,
      rate: 1.03,
      accent: '#06b6d4',
    });

    // 6 & 7. Teller receives & processes transaction
    updateStep(5, `Tiếp nhận tại ${targetRoom.name}`, [targetRoom.x, 0.4, targetRoom.z + 2.2]);
    await wait(1100);
    updateStep(6, 'Đang xử lý giao dịch mô phỏng...', [targetRoom.x, 0.4, targetRoom.z + 1.8]);
    await voiceEngine.speak({
      speaker: tellerEmp?.name || 'Dư Quốc Việt',
      role: `${tellerEmp?.title || 'Chuyên viên Giao dịch'} – ${targetRoom.name}`,
      employeeId: tellerEmp?.id || 'emp-02',
      text: `Xin chào quý khách ${customerName}, tôi đang xử lý hồ sơ ${service.name} mô phỏng cho quý khách. Xác thực thông tin đã hoàn tất.`,
      pitch: tellerEmp?.voicePitch || 0.98,
      rate: 1.02,
      accent: '#38bdf8',
    });

    // 8 & 9. Save simulated transaction & print receipt
    updateStep(7, 'Hoàn tất giao dịch mô phỏng', [targetRoom.x, 0.4, targetRoom.z + 1.8]);
    try {
      const savedSim = await api.createCustomerSim({
        customerName,
        serviceId: service.id,
        handledBy: tellerEmp?.name || 'Dư Quốc Việt',
        roomName: targetRoom.name,
        customAmount,
      });
      setCustomerSims((prev) => [savedSim, ...prev]);
      setLatestReceipt(savedSim);
      updateStep(8, `Đã in hóa đơn ${savedSim.receipt_code}`, [targetRoom.x, 0.4, targetRoom.z + 2.6]);
      showToast(`Đã hoàn tất giao dịch mô phỏng & tạo hóa đơn ${savedSim.receipt_code}!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }

    await wait(1600);

    // 10. Customer walks out with receipt
    updateStep(9, 'Nhận hóa đơn & rời ngân hàng', [0, 0.4, 42.5]);
    flyCamera([0, 18, 56], [0, 1.5, 32]);
    await wait(2400);
    setActiveCustomerSim(null);
  };

  // ================= 10. VIP LUXURY SHUTTLE 3D WORKFLOW =================
  const handleDispatchVipCar = async ({ customerName, customerTier, pickupLocation, vehicleId }) => {
    const car = VIP_FLEET.find((c) => c.id === vehicleId) || VIP_FLEET[0];
    let booking = null;
    try {
      booking = await api.createVipBooking({
        customerName,
        customerTier,
        pickupLocation,
        vehicleId,
        assignedAdvisor: 'Phan Bá Định',
      });
      setVipBookings((prev) => [booking, ...prev]);
    } catch (err) {
      showToast(err.message, 'error');
      return;
    }

    setViewMode('open');
    setIsolatedFloor(null);
    setActiveVipRide({
      bookingId: booking.id,
      customerName,
      pickupLocation,
      vehicleId,
      vehicleModel: car.model,
      driverName: car.driver,
      stage: 'driving',
      carProgress: 0,
    });

    voiceEngine.speak({
      speaker: `Tài xế VIP ${car.driver}`,
      role: `${car.model} (${car.plate})`,
      text: `Đã đón quý khách ${customerName} hạng ${customerTier} tại ${pickupLocation}. Xe đang di chuyển trên đại lộ Dubai tiến về sảnh chính DUY QUANG BANK.`,
      pitch: 0.9,
      rate: 1.0,
      accent: '#f5d061',
      priority: true,
    });

    // Smoothly animate luxury car progress 0 -> 1 over ~6.5 seconds while Camera follows!
    const totalSteps = 65;
    for (let i = 1; i <= totalSteps; i++) {
      await wait(95);
      setActiveVipRide((curr) => (curr ? { ...curr, carProgress: i / totalSteps } : null));
    }

    // Car arrived at Portico! Escort VIP customer into the 1-floor lobby -> Phòng VIP
    setActiveVipRide((curr) => (curr ? { ...curr, stage: 'arrived', carProgress: 1 } : null));
    setViewMode('open');
    setIsolatedFloor(1);
    flyCamera([2, 17, 50], [0, 1.5, 26]);

    setActiveVipGuest({ customerName, stepLabel: 'Xuống xe sang tại sảnh chính', targetPos: [0, 0.4, 36.5] });
    await wait(1400);
    setActiveVipGuest({ customerName, stepLabel: 'Nhân viên tiếp đón dẫn vào sảnh', targetPos: [0, 0.4, 26.5] });
    await voiceEngine.speak({
      speaker: 'Nguyễn Văn Đức',
      role: 'Trưởng nhóm Lễ tân',
      employeeId: 'emp-01',
      text: `Chào mừng quý khách VIP ${customerName} đến với DUY QUANG BANK. Xin mời quý khách vào Phòng VIP.`,
      pitch: 1.05,
      rate: 1.0,
      accent: '#d4af37',
    });

    // Walk into Phòng VIP (-18, 0.4, 14)
    setActiveVipGuest({ customerName, stepLabel: 'Vào Phòng VIP – Tư vấn đặc quyền', targetPos: [-18, 0.4, 14.0] });
    flyCamera([-14, 13, 28], [-18, 1.2, 12.0]);
    await voiceEngine.speak({
      speaker: 'Phan Bá Định',
      role: 'Quản lý Khách hàng VIP – Phòng VIP',
      employeeId: 'emp-05',
      text: `Kính chào quý khách ${customerName}, tôi là Phan Bá Định. Phòng VIP đã chuẩn bị sẵn hồ sơ tư vấn tài chính đặc quyền cho quý khách.`,
      pitch: 0.9,
      rate: 0.97,
      accent: '#f5d061',
    });

    if (booking?.id) {
      const done = await api.updateVipBooking(booking.id, { status: 'Hoàn thành' }).catch(() => null);
      if (done) {
        setVipBookings((prev) => prev.map((b) => (b.id === done.id ? done : b)));
      }
    }
    showToast(`Hoàn tất đưa đón khách hàng VIP ${customerName} vào Phòng VIP!`, 'success');
    setTimeout(() => {
      setActiveVipRide(null);
      setActiveVipGuest(null);
    }, 2500);
  };

  // Launch Dedicated 3D Birthday Gala for Thầy Lê Trung Hiếu (29/12/2026)
  const handleOpenBirthdayEvent = () => {
    voiceEngine.stopAll();
    musicEngine.pause();
    setDrawerOpen(false);
    setActiveModal(null);
    setBirthdayMode(true);
  };

  // Module Navigation handler
  const handleSelectModule = (modId) => {
    if (modId === 'birthday') {
      handleOpenBirthdayEvent();
      return;
    }
    if (modId === 'fp-shortcut') {
      handleSelectCameraMode('fp');
      return;
    }
    if (modId === 'tp-shortcut') {
      handleSelectCameraMode('tp');
      return;
    }
    if (activeModule === modId && drawerOpen) {
      setDrawerOpen(false);
      return;
    }
    setActiveModule(modId);
    setDrawerOpen(true);
    if (modId === 'entertainment') {
      handleFlyToLandmark('entertainment-district');
    } else if (modId === 'bank3d') {
      handleSetBankView('open', null);
    } else if (modId === 'meeting') {
      setViewMode('open');
      setIsolatedFloor(4);
      const r = ROOM_MAP['f4-boardroom'];
      flyCamera([r.x + 4, getFloorY(4) + 12, r.z + 15], [r.x, getFloorY(4) + 1, r.z]);
    } else if (modId === 'emergency') {
      setViewMode('open');
      setIsolatedFloor(4);
      const r = ROOM_MAP['f4-emergency'];
      flyCamera([r.x + 4, getFloorY(4) + 12, r.z + 15], [r.x, getFloorY(4) + 1, r.z]);
    }
  };

  const handleResetDatabase = async () => {
    try {
      await api.resetSystem();
      await loadBootstrap();
      showToast('Đã khôi phục toàn bộ dữ liệu chuẩn DUY QUANG BANK!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // ================= ADDITIVE HR / CRM / FLEET / ENTERPRISE / EVENTS HANDLERS =================
  const handleCheckinAll = async () => {
    try {
      const list = await api.checkinAll();
      setAttendance(list);
      const emps = await api.getEmployees();
      setEmployees(emps);
      voiceEngine.playChime();
      showToast('Đã tự động chấm công cho toàn bộ 30 nhân sự AI!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateLeave = async (payload) => {
    try {
      const created = await api.createLeave(payload);
      setLeaves((prev) => [created, ...prev]);
      showToast('Đã gửi đơn nghỉ phép vào hệ thống HR.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleApproveLeave = async (id, status) => {
    try {
      const updated = await api.updateLeave(id, { status, approvedBy: activeRole === 'director' ? 'Nguyễn Xuân Quang' : 'Phạm Minh Duy' });
      setLeaves((prev) => prev.map((l) => (l.id === id ? updated : l)));
      const emps = await api.getEmployees();
      setEmployees(emps);
      showToast('Đã phê duyệt nghỉ phép & đồng bộ trạng thái 3D!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateRecruitment = async (payload) => {
    try {
      const created = await api.createRecruitment(payload);
      setRecruitment((prev) => [created, ...prev]);
      showToast('Đã lưu hồ sơ ứng viên tuyển dụng!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAdvanceRecruitment = async (id, stage) => {
    try {
      const updated = await api.updateRecruitment(id, { stage });
      setRecruitment((prev) => prev.map((r) => (r.id === id ? updated : r)));
      showToast(`Đã chuyển vòng ứng viên sang: ${stage}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateTraining = async (payload) => {
    try {
      const created = await api.createTraining(payload);
      setTraining((prev) => [created, ...prev]);
      showToast('Đã mở khóa đào tạo mới!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCompleteTraining = async (id) => {
    try {
      const updated = await api.updateTraining(id, { progress: 100, status: 'Hoàn thành' });
      setTraining((prev) => prev.map((t) => (t.id === id ? updated : t)));
      showToast('Đã hoàn tất khóa đào tạo 100%!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateShift = async (employeeId, shiftName) => {
    try {
      const updated = await api.updateShift(employeeId, { shiftName });
      setShifts((prev) => prev.map((s) => (s.employee_id === employeeId ? updated : s)));
      showToast(`Đã cập nhật ca trực: ${shiftName}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleTriggerHonorCeremony = async (emp, awardTitle) => {
    try {
      const created = await api.createHonor({
        employeeId: emp.id,
        awardTitle,
        honoredBy: 'Nguyễn Xuân Quang (Giám đốc)',
      });
      setHonors((prev) => [created, ...prev]);
      const emps = await api.getEmployees();
      setEmployees(emps);

      setHonorEvent({ employeeName: emp.name, awardTitle });
      setStageEffectsEnabled(true);
      handleFlyToLandmark('entertainment-district');
      voiceEngine.playChime();
      await voiceEngine.speak({
        speaker: 'Nguyễn Xuân Quang',
        role: 'Giám đốc – Lễ Vinh Danh DUY QUANG BANK',
        employeeId: 'exec-1',
        text: `Nhiệt liệt chúc mừng và vinh danh ${emp.name}, ${emp.title} tại ${emp.department}, đạt danh hiệu ${awardTitle} với hiệu suất ${emp.performance} phần trăm và phần thưởng 3 triệu đồng mô phỏng!`,
        pitch: 0.82,
        rate: 0.96,
        accent: '#fde047',
        priority: true,
      });
      showToast(`🏆 Đã vinh danh ${emp.name} trên Sân khấu Dubai!`, 'success');
      setTimeout(() => setHonorEvent(null), 9000);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleTriggerMusicEvent = () => {
    setStageEffectsEnabled(true);
    handleFlyToLandmark('entertainment-district');
    musicEngine.play();
    voiceEngine.speak({
      speaker: 'MC Sự kiện AI – DUY QUANG BANK',
      role: 'Khu Giải trí & Biểu diễn Dubai',
      text: 'Chào mừng quý khách đến với Đêm nhạc Dubai Smart Banking! Ánh sáng sân khấu LED và các nghệ sĩ AI đã sẵn sàng biểu diễn.',
      pitch: 1.08,
      rate: 1.03,
      accent: '#f5d061',
      priority: true,
    });
    showToast('🎵 Đã khai mạc Sự kiện Âm nhạc Dubai 3D!', 'success');
  };

  const handleCreateCrmCustomer = async (payload) => {
    try {
      const created = await api.createCrmCustomer(payload);
      setCrmCustomers((prev) => [created, ...prev]);
      showToast(`Đã lưu khách hàng CRM: ${created.name}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateAppointment = async (payload) => {
    try {
      const created = await api.createAppointment(payload);
      setCrmAppointments((prev) => [created, ...prev]);
      showToast('Đã đặt lịch tư vấn khách hàng!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateComplaint = async (payload) => {
    try {
      const created = await api.createComplaint(payload);
      setCrmComplaints((prev) => [created, ...prev]);
      showToast('Đã tiếp nhận phản ánh & phân công Phòng CSKH.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleResolveComplaint = async (id) => {
    try {
      const updated = await api.updateComplaint(id, { status: 'Đã giải quyết' });
      setCrmComplaints((prev) => prev.map((c) => (c.id === id ? updated : c)));
      showToast('Đã giải quyết khiếu nại khách hàng!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateSurvey = async (payload) => {
    try {
      const created = await api.createSurvey(payload);
      setCrmSurveys((prev) => [created, ...prev]);
      showToast('Đã ghi nhận khảo sát hài lòng CSAT!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateMaintenance = async (payload) => {
    try {
      const created = await api.createMaintenance(payload);
      setFleetMaintenance((prev) => [created, ...prev]);
      showToast('Đã lên lịch bảo dưỡng xe VIP!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCompleteMaintenance = async (id) => {
    try {
      const updated = await api.updateMaintenance(id, { status: 'Hoàn thành' });
      setFleetMaintenance((prev) => prev.map((m) => (m.id === id ? updated : m)));
      showToast('Xe VIP đã hoàn tất bảo dưỡng & sẵn sàng hoạt động!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateEnterprise = async (payload) => {
    try {
      const created = await api.createEnterpriseRecord(payload);
      setEnterpriseRecords((prev) => [created, ...prev]);
      showToast('Đã lưu hồ sơ doanh nghiệp vào SQLite!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateEnterpriseStatus = async (id, status) => {
    try {
      const updated = await api.updateEnterpriseRecord(id, { status });
      setEnterpriseRecords((prev) => prev.map((r) => (r.id === id ? updated : r)));
      showToast(`Đã cập nhật trạng thái: ${status}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // ================= 2. AUTO MODE (TỰ ĐỘNG VẬN HÀNH TOÀN NGÂN HÀNG) =================
  const autoWait = async (baseMs) => {
    let elapsed = 0;
    while (elapsed < baseMs) {
      if (!autoRef.current.running) return false;
      if (autoRef.current.paused) {
        await wait(250);
        continue;
      }
      const step = 150;
      await wait(step);
      elapsed += step * autoRef.current.speed;
    }
    return autoRef.current.running;
  };

  const pushAutoLog = async (phase, message) => {
    setAutoModeState((s) => ({ ...s, phaseLabel: `${phase}: ${message}` }));
    try {
      const log = await api.logAutoMode({ phase, message });
      setAutoModeLogs((prev) => [log, ...prev]);
    } catch {
      // ignore
    }
  };

  const handleStartAutoMode = async () => {
    if (autoRef.current.running) return;
    autoRef.current = { running: true, paused: false, speed: autoModeState.speed || 1 };
    setAutoModeState((s) => ({ ...s, running: true, paused: false, phaseLabel: '08:00 – Khởi động ngày làm việc...' }));
    showToast('⚡ Đã BẬT chế độ Tự Động Vận Hành (Auto Mode)!', 'success');

    // Step 1: Morning check-in & Day Sky
    setTimeOfDay('day');
    setViewMode('open');
    setIsolatedFloor(null);
    flyCamera([0, 56, 92], [0, 2, -2]);
    await pushAutoLog('08:00 Chấm công', '30 nhân sự AI đi làm & tự động chấm công sinh trắc học.');
    await handleCheckinAll();
    if (!(await autoWait(2600))) return;

    // Step 2: Brief Morning Standup Meeting in Boardroom (wait for everyone to sit down first!)
    await pushAutoLog('08:30 Họp giao ban', 'Ban Lãnh đạo và các Trưởng phòng đang di chuyển vào phòng họp...');
    const brd = ROOM_MAP['f4-boardroom'];
    flyCamera([brd.x + 1.5, 13.5, brd.z + 16.5], [brd.x, 1.0, brd.z]);
    const briefIds = ['exec-1', 'exec-2', 'emp-10', 'emp-11', 'emp-19', 'emp-22', 'emp-27'];
    meetingSeatedIdsRef.current = new Set();
    setMeetingWaitingState({
      seated: 0,
      total: briefIds.length,
      pendingNames: briefIds.map((id) => employeesRef.current.find((e) => e.id === id)?.name || id),
      allSeated: false,
    });
    setActiveMeeting({
      type: 'standard',
      title: 'Họp giao ban Tự động Đầu ngày',
      attendeeIds: briefIds,
      startedAt: Date.now(),
    });
    setEmployees((prev) =>
      prev.map((e) => (briefIds.includes(e.id) ? { ...e, status: 'Đang vào họp' } : e))
    );
    const autoReady = await waitForMeetingAttendeesSeated(briefIds, {
      isAborted: () => !autoRef.current.running,
      isPaused: () => autoRef.current.paused,
    });
    if (!autoReady) {
      setActiveMeeting(null);
      setMeetingWaitingState(null);
      return;
    }
    setEmployees((prev) =>
      prev.map((e) => (briefIds.includes(e.id) ? { ...e, status: 'Đang họp' } : e))
    );
    voiceEngine.playChime();
    await pushAutoLog('08:30 Họp giao ban', 'Đủ 7/7 thành viên đã ngồi vào ghế — bắt đầu họp giao ban đầu ngày.');
    await voiceEngine.speak({
      speaker: 'Nguyễn Xuân Quang',
      role: 'Giám đốc – Auto Mode',
      employeeId: 'exec-1',
      text: 'Chế độ tự động vận hành kích hoạt. Chúc toàn thể 30 nhân sự DUY QUANG BANK một ngày làm việc hiệu quả cao.',
      pitch: 0.82,
      rate: 1.0,
      accent: '#f5d061',
      priority: true,
    });
    if (!(await autoWait(2200))) {
      setActiveMeeting(null);
      setMeetingWaitingState(null);
      return;
    }
    setActiveMeeting(null);
    setMeetingWaitingState(null);
    meetingSeatedIdsRef.current = new Set();

    // Step 3: Auto Assign & Execute Task
    await pushAutoLog('09:30 Giao nhiệm vụ AI', 'Tự động giao nhiệm vụ rà soát tín dụng & tối ưu AI cho Hoàng Việt Anh.');
    await handleAssignTask({
      employeeId: 'emp-27',
      title: '[Auto] Tối ưu dữ liệu giao dịch thời gian thực',
      description: 'Nhiệm vụ tự động khởi tạo bởi Auto Mode.',
      deadline: new Date().toISOString().slice(0, 10),
      priority: 'Cao',
      assignedBy: 'Nguyễn Xuân Quang',
    });
    if (!(await autoWait(2000))) return;

    // Step 4: Auto 3D Customer Visit
    await pushAutoLog('11:00 Khách hàng 3D', 'Khách hàng tự động vào ngân hàng thực hiện giao dịch mô phỏng.');
    await handleStartCustomerSim({
      customerName: 'Trần Gia Minh (Auto)',
      serviceId: 'savings',
    });
    if (!(await autoWait(2000))) return;

    // Step 5: Auto AI Daily Report Generation
    setTimeOfDay('sunset');
    await pushAutoLog('16:30 Báo cáo AI', 'Hệ thống tự động tổng hợp báo cáo ngày & lưu vào SQLite.');
    await handleSaveReport('daily');
    if (!(await autoWait(2200))) return;

    // Step 6: End of Workday -> Glamorous Dubai Night LEDs
    setTimeOfDay('night');
    flyCamera([0, 56, 94], [0, 2, -2]);
    await pushAutoLog('17:30 Kết thúc ngày', 'Hoàn tất chu trình vận hành tự động & bật toàn bộ đèn LED Dubai ban đêm!');
    voiceEngine.speak({
      speaker: 'Trợ lý AI DUY QUANG BANK',
      role: 'Auto Mode',
      text: 'Đã hoàn tất trọn vẹn 1 ngày vận hành tự động tại DUY QUANG BANK. Toàn bộ dữ liệu chấm công, nhiệm vụ, giao dịch và báo cáo đã lưu vào cơ sở dữ liệu.',
      pitch: 1.0,
      rate: 1.02,
      accent: '#38bdf8',
    });

    autoRef.current.running = false;
    setAutoModeState((s) => ({ ...s, running: false, paused: false }));
    showToast('✅ Auto Mode đã hoàn tất chu trình 1 ngày làm việc!', 'success');
  };

  const handlePauseAutoMode = () => {
    autoRef.current.paused = true;
    setAutoModeState((s) => ({ ...s, paused: true }));
    showToast('⏸ Đã tạm dừng Auto Mode.');
  };

  const handleResumeAutoMode = () => {
    autoRef.current.paused = false;
    setAutoModeState((s) => ({ ...s, paused: false }));
    showToast('▶ Đã tiếp tục Auto Mode.');
  };

  const handleStopAutoMode = () => {
    autoRef.current.running = false;
    autoRef.current.paused = false;
    voiceEngine.stopAll();
    setActiveMeeting(null);
    setMeetingWaitingState(null);
    meetingSeatedIdsRef.current = new Set();
    setAutoModeState((s) => ({ ...s, running: false, paused: false, phaseLabel: 'Đã dừng Auto Mode' }));
    showToast('⏹ Đã dừng chế độ Tự Động Vận Hành.');
  };

  const handleCycleAutoSpeed = () => {
    const next = autoRef.current.speed === 1 ? 2 : autoRef.current.speed === 2 ? 3 : 1;
    autoRef.current.speed = next;
    setAutoModeState((s) => ({ ...s, speed: next }));
    showToast(`⏩ Tốc độ Auto Mode: ${next}x`);
  };

  // ================= MASTER 52-BUTTON ACTION DISPATCHER (6 GROUPS, 0 DEAD BUTTONS) =================
  const handle52Action = async (actionId) => {
    switch (actionId) {
      // === NHÓM 1: ĐIỀU KHIỂN 3D (12 nút) ===
      case '3d-overview':
        setAutoCameraTour(false);
        setFollowedEmployeeId(null);
        setViewMode('open');
        setIsolatedFloor(null);
        flyCamera([0, 56, 94], [0, 2, -2]);
        showToast('Toàn cảnh 1 Sàn DUY QUANG BANK (28 phòng)');
        break;
      case '3d-exterior':
        setAutoCameraTour(false);
        setViewMode('exterior');
        setIsolatedFloor(null);
        flyCamera([0, 38, 114], [0, 14, 2]);
        showToast('Chế độ Xem toàn bộ Tòa nhà DUY QUANG BANK');
        break;
      case '3d-interior':
        setAutoCameraTour(false);
        setViewMode('open');
        setShowInterior(true);
        flyCamera([0, 18, 48], [0, 1.5, 16]);
        showToast('Chế độ Xem bên trong Sảnh lễ tân & Quầy giao dịch');
        break;
      case '3d-room-next': {
        setAutoCameraTour(false);
        const room = ROOMS[roomCycleIndex % ROOMS.length];
        setRoomCycleIndex((i) => (i + 1) % ROOMS.length);
        handleSelectRoom(room);
        break;
      }
      case '3d-orbit':
        setAutoOrbit360((v) => {
          showToast(!v ? '🔄 Đã BẬT Camera 360° xoay quanh ngân hàng' : '⏹ Đã TẮT Camera 360°');
          return !v;
        });
        break;
      case '3d-zoom-in':
        setCameraCommand({ action: 'zoomIn', ts: Date.now() });
        break;
      case '3d-zoom-out':
        setCameraCommand({ action: 'zoomOut', ts: Date.now() });
        break;
      case '3d-rotate':
        setCameraCommand({ action: 'rotateStep', ts: Date.now() });
        break;
      case '3d-auto-cam':
        setAutoCameraTour((v) => {
          showToast(!v ? '🎥 BẬT Camera tự động tham quan toàn khu' : '⏹ TẮT Camera tự động');
          return !v;
        });
        break;
      case '3d-hide-roof':
        setViewMode('open');
        showToast('Đã ẩn mái nhà – Mở toàn bộ 28 phòng trên 1 sàn');
        break;
      case '3d-show-interior':
        setViewMode('open');
        setShowInterior((v) => {
          const next = !v;
          showToast(next ? 'Đã hiển thị toàn bộ nội thất 3D chi tiết' : 'Đã ẩn bớt nội thất để xem sơ đồ mặt bằng');
          return next;
        });
        break;
      case '3d-reset-cam':
        setAutoOrbit360(false);
        setAutoCameraTour(false);
        setFollowedEmployeeId(null);
        setSelectedRoomId(null);
        setViewMode('exterior');
        setShowInterior(true);
        setIsolatedFloor(null);
        flyCamera([0, 38, 114], [0, 14, 2]);
        showToast('Đã đưa Camera về góc nhìn Tòa nhà DUY QUANG BANK');
        break;

      // === NHÓM 2: ĐIỀU HÀNH (10 nút) ===
      case 'ops-command':
        setActiveModule('command');
        setDrawerOpen(true);
        handleSelectRoom(ROOM_MAP['f4-command']);
        break;
      case 'ops-assign':
        setActiveModule('tasks');
        setDrawerOpen(true);
        handleSelectRoom(ROOM_MAP['f4-director']);
        break;
      case 'ops-track':
        setActiveModule('tasks');
        setDrawerOpen(true);
        showToast(`Đang theo dõi ${tasks.length} nhiệm vụ toàn ngân hàng`);
        break;
      case 'ops-meet-brief':
        setActiveModule('meeting');
        setDrawerOpen(true);
        handleStartMeeting({
          type: 'standard',
          title: 'Họp giao ban đầu ngày DUY QUANG BANK',
          reason: 'Cập nhật quân số 30 nhân sự AI, tiến độ dịch vụ và kế hoạch ngày.',
          priority: 'Cao',
          attendeeIds: ['exec-1', 'exec-2', 'emp-01', 'emp-10', 'emp-11', 'emp-17', 'emp-19', 'emp-22', 'emp-28'],
        });
        break;
      case 'ops-meet-lead':
        setActiveModule('meeting');
        setDrawerOpen(true);
        handleStartMeeting({
          type: 'standard',
          title: 'Họp Ban Lãnh đạo & Giám đốc Khối',
          reason: 'Phê duyệt chiến lược tăng trưởng ngân hàng số và phân bổ ngân sách.',
          priority: 'Cao',
          attendeeIds: ['exec-1', 'exec-2', 'emp-13', 'emp-15', 'emp-19', 'emp-25', 'emp-26', 'emp-29'],
        });
        break;
      case 'ops-meet-emg':
        setActiveModule('emergency');
        setDrawerOpen(true);
        handleStartMeeting({
          type: 'emergency',
          title: 'HỌP KHẨN CẤP – Ứng phó Sự cố Toàn Ngân hàng',
          reason: 'Kiểm soát an ninh giao dịch & thanh khoản tức thời theo lệnh Giám đốc.',
          priority: 'KHẨN CẤP ĐẶC BIỆT',
          attendeeIds: ['exec-1', 'exec-2', 'emp-15', 'emp-22', 'emp-16', 'emp-08', 'emp-13', 'emp-28', 'emp-27'],
        });
        break;
      case 'ops-report-act':
        setReportSubType('department');
        setActiveModule('reports');
        setDrawerOpen(true);
        break;
      case 'ops-auto-start':
        setActiveModule('command');
        setDrawerOpen(true);
        handleStartAutoMode();
        break;
      case 'ops-auto-pause':
        handlePauseAutoMode();
        break;
      case 'ops-auto-resume':
        if (autoModeState.running) handleResumeAutoMode();
        else handleStartAutoMode();
        break;

      // === NHÓM 3: NHÂN SỰ (8 nút) ===
      case 'hr-list':
        setHrSubTab('directory');
        setActiveModule('staff');
        setDrawerOpen(true);
        break;
      case 'hr-profile': {
        setHrSubTab('directory');
        const target = employees.find((e) => e.id === selectedEmployeeId) || employees[0];
        if (target) handleSelectEmployee(target);
        break;
      }
      case 'hr-attendance':
        setHrSubTab('attendance');
        setActiveModule('staff');
        setDrawerOpen(true);
        handleSelectRoom(ROOM_MAP['f3-hr']);
        break;
      case 'hr-shifts':
        setHrSubTab('shifts');
        setActiveModule('staff');
        setDrawerOpen(true);
        break;
      case 'hr-kpi':
        setHrSubTab('ranking');
        setActiveModule('staff');
        setDrawerOpen(true);
        break;
      case 'hr-leaves':
        setHrSubTab('leaves');
        setActiveModule('staff');
        setDrawerOpen(true);
        break;
      case 'hr-payroll':
        setActiveModule('payroll');
        setDrawerOpen(true);
        handleSelectRoom(ROOM_MAP['f2-accounting']);
        break;
      case 'hr-recruitment':
        setHrSubTab('recruitment');
        setActiveModule('staff');
        setDrawerOpen(true);
        handleSelectRoom(ROOM_MAP['f3-recruitment']);
        break;

      // === NHÓM 4: KHÁCH HÀNG (7 nút) ===
      case 'crm-list':
        setCrmSubTab('crm');
        setActiveModule('customers');
        setDrawerOpen(true);
        break;
      case 'crm-receive':
        setCrmSubTab('sim3d');
        setActiveModule('customers');
        setDrawerOpen(true);
        if (!activeCustomerSim) {
          handleStartCustomerSim({
            customerName: 'Nguyễn Minh Khôi (Tiếp nhận trực tiếp)',
            serviceId: 'savings',
          });
        }
        break;
      case 'crm-appoint':
        setCrmSubTab('appointments');
        setActiveModule('customers');
        setDrawerOpen(true);
        handleSelectRoom(ROOM_MAP['f1-advisory']);
        break;
      case 'crm-vip':
        setActiveModule('vip');
        setDrawerOpen(true);
        handleSelectRoom(ROOM_MAP['f1-vip']);
        break;
      case 'crm-tx':
        setCrmSubTab('sim3d');
        setActiveModule('customers');
        setDrawerOpen(true);
        handleSelectRoom(ROOM_MAP['f1-tellers']);
        break;
      case 'crm-care':
        setCrmSubTab('surveys');
        setActiveModule('customers');
        setDrawerOpen(true);
        handleSelectRoom(ROOM_MAP['f1-advisory']);
        break;
      case 'crm-complaint':
        setCrmSubTab('complaints');
        setActiveModule('customers');
        setDrawerOpen(true);
        break;

      // === NHÓM 5: TÀI CHÍNH & BÁO CÁO (9 nút) ===
      case 'fin-overview':
        setReportSubType('financial');
        setActiveModule('reports');
        setDrawerOpen(true);
        handleSelectRoom(ROOM_MAP['f2-finance']);
        break;
      case 'fin-cashflow':
        setEnterpriseSubCat('cashflow');
        setActiveModule('enterprise');
        setDrawerOpen(true);
        break;
      case 'fin-budget':
        setEnterpriseSubCat('finance');
        setActiveModule('enterprise');
        setDrawerOpen(true);
        break;
      case 'fin-payroll-fund':
        setActiveModule('payroll');
        setDrawerOpen(true);
        handleSelectRoom(ROOM_MAP['f2-accounting']);
        break;
      case 'fin-rep-day':
        setReportSubType('daily');
        setActiveModule('reports');
        setDrawerOpen(true);
        break;
      case 'fin-rep-week':
        setReportSubType('weekly');
        setActiveModule('reports');
        setDrawerOpen(true);
        break;
      case 'fin-rep-month':
        setReportSubType('monthly');
        setActiveModule('reports');
        setDrawerOpen(true);
        break;
      case 'fin-export-excel':
        try {
          const rep = await api.getLiveReport(reportSubType || 'daily');
          exportReportExcel(rep);
          showToast('📊 Đã xuất file báo cáo Excel (.xlsx) thành công!', 'success');
        } catch (err) {
          showToast(err.message, 'error');
        }
        break;
      case 'fin-export-pdf':
        try {
          const rep = await api.getLiveReport(reportSubType || 'daily');
          await exportReportPDF(rep);
          showToast('📄 Đã xuất file báo cáo PDF tiếng Việt thành công!', 'success');
        } catch (err) {
          showToast(err.message, 'error');
        }
        break;

      // === NHÓM 6: AI (6 nút) ===
      case 'ai-assistant':
        handleSelectRoom(ROOM_MAP['f3-dataai']);
        voiceEngine.playChime();
        voiceEngine.speak({
          speaker: 'Trợ lý AI – Hoàng Việt Anh',
          role: 'Phòng Dữ liệu AI • DUY QUANG BANK',
          employeeId: 'emp-27',
          text: `Xin chào lãnh đạo! Toàn bộ 28 phòng ban trên 1 mặt sàn cùng 30 nhân sự AI đang vận hành ổn định, đã hoàn thành ${tasks.filter((t) => t.status === 'Hoàn thành').length} nhiệm vụ và phục vụ ${customerSims.length} lượt giao dịch mô phỏng.`,
          pitch: 0.98,
          rate: 1.02,
          accent: '#22d3ee',
          priority: true,
        });
        break;
      case 'ai-read-report':
        try {
          const rep = await api.getLiveReport(reportSubType || 'daily');
          handleReadReportAloud(rep);
          showToast('🔊 AI đang đọc tóm tắt báo cáo tổng hợp...');
        } catch (err) {
          showToast(err.message, 'error');
        }
        break;
      case 'ai-assign-task': {
        const aiStaff = employees.filter((e) => !e.isExecutive);
        const pick = aiStaff[Math.floor(Math.random() * aiStaff.length)];
        if (pick) {
          setActiveModule('tasks');
          setDrawerOpen(true);
          handleAssignTask({
            employeeId: pick.id,
            title: `[AI Đề xuất] Tối ưu quy trình vận hành tại ${pick.department}`,
            description: 'Nhiệm vụ thông minh do Trợ lý AI đề xuất và Ban Lãnh đạo phê duyệt.',
            deadline: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
            priority: 'Cao',
            assignedBy: activeRole === 'director' ? 'Nguyễn Xuân Quang' : 'Phạm Minh Duy',
          });
        }
        break;
      }
      case 'ai-meeting':
        setActiveModule('meeting');
        setDrawerOpen(true);
        handleStartMeeting({
          type: 'standard',
          title: 'Họp Chiến lược AI & Chuyển đổi Số Toàn Ngân hàng',
          reason: 'Triệu tập tự động bởi Trợ lý AI nhằm đánh giá KPI và giải pháp vận hành thông minh.',
          priority: 'Cao',
          attendeeIds: ['exec-1', 'exec-2', 'emp-10', 'emp-11', 'emp-15', 'emp-19', 'emp-22', 'emp-27', 'emp-29'],
        });
        break;
      case 'ai-voice-on':
        setVoiceEnabled(true);
        voiceEngine.setEnabled(true);
        voiceEngine.playChime();
        showToast('🔊 Đã BẬT giọng nói AI tiếng Việt!', 'success');
        break;
      case 'ai-voice-off':
        setVoiceEnabled(false);
        voiceEngine.stopAll();
        showToast('🔇 Đã TẮT giọng nói AI.');
        break;
      default:
        break;
    }
  };

  // ================= 6-MODE CAMERA CONTROLLER (Overview / Free 360 / First Person / Third Person / Employee / Meeting) =================
  const handleSelectCameraMode = useCallback(
    (mode) => {
      setAutoCameraTour(false);
      if (mode === 'fp' || mode === 'tp') {
        const enteringFresh = cameraMode !== 'fp' && cameraMode !== 'tp';
        setDrawerOpen(false);
        setAutoOrbit360(false);
        setFollowedEmployeeId(null);
        setSelectedRoomId(null);
        setCameraMode(mode);
        if (enteringFresh) {
          setPlayerSeated(false);
          setPlayerSeatTransform(null);
          playerTeleportRef.current = { ...CUSTOMER_SPAWN };
          voiceEngine.playInteractPop();
          voiceEngine.speak({
            speaker: 'Hướng dẫn viên AI DUY QUANG BANK',
            role: 'Chế độ Nhập vai Khách hàng 3D',
            text:
              mode === 'fp'
                ? 'Chào mừng Quý khách đến bãi đỗ xe DUY QUANG BANK! Hãy dùng phím W A S D để tiến tới cửa kính tự động, xoay chuột 360 độ và nhấn phím E để tương tác với nhân viên AI.'
                : 'Đã chuyển sang Góc nhìn Thứ ba! Bạn có thể quan sát trực tiếp nhân vật khách hàng bước vào ngân hàng và tương tác đủ 15 bước.',
            accent: '#38bdf8',
            priority: true,
          });
        }
        showToast(
          mode === 'fp'
            ? '🚶 Góc nhìn Thứ nhất (First Person): WASD đi bộ • Chuột xoay 360° • E tương tác • ESC mở menu'
            : '👤 Góc nhìn Thứ ba (Third Person): Quan sát trực tiếp nhân vật khách hàng'
        );
      } else if (mode === 'overview' || mode === 'free') {
        setCameraMode('free');
        setDrivingVehicleId(null);
        setAutoOrbit360(false);
        setFollowedEmployeeId(null);
        setPlayerSeated(false);
        setViewMode('exterior');
        setIsolatedFloor(null);
        flyCamera([0, 38, 114], [0, 14, 2]);
        showToast('🧭 Free Camera: Bay tự do (WASD + Q/E lên xuống + Chuột xoay 360°)');
      } else if (mode === 'cinematic') {
        setCameraMode('cinematic');
        setDrivingVehicleId(null);
        setDrawerOpen(false);
        setAutoOrbit360(false);
        setFollowedEmployeeId(null);
        setPlayerSeated(false);
        setViewMode('exterior');
        showToast('🎬 Cinematic Camera: Đang quay kiến trúc tự động quanh DUY QUANG BANK');
      } else if (mode === 'cctv') {
        setCameraMode('cctv');
        setDrivingVehicleId(null);
        setDrawerOpen(false);
        setAutoOrbit360(false);
        setFollowedEmployeeId(null);
        setPlayerSeated(false);
        showToast('🛡 Security Camera (CCTV): Đang xem 6 kênh camera an ninh ngân hàng');
      } else if (mode === 'free360') {
        setCameraMode('free');
        setFollowedEmployeeId(null);
        setPlayerSeated(false);
        setAutoOrbit360(true);
        showToast('🔄 Camera Tự do 360° quanh DUY QUANG BANK');
      } else if (mode === 'meeting') {
        setCameraMode('meeting');
        setDrivingVehicleId(null);
        setAutoOrbit360(false);
        setFollowedEmployeeId(null);
        setPlayerSeated(false);
        setViewMode('open');
        setMeetingDoorOpen(true);
        setSelectedRoomId('f4-boardroom');
        flyCamera([-21.2, 16.5, -17.5], [-21.2, 1.4, -31.0]);
        showToast('🎥 Camera Phòng Họp Hội đồng');
      } else if (mode === 'follow-employee') {
        setCameraMode('free');
        setAutoOrbit360(false);
        setPlayerSeated(false);
        setViewMode('open');
        const targetEmp = selectedEmployeeId || 'emp-01';
        setFollowedEmployeeId(targetEmp);
        showToast('👤 Camera đang theo dõi nhân viên AI');
      }
    },
    [cameraMode, flyCamera, selectedEmployeeId, showToast]
  );

  // Cycle 5 GTA-5 Camera Modes with [C] Key (works globally across all 5 camera modes!)
  const handleCycleCameraMode = useCallback(() => {
    const order = ['tp', 'fp', 'free', 'cinematic', 'cctv'];
    const idx = order.indexOf(cameraMode);
    const next = order[(idx + 1) % order.length];
    handleSelectCameraMode(next);
  }, [cameraMode, handleSelectCameraMode]);

  useEffect(() => {
    const onGlobalKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (activeModal) return;
      if (e.code === 'KeyC' && !e.repeat) {
        e.preventDefault();
        handleCycleCameraMode();
      } else if (e.code === 'Escape' && (cameraMode === 'cctv' || cameraMode === 'cinematic')) {
        handleSelectCameraMode('free');
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [activeModal, cameraMode, handleCycleCameraMode, handleSelectCameraMode]);

  // Enter / Exit Drivable Vehicles ([F] Key or Vehicles Drawer!)
  const handleToggleVehicle = useCallback(
    (explicitVehicleId = null) => {
      if (drivingVehicleId && (!explicitVehicleId || explicitVehicleId === drivingVehicleId)) {
        const veh = vehiclesPosRef.current[drivingVehicleId];
        setDrivingVehicleId(null);
        setDrivingSpeedKmh(0);
        setPlayerActionLabel('Đứng yên');
        if (veh) {
          // Step cleanly out onto the left driver-side door of the parked vehicle
          const exitX = veh.x - Math.cos(veh.rotY || 0) * 2.3;
          const exitZ = veh.z + Math.sin(veh.rotY || 0) * 2.3;
          playerTeleportRef.current = { x: exitX, y: 0.14, z: exitZ, yaw: (veh.rotY || 0) + Math.PI };
        }
        voiceEngine.playInteractPop();
        showToast('🚶 Đã xuống xe — Dùng WASD để đi bộ vào DUY QUANG BANK!');
        return;
      }

      const targetVeh = explicitVehicleId
        ? vehiclesPosRef.current[explicitVehicleId]
        : nearestVehicle;

      if (!targetVeh) {
        showToast('Hãy lại gần Xe VIP, Xe nhân viên hoặc Xe máy rồi nhấn [F] để lên xe!');
        return;
      }

      setDrawerOpen(false);
      setPlayerSeated(false);
      setPlayerSeatTransform(null);
      setDrivingVehicleId(targetVeh.id);
      setPlayerActionLabel('Đang lái xe');
      if (cameraMode !== 'tp' && cameraMode !== 'fp') {
        setCameraMode('tp');
      }
      voiceEngine.playEngineStart();
      showToast(`🚘 Đã lên ${targetVeh.name}! W/S Ga-Phanh • A/D Lái • H Còi • F Xuống xe`, 'success');
    },
    [drivingVehicleId, nearestVehicle, cameraMode, showToast]
  );

  const handleTeleportToVehicle = useCallback(
    (vehId) => {
      const veh = vehiclesPosRef.current[vehId];
      if (!veh) return;
      setDrivingVehicleId(null);
      setDrawerOpen(false);
      setCameraMode('tp');
      playerTeleportRef.current = { x: veh.x - 2.4, y: 0.14, z: veh.z + 2.2, yaw: 0 };
      showToast(`🚶 Đã di chuyển tới cạnh ${veh.name} — Nhấn [F] để lên lái!`);
    },
    [showToast]
  );

  const handleSaveCameraBookmark = (name) => {
    const live = cameraLiveRef.current;
    const bm = { id: `bm-${Date.now()}`, name, pos: [...live.pos], target: [...live.target] };
    setCameraBookmarks((prev) => [bm, ...prev]);
    showToast(`📌 Đã lưu góc nhìn: "${name}"`, 'success');
  };

  // ================= 15-STEP CUSTOMER INTERACTIVE JOURNEY & WORLD PROXIMITY =================
  const handlePlayerProximity = useCallback((px, pz) => {
    // 1. Automatic Front Glass Sliding Doors (radius 6.6m around [0, 36.2])
    const distMainDoor = Math.hypot(px - 0, pz - 36.2);
    const shouldOpenMain = distMainDoor < 6.6;
    if (shouldOpenMain !== prevDoorOpenRef.current) {
      prevDoorOpenRef.current = shouldOpenMain;
      setPlayerDoorsOpen(shouldOpenMain);
      if (shouldOpenMain) {
        voiceEngine.playDoorSlide();
        setJourneyStep((st) => (st < 3 ? 3 : st));
      }
    }

    // 2. Automatic Meeting & Emergency Glass Doors
    setMeetingDoorOpen(Math.hypot(px - -21.2, pz - -25.3) < 4.8);
    setEmergencyDoorOpen(Math.hypot(px - -4.2, pz - -25.3) < 4.8);

    // 3. Auto-advance walking steps of the 15-step Customer Journey
    if (pz < 44.5) {
      setJourneyStep((st) => (st === 1 ? 2 : st));
    }
    if (pz < 34.4 && Math.abs(px) < 12) {
      setJourneyStep((st) => (st < 4 ? 4 : st));
    }
    // Reception auto-greeting by Nguyễn Văn Đức when approaching lobby desk!
    if (Math.hypot(px - 1.5, pz - 28.9) < 6.8 && !greetedReceptionRef.current) {
      greetedReceptionRef.current = true;
      setJourneyStep((st) => (st < 5 ? 5 : st));
      voiceEngine.playChime();
      voiceEngine.speak({
        speaker: 'Nguyễn Văn Đức',
        role: 'Trưởng nhóm Lễ tân • DUY QUANG BANK',
        employeeId: 'emp-01',
        text: 'Kính chào Quý khách đến với DUY QUANG BANK! Em là Nguyễn Văn Đức. Mời anh chị nhấn phím E để trò chuyện và chọn dịch vụ ngân hàng hôm nay ạ!',
        pitch: 1.02,
        rate: 1.02,
        accent: '#f5d061',
      });
    }
    // Step 16 completion: walking back outside the bank after finishing transaction!
    setJourneyStep((st) => {
      if (st >= 15 && st <= 16 && pz > 39.2) {
        voiceEngine.playSuccessFanfare();
        voiceEngine.speak({
          speaker: 'Nguyễn Văn Đức',
          role: 'Lễ tân DUY QUANG BANK',
          employeeId: 'emp-01',
          text: 'Cảm ơn Quý khách đã trải nghiệm dịch vụ tại DUY QUANG BANK! Chúc Quý khách một ngày tuyệt vời và hẹn gặp lại!',
          pitch: 1.02,
          rate: 1.02,
          accent: '#22c55e',
          priority: true,
        });
        showToast('🎉 Hoàn tất trọn vẹn 16/16 bước trải nghiệm Khách hàng DUY QUANG BANK!', 'success');
        return 17;
      }
      return st;
    });
  }, [showToast]);

  const handlePlayerInteract = useCallback(() => {
    // If seated on waiting sofa -> Stand up cleanly!
    if (playerSeated) {
      voiceEngine.playChairSit();
      setPlayerSeated(false);
      setPlayerSeatTransform(null);
      showToast('Đã đứng dậy khỏi ghế chờ.');
      return;
    }

    if (!nearestInteractable) {
      showToast('Hãy tiến lại gần quầy, máy lấy số, ghế chờ, ATM hoặc cửa để nhấn [E] tương tác.');
      return;
    }

    const it = nearestInteractable;
    setPlayerGreetingPulse(Date.now());
    voiceEngine.playInteractPop();

    switch (it.type) {
      case 'door':
        setPlayerDoorsOpen((v) => {
          voiceEngine.playDoorSlide();
          return !v;
        });
        break;
      case 'reception':
        setJourneyStep((st) => Math.max(st, 5));
        setActiveModal('reception');
        break;
      case 'kiosk':
        setJourneyStep((st) => Math.max(st, 7));
        setActiveModal('kiosk');
        break;
      case 'touchscreen':
        setActiveModal('touchscreen');
        break;
      case 'seat':
        voiceEngine.playChairSit();
        setPlayerSeated(true);
        setPlayerSeatTransform({ pos: it.seatPos, rotY: it.seatRotY });
        showToast('🪑 Đã ngồi tại Khu vực chờ DUY QUANG BANK (Nhấn [E] để đứng dậy)');
        if (customerTicketNumber) {
          setJourneyStep((st) => Math.max(st, 8));
          if (waitingCallTimerRef.current) clearTimeout(waitingCallTimerRef.current);
          waitingCallTimerRef.current = setTimeout(() => {
            voiceEngine.playChime();
            setJourneyStep((st) => Math.max(st, 9));
            voiceEngine.speak({
              speaker: 'Hệ thống Gọi số Tự động AI',
              role: 'Quầy Giao dịch số 01',
              text: `Xin mời Quý khách mang số thứ tự ${customerTicketNumber} di chuyển đến Quầy Giao dịch số 1 gặp giao dịch viên Dư Quốc Việt!`,
              accent: '#38bdf8',
              priority: true,
            });
            showToast(`🔔 Đã đến lượt số ${customerTicketNumber}! Nhấn [E] đứng dậy và đến Quầy Giao dịch.`, 'success');
          }, 3200);
        }
        break;
      case 'teller':
      case 'advisory': {
        const tellerId = it.employeeId || 'emp-02';
        setEmployees((prev) =>
          prev.map((e) => (e.id === tellerId ? { ...e, status: 'Working' } : e))
        );
        setJourneyStep((st) => Math.max(st, 10));
        setActiveModal('teller');
        break;
      }
      case 'atm':
        voiceEngine.playAtmBeep();
        setActiveModal('atm');
        break;
      case 'meeting-door':
        voiceEngine.playDoorSlide();
        setMeetingDoorOpen((v) => !v);
        showToast('🚪 Đã kích hoạt cửa Phòng Họp Lớn Hội đồng');
        break;
      case 'emergency-door':
        voiceEngine.playDoorSlide();
        setEmergencyDoorOpen((v) => !v);
        showToast('🚨 Đã kích hoạt cửa Phòng Họp Khẩn Cấp');
        break;
      case 'elevator':
        voiceEngine.playDoorSlide();
        setElevatorOpen(true);
        setActiveModal('elevator');
        break;
      case 'office-desk': {
        const emp = employees.find((e) => e.id === it.employeeId);
        if (emp) {
          setChatStaffEmployee(emp);
          setActiveModal('staff');
        }
        break;
      }
      default:
        break;
    }
  }, [playerSeated, nearestInteractable, customerTicketNumber, employees, showToast]);

  const handleSelectCustomerService = (svc) => {
    setSelectedCustomerService(svc);
    setJourneyStep((st) => Math.max(st, 7));
    setActiveModal(null);
    voiceEngine.playChime();
    voiceEngine.speak({
      speaker: 'Nguyễn Văn Đức',
      role: 'Lễ tân AI • DUY QUANG BANK',
      employeeId: 'emp-01',
      text: `Dạ em đã ghi nhận dịch vụ ${svc.name}. Mời Quý khách di chuyển sang Máy lấy số thứ tự bên trái quầy lễ tân và nhấn phím E để nhận số ạ!`,
      pitch: 1.02,
      rate: 1.02,
      accent: '#f5d061',
      priority: true,
    });
    showToast(`Đã chọn "${svc.name}" — Đi sang Máy lấy số thứ tự (Bước 7)!`, 'success');
  };

  const handleIssueQueueTicket = (svc) => {
    voiceEngine.playTicketBeep();
    const num = `A-${ticketCounterRef.current}`;
    ticketCounterRef.current += 1;
    setCustomerTicketNumber(num);
    setJourneyStep((st) => Math.max(st, 8));
    voiceEngine.speak({
      speaker: 'Máy Lấy Số Thông Minh AI',
      role: 'DUY QUANG BANK',
      text: `Số thứ tự của Quý khách là ${num} cho dịch vụ ${svc.name}. Xin mời Quý khách di chuyển sang Khu vực chờ bên trái và nhấn phím E để ngồi chờ gọi lượt!`,
      accent: '#38bdf8',
      priority: true,
    });
    showToast(`🎫 Đã cấp số ${num} — Hãy sang Khu vực chờ nhấn [E] để ngồi!`, 'success');
  };

  const handleCompleteInteractiveTransaction = async (receipt) => {
    setSavedReceipts((prev) => [receipt, ...prev]);
    setLatestReceipt(receipt);
    setJourneyStep(16);
    setEmployees((prev) =>
      prev.map((e) => (e.id === 'emp-02' || e.id === 'emp-04' ? { ...e, status: 'Online' } : e))
    );
    try {
      const saved = await api.createCustomerSim({
        customerName: receipt.customerName,
        serviceId: receipt.serviceId || 'transfer',
        handledBy: receipt.staffName,
        roomName: 'Quầy giao dịch',
        customAmount: receipt.amountLabel,
      });
      setCustomerSims((prev) => [saved, ...prev]);
    } catch {
      // keep local receipt even if offline
    }
    showToast(`✅ Hoàn tất giao dịch! Hóa đơn ${receipt.receiptCode} đã lưu vào mục Hóa đơn.`, 'success');
  };

  const handleGuideToCurrentStep = () => {
    const stepObj =
      CUSTOMER_JOURNEY_STEPS[Math.min(Math.max(0, journeyStep - 1), CUSTOMER_JOURNEY_STEPS.length - 1)] ||
      CUSTOMER_JOURNEY_STEPS[0];
    setPlayerSeated(false);
    setPlayerSeatTransform(null);
    const [tx, tz] = stepObj.target;
    const yaw = stepObj.id === 15 ? Math.PI : 0;
    playerTeleportRef.current = { x: tx, z: tz, yaw };
    voiceEngine.playInteractPop();
    showToast(`🧭 Đã di chuyển tới điểm Bước ${stepObj.id}: ${stepObj.title}`);
  };

  const handleResetCustomerJourney = () => {
    if (waitingCallTimerRef.current) clearTimeout(waitingCallTimerRef.current);
    greetedReceptionRef.current = false;
    setPlayerSeated(false);
    setPlayerSeatTransform(null);
    setCustomerTicketNumber(null);
    setJourneyStep(1);
    playerTeleportRef.current = { ...CUSTOMER_SPAWN };
    voiceEngine.playInteractPop();
    showToast('🔄 Đã đưa Khách hàng về Bãi đỗ xe — Sẵn sàng bắt đầu lại từ Bước 1!');
  };

  // ================= SIMULATION CENTER: 12 INDEPENDENT MULTI-STEP WORKFLOWS (9–10 STEPS EACH!) =================
  const updateSimState = useCallback((simId, patch) => {
    setSimStates((prev) => ({
      ...prev,
      [simId]: { ...(prev[simId] || { status: 'idle', progress: 0, stepIndex: -1, log: '' }), ...patch },
    }));
  }, []);

  const simWait = useCallback(async (simId, ms, runId) => {
    const scaledMs = Math.max(320, Math.round(ms / Math.max(0.5, simSpeedRef.current || 1)));
    const stepMs = 100;
    let elapsed = 0;
    while (elapsed < scaledMs) {
      const ctrl = simCtrlRefs.current[simId];
      if (!ctrl || ctrl.stopped || ctrl.runId !== runId) {
        throw new Error('SIM_STOPPED');
      }
      if (ctrl.paused) {
        await wait(120);
        continue;
      }
      await wait(Math.min(stepMs, scaledMs - elapsed));
      elapsed += stepMs;
    }
    const ctrl = simCtrlRefs.current[simId];
    if (!ctrl || ctrl.stopped || ctrl.runId !== runId) {
      throw new Error('SIM_STOPPED');
    }
  }, []);

  const playStepSfx = useCallback((sfx) => {
    if (!sfx) return;
    if (sfx === 'door') voiceEngine.playDoorSlide();
    else if (sfx === 'ticket') voiceEngine.playTicketBeep();
    else if (sfx === 'atm') voiceEngine.playAtmBeep();
    else if (sfx === 'interact') voiceEngine.playInteractPop();
    else if (sfx === 'sit') voiceEngine.playChairSit();
    else if (sfx === 'chime') voiceEngine.playChime();
    else if (sfx === 'alarm') voiceEngine.playEmergencyAlarm();
    else if (sfx === 'success') voiceEngine.playSuccessFanfare();
  }, []);

  const handleStartSim = useCallback(
    async (simId) => {
      const wf = SIMULATION_WORKFLOWS[simId];
      if (!wf || !wf.steps?.length) return;

      const nextRunId = (simCtrlRefs.current[simId]?.runId || 0) + 1;
      simCtrlRefs.current[simId] = { paused: false, stopped: false, runId: nextRunId };
      const totalSteps = wf.steps.length;

      updateSimState(simId, {
        status: 'running',
        progress: 4,
        stepIndex: 0,
        totalSteps,
        log: `Bước 1/${totalSteps}: Đang khởi chạy quy trình...`,
      });

      // Set initial ideal view (respects Third-Person Simulation Follow if user enabled it!)
      setCameraMode('free');
      setDrivingVehicleId(null);
      setAutoOrbit360(false);
      setViewMode(wf.kind === 'vip-shuttle' ? 'exterior' : 'open');
      if (!simFollowT3Ref.current && !wf.steps[0]?.camPos && wf.kind !== 'vip-shuttle') {
        flyCamera([0, 26, 60], [0, 1.5, 22]);
      }

      const activeStaffTouched = new Set();

      try {
        for (let idx = 0; idx < totalSteps; idx++) {
          const st = wf.steps[idx];
          const pct = Math.round(((idx + 1) / totalSteps) * 100);

          updateSimState(simId, {
            stepIndex: idx,
            progress: pct,
            totalSteps,
            log: `Bước ${idx + 1}/${totalSteps} • [${st.dept}] ${st.title}`,
          });

          // Mark current department staff as Working
          if (st.staffId) {
            activeStaffTouched.add(st.staffId);
            setEmployees((prev) =>
              prev.map((e) => (e.id === st.staffId ? { ...e, status: 'Working' } : e))
            );
          }

          // Camera positioning (skip bird's-eye jump if user wants continuous T3 follow!)
          if (!simFollowT3Ref.current && st.camPos && st.camTarget) {
            flyCamera(st.camPos, st.camTarget);
          }

          // Sliding glass door / meeting / emergency / payroll FX triggers
          if (st.openBoardroomDoor) setMeetingDoorOpen(true);
          if (st.openEmergencyDoor) setEmergencyDoorOpen(true);
          if (st.triggerEmergency) {
            setEmergencyBanner({
              reason: wf.title || 'Cảnh báo khẩn cấp mô phỏng toàn ngân hàng',
              priority: 'KHẨN CẤP ĐẶC BIỆT',
            });
          }
          if (st.clearEmergency) setEmergencyBanner(null);
          if (st.summonMeeting && wf.attendees) {
            const uniqueWfAttendees = [...new Set(wf.attendees)];
            meetingSeatedIdsRef.current = new Set();
            setMeetingWaitingState({
              seated: 0,
              total: uniqueWfAttendees.length,
              pendingNames: uniqueWfAttendees.map((id) => employeesRef.current.find((e) => e.id === id)?.name || id),
              allSeated: false,
            });
            setActiveMeeting({
              type: wf.meetingType || 'standard',
              title: wf.title,
              attendeeIds: uniqueWfAttendees,
              startedAt: Date.now(),
            });
            setEmployees((prev) =>
              prev.map((e) => (uniqueWfAttendees.includes(e.id) ? { ...e, status: 'Đang vào họp' } : e))
            );
            if (st.waitForMeetingSeated) {
              const ready = await waitForMeetingAttendeesSeated(uniqueWfAttendees, {
                isAborted: () => {
                  const ctrl = simCtrlRefs.current[simId];
                  return !ctrl || ctrl.stopped || ctrl.runId !== nextRunId;
                },
                isPaused: () => Boolean(simCtrlRefs.current[simId]?.paused),
                onProgress: ({ seated, total, pendingNames }) => {
                  updateSimState(simId, {
                    log: `Bước ${idx + 1}/${totalSteps} • [${st.dept}] Đang chờ ngồi vào ghế (${seated}/${total})${pendingNames?.length ? ` — Còn: ${pendingNames.slice(0, 3).join(', ')}${pendingNames.length > 3 ? '...' : ''}` : ''}`,
                  });
                },
              });
              if (!ready) {
                throw new Error('SIM_STOPPED');
              }
              setEmployees((prev) =>
                prev.map((e) => (uniqueWfAttendees.includes(e.id) ? { ...e, status: 'Đang họp' } : e))
              );
              voiceEngine.playChime();
            }
          }
          if (st.activatePayrollFx) setPayrollActive(true);
          if (st.deactivatePayrollFx) setPayrollActive(false);

          // 3D VIP Car smooth motion
          if (typeof st.carProgress === 'number') {
            setActiveVipRide({
              customerName: 'Doanh nhân Quốc tế VIP',
              pickupLocation: 'Khách sạn 5 sao Burj Royal Hotel',
              vehicleModel: VIP_FLEET[0].model,
              carModel: VIP_FLEET[0].model,
              driverName: VIP_FLEET[0].driver,
              stage: st.carProgress < 1 ? 'driving' : 'arrived',
              carProgress: st.carProgress,
            });
          }

          // 3D Realistic Articulated Customer / Candidate / VIP Guest choreography (with exact corridor waypoints!)
          if (st.arriveVipGuest && st.customerPos) {
            setViewMode('open');
            setActiveVipRide(null);
            setActiveVipGuest({
              customerName: 'Doanh nhân Quốc tế VIP',
              serviceName: 'Đưa đón siêu xe VIP',
              stepIndex: idx,
              stepLabel: `${idx + 1}/${totalSteps}: ${st.title}`,
              targetPos: st.customerPos,
              waypoints: st.waypoints || null,
              pose: st.customerPose || 'walk',
              facingY: st.customerFacingY,
              hasReceipt: Boolean(st.hasReceipt),
            });
          } else if (st.customerPos) {
            setActiveCustomerSim({
              customerName: st.customerName || wf.customerName || 'Khách hàng mô phỏng',
              serviceName: wf.serviceName || 'Dịch vụ ngân hàng 3D',
              stepIndex: idx,
              totalSteps,
              stepLabel: `${idx + 1}/${totalSteps}: ${st.title}`,
              targetPos: st.customerPos,
              waypoints: st.waypoints || null,
              pose: st.customerPose || 'walk',
              facingY: st.customerFacingY,
              hasReceipt: Boolean(st.hasReceipt),
            });
          }

          // Sound effects & Vietnamese AI Voice
          playStepSfx(st.sfx);
          if (st.voice) {
            voiceEngine.speak({
              speaker: st.voice.speaker,
              role: st.voice.role,
              employeeId: st.staffId || null,
              text: st.voice.text,
              accent: st.voice.accent || '#38bdf8',
              priority: true,
            });
          }

          // Real SQLite persistence hooks inside multi-step processes
          if (st.doCheckinAll) {
            try {
              const att = await api.checkinAll();
              if (Array.isArray(att)) setAttendance(att);
            } catch {
              // ignore offline
            }
          }
          if (st.runPayrollDb) {
            try {
              const pr = await api.runPayroll({
                period: `Kỳ Mô phỏng AI (${new Date().toLocaleDateString('vi-VN')})`,
                processedBy: 'Đào Hải Phong & Nguyễn Xuân Quang',
              });
              setPayrollRuns((prev) => [pr, ...prev]);
            } catch {
              // ignore offline
            }
          }
          if (st.saveRecruitment) {
            try {
              const rec = await api.createRecruitment({
                candidateName: `Võ Tuấn Kiệt #${Date.now().toString().slice(-3)}`,
                position: 'Kỹ sư Dữ liệu AI Fintech',
                department: 'Phòng Dữ liệu AI',
                score: 96,
              });
              setRecruitment((prev) => [rec, ...prev]);
            } catch {
              // ignore offline
            }
          }
          if (st.generateDailyReport) {
            try {
              const rep = await api.generateReport({ reportType: 'daily', createdBy: 'Trợ lý Báo cáo AI • DUY QUANG BANK' });
              setReports((prev) => [rep, ...prev]);
            } catch {
              // ignore offline
            }
          }
          if (st.saveMeeting) {
            try {
              const savedM = await api.saveMeeting({
                type: wf.meetingType || 'standard',
                title: wf.title,
                reason: 'Thực thi từ Simulation Center (9 bước chuẩn)',
                priority: wf.meetingType === 'emergency' ? 'KHẨN CẤP' : 'Cao',
                host: 'Nguyễn Xuân Quang (Giám đốc)',
                attendees: wf.attendees || [],
                transcript: wf.steps
                  .filter((x) => x.voice)
                  .map((x) => ({ speaker: x.voice.speaker, role: x.voice.role, text: x.voice.text })),
                conclusion: 'Đã thống nhất nghị quyết và phân công liên phòng ban triển khai.',
                minutes: `Biên bản tự động (${totalSteps} quy trình) lưu lúc ${new Date().toLocaleString('vi-VN')}.`,
              });
              setMeetings((prev) => [savedM, ...prev]);
            } catch {
              // ignore offline
            }
          }

          await simWait(simId, st.durationMs || 1500, nextRunId);
        }

        // Emit Electronic Receipt & persist customer transaction to SQLite when applicable
        if (wf.saveCustomerSim) {
          const txCode = `DQB-SIM-${Date.now().toString().slice(-6)}`;
          const roomObj = ROOM_MAP[wf.roomId] || ROOM_MAP['f1-tellers'];
          const receipt = {
            receiptCode: txCode,
            customerName: wf.customerName,
            serviceName: wf.serviceName,
            amountLabel: wf.amountLabel,
            staffName: wf.tellerName || 'Dư Quốc Việt',
            roomName: roomObj.name,
            createdAt: new Date().toLocaleString('vi-VN'),
            note: `Hoàn tất trọn vẹn ${totalSteps} quy trình (${simId})`,
          };
          setSavedReceipts((prev) => [receipt, ...prev]);
          setLatestReceipt(receipt);
          try {
            const saved = await api.createCustomerSim({
              customerName: wf.customerName,
              serviceId: wf.serviceId,
              handledBy: wf.tellerName || 'Dư Quốc Việt',
              roomName: roomObj.name,
              customAmount: wf.amountLabel,
            });
            setCustomerSims((prev) => [saved, ...prev]);
          } catch {
            // ignore offline
          }
        }

        // Cleanup temporary 3D actors & restore staff statuses to Online
        setActiveCustomerSim(null);
        setActiveVipRide(null);
        setActiveVipGuest(null);
        setActiveMeeting(null);
        setMeetingWaitingState(null);
        meetingSeatedIdsRef.current = new Set();
        setEmergencyBanner(null);
        setPayrollActive(false);
        simActorPosRef.current.active = false;
        if (activeStaffTouched.size > 0) {
          setEmployees((prev) =>
            prev.map((e) => (activeStaffTouched.has(e.id) ? { ...e, status: 'Online' } : e))
          );
        }

        updateSimState(simId, {
          status: 'completed',
          progress: 100,
          stepIndex: totalSteps,
          totalSteps,
          log: `✅ Hoàn tất trọn vẹn ${totalSteps}/${totalSteps} quy trình! Nhấn RESET để chạy lại.`,
        });
        showToast(`✅ Hoàn tất đủ ${totalSteps} quy trình kịch bản mô phỏng!`, 'success');
      } catch (err) {
        if (err?.message === 'SIM_STOPPED') {
          setActiveCustomerSim(null);
          setActiveVipRide(null);
          setActiveVipGuest(null);
          setActiveMeeting(null);
          setMeetingWaitingState(null);
          meetingSeatedIdsRef.current = new Set();
          setEmergencyBanner(null);
          setPayrollActive(false);
          simActorPosRef.current.active = false;
          if (activeStaffTouched.size > 0) {
            setEmployees((prev) =>
              prev.map((e) => (activeStaffTouched.has(e.id) ? { ...e, status: 'Online' } : e))
            );
          }
        } else {
          updateSimState(simId, { status: 'stopped', log: `Lỗi mô phỏng: ${err.message}` });
        }
      }
    },
    [flyCamera, playStepSfx, showToast, simWait, updateSimState, waitForMeetingAttendeesSeated]
  );

  const handlePauseSim = useCallback(
    (simId) => {
      if (!simCtrlRefs.current[simId]) return;
      simCtrlRefs.current[simId].paused = true;
      updateSimState(simId, { status: 'paused', log: '⏸ Đã tạm dừng — Nhấn RESUME để chạy tiếp.' });
    },
    [updateSimState]
  );

  const handleResumeSim = useCallback(
    (simId) => {
      if (!simCtrlRefs.current[simId]) return;
      simCtrlRefs.current[simId].paused = false;
      updateSimState(simId, { status: 'running', log: '▶ Đang tiếp tục thực thi kịch bản...' });
    },
    [updateSimState]
  );

  const handleStopSim = useCallback(
    (simId) => {
      if (simCtrlRefs.current[simId]) {
        simCtrlRefs.current[simId].stopped = true;
        simCtrlRefs.current[simId].paused = false;
      }
      voiceEngine.stopAll();
      setActiveCustomerSim(null);
      setActiveVipRide(null);
      setActiveVipGuest(null);
      setActiveMeeting(null);
      setMeetingWaitingState(null);
      meetingSeatedIdsRef.current = new Set();
      setEmergencyBanner(null);
      setPayrollActive(false);
      updateSimState(simId, { status: 'stopped', log: '⏹ Đã dừng kịch bản theo yêu cầu.' });
    },
    [updateSimState]
  );

  const handleResetSim = useCallback(
    (simId) => {
      if (simCtrlRefs.current[simId]) {
        simCtrlRefs.current[simId].stopped = true;
        simCtrlRefs.current[simId].paused = false;
      }
      updateSimState(simId, {
        status: 'idle',
        progress: 0,
        stepIndex: -1,
        totalSteps: SIMULATION_WORKFLOWS[simId]?.steps?.length || 12,
        log: 'Sẵn sàng — Nhấn START để khởi chạy đủ 12–13 quy trình chậm rõ nét.',
      });
    },
    [updateSimState]
  );

  const handleStopAllSims = useCallback(() => {
    SIMULATION_SCENARIOS.forEach((s) => {
      if (simCtrlRefs.current[s.id]) {
        simCtrlRefs.current[s.id].stopped = true;
        simCtrlRefs.current[s.id].paused = false;
      }
    });
    voiceEngine.stopAll();
    setActiveCustomerSim(null);
    setActiveVipRide(null);
    setActiveVipGuest(null);
    setActiveMeeting(null);
    setMeetingWaitingState(null);
    meetingSeatedIdsRef.current = new Set();
    setEmergencyBanner(null);
    setPayrollActive(false);
    setSimStates(buildInitialSimStates());
    showToast('⏹ Đã dừng và đặt lại toàn bộ các kịch bản mô phỏng.');
  }, [showToast]);

  const activeJourneyWaypoint =
    journeyStep >= 1 && journeyStep <= CUSTOMER_JOURNEY_STEPS.length
      ? CUSTOMER_JOURNEY_STEPS[journeyStep - 1].target
      : null;

  const selectedEmployee = employees.find((e) => e.id === selectedEmployeeId) || null;
  const activeNavMeta = NAV_MODULES.find((m) => m.id === activeModule);

  // Render full-featured 3D Birthday Gala inside DUY QUANG BANK 1-Floor Grand Hall when launched!
  if (birthdayMode) {
    return (
      <BirthdayEvent
        employees={employees}
        onExitToBank={() => {
          setBirthdayMode(false);
          showToast('🏦 Đã quay lại DUY QUANG BANK – Thành phố Ngân hàng AI 3D!');
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      {/* FULL-SCREEN 3D DUBAI BANKING CITY VIEWPORT */}
      <div className="viewport-3d">
        <CityScene
          timeOfDay={timeOfDay}
          weather={weather}
          graphicsQuality={graphicsQuality}
          cameraMode={cameraMode}
          activeCctvIndex={activeCctvIndex}
          cameraGoal={cameraGoal}
          cameraCommand={cameraCommand}
          autoOrbit360={autoOrbit360}
          cameraSensitivity={cameraSensitivity}
          cameraLiveRef={cameraLiveRef}
          viewMode={viewMode}
          showInterior={showInterior}
          isolatedFloor={isolatedFloor}
          employees={employees}
          selectedEmployeeId={selectedEmployeeId}
          followedEmployeeId={followedEmployeeId}
          followedEmpPosRef={followedEmpPosRef}
          simFollowThirdPerson={simFollowThirdPerson}
          simActorPosRef={simActorPosRef}
          selectedRoomId={selectedRoomId}
          speakingEmployeeId={subtitle?.employeeId || null}
          taskHighlightId={taskHighlightId}
          activeTaskFx={activeTaskFx}
          activeMeeting={activeMeeting}
          meetingReady={Boolean(activeMeeting && (!meetingWaitingState || meetingWaitingState.allSeated))}
          meetingSeatedIdsRef={meetingSeatedIdsRef}
          emergencyAlert={Boolean(emergencyBanner)}
          payrollActive={payrollActive}
          activeCustomerSim={activeCustomerSim}
          activeVipRide={activeVipRide}
          activeVipGuest={activeVipGuest}
          vipCarPosRef={vipCarPosRef}
          vipFleet={VIP_FLEET}
          musicState={musicState}
          stageEffectsEnabled={stageEffectsEnabled}
          honorEvent={honorEvent}
          showAllLabels={showAllLabels}
          drivingVehicleId={drivingVehicleId}
          vehiclesPosRef={vehiclesPosRef}
          playerDoorsOpen={playerDoorsOpen}
          meetingDoorOpen={meetingDoorOpen}
          emergencyDoorOpen={emergencyDoorOpen}
          elevatorOpen={elevatorOpen}
          activeWaypoint={activeJourneyWaypoint}
          nearestInteractable={nearestInteractable}
          playerSeated={playerSeated}
          playerSeatTransform={playerSeatTransform}
          playerHasReceipt={savedReceipts.length > 0 && journeyStep >= 15}
          playerGreetingPulse={playerGreetingPulse}
          tpHeightOffset={tpHeightOffset}
          tpTargetLock={tpTargetLock}
          modalOpen={Boolean(activeModal)}
          mobileInputRef={mobileInputRef}
          playerTeleportRef={playerTeleportRef}
          playerStateRef={playerStateRef}
          onNearestChange={setNearestInteractable}
          onNearestVehicleChange={setNearestVehicle}
          onProximityUpdate={handlePlayerProximity}
          onInteractKey={handlePlayerInteract}
          onVehicleToggleKey={() => handleToggleVehicle(null)}
          onCycleCameraKey={handleCycleCameraMode}
          onToggleViewKey={() => handleSelectCameraMode(cameraMode === 'fp' ? 'tp' : 'fp')}
          onEscMenu={() => setActiveModal((m) => (m === 'esc' ? null : 'esc'))}
          onPointerLockChange={setPointerLocked}
          onActionStateChange={setPlayerActionLabel}
          onVehicleSpeedChange={setDrivingSpeedKmh}
          onSelectNpc={(npc) => {
            showToast(`👤 ${npc.name} (${npc.role}) — Trạng thái: ${npc.status}`);
          }}
          onSelectEmployee={handleSelectEmployee}
          onSelectCustomer={(sim, isVip) => {
            setActiveModule('customers');
            setCustomerMainTab(isVip ? 'vip' : 'sim');
            setDrawerOpen(true);
            showToast(`${isVip ? 'Khách VIP' : 'Khách hàng'}: ${sim.customerName} – ${sim.stepLabel}`);
          }}
          onSelectRoom={handleSelectRoom}
          onSelectBank={() => handleSetBankView('open', null)}
          onSelectLandmark={handleFlyToLandmark}
          onSelectBuilding={handleSelectBuilding}
        />
      </div>

      {/* GLOBAL TOP HUD (Hidden cleanly during immersive First/Third Person & CCTV modes!) */}
      {cameraMode !== 'fp' && cameraMode !== 'tp' && cameraMode !== 'cctv' && (
        <TopHeader
          timeOfDay={timeOfDay}
          setTimeOfDay={setTimeOfDay}
          weather={weather}
          setWeather={setWeather}
          voiceEnabled={voiceEnabled}
          setVoiceEnabled={setVoiceEnabled}
          sfxEnabled={sfxEnabled}
          setSfxEnabled={setSfxEnabled}
          cameraMode={cameraMode}
          savedReceiptsCount={savedReceipts.length}
          onSelectCameraMode={handleSelectCameraMode}
          onOpenSimCenter={() => {
            setActiveModule('simulation');
            setDrawerOpen(true);
          }}
          onOpenReceipts={() => setActiveModal('receipts')}
          onOpenBirthdayEvent={handleOpenBirthdayEvent}
          onTriggerEmergencyQuick={() => {
            setActiveModule('meeting');
            setMeetingSubTab('emergency');
            setDrawerOpen(true);
            handleSelectRoom(ROOM_MAP['f4-emergency']);
          }}
        />
      )}

      {/* LIVE GTA-5 STYLE 2D MINI-MAP RADAR (Top-Right Open-World HUD!) */}
      {cameraMode !== 'cctv' && (
        <MiniMapRadar
          playerStateRef={playerStateRef}
          vehiclesPosRef={vehiclesPosRef}
          cameraMode={cameraMode}
          actionLabel={playerActionLabel}
          drivingSpeedKmh={drivingSpeedKmh}
          drivingVehicleName={drivingVehicleId ? vehiclesPosRef.current[drivingVehicleId]?.name : null}
          onClickMapOpen={() => {
            setActiveModule('overview');
            setOverviewSubTab('map');
            setDrawerOpen(true);
          }}
        />
      )}

      {/* SECURITY CCTV OVERLAY (6 Switchable Live Feeds!) */}
      <CctvSecurityOverlay
        active={cameraMode === 'cctv'}
        activeCctvIndex={activeCctvIndex}
        onSelectCctv={setActiveCctvIndex}
        onExitCctv={() => handleSelectCameraMode('free')}
      />

      {/* BANK-WIDE EMERGENCY ALERT BANNER */}
      <EmergencyBanner
        active={Boolean(emergencyBanner)}
        reason={emergencyBanner?.reason}
        priority={emergencyBanner?.priority}
        onDismiss={() => setEmergencyBanner(null)}
      />

      {/* LEFT NAVIGATION RAIL (Hidden in immersive First/Third Person mode so viewport is 100% open!) */}
      {cameraMode !== 'fp' && cameraMode !== 'tp' && (
        <LeftNavRail
          activeModule={activeModule}
          drawerOpen={drawerOpen}
          onSelectModule={handleSelectModule}
          onToggleDrawer={() => setDrawerOpen((o) => !o)}
        />
      )}

      {/* SLIDING ADMIN DRAWER PANEL */}
      {drawerOpen && (
        <section className="admin-drawer">
          <div className="drawer-header">
            <h2>{activeNavMeta?.label || 'Quản trị DUY QUANG BANK'}</h2>
            <button className="icon-close" onClick={() => setDrawerOpen(false)} title="Thu gọn bảng">
              <X size={16} />
            </button>
          </div>

          {loading ? (
            <div className="panel-loading">Đang khởi tạo thành phố 3D & cơ sở dữ liệu SQLite...</div>
          ) : loadError ? (
            <div className="panel-loading error">
              <p>{loadError}</p>
              <button className="btn-gold" onClick={loadBootstrap}>Thử kết nối lại</button>
            </div>
          ) : (
            <>
              {activeModule === 'vehicles' && (
                <VehiclesControlPanel
                  drivingVehicleId={drivingVehicleId}
                  drivingSpeedKmh={drivingSpeedKmh}
                  vehiclesPosRef={vehiclesPosRef}
                  onDriveVehicleNow={(id) => handleToggleVehicle(id)}
                  onExitVehicle={() => handleToggleVehicle(drivingVehicleId)}
                  onTeleportToVehicle={handleTeleportToVehicle}
                  onOpenVipDispatch={() => {
                    setActiveModule('customers');
                    setCustomerMainTab('vip');
                    setDrawerOpen(true);
                  }}
                />
              )}

              {activeModule === 'camera' && (
                <CameraControlPanel
                  cameraMode={cameraMode}
                  activeCctvIndex={activeCctvIndex}
                  tpHeightOffset={tpHeightOffset}
                  tpTargetLock={tpTargetLock}
                  bookmarks={cameraBookmarks}
                  onSelectCameraMode={handleSelectCameraMode}
                  onSelectCctv={setActiveCctvIndex}
                  onSetTpHeightOffset={setTpHeightOffset}
                  onToggleTpTargetLock={() => setTpTargetLock((v) => !v)}
                  onSaveBookmark={handleSaveCameraBookmark}
                  onLoadBookmark={(bm) => {
                    handleSelectCameraMode('free');
                    flyCamera(bm.pos, bm.target);
                    showToast(`📸 Đã chuyển tới góc nhìn: ${bm.name}`);
                  }}
                  onDeleteBookmark={(id) => setCameraBookmarks((prev) => prev.filter((b) => b.id !== id))}
                />
              )}

              {activeModule === 'simulation' && (
                <SimulationCenterPanel
                  simStates={simStates}
                  cameraMode={cameraMode}
                  simSpeed={simSpeed}
                  simFollowThirdPerson={simFollowThirdPerson}
                  savedReceiptsCount={savedReceipts.length}
                  onSetSimSpeed={setSimSpeed}
                  onToggleSimFollowT3={() => {
                    setSimFollowThirdPerson((v) => {
                      const next = !v;
                      showToast(
                        next
                          ? '🎥 Đã BẬT Góc nhìn Thứ 3 (T3) bám sát nhân vật mô phỏng!'
                          : '⏹ Đã TẮT bám theo T3 — Trở về góc nhìn tự do.'
                      );
                      return next;
                    });
                  }}
                  onStartSim={handleStartSim}
                  onPauseSim={handlePauseSim}
                  onResumeSim={handleResumeSim}
                  onStopSim={handleStopSim}
                  onResetSim={handleResetSim}
                  onStopAllSims={handleStopAllSims}
                  onEnterFirstPerson={() => handleSelectCameraMode('fp')}
                  onEnterThirdPerson={() => handleSelectCameraMode('tp')}
                  onOpenReceipts={() => setActiveModal('receipts')}
                />
              )}

              {activeModule === 'overview' && (
                <>
                  <div className="drawer-subtabs">
                    <button className={overviewSubTab === 'city' ? 'active' : ''} onClick={() => setOverviewSubTab('city')}>Thành phố</button>
                    <button className={overviewSubTab === 'rooms' ? 'active' : ''} onClick={() => setOverviewSubTab('rooms')}>28 Phòng</button>
                    <button className={overviewSubTab === 'map' ? 'active' : ''} onClick={() => setOverviewSubTab('map')}>Bản đồ</button>
                  </div>
                  {overviewSubTab === 'city' && (
                    <OverviewPanel
                      employees={employees}
                      tasks={tasks}
                      customerSims={customerSims}
                      vipBookings={vipBookings}
                      timeOfDay={timeOfDay}
                      setTimeOfDay={setTimeOfDay}
                      onFlyToLandmark={handleFlyToLandmark}
                      onSetBankView={handleSetBankView}
                      onOpenModule={(mod) => {
                        if (mod === 'emergency') {
                          setActiveModule('meeting');
                          setMeetingSubTab('emergency');
                        } else if (mod === 'vip') {
                          setActiveModule('customers');
                          setCustomerMainTab('vip');
                        } else {
                          setActiveModule(mod);
                        }
                        setDrawerOpen(true);
                      }}
                      onTriggerQuickPayroll={() => handleRunPayroll3D('Tháng 12/2026')}
                    />
                  )}
                  {overviewSubTab === 'rooms' && (
                    <Bank3DPanel
                      viewMode={viewMode}
                      isolatedFloor={isolatedFloor}
                      selectedRoomId={selectedRoomId}
                      employees={employees}
                      onSetBankView={handleSetBankView}
                      onSelectRoom={handleSelectRoom}
                      onSelectEmployee={handleSelectEmployee}
                      onFlyToLandmark={handleFlyToLandmark}
                    />
                  )}
                  {overviewSubTab === 'map' && (
                    <InteractiveMapPanel
                      onFlyToLandmark={handleFlyToLandmark}
                      onSelectRoom={handleSelectRoom}
                      activeVipRide={activeVipRide}
                    />
                  )}
                </>
              )}

              {activeModule === 'command' && (
                <CommandCenterPanel
                  employees={employees}
                  tasks={tasks}
                  customerSims={customerSims}
                  vipBookings={vipBookings}
                  activeVipRide={activeVipRide}
                  activeCustomerSim={activeCustomerSim}
                  autoModeState={autoModeState}
                  autoModeLogs={autoModeLogs}
                  followedEmployeeId={followedEmployeeId}
                  onStartAutoMode={handleStartAutoMode}
                  onPauseAutoMode={handlePauseAutoMode}
                  onResumeAutoMode={handleResumeAutoMode}
                  onStopAutoMode={handleStopAutoMode}
                  onCycleAutoSpeed={handleCycleAutoSpeed}
                  onSelectEmployee={handleSelectEmployee}
                  onToggleFollowEmployee={setFollowedEmployeeId}
                  onFlyCommandRoom={() => handleSelectRoom(ROOM_MAP['f4-command'])}
                  onFlyToLandmark={handleFlyToLandmark}
                  onRemindOverdueTask={(t) => {
                    const emp = employees.find((e) => e.id === t.employee_id);
                    if (emp) handleSelectEmployee(emp);
                    voiceEngine.speak({
                      speaker: 'Trung tâm Điều hành AI',
                      role: 'Cảnh báo Tiến độ',
                      text: `Nhắc nhở ${t.employee_name}: nhiệm vụ ${t.title} có mức ưu tiên ${t.priority}, hiện đạt ${t.progress} phần trăm. Đề nghị ưu tiên hoàn tất đúng hạn!`,
                      accent: '#ef4444',
                      priority: true,
                    });
                  }}
                />
              )}

              {activeModule === 'enterprise' && (
                <EnterprisePanel
                  records={enterpriseRecords}
                  employees={employees}
                  initialCategory={enterpriseSubCat}
                  onCreateRecord={handleCreateEnterprise}
                  onUpdateRecordStatus={handleUpdateEnterpriseStatus}
                />
              )}

              {activeModule === 'bank3d' && (
                <Bank3DPanel
                  viewMode={viewMode}
                  isolatedFloor={isolatedFloor}
                  selectedRoomId={selectedRoomId}
                  employees={employees}
                  onSetBankView={handleSetBankView}
                  onSelectRoom={handleSelectRoom}
                  onSelectEmployee={handleSelectEmployee}
                  onFlyToLandmark={handleFlyToLandmark}
                />
              )}

              {activeModule === 'map' && (
                <InteractiveMapPanel
                  onFlyToLandmark={handleFlyToLandmark}
                  onSelectRoom={handleSelectRoom}
                  activeVipRide={activeVipRide}
                />
              )}

              {activeModule === 'staff' && (
                <StaffPanel
                  employees={employees}
                  selectedEmployee={selectedEmployee}
                  workHistory={workHistory}
                  initialSubTab={hrSubTab}
                  attendance={attendance}
                  leaves={leaves}
                  recruitment={recruitment}
                  training={training}
                  shifts={shifts}
                  honors={honors}
                  onSelectEmployee={handleSelectEmployee}
                  onUpdateEmployeeStatus={handleUpdateEmployeeStatus}
                  onJumpToAssignTask={(emp) => {
                    setPreselectedTaskEmpId(emp.id);
                    setActiveModule('tasks');
                  }}
                  onCheckinAll={handleCheckinAll}
                  onCreateLeave={handleCreateLeave}
                  onApproveLeave={handleApproveLeave}
                  onCreateRecruitment={handleCreateRecruitment}
                  onAdvanceRecruitment={handleAdvanceRecruitment}
                  onCreateTraining={handleCreateTraining}
                  onCompleteTraining={handleCompleteTraining}
                  onUpdateShift={handleUpdateShift}
                  onTriggerHonorCeremony={handleTriggerHonorCeremony}
                />
              )}

              {activeModule === 'departments' && (
                <DepartmentsPanel
                  employees={employees}
                  onSelectRoom={handleSelectRoom}
                  onSelectEmployee={handleSelectEmployee}
                />
              )}

              {activeModule === 'tasks' && (
                <TaskAssignmentPanel
                  employees={employees}
                  tasks={tasks}
                  preselectedEmployeeId={preselectedTaskEmpId}
                  activeRole={activeRole}
                  onAssignTask={handleAssignTask}
                  onFocusEmployee={handleSelectEmployee}
                />
              )}

              {activeModule === 'meeting' && (
                <>
                  <div className="drawer-subtabs">
                    <button className={meetingSubTab === 'standard' ? 'active' : ''} onClick={() => setMeetingSubTab('standard')}>Họp Hội đồng (6 loại)</button>
                    <button className={meetingSubTab === 'emergency' ? 'active' : ''} onClick={() => setMeetingSubTab('emergency')}>Họp Khẩn Cấp</button>
                  </div>
                  {meetingSubTab === 'standard' ? (
                    <SmartMeetingPanel
                      employees={employees}
                      meetings={meetings}
                      activeMeeting={activeMeeting}
                      meetingWaitingState={meetingWaitingState}
                      liveTranscript={liveTranscript}
                      onStartMeeting={handleStartMeeting}
                      onEndMeeting={handleEndMeeting}
                    />
                  ) : (
                    <EmergencyMeetingPanel
                      meetings={meetings}
                      activeMeeting={activeMeeting}
                      meetingWaitingState={meetingWaitingState}
                      liveTranscript={liveTranscript}
                      onStartMeeting={handleStartMeeting}
                      onEndMeeting={handleEndMeeting}
                    />
                  )}
                </>
              )}

              {activeModule === 'finance' && (
                <>
                  <div className="drawer-subtabs">
                    <button className={financeSubTab === 'payroll' ? 'active' : ''} onClick={() => setFinanceSubTab('payroll')}>Tính lương 3D</button>
                    <button className={financeSubTab === 'reports' ? 'active' : ''} onClick={() => setFinanceSubTab('reports')}>Báo cáo PDF/Excel</button>
                    <button className={financeSubTab === 'enterprise' ? 'active' : ''} onClick={() => setFinanceSubTab('enterprise')}>Doanh nghiệp</button>
                  </div>
                  {financeSubTab === 'payroll' && (
                    <PayrollPanel
                      employees={employees}
                      payrollRuns={payrollRuns}
                      payrollActive={payrollActive}
                      onRunPayroll3D={handleRunPayroll3D}
                      onUpdateEmployeeSalary={handleUpdateEmployeeSalary}
                    />
                  )}
                  {financeSubTab === 'reports' && (
                    <ReportsPanel
                      savedReports={reports}
                      initialReportType={reportSubType}
                      onSaveReport={handleSaveReport}
                      onReadReportAloud={handleReadReportAloud}
                    />
                  )}
                  {financeSubTab === 'enterprise' && (
                    <EnterprisePanel
                      records={enterpriseRecords}
                      employees={employees}
                      initialCategory={enterpriseSubCat}
                      onCreateRecord={handleCreateEnterprise}
                      onUpdateRecordStatus={handleUpdateEnterpriseStatus}
                    />
                  )}
                </>
              )}

              {activeModule === 'customers' && (
                <>
                  <div className="drawer-subtabs">
                    <button className={customerMainTab === 'sim' ? 'active' : ''} onClick={() => setCustomerMainTab('sim')}>Khách hàng & CRM</button>
                    <button className={customerMainTab === 'vip' ? 'active' : ''} onClick={() => setCustomerMainTab('vip')}>Xe VIP 3D & Bảo dưỡng</button>
                  </div>
                  {customerMainTab === 'sim' ? (
                    <CustomerSimulationPanel
                      customerSims={customerSims}
                      activeCustomerSim={activeCustomerSim}
                      initialSubTab={crmSubTab}
                      crmCustomers={crmCustomers}
                      crmAppointments={crmAppointments}
                      crmComplaints={crmComplaints}
                      crmSurveys={crmSurveys}
                      onStartCustomerSim={handleStartCustomerSim}
                      onCreateCustomer={handleCreateCrmCustomer}
                      onCreateAppointment={handleCreateAppointment}
                      onCreateComplaint={handleCreateComplaint}
                      onResolveComplaint={handleResolveComplaint}
                      onCreateSurvey={handleCreateSurvey}
                    />
                  ) : (
                    <VipShuttlePanel
                      vipBookings={vipBookings}
                      activeVipRide={activeVipRide}
                      fleetMaintenance={fleetMaintenance}
                      onDispatchVipCar={handleDispatchVipCar}
                      onFlyToParking={() => handleFlyToLandmark('vip-parking')}
                      onCreateMaintenance={handleCreateMaintenance}
                      onCompleteMaintenance={handleCompleteMaintenance}
                    />
                  )}
                </>
              )}

              {activeModule === 'entertainment' && (
                <EntertainmentPanel
                  employees={employees}
                  musicState={musicState}
                  stageEffectsEnabled={stageEffectsEnabled}
                  honorEvent={honorEvent}
                  onTogglePlay={() => musicEngine.toggle()}
                  onNextTrack={() => musicEngine.nextTrack()}
                  onPrevTrack={() => musicEngine.prevTrack()}
                  onSetMusicVolume={(v) => musicEngine.setVolume(v)}
                  onToggleStageEffects={() => setStageEffectsEnabled((s) => !s)}
                  onFlyToStage={() => handleFlyToLandmark('entertainment-district')}
                  onFlyToLandmark={handleFlyToLandmark}
                  onTriggerMusicEvent={handleTriggerMusicEvent}
                  onTriggerHonorCeremony={handleTriggerHonorCeremony}
                />
              )}

              {activeModule === 'settings' && (
                <SettingsPanel
                  timeOfDay={timeOfDay}
                  setTimeOfDay={setTimeOfDay}
                  weather={weather}
                  setWeather={setWeather}
                  activeRole={activeRole}
                  setActiveRole={setActiveRole}
                  voiceEnabled={voiceEnabled}
                  setVoiceEnabled={setVoiceEnabled}
                  voiceVolume={voiceVolume}
                  setVoiceVolume={setVoiceVolume}
                  onTestVoice={() =>
                    voiceEngine.speak({
                      speaker: 'Nguyễn Xuân Quang',
                      role: 'Giám đốc – DUY QUANG BANK',
                      employeeId: 'exec-1',
                      text: 'Xin chào! Tôi là Nguyễn Xuân Quang, Giám đốc DUY QUANG BANK. Chào mừng bạn đến với thành phố ngân hàng thông minh 3D phong cách Dubai.',
                      pitch: 0.82,
                      rate: 0.96,
                      accent: '#f5d061',
                      priority: true,
                    })
                  }
                  graphicsQuality={graphicsQuality}
                  setGraphicsQuality={setGraphicsQuality}
                  cameraSensitivity={cameraSensitivity}
                  setCameraSensitivity={setCameraSensitivity}
                  showAllLabels={showAllLabels}
                  setShowAllLabels={setShowAllLabels}
                  onResetDatabase={handleResetDatabase}
                />
              )}
            </>
          )}
        </section>
      )}

      {/* SYNCHRONIZED VIETNAMESE AI VOICE SUBTITLE BAR */}
      <SubtitleBar subtitle={subtitle} onDismiss={() => voiceEngine.stopAll()} />

      {/* FLOATING SELECTED ROOM INFO POPUP */}
      <RoomInfoPopup
        room={selectedRoomId ? ROOM_MAP[selectedRoomId] : null}
        staff={
          selectedRoomId
            ? employees.filter((e) => ROOM_MAP[e.roomId]?.id === ROOM_MAP[selectedRoomId]?.id)
            : []
        }
        onClose={() => setSelectedRoomId(null)}
        onSelectEmployee={handleSelectEmployee}
        onAssignToRoom={(emp) => {
          setPreselectedTaskEmpId(emp.id);
          setActiveModule('tasks');
          setDrawerOpen(true);
        }}
      />

      {/* CLEAN COMPACT 6-MODE 3D CAMERA PILL BAR */}
      <Bottom3DControlBar
        cameraMode={cameraMode}
        viewMode={viewMode}
        autoOrbit360={autoOrbit360}
        simFollowThirdPerson={simFollowThirdPerson}
        onSelectCameraMode={handleSelectCameraMode}
        onToggleSimFollowT3={() => {
          setSimFollowThirdPerson((v) => {
            const next = !v;
            showToast(
              next
                ? '🎥 Đã BẬT Góc nhìn T3 bám theo nhân vật mô phỏng!'
                : '⏹ Đã TẮT Góc nhìn T3 mô phỏng.'
            );
            return next;
          });
        }}
        onToggleRoof={() => {
          const next = viewMode === 'open' ? 'exterior' : 'open';
          handleSetBankView(next, null);
        }}
        onToggleOrbit360={() => {
          const next = !autoOrbit360;
          setAutoOrbit360(next);
          setCameraMode(next ? 'free360' : 'overview');
        }}
        onZoomIn={() => setCameraCommand({ action: 'zoomIn', ts: Date.now() })}
        onZoomOut={() => setCameraCommand({ action: 'zoomOut', ts: Date.now() })}
        onResetCam={() => handleSelectCameraMode('overview')}
      />

      {/* FIRST PERSON / THIRD PERSON INTERACTIVE HUD + DRIVING SPEEDOMETER + MOBILE VIRTUAL JOYSTICK */}
      <FirstPersonHud
        cameraMode={cameraMode}
        pointerLocked={pointerLocked}
        isSeated={playerSeated}
        drivingVehicle={drivingVehicleId ? vehiclesPosRef.current[drivingVehicleId] : null}
        drivingSpeedKmh={drivingSpeedKmh}
        nearestInteractable={nearestInteractable}
        nearestVehicle={nearestVehicle}
        journeyStep={journeyStep}
        ticketNumber={customerTicketNumber}
        selectedServiceName={selectedCustomerService?.name}
        savedReceiptsCount={savedReceipts.length}
        voiceEnabled={voiceEnabled}
        sfxEnabled={sfxEnabled}
        mobileInputRef={mobileInputRef}
        onToggleFpTp={() => handleSelectCameraMode(cameraMode === 'fp' ? 'tp' : 'fp')}
        onCycleCamera={handleCycleCameraMode}
        onExitToOverview={() => handleSelectCameraMode('free')}
        onInteract={handlePlayerInteract}
        onToggleVehicle={() => handleToggleVehicle(null)}
        onGuideToCurrentStep={handleGuideToCurrentStep}
        onAutoRunCustomerJourney={() => {
          handleSelectCameraMode('free');
          setSimFollowThirdPerson(true);
          handleStartSim('transfer');
        }}
        onResetJourney={handleResetCustomerJourney}
        onOpenReceipts={() => setActiveModal('receipts')}
        onOpenBirthdayEvent={handleOpenBirthdayEvent}
        onToggleVoice={() => setVoiceEnabled((v) => !v)}
        onToggleSfx={() => setSfxEnabled((v) => !v)}
        onOpenEscMenu={() => setActiveModal('esc')}
      />

      {/* INTERACTIVE CUSTOMER & ENVIRONMENT MODALS (Reception, Queue Kiosk, Teller Form + E-Receipt, ATM, Touchscreen, Staff, Elevator, ESC Menu) */}
      <ReceptionDialogueModal
        open={activeModal === 'reception'}
        selectedServiceId={selectedCustomerService?.id}
        onSelectService={handleSelectCustomerService}
        onClose={() => setActiveModal(null)}
      />

      <QueueKioskModal
        open={activeModal === 'kiosk'}
        selectedService={selectedCustomerService}
        ticketNumber={customerTicketNumber}
        onIssueTicket={handleIssueQueueTicket}
        onClose={() => setActiveModal(null)}
      />

      <TellerTransactionModal
        open={activeModal === 'teller'}
        initialService={selectedCustomerService}
        ticketNumber={customerTicketNumber}
        tellerEmployee={
          employees.find((e) => e.id === (nearestInteractable?.employeeId || 'emp-02')) || employees[3]
        }
        onSubmitTransaction={handleCompleteInteractiveTransaction}
        onClose={() => setActiveModal(null)}
      />

      <AtmSimulatorModal
        open={activeModal === 'atm'}
        onCompleteAtmReceipt={(receipt) => {
          setSavedReceipts((prev) => [receipt, ...prev]);
          setLatestReceipt(receipt);
        }}
        onClose={() => setActiveModal(null)}
      />

      <TouchscreenInfoModal
        open={activeModal === 'touchscreen'}
        onSelectServiceFromKiosk={(svc) => handleSelectCustomerService(svc)}
        onClose={() => setActiveModal(null)}
      />

      <SavedReceiptsModal
        open={activeModal === 'receipts'}
        receipts={savedReceipts}
        onClose={() => setActiveModal(null)}
      />

      <StaffQuickChatModal
        open={activeModal === 'staff'}
        employee={chatStaffEmployee}
        onAssignTask={(emp) => {
          setCameraMode('overview');
          setPreselectedTaskEmpId(emp.id);
          setActiveModule('tasks');
          setDrawerOpen(true);
        }}
        onClose={() => setActiveModal(null)}
      />

      <ElevatorModal
        open={activeModal === 'elevator'}
        onSelectDestination={(dest) => {
          setActiveModal(null);
          setElevatorOpen(false);
          if (dest === 'rooftop') {
            handleSelectCameraMode('overview');
            flyCamera([36, 48, 46], [0, 34, -2]);
            showToast('🚁 Đã lên Sân thượng Helipad Tòa nhà DUY QUANG BANK!');
          } else if (dest === 'boardroom') {
            playerTeleportRef.current = { x: -21.2, z: -24.5, yaw: 0 };
            setMeetingDoorOpen(true);
            showToast('🏢 Đã di chuyển tới Khu Ban Lãnh đạo & Phòng Họp!');
          } else {
            playerTeleportRef.current = { x: 1.5, z: 30.2, yaw: 0 };
            showToast('🏛 Đã quay về Đại sảnh Lễ tân!');
          }
        }}
        onClose={() => {
          setActiveModal(null);
          setElevatorOpen(false);
        }}
      />

      <EscQuickMenuModal
        open={activeModal === 'esc'}
        cameraMode={cameraMode}
        voiceEnabled={voiceEnabled}
        sfxEnabled={sfxEnabled}
        onResume={() => setActiveModal(null)}
        onSwitchMode={(m) => handleSelectCameraMode(m)}
        onOpenSimCenter={() => {
          handleSelectCameraMode('overview');
          setActiveModule('simulation');
          setDrawerOpen(true);
        }}
        onOpenReceipts={() => setActiveModal('receipts')}
        onOpenBirthdayEvent={handleOpenBirthdayEvent}
        onToggleVoice={() => setVoiceEnabled((v) => !v)}
        onToggleSfx={() => setSfxEnabled((v) => !v)}
      />

      {/* FLOATING LIVE 3D SIMULATION TELEMETRY HUD */}
      <SimulationLiveHud
        activeCustomerSim={activeCustomerSim}
        latestReceipt={latestReceipt}
        onCloseReceipt={() => setLatestReceipt(null)}
        activeVipRide={activeVipRide}
        activeTaskFx={activeTaskFx}
        payrollStage={payrollStage}
        activeMeeting={activeMeeting}
        meetingWaitingState={meetingWaitingState}
        liveTranscript={liveTranscript}
      />

      {/* TOAST NOTIFICATIONS */}
      <ToastNotice toast={toast} />
    </div>
  );
}
