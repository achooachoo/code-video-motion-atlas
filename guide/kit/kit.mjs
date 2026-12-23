#!/usr/bin/env node
// 用法：node kit/kit.mjs <命令> <片子文件夹> [参数]
//   serve   片子                 打开本机预览页，能播放、拖时间
//   plan    片子                 查镜头表：空档、缺承接、连续同一种镜头
//   shots   片子                 每镜开头、中间、结尾各一帧
//   sheet   片子 [间隔秒=1]       全片总图；加 --phone 看手机大小
//   cuts    片子                 每个换镜前后各 0.2 秒
//   strip   片子 起 止 [张数=12]  一小段连续帧
//   frame   片子 秒               一张原尺寸图
//   nine    片子                 三维片：每个机位 × 总开关的头、中、尾，拼成一张（film.js 里写 views）
//   text    片子                 查文字：出界、太小、重叠、停留不够
//   motion  片子或视频.mp4        量画面：静止占比、最长静止、每秒动作量、突变
//   check   片子                 plan + text + motion + 同一时刻画两次是否一致
//   beats   音频                 量配乐每分钟几拍、第一拍在哪、重音在哪
//   mix     片子                 按 film.js 的 audio 混音 → out/mix.wav
//   render  片子 [--draft] [--from 秒 --to 秒] [--jobs 8]   出片 → out/；该做的没做完会拦下，--force 跳过
//   fonts   片子                 本机有哪些常用中文字体
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { open, serve, ffmpeg, ffmpegPath } from './host.mjs';

const [cmd, target, ...rest] = process.argv.slice(2), query = rest.filter((x) => /^\w+=/.test(x)).map((x) => '&' + x).join('');   // 名字=值 会传进网页地址，film.js 里用 location.search 取
const flag = (k) => rest.includes('--' + k), opt = (k, d) => (flag(k) ? Number(rest[rest.indexOf('--' + k) + 1]) : d), num = (i, d) => (rest[i] && !rest[i].startsWith('--') ? Number(rest[i]) : d);
if (!cmd || !target) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 18).join('\n').replaceAll('//', '')); process.exit(1); }
const film = path.resolve(target), OUT = path.join(film, 'out'), range = (a, b, s) => Array.from({ length: Math.max(1, Math.ceil((b - a) / s - 1e-6)) }, (_, i) => a + i * s);
const f2 = (x) => x.toFixed(2);

async function picture(F, name, times, cols, w, labels) {
  const per = cols * Math.max(1, Math.floor(1900 / (w * F.meta.h / F.meta.w + 22))), n = Math.ceil(times.length / per);
  for (const f of fs.readdirSync(OUT)) if (f.startsWith(name) && /^(-\d+)?\.jpg$/.test(f.slice(name.length))) fs.rmSync(path.join(OUT, f));   // 张数变了，旧图不留
  for (let i = 0; i < n; i++) {
    const file = path.join(OUT, n > 1 ? `${name}-${i + 1}.jpg` : `${name}.jpg`);
    F.on('img', (b) => fs.writeFileSync(file, b));
    const a = times.slice(i * per, (i + 1) * per), l = labels?.slice(i * per, (i + 1) * per);
    await F.pages[0].run(`K.image(${JSON.stringify(a)},${Math.min(cols, a.length)},${w},${JSON.stringify(l || null)},'img')`);
    console.log('图：' + file);
  }
}

