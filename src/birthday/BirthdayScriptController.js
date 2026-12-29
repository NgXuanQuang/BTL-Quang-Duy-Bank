// Complete 8-Part Automated 5–7 Minute Gala Script & 30 Personalized AI Staff Wishes
// Strictly sequential speech queue (zero overlapping voices!) + Pause / Resume / Phase Jump / Replay support.

import { birthdayMusicPlayer } from './BirthdayMusicPlayer';

export const BIRTHDAY_EVENT_INFO = {
  eventName: 'ĐẠI TIỆC SINH NHẬT THẦY LÊ TRUNG HIẾU',
  eventDate: '29/12/2026',
  honoree: 'Thầy Lê Trung Hiếu',
  profession: 'Giảng viên Trường Đại học Đại Nam',
  hobby: 'Manchester United (Red Devils)',
  organizer: 'DUY QUANG BANK',
  director: 'Nguyễn Xuân Quang',
  deputyDirector: 'Phạm Minh Duy',
  honoraryTitle: 'CỔ ĐÔNG DANH DỰ',
  disclaimer: 'Danh hiệu vinh danh trong mô hình mô phỏng DUY QUANG BANK, không phải quyền sở hữu cổ phần thực tế.',
};

// All 8 Ceremonial Program Phases (~5.5–6.5 minutes total runtime!)
export const BIRTHDAY_PHASES = [
  {
    index: 0,
    id: 'welcome',
    shortTitle: 'Phần 1: Đón khách',
    title: 'PHẦN 1: ĐÓN KHÁCH & KHAI MẠC ĐẠI TIỆC',
    cameraPreset: 'stage',
    ledMode: 'welcome',
    lightingMood: 'welcome',
    trackId: 'welcome',
    durationHint: '~30s',
  },
  {
    index: 1,
    id: 'director-speech',
    shortTitle: 'Phần 2: Giám đốc',
    title: 'PHẦN 2: GIÁM ĐỐC NGUYỄN XUÂN QUANG PHÁT BIỂU',
    cameraPreset: 'director',
    ledMode: 'welcome',
    lightingMood: 'speech',
    trackId: 'welcome',
    durationHint: '~32s',
  },
  {
    index: 2,
    id: 'deputy-speech',
    shortTitle: 'Phần 3: Phó GĐ',
    title: 'PHẦN 3: PHÓ GIÁM ĐỐC PHẠM MINH DUY PHÁT BIỂU',
    cameraPreset: 'deputy',
    ledMode: 'welcome',
    lightingMood: 'speech',
    trackId: 'welcome',
    durationHint: '~26s',
  },
  {
    index: 3,
    id: 'honorary',
    shortTitle: 'Phần 4: Vinh danh',
    title: 'PHẦN 4: VINH DANH CỔ ĐÔNG DANH DỰ THẦY LÊ TRUNG HIẾU',
    cameraPreset: 'honorary',
    ledMode: 'honorary',
    lightingMood: 'honorary',
    trackId: 'honorary',
    durationHint: '~34s',
  },
  {
    index: 4,
    id: 'mu-surprise',
    shortTitle: 'Phần 5: Bất ngờ MU',
    title: 'PHẦN 5: BẤT NGỜ MANCHESTER UNITED – RED DEVILS',
    cameraPreset: 'mu',
    ledMode: 'mu',
    lightingMood: 'mu',
    trackId: 'manchester-united',
    durationHint: '~40s',
  },
  {
    index: 5,
    id: 'happy-birthday',
    shortTitle: 'Phần 6: Bánh & Nến',
    title: 'PHẦN 6: HÁT CHÚC MỪNG SINH NHẬT – THẮP & THỔI NẾN',
    cameraPreset: 'cake',
    ledMode: 'cake',
    lightingMood: 'cake',
    trackId: 'happy-birthday',
    durationHint: '~55s',
  },
  {
    index: 6,
    id: 'staff-wishes',
    shortTitle: 'Phần 7: 30 NV Chúc',
    title: 'PHẦN 7: 30 NHÂN VIÊN AI DUY QUANG BANK CHÚC MỪNG THẦY',
    cameraPreset: 'staff',
    ledMode: 'welcome',
    lightingMood: 'welcome',
    trackId: 'welcome',
    durationHint: '~2p 10s',
  },
  {
    index: 7,
    id: 'finale',
    shortTitle: 'Phần 8: Kết thúc',
    title: 'PHẦN 8: KẾT THÚC ĐẠI TIỆC & PHÁO GIẤY CHÚC MỪNG',
    cameraPreset: 'finale',
    ledMode: 'finale',
    lightingMood: 'finale',
    trackId: 'finale',
    durationHint: '~28s',
  },
];

