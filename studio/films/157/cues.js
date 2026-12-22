export const DUR = 5.4;
export const SLAMS = [0.82, 3.12];          // 面团拍到案板的时刻
export const SPEED = 3.0;                    // 冲击环每秒走多远
export const CENTER = [-0.25, 0];
// 四件被波及的东西：离落点多远，环就晚多少到
export const MILL = [1.2, 0.45], BOTTLE = [-2.55, -0.55], EGGS = [2.45, -0.85], SPOONS = [-1.5, 0.95];
export const far = (p) => Math.hypot(p[0] - CENTER[0], p[1] - CENTER[1]);
export const hitAt = (p, i) => SLAMS[i] + far(p) / SPEED;
