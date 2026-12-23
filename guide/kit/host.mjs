// 本机服务 + 无界面 Chrome。只用 Node 自带功能，不用装任何包。
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const KIT = path.dirname(fileURLToPath(import.meta.url));
const conf = fs.existsSync(path.join(KIT, 'config.json')) ? JSON.parse(fs.readFileSync(path.join(KIT, 'config.json'), 'utf8')) : {};
const works = (f) => f && (fs.existsSync(f) || spawnSync(f, ['-version'], { stdio: 'ignore' }).status === 0);
const pick = (name, list) => {
  const hit = list.find(works);
  if (!hit) throw Error(`找不到 ${name}。装好后把完整路径写进 ${path.join(KIT, 'config.json')} 的 "${name}"`);
  return hit;
};
export const ffmpegPath = () => pick('ffmpeg', [process.env.FFMPEG, conf.ffmpeg, 'ffmpeg']);
const onPath = (...names) => (process.env.PATH || '').split(path.delimiter).filter(Boolean).flatMap((d) => names.map((n) => path.join(d, n)));
const chromePath = () => pick('chrome', [process.env.CHROME, conf.chrome,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  path.join(process.env.LOCALAPPDATA || '/', 'Google/Chrome/Application/chrome.exe'),
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ...onPath('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome.exe', 'msedge.exe')]);

export function ffmpeg(args, input) {
  const r = spawnSync(ffmpegPath(), ['-hide_banner', '-v', 'error', '-y', ...args], { input, maxBuffer: 2 ** 31 - 1 });
  if (r.status !== 0) throw Error('ffmpeg 失败：' + r.stderr);
  return r.stdout;
}

const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };

// 起服务：/ 是播放页，/kit/ 是工具，/film/ 是片子文件夹；网页把画面 POST 到 /out/<key>
export async function serve(film, port = 0) {
  const waiting = new Map();
  const server = http.createServer((q, s) => {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (q.method === 'POST') {
      const chunks = [];
      q.on('data', (c) => chunks.push(c)).on('end', async () => {
        try { await waiting.get(p.slice(5))?.(Buffer.concat(chunks)); s.end('ok'); } catch (e) { s.writeHead(500).end(String(e)); }
      });
      return;
    }
    const f = p === '/' ? path.join(KIT, 'player.html') : p.startsWith('/kit/') ? path.join(KIT, p.slice(5)) : p.startsWith('/film/') ? path.join(film, p.slice(6)) : '';
    if (!f || !fs.existsSync(f)) return s.writeHead(404).end();
    const size = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : size - 1;
    s.writeHead(m ? 206 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes',
      'content-length': b - a + 1, ...(m ? { 'content-range': `bytes ${a}-${b}/${size}` } : {}) });
    fs.createReadStream(f, { start: a, end: b }).pipe(s);
  });
  await new Promise((r) => server.listen(port, '127.0.0.1', r));
  return { server, url: `http://127.0.0.1:${server.address().port}/`, on: (k, fn) => waiting.set(k, fn) };
}

// 起一个无界面 Chrome。page(网址, 网页自己的代码之前先跑的代码) 开一页，返回能执行 run('表达式') 的对象
export async function browser() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'film-'));
  const chrome = spawn(chromePath(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--mute-audio', '--hide-scrollbars',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--force-color-profile=srgb',
    ...(conf.gpu === false ? ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((ok, no) => {
    let s = '';
    chrome.stderr.on('data', (d) => { const m = /ws:\/\/\S+/.exec((s += d)); if (m) ok(new WebSocket(m[0])); });
    chrome.on('exit', () => no(Error('Chrome 没有启动：' + s)));
  });
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const calls = new Map();
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { calls.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  ws.addEventListener('message', ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const c = calls.get(m.id); calls.delete(m.id); m.error ? c.no(Error(m.error.message)) : c.ok(m.result); }
    else if (m.method === 'Runtime.consoleAPICalled') console.log('[网页]', ...m.params.args.map((a) => a.value ?? a.description));
    else if (m.method === 'Runtime.exceptionThrown') console.error('[网页报错]', m.params.exceptionDetails.exception?.description);
  });
  const page = async (url, before) => {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Runtime.enable', {}, sessionId);
    await send('Page.enable', {}, sessionId);
    const run = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
      if (r.exceptionDetails) throw Error('画面代码报错：' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
      return r.result.value;
    };
    if (before) await send('Page.addScriptToEvaluateOnNewDocument', { source: before }, sessionId);
    await send('Page.navigate', { url }, sessionId);
    return { run, send: (method, params) => send(method, params, sessionId) };
  };
  const close = async () => { await send('Browser.close').catch(() => {}); setTimeout(() => fs.rm(dir, { recursive: true, force: true }, () => {}), 300); };
  return { page, close };
}

// 打开片子：返回若干个网页，每个网页能执行 run('表达式')
export async function open(film, n = 1, query = '') {
  film = path.resolve(film);
  if (!fs.existsSync(path.join(film, 'film.js'))) throw Error(`${film} 里没有 film.js`);
  const host = await serve(film), chrome = await browser();
  const pages = await Promise.all(Array.from({ length: n }, async () => {
    const { run } = await chrome.page(host.url + '?render' + query);
    for (let k = 0; !(await run('!!window.K').catch(() => false)); k++) { if (k > 200) throw Error('播放页没有加载出来'); await new Promise((r) => setTimeout(r, 50)); }
    await run('K.ready');
    return { run };
  }));
  const meta = await pages[0].run('K.meta()');
  const close = async () => { await chrome.close(); host.server.close(); host.server.closeAllConnections(); };
  return { pages, meta, on: host.on, close, film };
}