// Verbatim Speeches required by Section 6
export const OFFICIAL_SPEECHES = {
  mcWelcome:
    'Xin kính chào toàn thể ban lãnh đạo, cán bộ nhân viên và quý khách mời của DUY QUANG BANK. Hôm nay, chúng ta cùng có mặt tại đây để chúc mừng sinh nhật thầy Lê Trung Hiếu, giảng viên Trường Đại học Đại Nam. Xin kính chúc thầy có một ngày sinh nhật thật nhiều niềm vui và đáng nhớ!',
  directorSpeech:
    'Kính thưa thầy Lê Trung Hiếu! Thay mặt DUY QUANG BANK, tôi xin gửi tới thầy lời chúc mừng sinh nhật chân thành nhất. Chúc thầy luôn mạnh khỏe, hạnh phúc, thành công trong sự nghiệp giảng dạy và tiếp tục truyền cảm hứng cho các thế hệ sinh viên. Chúc thầy một tuổi mới thật rực rỡ!',
  deputySpeech:
    'Em xin kính chúc thầy sinh nhật vui vẻ, thật nhiều sức khỏe, thành công và luôn giữ được nhiệt huyết với nghề giáo. Chúc thầy có thật nhiều niềm vui trong cuộc sống!',
  honorarySpeech:
    'Trân trọng kính mời toàn thể hội trường hướng lên màn hình LED! DUY QUANG BANK trân trọng vinh danh Thầy Lê Trung Hiếu, Giảng viên Trường Đại học Đại Nam, với danh hiệu Cổ Đông Danh Dự của hệ thống mô phỏng DUY QUANG BANK!',
  muSurprise:
    'Và đặc biệt, chúng tôi biết rằng thầy là một người hâm mộ Manchester United. Vì vậy, DUY QUANG BANK đã chuẩn bị một bất ngờ mang phong cách Quỷ Đỏ dành riêng cho thầy. Chúc thầy luôn nhiệt huyết, mạnh mẽ và có thật nhiều niềm vui!',
  cakeSongIntro:
    'Và bây giờ là khoảnh khắc ý nghĩa nhất của đêm tiệc! Xin mời toàn thể hội trường cùng hướng về chiếc bánh sinh nhật 3 tầng, thắp sáng những ngọn nến lung linh và cùng cất vang giai điệu Happy Birthday chúc mừng Thầy Lê Trung Hiếu!',
  cakeBlowDone:
    'Chúc mừng Thầy Lê Trung Hiếu đã thổi nến và cắt chiếc bánh sinh nhật tuyệt đẹp! Chúc mọi điều ước tuổi mới của thầy đều trở thành hiện thực!',
  finaleSpeech:
    'Đại tiệc sinh nhật Thầy Lê Trung Hiếu ngày 29 tháng 12 năm 2026 tại DUY QUANG BANK xin khép lại trong niềm hạnh phúc trọn vẹn! Một lần nữa kính chúc thầy mạnh khỏe, hạnh phúc và thành công rực rỡ!',
};