function plan(m) {
  const bad = [], S = m.shots, E = [...m.events].sort((a, b) => a.t - b.t);
  if (!S.length) bad.push('film.js 没有写 shots 镜头表');
  if (S.length && (Math.abs(S[0].from) > 0.01 || Math.abs(S.at(-1).to - m.dur) > 0.05)) bad.push('镜头表没有从 0 秒铺到片尾');
  S.forEach((s, i) => {
    for (const k of ['what', 'cam', 'why', 'hero']) if (!s[k]) bad.push(`${s.id}：缺 ${k}`);
    if (i && Math.abs(s.from - S[i - 1].to) > 0.01) bad.push(`${s.id}：和上一镜之间有空档或重叠`);
    if (i && !s.carry) bad.push(`${s.id}：没写从上一镜带来什么（carry）；刻意硬切就写“硬切：理由”`);
    if (i > 1 && s.cam === S[i - 1].cam && s.cam === S[i - 2].cam) bad.push(`${s.id}：连续三镜都是“${s.cam}”`);
  });
  if (m.dur >= 12) {
    const V = ['全场', '主角', '细节'];
    for (const s of S) if (!V.some((v) => s.view?.includes(v))) bad.push(`${s.id}：景别 view 没写，填“全场”“主角”“细节”，一镜里走过两种就写“全场、细节”`);
    const miss = V.filter((v) => !S.some((s) => s.view?.includes(v)));
    if (miss.length) bad.push(`全片没有“${miss.join('”“')}”的镜头：换一镜的远近，不是慢推一点点`);
  }
  [{ t: 0 }, ...E, { t: m.dur }].forEach((e, i, a) => { if (i && e.t - a[i - 1].t > 4) bad.push(`${f2(a[i - 1].t)}–${f2(e.t)} 秒：${f2(e.t - a[i - 1].t)} 秒里没有写任何事件`); });
  console.log(`镜头表：${S.length} 镜，${E.length} 个事件，全长 ${m.dur} 秒`); report(bad);
}
// 提醒：哪些图还没出，或者 film.js 改过以后没有重新出
function todo(m) {
  const at = fs.statSync(path.join(film, 'film.js')).mtimeMs, pics = (n) => [path.join(film, '..', n), path.join(film, n)].filter((d) => fs.existsSync(d)).flatMap((d) => fs.readdirSync(d, { recursive: true })).filter((x) => /\.(jpg|png)$/i.test(x)).length, files = fs.readdirSync(OUT), miss = [];
  const need = [['总图', 'sheet'], ['总图-手机', 'sheet --phone'], ...(m.shots.length > 1 ? [['换镜', 'cuts']] : []), ...(m.views ? [['九格图', 'nine']] : [])];
  for (const [n, c] of need) if (!files.some((x) => new RegExp(`^${n}(-\\d+)?\\.jpg$`).test(x) && fs.statSync(path.join(OUT, x)).mtimeMs > at)) miss.push(`${n}：没出过，或者改完没重新出，跑 ${c}`);
  if (!m.views && /kit\/stage\.js/.test(fs.readFileSync(path.join(film, 'film.js'), 'utf8'))) miss.push('九格图：用了搭景工具，却没有写 views，见指南 README.md 第 12 节第 4 步');
  if (pics('概念') < 3) miss.push('概念：在 概念/ 里没看到三张静帧，见指南 README.md 第 2 步');
  if (![path.join(film, '..', '版本'), path.join(film, '版本')].some((d) => fs.existsSync(d) && fs.readdirSync(d, { recursive: true }).some((x) => x.endsWith('.js')))) miss.push('版本：还没存过旧版，说明一轮都没改过，见指南 README.md 第 7 步');
  const last = path.join(OUT, '检查.json'); if (!fs.existsSync(last) || fs.statSync(last).mtimeMs < at) miss.push('检查：没跑过，或者改完没重新跑，跑 check'); else for (const w of JSON.parse(fs.readFileSync(last, 'utf8')).报警 || []) miss.push('报警还在：' + w);
  if (!pics('主角')) miss.push('主角：在 主角/ 里没看到单独的大图，见指南 README.md 第 5 步');
  return miss;
}
const report = (bad) => console.log(bad.length ? bad.map((x) => '  ✗ ' + x).join('\n') : '  ✓ 没有问题');

