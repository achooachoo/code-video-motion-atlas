'use strict';
const fs = require('node:fs');
const { join } = require('node:path');
const { once } = require('node:events');
const { spawn, execFileSync } = require('node:child_process');
const { createCanvas, loadImage, ImageData, begin, save, end } = require('./ink');
const [num, cache, source, proof] = process.argv.slice(2);
const id = Number(num),
  { frames: N, sound } = require('./inputs.json')[num];
const shot = require('./shots.json')[id];
const render = require('./' + shot.reel)[id];
const rgba = 1280 * 720 * 4;
const { brand } = require('./brand');
async function* plates() {
  if (!shot.track) {
    for (let n = 0; n < N; n++) yield null;
    return;
  }
  const proc = spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-threads',
      '2',
      '-i',
      source,
      '-an',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      'pipe:1',
    ],
    { stdio: ['ignore', 'pipe', 'inherit'] },
  );
  const done = once(proc, 'close');
  const src = createCanvas(1280, 720);
  const buf = Buffer.alloc(rgba);
  let p = 0;
  try {
    for await (const data of proc.stdout) {
      let l = 0;
      while (l < data.length) {
        const take = Math.min(data.length - l, rgba - p);
        data.copy(buf, p, l, l + take);
        l += take;
        p += take;
        if (p === rgba) {
          src
            .getContext('2d')
            .putImageData(
              new ImageData(new Uint8ClampedArray(buf.buffer, buf.byteOffset, rgba), 1280, 720),
              0,
              0,
            );
          yield src;
          p = 0;
        }
      }
    }
    if ((await done)[0] !== 0 || p !== 0) throw Error('Short source plate');
  } finally {
    if (proc.exitCode == null) proc.kill();
  }
}
function audio() {
  if (!sound) return null;
  const pcm = execFileSync(
    'ffmpeg',
    [
      '-nostdin',
      '-loglevel',
      'error',
      '-i',
      source,
      '-vn',
      '-ac',
      '1',
      '-ar',
      '24000',
      '-f',
      'f32le',
      '-',
    ],
    { maxBuffer: 16777216 },
  );
  const wave = new Float32Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 4)),
    energy = [];
  for (let i = 0; i < N; i++) {
    let e = 0;
    for (let n = i * 1000; n < i * 1000 + 1000; n++) e += (wave[n] || 0) ** 2;
    energy.push(Math.sqrt(e / 1000));
  }
  const peak = Math.max(0.0001, ...energy);
  return { wave, energy: energy.map((x) => x / peak), rate: 24000 };
}
async function main() {
  if (typeof render !== 'function') throw Error('Missing renderer ' + num);
  const logo = await loadImage(join(__dirname, '..', 'assets', 'achooachoo.svg'));
  const assets = {};
  for (const item of shot.plates || []) assets[item] = await loadImage(join(cache, item + '.png'));
  const signal = audio(),
    canvas = createCanvas(1280, 720);
  let n = 0;
  const picks = (shot.picks || [0, 0.155, 0.32, 0.505, 0.66, 0.84, 0.988]).map((u) =>
    Math.round(u * (N - 1)),
  );
  // Python round and JavaScript Math.round differ on even half-ties.
  const target = shot.hero * (N - 1);
  const poster = target % 2 === 0.5 ? Math.floor(target) : Math.round(target);
  if (proof && !picks.includes(poster)) picks[3] = poster;
  picks.sort((a, b) => a - b);
  const contact = proof && createCanvas(224 * picks.length, 126);
  for await (const src of plates()) {
    if (!proof || picks.includes(n)) {
      begin(canvas);
      save();
      render({ id, n, N, t: n / 24, u: n / (N - 1), assets, src, signal });
      end();
      brand(logo);
      if (proof) {
        contact.getContext('2d').drawImage(canvas, 224 * picks.indexOf(n), 0, 224, 126);
        if (n === poster)
          fs.writeFileSync(join(proof, num + '-hero.jpg'), canvas.toBuffer('image/jpeg', 96));
      } else if (!process.stdout.write(canvas.data())) await once(process.stdout, 'drain');
    }
    n++;
  }
  if (n !== N) throw Error('Expected ' + N + ' frames, drew ' + n);
  if (proof) fs.writeFileSync(join(proof, num + '.jpg'), contact.toBuffer('image/jpeg', 96));
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