// 30 Distinct, Heartfelt Personalized Vietnamese Birthday Wishes (1-to-1 for ALL 30 Named AI Staff!)
const PERSONALIZED_WISH_TEMPLATES = [
  'Em chúc thầy Lê Trung Hiếu sinh nhật tràn đầy năng lượng, niềm vui và thật nhiều sức khỏe ạ!',
  'Em kính chúc thầy tuổi mới thật rực rỡ, hạnh phúc bên gia đình và thành công trên giảng đường Đại học Đại Nam!',
  'Chúc thầy Hiếu luôn vui vẻ, trẻ trung và mãi là người truyền lửa tuyệt vời cho sinh viên!',
  'Em chúc thầy một ngày sinh nhật 29 tháng 12 thật ấm áp, ý nghĩa và đáng nhớ cùng DUY QUANG BANK!',
  'Kính chúc Cổ Đông Danh Dự Lê Trung Hiếu luôn mạnh khỏe, an khang và vạn sự như ý!',
  'Chúc thầy sinh nhật thật nhiều tiếng cười và Manchester United mùa này thăng hoa rực rỡ ạ!',
  'Em chúc thầy luôn vững tay chèo đưa thật nhiều thế hệ sinh viên cập bến thành công!',
  'Kính chúc thầy tuổi mới bình an, hạnh phúc và gặt hái thêm nhiều thành tựu xuất sắc!',
  'Chúc mừng sinh nhật thầy Lê Trung Hiếu! Chúc thầy lúc nào cũng rạng rỡ và tràn đầy nhiệt huyết!',
  'Em chúc thầy tuổi mới bứt phá mọi mục tiêu, công việc thuận lợi và luôn thật nhiều niềm vui!',
  'Kính chúc thầy Hiếu dồi dào sức khỏe, tài lộc vẹn toàn và mãi hạnh phúc trong sự nghiệp trồng người!',
  'Chúc thầy một ngày sinh nhật thật đặc biệt, ngập tràn hoa tươi và lời chúc yêu thương!',
  'Em chúc thầy luôn mạnh mẽ như tinh thần Quỷ Đỏ Old Trafford và luôn mỉm cười mỗi ngày!',
  'Kính chúc thầy Lê Trung Hiếu năm mới tuổi mới vạn điều may mắn và thành công vượt bậc!',
  'Chúc thầy sinh nhật vui vẻ, luôn giữ vững ngọn lửa đam mê giảng dạy và nghiên cứu!',
  'Em gửi lời chúc tốt đẹp nhất tới thầy Hiếu, chúc thầy thật nhiều sức khỏe và bình an!',
  'Chúc mừng sinh nhật thầy! Chúc thầy có thật nhiều kỷ niệm tuyệt đẹp tại đại tiệc DUY QUANG BANK!',
  'Kính chúc thầy tuổi mới thật nhiều niềm vui, nhiều học trò giỏi và thật nhiều hạnh phúc!',
  'Em chúc thầy Lê Trung Hiếu luôn mạnh khỏe, minh mẫn và tiếp tục truyền cảm hứng cho thế hệ trẻ!',
  'Chúc thầy sinh nhật rực rỡ, sự nghiệp thăng hoa và mọi kế hoạch trong năm tới đều viên mãn!',
  'Em chúc thầy đón tuổi mới trong niềm hân hoan, ấm áp và những chiến thắng vang dội của MU!',
  'Kính chúc thầy Hiếu luôn tươi trẻ, tràn đầy sáng tạo và gặt hái thêm nhiều giải thưởng cao quý!',
  'Chúc mừng sinh nhật thầy Lê Trung Hiếu! Chúc thầy luôn an yên, thành đạt và hạnh phúc trọn vẹn!',
  'Em kính chúc thầy tuổi mới thật nhiều sức khỏe để tiếp tục đồng hành cùng sinh viên Đại Nam!',
  'Chúc thầy ngày 29 tháng 12 thật ngọt ngào, tràn đầy bất ngờ và ngập tràn tình cảm yêu mến!',
  'Em chúc thầy luôn giữ phong độ đỉnh cao, tâm huyết với nghề giáo và luôn gặp điều tốt lành!',
  'Kính chúc Cổ Đông Danh Dự Lê Trung Hiếu tuổi mới rạng ngời, công danh sáng lạn và vạn sự hanh thông!',
  'Chúc thầy sinh nhật thật vui, gia đình hạnh phúc và mọi ước nguyện tuổi mới đều thành hiện thực!',
  'Em chúc thầy luôn nhiệt huyết, lạc quan và đón thật nhiều tin vui trong tuổi mới ạ!',
  'Thay mặt anh chị em DUY QUANG BANK, em kính chúc thầy Lê Trung Hiếu sinh nhật vạn sự như ý và mãi rạng rỡ!',
];

