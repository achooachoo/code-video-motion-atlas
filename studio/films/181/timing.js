// 画面和声音共用的时刻表。秒。四片按“分个位、分十位、时个位、时十位”的顺序落下。
export const DUR = 6;
export const FLAP = [            // 下标 = 从左数第几位
  { start: 2.24, dur: 0.56 },    // 时十位 0→1，最后一片、最重
  { start: 1.96, dur: 0.46 },    // 时个位 9→0
  { start: 1.70, dur: 0.46 },    // 分十位 5→0
  { start: 1.44, dur: 0.46 },    // 分个位 9→0，瓢虫在这一片上
];
export const TAKEOFF = 1.62, LAND = 4.3, SHUT = 4.72;
