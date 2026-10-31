/**
 * HỆ THỐNG XƯƠNG & KHỚP NHÂN VẬT (CHARACTER RIG TYPES) — PHASE 3f
 * 
 * Định nghĩa cấu trúc khung xương (Skeleton), góc xoay các khớp,
 * trạng thái khóa tư thế (Locked Pose) và kích cỡ hiển thị (Actor Scale).
 */

export type PoseType =
  | 'walk'          // Đi bộ bình thường (nhún nhẹ 2 chân)
  | 'panicRun'      // Chạy hoảng loạn (2 tay vẫy loạn xạ, chân sải rộng, miệng há to)
  | 'armsUp'        // Giơ hai tay đầu hàng / hình chữ V giơ cao vẫy mạnh
  | 'holdSkirt'     // Hai tay đè giữ váy tránh gió cuốn (cho nữ / mặc váy)
  | 'coverBoxers'   // Hai tay che quần đùi bảo hộ chấm bi (cho nam / mặc quần)
  | 'dangle'        // Thả lỏng chân tay đung đưa khi bị túm cổ áo/sau gáy lên không
  | 'flail'         // Vùng vẫy đạp chân quẫy tay dữ dội trên không / trong nước
  | 'swim'          // Động tác bơi / khua khoắng nhịp nhàng C1 trong nước (Tsunami Mode)
  | 'lookUp'        // Dừng lại ngước nhìn lên trời (càng gắp / đĩa bay rình)
  | 'ufoMaleFlail'   // 4F-07: Nam khua tay múa chân vùng vẫy liên tục trên không
  | 'ufoFemaleCover'; // 4F-07: Nữ che quần/váy + lắc người đạp chân liên tục trên không

export interface PoseOptions {
  armPhase?: number;     // Pha vẫy tay (dùng trong ticker hoặc choreo)
  legPhase?: number;     // Pha đạp chân
  direction?: number;    // -1 (quay trái) hoặc 1 (quay phải)
  keepGag?: boolean;     // Giữ lớp quần đùi bảo hộ / váy khi đổi pose
  blend?: number;        // Tỉ lệ hòa trộn (0-1)
  lock?: boolean;        // Khóa tư thế: KHÔNG bị walk cycle hay steering ghi đè cho tới khi clearPose
  duration?: number;     // Thời gian khóa tư thế (giây), tự động mở sau duration nếu chỉ định
  force?: boolean;       // Bỏ qua khóa hiện tại để áp đặt pose mới
}

export type ActorScaleSetting = 'vua' | 'lon' | 'rat_lon';

export interface RigBoneAngles {
  // Góc xương chân
  leftLegRot: number;
  rightLegRot: number;
  leftLegScaleY: number; // Co gối nhấc chân khi lăng về trước
  rightLegScaleY: number; // Co gối nhấc chân khi lăng về trước
  leftPantLegRot: number;
  rightPantLegRot: number;
  pantLegStretch: number; // Co giãn ở khớp gối

  // Chuyển động váy (nữ)
  skirtSway: number;      // Lắc ngược pha theo nhịp chạy
  skirtSkew: number;      // Trễ theo nhịp bước
  skirtScaleY: number;    // Phấp phới nhẹ

  // Góc xương tay & lớp Z
  leftArmRot: number;
  rightArmRot: number;
  leftForearmRot?: number;
  rightForearmRot?: number;
  renderPhone?: boolean;
  armLayerLeft: 'front' | 'back';
  armLayerRight: 'front' | 'back';

  // Khớp đầu & thân mình
  headRot: number;
  bodyRot: number;
  bodyY: number;

  // Custom avatar (Sticker mascot)
  customRot: number;
  customY: number;
  customScaleX: number;
  customScaleY: number;
}

export interface LockedPoseState {
  locked: boolean;
  pose: PoseType;
  options?: PoseOptions;
  remainingMs?: number;
}
