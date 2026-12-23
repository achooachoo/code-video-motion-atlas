// 慢片专用：一帧一帧存成 PNG，断了接着画，最后合成。node kit/帧.mjs 片子 [起秒 止秒] [--each 2] [名字=值 …] [--mp4]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { open, ffmpeg } from './host.mjs';
os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);   // 渲得久，给别的程序让路；浏览器会跟着降
const [film, ...a] = process.argv.slice(2), n = a.filter((x) => /^[\d.]+$/.test(x)).map(Number), query = a.filter((x) => /^\w+=/.test(x)).map((x) => '&' + x).join('');
const each = a.includes('--each') ? +a[a.indexOf('--each') + 1] : 1, nn = a.includes('--each') ? n.slice(0, -1) : n;
const F = await open(film, 1, query), m = F.meta, dir = path.join(F.film, 'out', '帧' + (/k=([\d.]+)/.exec(query) ? '-小样' : '')), k = +(/&k=([\d.]+)/.exec(query)?.[1] || 1); fs.mkdirSync(dir, { recursive: true });
const from = Math.round((nn[0] ?? 0) * m.fps), to = Math.min(Math.round((nn[1] ?? m.dur) * m.fps), Math.round(m.dur * m.fps)), t0 = Date.now(); let c = 0;
try {
  await F.pages[0].run(`K.size(${k})`);
  for (let f = from; f < to; f += each) {
    const file = path.join(dir, String(f).padStart(5, '0') + '.png'); if (fs.existsSync(file) && !a.includes('--again')) continue;
    F.on('p', (b) => { fs.writeFileSync(file + '.tmp', b); fs.renameSync(file + '.tmp', file); }); await F.pages[0].run(`K.png(${f},'p')`); c++;
    if (c % 5 === 1) console.log(`${f - from + 1}/${to - from}，每帧 ${((Date.now() - t0) / c / 1000).toFixed(1)} 秒`);
  }
} finally { await F.close(); }
if (a.includes('--mp4')) { const mix = path.join(F.film, 'out', 'mix.wav'), wav = fs.existsSync(mix) ? mix : path.join(F.film, m.audio?.music || 'out/mix.wav'), out = path.join(F.film, 'out', k < 1 ? '小样.mp4' : '成片.mp4');
  ffmpeg(['-framerate', String(m.fps / each), '-start_number', String(from), '-i', path.join(dir, '%05d.png'), ...(fs.existsSync(wav) ? ['-i', wav, '-c:a', 'aac', '-b:a', '192k', '-shortest'] : []), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out]); console.log('成片：' + out); }
