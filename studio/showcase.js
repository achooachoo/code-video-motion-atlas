'use strict';
// Build the repository artwork and the lighter, muted opening preview from the finished clips.
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const { writeFileSync, mkdtempSync, renameSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { execFileSync } = require('node:child_process');
const root = join(__dirname, '..');
const media = join(root, 'media');
const assets = join(root, 'assets');
const colors = { paper: '#f8f6ef', ink: '#191719', verm: '#bb391f', muted: '#56544e' };
async function cover(dir) {
  const c = createCanvas(1680, 936),
    g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  function box(x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  }
  function text(str, x, y, font, color = colors.ink, align = 'left') {
    g.fillStyle = color;
    g.textAlign = align;
    g.font = font;
    g.fillText(str, x, y);
  }
  async function still(num, x, y, w) {
    const img = await loadImage(join(media, 'posters', num + '.jpg'));
    g.save();
    g.beginPath();
    g.roundRect(x, y, w, (w * 9) / 16, 6);
    g.clip();
    g.drawImage(img, x, y, w, (w * 9) / 16);
    g.restore();
  }
  const { paper, ink, verm, muted } = colors;
  const mono = 'Menlo, "DejaVu Sans Mono", Consolas, monospace';
  const serif = '"Songti SC", "Noto Serif CJK SC", "Noto Serif SC", serif';
  const sans = '"Avenir Next", "Heiti SC", "Noto Sans CJK SC", "Noto Sans SC", sans-serif';
  box(0, 0, 1680, 936, paper);
  const mark = await loadImage(join(assets, 'achooachoo.svg'));
  g.drawImage(mark, 71, 46, 191, 28.4);
  text('200 STUDIES    /    22 FAMILIES    /    24 FPS', 1608, 69, '22px ' + mono, muted, 'right');
  box(72, 111, 1536, 2, ink);
  await still('062', 712, 155, 896);
  g.save();
  g.translate(80, 207);
  g.transform(1, 0, -0.36, 1, 0, 0);
  for (let i = 0; i < 3; i++) box(12 * i, 0, 7, 23, verm);
  g.restore();
  text('代码生成视频', 133, 229, '600 25px ' + sans, verm);
  text('动效图鉴', 63, 407, '900 144px ' + serif);
  text('Motion Atlas', 65, 523, 'italic 103px Baskerville, Georgia, serif');
  text('成片  /  源码  /  提示词', 75, 616, '500 27px ' + sans, muted);
  box(72, 697, 1536, 1, '#aaaa9d');
  const strip = ['063', '171', '192', '154', '161', '064'];
  for (const [i, id] of strip.entries()) await still(id, 72 + 259 * i, 733, 241);
  writeFileSync(join(dir, 'motion-atlas-cover.jpg'), c.toBuffer('image/jpeg', 93));
}
function ff(...args) {
  execFileSync('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', ...args], {
    stdio: 'inherit',
  });
}
async function build() {
  const temp = mkdtempSync(join(assets, '.showcase-'));
  try {
    await cover(temp);
    ff(
      '-i',
      join(media, '062.mp4'),
      '-an',
      '-vf',
      'scale=864:486:flags=lanczos,setsar=1',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-preset',
      'slow',
      '-crf',
      '23',
      '-g',
      '48',
      '-threads',
      '4',
      '-movflags',
      '+faststart',
      join(temp, 'feature-062.mp4'),
    );
    const sources = ['071', '192', '161'].flatMap((id) => ['-i', join(media, id + '.mp4')]);
    const rows = [0, 1, 2].map(
      (i) =>
        '[' +
        i +
        ':v]fps=12,scale=320:180:flags=lanczos,setsar=1,trim=duration=4.9,setpts=PTS-STARTPTS[v' +
        i +
        ']',
    );
    const graph = rows
      .concat([
        '[v0][v1][v2]xstack=inputs=3:layout=0_0|326_0|652_0:fill=0xf8f6ef,split[x][y]',
        '[x]palettegen=stats_mode=full[p]',
        '[y][p]paletteuse=dither=bayer:bayer_scale=3[out]',
      ])
      .join(';');
    ff(
      ...sources,
      '-filter_complex',
      graph,
      '-map',
      '[out]',
      '-loop',
      '0',
      join(temp, 'motion-atlas-reel.gif'),
    );
    for (const file of ['feature-062.mp4', 'motion-atlas-cover.jpg', 'motion-atlas-reel.gif'])
      renameSync(join(temp, file), join(assets, file));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
build().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