async function texts(F) {
  const T = range(0, F.meta.dur, 0.2), all = await F.pages[0].run(`K.texts(${JSON.stringify(T)})`), W = F.meta.w, H = F.meta.h, unit = Math.min(W, H) / 1080, hit = new Map(), seen = new Map();
  const add = (k, t) => { const a = hit.get(k) || []; a.push(t); hit.set(k, a); };
  all.forEach((L, i) => {
    const on = L.filter((x) => x.role !== 'decor' && x.alpha > 0.6 && x.box[2] > 0 && x.box[3] > 0 && x.box[0] < W && x.box[1] < H);
    for (const x of on) {
      if (x.box[0] < 0 || x.box[1] < 0 || x.box[2] > W || x.box[3] > H) add(`出界：“${x.s}”`, T[i]);
      if (x.px < 32 * unit) add(`太小（${Math.round(x.px)} 像素，手机上看不清）：“${x.s}”`, T[i]);
      if (x.role === 'main') { const s = seen.get(x.s) || seen.set(x.s, []).get(x.s); if (s.at(-1) !== T[i]) s.push(T[i]); }
      for (const y of on) if (x !== y && x.s < y.s) { const w = Math.min(x.box[2], y.box[2]) - Math.max(x.box[0], y.box[0]), h = Math.min(x.box[3], y.box[3]) - Math.max(x.box[1], y.box[1]), a = (q) => (q.box[2] - q.box[0]) * (q.box[3] - q.box[1]); if (w > 0 && h > 0 && w * h > 0.1 * Math.min(a(x), a(y))) add(`${x.role === 'caption' && y.role === 'caption' ? '两句字幕叠在一起' : '重叠'}：“${x.s}”和“${y.s}”`, T[i]); }
    }
  });
  const bad = [...hit].filter(([k, a]) => a.length > 1 || k.startsWith('两句字幕')).map(([k, a]) => `${f2(a[0])}–${f2(a.at(-1))} 秒 ${k}`);
  for (const [s, a] of seen) { const need = [...s.replace(/[\s，。、；：？！“”]/g, '')].length / 6 + 0.6, have = a.length * 0.2; if (have + 0.2 < need) bad.push(`${f2(a[0])} 秒 停留不够：“${s}”只清楚地停了 ${f2(have)} 秒，至少要 ${f2(need)} 秒`); }
  console.log(`文字：出现过 ${seen.size} 条要读的字`); report(bad);
}

