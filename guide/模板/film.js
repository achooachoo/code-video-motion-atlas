// 只示范接口怎么写。画面是占位的灰块，长相要按你自己定的材料全部重画。
import { seg, ease, keys, view, morph, circle, box, poly, text } from '/kit/lib.js';
const W = 1920, H = 1080;

// 镜头表：先填它，再写画面。cam 只写动作名（停、慢推、拉远、横移、跟随、快推……）
const shots = [
  { id: 'A', from: 0, to: 2.4, what: '圆点从左边滚进来，撞上竖线停住', view: '全场', hero: '圆点，占画面高 30%', cam: '跟随', why: '让人盯住圆点' },
  { id: 'B', from: 2.4, to: 5, what: '圆点被撞扁，变成一个方框', view: '主角', hero: '方框，占画面高 60%', cam: '停', why: '变形本身就是动作', carry: '圆点自己变成方框' },
];
// 事件：画面里每一次“变化”发生的时刻，相隔不超过 4 秒
const events = [{ t: 0.2, what: '圆点进场' }, { t: 1.6, what: '撞线' }, { t: 2.5, what: '变方框' }, { t: 3.4, what: '字落定' }];

const cam = (t) => ({ x: keys(t, [[0, W / 2 - 160], [1.6, W / 2, ease.glide], [5, W / 2]]), y: H / 2, zoom: 1 });

export default {
  w: W, h: H, fps: 30, dur: 5, kind: '一个世界走到底', shots, events,
  audio: null, // { voice: 'assets/voice.wav', music: 'assets/music.mp3', musicGain: -14, dips: [[3.1, 3.4]], cues: [{ t: 1.6, file: 'assets/hit.wav', gain: -8 }] }
  async load() {}, // 图片、字体、纹理在这里准备好
  shutter: (t) => (t > 0.1 && t < 1.7 ? 6 : 1), // 快动作的时段一帧画 6 次再平均
  draw(ctx, t) {
    ctx.fillStyle = '#d8d8d8'; ctx.fillRect(0, 0, W, H);
    view(ctx, cam(t), W, H, () => {
      ctx.fillStyle = '#bbb'; ctx.fillRect(1180, 200, 12, 680);
      const x = keys(t, [[0.1, -200], [1.6, 1010, ease.leave], [2.4, 960, ease.arrive]]), p = seg(t, 2.4, 3.1, ease.arrive);
      ctx.fillStyle = '#444'; ctx.fill(poly(morph(circle(x, 540, 160), box(560, 220, 800, 640), p)));
    });
    text(ctx, '占位文字', W / 2, H / 2 + 26, { size: 96, fill: '#eee', align: 'center', alpha: seg(t, 3.1, 3.4) });
  },
};
