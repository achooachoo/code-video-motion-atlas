// 光线追踪起步：四种材料摆在台面上，灯一照就有反射、软影和虚实。4 秒，照着改成你的题材。
// 看一帧：node kit/kit.mjs frame 示例/光追起步 1    出片：node kit/帧.mjs 示例/光追起步 --mp4    先看动作：加 spp=24 k=0.5 --each 2
import { tracer, look, panel } from '/kit/pt.js';
import { box, sphere, extrude, circle, M } from '/kit/geo.js';
const spp = +(new URLSearchParams(location.search).get('spp') || 192), { PI, sin, cos } = Math;
let P, A;

// 1. 材料：每种一行。base 颜色、rough 粗糙、metal 金属、trans 透明、coat 外面那层清漆
const surface = `fn surface(h: Sf) -> Mat { var m = mat(h); switch h.mat {
  case 0u: { m.base = vec3f(0.11, 0.115, 0.125); m.rough = 0.32 + 0.3 * nz(h.op * 0.13).x; }                      // 石台：深浅不匀的粗糙，反光才不假
  case 1u: { m.base = vec3f(1.0, 0.71, 0.33); m.metal = 1.0; m.rough = 0.12; }                                    // 金
  case 2u: { m.base = vec3f(1.0); m.trans = 1.0; m.rough = 0.0; m.ior = 1.52; m.absorb = vec3f(1.2, 0.1, 0.25); } // 玻璃：越厚越绿
  case 3u: { m.base = vec3f(0.62, 0.03, 0.02); m.rough = 0.5; m.coat = 1.0; m.coatR = 0.05; }                     // 红漆：哑光底，亮清漆
  case 4u: { m.base = vec3f(0.62, 0.64, 0.66); m.metal = 1.0; m.rough = 0.28; m.an = 0.9; m.tg = h.tu; }          // 拉丝钢
  default: {} } return m; }`;
const sky = `fn sky(d: vec3f, b: i32) -> vec3f { return mix(vec3f(0.012, 0.013, 0.016), vec3f(0.05, 0.06, 0.075), smoothstep(-0.2, 0.9, d.y)); }`;

export default {
  w: 1920, h: 1080, fps: 24, dur: 4, kind: '一镜到底',
  async load() {
    P = await tracer({ surface, sky });
    // 2. 零件：先画轮廓再拉厚。边一定要倒角（box 第四个数、bevel），高光全在那条棱上
    const teeth = Array.from({ length: 24 }, (_, i) => [[1, -0.32], [1.16, -0.16], [1.16, 0.16], [1, 0.32]].map(([r, a]) => [r * cos((i + a) / 12 * PI), r * sin((i + a) / 12 * PI)])).flat();
    const holes = [circle(0.3, 40), ...[0, 1, 2, 3, 4].map((k) => circle(0.2, 32, 0.62 * cos(k * 0.4 * PI), 0.62 * sin(k * 0.4 * PI)))];
    A = { floor: P.mesh(box(60, 1, 60, 0)), ball: P.mesh(sphere(1, 96)), cube: P.mesh(box(1.6, 1.6, 1.6, 0.12, 3)), gear: P.mesh(extrude(teeth, 0.25, { holes, bevel: 0.02 })) };
    P.build();
  },
  // 3. 每一帧：scene 给时间，返回那一刻的机位、灯、零件。只看 t，不存上一帧
  async draw(ctx, t) {
    await P.shoot(ctx, t, { spp, subs: 16, shutter: 0.5 / 24, look: { exposure: 1.1 }, scene: (t) => ({
      cam: { ...look([-1.6 + t * 0.45, 2.7, 8.6 - t * 0.3], [0, 0.85, 0.2], 32), aperture: 0.07 },
      lights: [panel([-5, 5.5, 3], [0, 0.6, 0], 1.4, 5, [22, 20, 18], { hide: true }), panel([6, 3, -3], [0, 0.8, 0], 0.7, 4, [12, 17, 25], { hide: true }), panel([4.5, 5, 9], [2.4, 1, 0], 6, 1.2, [9, 9, 9.5], { hide: true })],   // 长条灯在金属上拉出干净的光带
      items: [
        { mesh: A.floor, m: M.move(0, -0.5, 0), mat: 0 },
        { mesh: A.ball, m: M.mul(M.move(-2.3, 0.9, 0), M.scale(0.9)), mat: 1 },
        { mesh: A.ball, m: M.mul(M.move(0.5, 0.62, 2.1), M.scale(0.62)), mat: 2 },
        { mesh: A.cube, m: M.mul(M.move(0, 0.8, -0.7), M.ry(0.6)), mat: 3 },
        { mesh: A.gear, m: M.mul(M.move(2.45, 1.17, 0.1), M.ry(-0.25), M.rz(t * 0.5)), mat: 4 },
      ],
    }) });
  },
};