// 每 0.1 秒缩成 48 像素宽的灰度图，比前后两张差多少（满分 255）
function measure(a, n) {
  const px = a.length / n, D = [], bar = '▁▂▃▄▅▆▇█';
  for (let k = 1; k < n; k++) { let s = 0; for (let i = 0; i < px; i++) s += Math.abs(a[k * px + i] - a[(k - 1) * px + i]); D.push(s / px); }
  const still = D.map((d) => d < 0.35); let run = 0, long = 0, at = 0;
  still.forEach((s, i) => { run = s ? run + 1 : 0; if (run > long) { long = run; at = i - run + 1; } });
  const sec = range(0, D.length, 10).map((i) => D.slice(i, i + 10)).map((q) => q.reduce((x, y) => x + y, 0) / q.length), mean = D.reduce((x, y) => x + y, 0) / D.length, cv = Math.sqrt(sec.reduce((s, x) => s + (x - mean) ** 2, 0) / sec.length) / mean;
  const jump = D.map((d, i) => [d, i]).filter(([d, i]) => { const q = [1, 2, 3].flatMap((k) => [D[i - k], D[i + k]]).filter((x) => x != null).sort((x, y) => x - y); return d > 12 && d > 3 * q[q.length >> 1]; }).map(([, i]) => +((i + 1) / 10).toFixed(1));
  const r = { 静止占比: +(still.filter(Boolean).length / D.length).toFixed(2), 最长静止秒: +(long / 10).toFixed(1), 最长静止从: +(at / 10).toFixed(1), 平均动作量: +mean.toFixed(2), 起伏: +cv.toFixed(2), 突变: jump, 每秒动作量: sec.map((x) => +x.toFixed(1)) };
  console.log(`画面：静止 ${Math.round(r.静止占比 * 100)}%，最长一次 ${r.最长静止秒} 秒（从 ${r.最长静止从} 秒起），平均动作量 ${r.平均动作量}，起伏 ${r.起伏}，突变 ${jump.length} 次 ${jump.length ? '在 ' + jump.join('、') + ' 秒' : ''}`);
  for (let i = 0; i < sec.length; i += 60) console.log(`  ${String(i).padStart(3)} 秒 ${sec.slice(i, i + 60).map((x) => bar[Math.min(7, Math.floor(Math.sqrt(x / 20) * 8))]).join('')}`);
  const quiet = []; for (let i = 0; i < sec.length; i++) { let j = i; while (j < sec.length && sec[j] < 0.5) j++; if (j - i >= 3) quiet.push(`${i}–${j} 秒`); i = j; }
  if (quiet.length) console.log('  连续 3 秒以上几乎不动：' + quiet.join('、'));
  const warn = [], black = Array.from({ length: n }, (_, k) => { const q = a.slice(k * px, (k + 1) * px).sort(), hi = q[Math.floor(px * 0.95)]; return hi < 60 && hi - q[Math.floor(px * 0.05)] < 20; }); // 又黑又没有明暗差，就是看不出东西
  for (let i = 0; i < n; i++) { let j = i; while (j < n && black[j]) j++; if (j - i > 10) warn.push(`${(i / 10).toFixed(1)}–${(j / 10).toFixed(1)} 秒太暗，看不出画面里有什么`); i = j; }
  // 每半秒取一张，糊成 12 列的小方格，看两张的明暗分布像不像；像到 0.9 以上就算同一个构图。最下面一成不算，免得字幕带把每张都变成“一样”
  const h = px / 48, bw = 12, bh = Math.floor((h * 0.9) / 4), S = range(0, n, 5).map((k) => { const v = new Float32Array(bw * bh); for (let y = 0; y < bh * 4; y++) for (let x = 0; x < 48; x++) v[(y >> 2) * bw + (x >> 2)] += a[k * px + y * 48 + x] / 16; const m = v.reduce((p, q) => p + q, 0) / v.length, d = v.map((q) => q - m); return { d, s: Math.sqrt(d.reduce((p, q) => p + q * q, 0) / d.length) + 0.25 }; });
  let len = 0, from = 0; S.forEach((A, i) => { let j = i; while (j + 1 < S.length && A.d.reduce((p, q, z) => p + q * S[j + 1].d[z], 0) / A.d.length / A.s / S[j + 1].s > 0.9) j++; if (j - i > len) { len = j - i; from = i; } });
  const share = len / S.length, empty = range(0, n, 10).map((k) => { const H = new Array(267).fill(0); for (let i = 0; i < px; i++) H[Math.round(a[k * px + i]) + 5]++; let best = 0; for (let v = 5; v < 262; v++) { let q = 0; for (let z = -5; z <= 5; z++) q += H[v + z]; best = Math.max(best, q); } return best / px; }).reduce((p, q, _, l) => p + q / l.length, 0);
  Object.assign(r, { 同一构图最长秒: len / 2, 同一构图占比: +share.toFixed(2), 同一片底色占比: +empty.toFixed(2) });
  console.log(`构图：同一个构图最长 ${len / 2} 秒（从 ${from / 2} 秒起，占全片 ${Math.round(share * 100)}%）；同一片底色平均占画面 ${Math.round(empty * 100)}%`);
  if (len > 24 || (len > 16 && share > 0.35)) warn.push(`${from / 2}–${(from + len) / 2} 秒构图几乎没变：换景别，或者让镜头走到下一处。东西在动、镜头没换，看着还是一张图`);
  if (empty > 0.82) warn.push('画面太空：八成以上是同一片底色。把主角放大，把地面、远景、近处压角的东西画出来');
  r.报警 = warn; if (warn.length) report(warn);
  return r;
}
async function motion(F) {
  const T = range(0, F.meta.dur, 0.1), n = F.pages.length, part = Math.ceil(T.length / n), got = [];
  await Promise.all(F.pages.map(async (p, k) => { F.on('tiny' + k, (b) => (got[k] = new Float32Array(b.buffer, b.byteOffset, b.length / 4))); const a = T.slice(k * part, (k + 1) * part); if (a.length) await p.run(`K.tiny(${JSON.stringify(a)},'tiny${k}')`); }));
  return measure(Float32Array.from(got.filter(Boolean).flatMap((x) => [...x])), T.length);
}

