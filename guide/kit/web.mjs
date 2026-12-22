#!/usr/bin/env node
// 把一个现成的交互网页（本机的 html）逐帧录成 mp4：换掉它的时钟和随机数，喊一声它走一格，所以不掉帧，录几遍都一样。
// 用法：node kit/web.mjs 网页.html 秒数 [--w 1920 --h 1080 --fps 30] [--run "开录前在网页里执行的代码"]
// 只录网页里最大的那块画布，按钮和文字面板不会进画面；网页自己的声音录不到，要另外配
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { serve, browser, ffmpegPath } from './host.mjs';

const [file, secs, ...rest] = process.argv.slice(2), opt = (k, d) => (rest.includes('--' + k) ? rest[rest.indexOf('--' + k) + 1] : d);
if (!file || !secs) { console.log('用法：node kit/web.mjs 网页.html 秒数 [--w 1920 --h 1080 --fps 30] [--run "代码"]'); process.exit(1); }
const w = +opt('w', 1920), h = +opt('h', 1080), fps = +opt('fps', 30), html = path.resolve(file), out = html.replace(/\.html?$/i, '') + '.mp4';
const CLOCK = `(()=>{let now=0,q=[],n=1,s=12345;performance.now=()=>now;Date.now=()=>1.7e12+now;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
requestAnimationFrame=(f)=>{q.push([n,f]);return n++};cancelAnimationFrame=(i)=>{q=q.filter((x)=>x[0]!==i)};window.__busy=()=>q.length;
window.__step=async(ms,send)=>{now+=ms;const r=q;q=[];for(const[,f]of r)f(now);if(!send)return;const v=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];
const o=window.__o||=Object.assign(document.createElement('canvas'),{width:${w},height:${h}}),x=o.getContext('2d',{willReadFrequently:true});x.drawImage(v,0,0,${w},${h});await fetch('/out/f',{method:'POST',body:x.getImageData(0,0,${w},${h}).data})}})()`;
const host = await serve(path.dirname(html)), chrome = await browser(), p = await chrome.page('about:blank', CLOCK);
await p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
await p.send('Page.navigate', { url: host.url + 'film/' + encodeURIComponent(path.basename(html)) });
for (let k = 0; !(await p.run('window.__busy?.()>0&&!!document.querySelector("canvas")').catch(() => false)); k++) { if (k > 300) throw Error('等了 30 秒，网页还没有开始画画布'); await new Promise((r) => setTimeout(r, 100)); }
await p.run('__step(16)'); if (opt('run')) await p.run(opt('run'));
const ff = spawn(ffmpegPath(), ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', String(fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '16', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
host.on('f', async (b) => { if (!ff.stdin.write(b)) await once(ff.stdin, 'drain'); });
for (let i = 0; i < secs * fps; i++) await p.run(`__step(${1000 / fps},1)`);
ff.stdin.end(); await once(ff, 'close'); await chrome.close(); host.server.close(); host.server.closeAllConnections();
console.log('录好：' + out);