export function buildStaffWishes(employees = []) {
  const nonExec = employees.filter((e) => !e.isExecutive).slice(0, 30);
  return nonExec.map((emp, idx) => ({
    employeeId: emp.id,
    name: emp.name,
    title: emp.title,
    department: emp.department,
    pitch: emp.voicePitch || 0.92 + (idx % 5) * 0.05,
    rate: 1.06,
    wish: PERSONALIZED_WISH_TEMPLATES[idx % PERSONALIZED_WISH_TEMPLATES.length],
  }));
}

// Non-overlapping Vietnamese Speech Synthesis Promise (respects voiceEnabled, pause/abort token, and auto-ducks music!)
export function speakSequential({
  speaker,
  role,
  text,
  accent = '#f5d061',
  pitch = 1.0,
  rate = 1.0,
  voiceEnabled = true,
  isCancelled = () => false,
  onSubtitle = () => {},
}) {
  return new Promise((resolve) => {
    if (isCancelled()) return resolve();

    // Always show crisp synchronized subtitle immediately
    onSubtitle({ speaker, role, text, accent });

    // Estimate realistic natural Vietnamese reading time so pacing stays natural even if browser has no TTS
    const words = text.trim().split(/\s+/).length;
    const estMs = Math.max(2800, Math.min(13500, Math.round((words / 2.65) * 1000 + 750)));

    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      const timer = setTimeout(() => {
        resolve();
      }, estMs);
      const poll = setInterval(() => {
        if (isCancelled()) {
          clearTimeout(timer);
          clearInterval(poll);
          resolve();
        }
      }, 150);
      return;
    }

    // Cancel any previous utterance so ZERO voices EVER overlap!
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }

    birthdayMusicPlayer.setDucked(true);

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(guardTimer);
      clearInterval(cancelPoll);
      birthdayMusicPlayer.setDucked(false);
      resolve();
    };

    const guardTimer = setTimeout(finish, estMs + 3200);
    const cancelPoll = setInterval(() => {
      if (isCancelled()) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
        finish();
      }
    }, 140);

    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'vi-VN';
      utter.pitch = pitch;
      utter.rate = rate;
      utter.volume = 0.95;
      const voices = window.speechSynthesis.getVoices() || [];
      const viVoice = voices.find((v) => /vi/i.test(v.lang));
      if (viVoice) utter.voice = viVoice;
      utter.onend = () => {
        // Brief graceful breath pause (350ms) between speakers so no rush!
        setTimeout(finish, 350);
      };
      utter.onerror = () => {
        setTimeout(finish, Math.min(estMs, 4200));
      };
      window.speechSynthesis.speak(utter);
    } catch {
      setTimeout(finish, estMs);
    }
  });
}

// Interruptible & Pausable Wait helper for smooth event choreography
export function waitPausable(ms, getState) {
  return new Promise((resolve) => {
    let elapsed = 0;
    const step = 120;
    const timer = setInterval(() => {
      const { cancelled, paused } = getState();
      if (cancelled) {
        clearInterval(timer);
        resolve(false);
        return;
      }
      if (!paused) {
        elapsed += step;
        if (elapsed >= ms) {
          clearInterval(timer);
          resolve(true);
        }
      }
    }, step);
  });
}