const pcm = (file, rate) => { const b = ffmpeg(['-i', file, '-vn', '-ac', '1', '-ar', String(rate), '-f', 'f32le', '-']); return new Float32Array(b.buffer, b.byteOffset, b.length >> 2); };
function beats(file) {
  const R = 11025, H = 128, x = pcm(file, R), n = Math.floor(x.length / H) - 1, e = new Float32Array(n), on = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < H * 2; k++) s += (x[i * H + k] || 0) ** 2; e[i] = Math.log(1e-6 + s); }
  for (let i = 2; i < n; i++) on[i] = Math.max(0, e[i] - (e[i - 1] + e[i - 2]) / 2);
  const fps = R / H, score = (P, ph) => { let s = 0, c = 0; for (let q = ph; q < n; q += P) { const i = Math.round(q); s += Math.max(on[i] || 0, on[i - 1] || 0, on[i + 1] || 0); c++; } return s / c; };
  let best = [0]; const base = on.reduce((a, b) => a + b, 0) / n;
  for (let bpm = 70; bpm <= 180; bpm += 0.25) { const P = (60 / bpm) * fps; for (let k = 0; k < 24; k++) { const s = score(P, (k / 24) * P); if (s > best[0]) best = [s, bpm, ((k / 24) * P) / fps]; } }
  const top = [...on].map((v, i) => [v * Math.exp(e[i] / 4), i]).sort((a, b) => b[0] - a[0]), hits = []; for (const [, i] of top) { const t = i / fps; if (hits.every((h) => Math.abs(h - t) > 0.4)) hits.push(t); if (hits.length === 12) break; }
  console.log(`每分钟 ${best[1]} 拍，第一拍在 ${best[2].toFixed(3)} 秒，可信度 ${(best[0] / base).toFixed(1)}（低于 3 说明没有明显节拍，不要硬卡）\n最重的 12 下：${hits.sort((a, b) => a - b).map(f2).join('、')} 秒\n一半或两倍的速度可能也成立，听一遍或对着重音核一次`);
}

function mix(m) {
  const A = m.audio; if (!A) throw Error('film.js 没有写 audio');
  const inp = [], fx = [], sum = [], add = (f) => { inp.push('-i', path.join(film, f)); return inp.length / 2 - 1; }, db = (x) => `volume=${x || 0}dB`;
  const pad = `apad,atrim=0:${m.dur},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo`;
  if (A.voice) { fx.push(`[${add(A.voice)}:a]${db(A.voiceGain)},${pad},asplit=2[v][key]`); sum.push('[v]'); }
  if (A.music) {
    const dips = (A.dips || []).map(([a, b, d]) => `volume=enable='between(t,${a},${b})':volume=${d ?? -20}dB`).join(',');   // 揭晓前让音乐空一下
    fx.push(`[${add(A.music)}:a]${db(A.musicGain ?? -14)}${dips ? ',' + dips : ''},${pad},afade=t=out:st=${m.dur - 1.5}:d=1.5[m0]`);
    fx.push(A.voice ? '[m0][key]sidechaincompress=threshold=0.03:ratio=4:attack=30:release=400[m]' : '[m0]anull[m]'); sum.push('[m]');
  } else if (A.voice) fx.push('[key]anullsink');
  (A.cues || []).forEach((c, i) => { fx.push(`[${add(c.file)}:a]${db(c.gain ?? -10)},adelay=${Math.max(0, Math.round((c.t - (c.lead || 0)) * 1000))}:all=1,${pad}[c${i}]`); sum.push(`[c${i}]`); });
  fx.push(`${sum.join('')}amix=inputs=${sum.length}:normalize=0:duration=longest,alimiter=limit=0.95[s]`);
  const raw = path.join(OUT, 'raw.wav'), file = path.join(OUT, 'mix.wav');
  ffmpeg([...inp, '-filter_complex', fx.join(';'), '-map', '[s]', '-t', String(m.dur), raw]);
  ffmpeg(['-i', raw, '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11', '-ar', '48000', '-t', String(m.dur), file]); fs.rmSync(raw);
  console.log('混音：' + file);
}

async function render(F) {
  const m = F.meta, draft = flag('draft'), k = draft ? 0.5 : 1, a = Math.round(opt('from', 0) * m.fps), b = Math.round(opt('to', m.dur) * m.fps), n = F.pages.length, part = Math.ceil((b - a) / n), W = Math.round(m.w * k), H = Math.round(m.h * k), t0 = Date.now(), segs = [];
  let done = 0;
  await Promise.all(F.pages.map(async (p, i) => {
    const s = a + i * part, e = Math.min(b, s + part); if (s >= e) return;
    const file = path.join(OUT, `seg-${i}.mp4`); segs[i] = file;
    const ff = spawn(ffmpegPath(), ['-hide_banner', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(m.fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', draft ? 'veryfast' : 'medium', '-crf', draft ? '23' : '16', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    F.on('f' + i, async (buf) => { if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain'); });
    await p.run(`K.size(${k})`);
    for (let f = s; f < e; f += 10) { await p.run(`(async()=>{for(let f=${f};f<${Math.min(e, f + 10)};f++)await K.frame(f,'f${i}',${!draft})})()`); done += Math.min(10, e - f); process.stdout.write(`\r画好 ${done}/${b - a} 帧`); }
    ff.stdin.end(); if ((await once(ff, 'close'))[0] !== 0) throw Error('编码失败');
  }));
  const list = path.join(OUT, 'segs.txt'), file = path.join(OUT, draft ? '小样.mp4' : flag('from') || flag('to') ? '片段.mp4' : '成片.mp4'), wav = path.join(OUT, 'mix.wav'), voice = m.audio?.voice && path.join(film, m.audio.voice), au = fs.existsSync(wav) ? wav : voice;
  fs.writeFileSync(list, segs.filter(Boolean).map((s) => `file '${path.basename(s)}'`).join('\n'));
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, ...(au ? ['-ss', String(a / m.fps), '-t', String((b - a) / m.fps), '-i', au, '-c:a', 'aac', '-b:a', '192k'] : []), '-c:v', 'copy', '-movflags', '+faststart', file]);
  for (const s of [...segs.filter(Boolean), list]) fs.rmSync(s);
  console.log(`\n成片：${file}（${b - a} 帧，${((b - a) / m.fps).toFixed(2)} 秒，用时 ${((Date.now() - t0) / 1000).toFixed(0)} 秒${au ? '' : '，没有声音'}）`);
}

if (cmd === 'serve') { const h = await serve(film, 8790); console.log(`预览：${h.url}（空格播放，左右键逐帧；按 Ctrl+C 关掉）`); }
else if (cmd === 'beats') beats(film);
else if (cmd === 'motion' && !fs.statSync(film).isDirectory()) { const b = ffmpeg(['-i', film, '-an', '-vf', 'fps=10,scale=48:27:flags=area,format=gray16le', '-f', 'rawvideo', '-']), a = Float32Array.from(new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), (v) => v / 257); measure(a, a.length / (48 * 27)); }
else {
  fs.mkdirSync(OUT, { recursive: true });
  const F = await open(film, cmd === 'render' ? opt('jobs', Math.max(2, Math.min(10, os.cpus().length >> 1))) : ['motion', 'check'].includes(cmd) ? 4 : 1, query), m = F.meta;
  try {
    if (cmd === 'plan') plan(m);
    else if (cmd === 'shots') await picture(F, '每镜三帧', m.shots.flatMap((s) => [s.from + 0.1, (s.from + s.to) / 2, s.to - 0.1]), 3, 620, m.shots.flatMap((s) => ['开头', '中间', '结尾'].map((x, i) => `${s.id} ${x} ${f2([s.from + 0.1, (s.from + s.to) / 2, s.to - 0.1][i])}s`)));
    else if (cmd === 'sheet') { const T = range(0.5, m.dur, num(0, 1)); await picture(F, flag('phone') ? '总图-手机' : '总图', T, flag('phone') ? 5 : 5, flag('phone') ? 360 : 380, T.map((t) => f2(t) + 's')); }
    else if (cmd === 'cuts') { const C = m.shots.slice(1), o = [-0.2, -0.1, -0.03, 0.03, 0.1, 0.2]; await picture(F, '换镜', C.flatMap((s) => o.map((d) => clampT(s.from + d, m.dur))), 6, 316, C.flatMap((s) => o.map((d, i) => (i ? f2(s.from + d) + 's' : `${s.id}｜带来：${s.carry || '没写'}`)))); }
    else if (cmd === 'strip') { const [a, b, n] = [num(0, 0), num(1, 1), num(2, 12)], T = Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1)); await picture(F, '连续帧', T, 4, 475, T.map((t) => f2(t) + 's')); }
    else if (cmd === 'frame') await picture(F, `单帧-${num(0, 0)}`, [num(0, 0)], 1, m.w, null);
    else if (cmd === 'nine') { if (!m.views) throw Error('film.js 里没有写 views，见指南 README.md 第 12 节'); const f = path.join(OUT, '九格图.jpg'); F.on('img', (b) => fs.writeFileSync(f, b)); await F.pages[0].run("K.views(640,'img')"); console.log('图：' + f); }
    else if (cmd === 'text') await texts(F);
    else if (cmd === 'motion') await motion(F);
    else if (cmd === 'mix') mix(m);
    else if (cmd === 'render') { const q = flag('draft') || flag('from') || flag('to') || flag('force') ? [] : todo(m); if (q.length) { console.log('先不出片，这些还没做：\n' + q.map((x) => '  · ' + x).join('\n') + '\n补齐再来。确实不需要的，在 方案.md 里写明理由，再加 --force'); process.exitCode = 1; } else await render(F); }
    else if (cmd === 'fonts') console.log(await F.pages[0].run(`(()=>{const g=document.createElement('canvas').getContext('2d'),w=(f)=>{g.font='60px '+f;return g.measureText('永国書Ag123').width},m=(f)=>{g.font='60px '+f;const q=g.measureText('永鬱Ag');return [q.width,q.actualBoundingBoxAscent,q.actualBoundingBoxLeft].join()};return ['Noto Sans SC','Source Han Sans SC','Noto Serif SC','Source Han Serif SC','HarmonyOS Sans SC','Microsoft YaHei','SimHei','SimSun','KaiTi','FangSong','DengXian','PingFang SC','Songti SC','Kaiti SC','LXGW WenKai','Smiley Sans'].filter((f)=>m('"'+f+'",monospace')!==m('monospace')||m('"'+f+'",serif')!==m('serif')).join('、')})()`));
    else if (cmd === 'check') { plan(m); await texts(F); const r = await motion(F), d = []; for (const t of [0.2, 0.5, 0.8]) { const n = await F.pages[0].run(`K.same(${t * m.dur})`); if (n > 20) d.push(`${f2(t * m.dur)} 秒画两次有 ${n} 个像素不同：代码里用了系统时间、没固定的随机数，或者上一帧的状态`); } console.log('可重复：'); report(d); fs.writeFileSync(path.join(OUT, '检查.json'), JSON.stringify(r, null, 1)); const q = todo(m); console.log('还没做的：'); console.log(q.length ? q.map((x) => '  · ' + x).join('\n') : '  ✓ 图都出过了，打开看了吗'); }
    else throw Error('没有这个命令：' + cmd);
  } finally { await F.close(); }
}
function clampT(t, d) { return Math.min(d - 0.001, Math.max(0, t)); }
