'use strict';
const { test: run } = require('node:test');
const assert = require('node:assert/strict');
const shots = require('../shots.json'),
  inputs = require('../inputs.json');
const { createCanvas, begin, reset, save, end } = require('../ink');
const { locate, 161: tunnel } = require('../waveforms');
const { rotationTurns, ticketExchange, flapHits } = require('../exposure');
const { sorted, boardPattern } = require('../screens');
const { hullState, coilPoint } = require('../craft');
const { pileFrames, rupturePhase, puncture } = require('../fluids');
const { toneAt, nodalSand, commuters, pendulums } = require('../finale');

const film = (id) => shots[id].reel.startsWith('films/');
// A title that opens with an ID checks the drawing code of that clip, until a film replaces it.
const test = (title, fn) => run(title, { skip: /^\d/.test(title) && film(parseInt(title)) }, fn);
const dist = (a, b) => Math.hypot(...a.map((x, i) => b[i] - x));
const near = (a, b, eps = 1e-8) => assert.ok(Math.abs(a - b) < eps, a + ' differs from ' + b);
const sum = (values) => values.reduce((s, v) => s + Number(v), 0);
const frameTimes = (id) =>
  Array.from({ length: inputs[id].frames }, (_, n) => n / (inputs[id].frames - 1));

test('IDs map to exactly one renderer and a valid poster frame', () => {
  assert.equal(Object.keys(shots).length, 200);
  assert.equal(Object.keys(inputs).length, 200);
  const registered = new Set();
  for (const name of new Set(Object.values(shots).map((s) => s.reel))) {
    if (name.startsWith('films/')) continue;
    for (const [id, render] of Object.entries(require('../' + name))) {
      if (!/^\d+$/.test(id) || film(id)) continue;
      assert.equal(shots[id].reel, name);
      assert.equal(typeof render, 'function');
      assert.ok(!registered.has(id));
      registered.add(id);
    }
  }
  for (let i = 1; i <= 200; i++) {
    const key = String(i).padStart(3, '0');
    if (film(i)) assert.equal(shots[i].reel, 'films/' + key + '/film');
    assert.equal(registered.has(String(i)), !film(i));
    assert.ok(inputs[key].frames >= 24);
    assert.ok(shots[i].hero >= 0 && shots[i].hero <= 1);
    assert.match(inputs[key].sha256, /^[a-f0-9]{64}$/);
  }
});
test('161 joins its first frame after one complete threefold zoom', () => {
  const N = inputs['161'].frames,
    canvas = createCanvas(1280, 720);
  const draw = (n) => {
    reset();
    begin(canvas);
    save();
    tunnel({ n, N });
    end();
    return Buffer.from(canvas.data());
  };
  let delta = 0;
  const first = draw(0),
    last = draw(N);
  for (let i = 0; i < first.length; i++) delta += Math.abs(first[i] - last[i]);
  assert.ok(delta / first.length < 0.1);
  assert.notDeepEqual(first, draw(N / 2));
});
test('164 Fourier outline closes without collapsing', () => {
  near(dist(locate(0), locate(1)), 0);
  assert.ok(dist(locate(0), locate(0.5)) > 100);
});
test('177 apparent standstill is one spoke pitch of real travel per frame', () => {
  const delta = (t) => rotationTurns(t + 1 / 24) - rotationTurns(t);
  near(delta(3), 1 / 12);
  assert.ok(delta(1) > 0 && delta(1) < 1 / 12);
  assert.ok(delta(5) > 1 / 12);
});
test('179 the ticket rests between the two hands and never teleports', () => {
  let prior = ticketExchange(0).ticket;
  for (const u of frameTimes('179')) {
    const { give, take, ticket, left, right } = ticketExchange(u);
    assert.ok(ticket >= prior && ticket - prior < 15);
    if (give < 1) near(ticket - left, 62);
    if (take > 0) near(right - ticket, 62);
    if (u > 0.43 && u < 0.55) near(ticket, 641);
    prior = ticket;
  }
});
test('181 four mechanical flip events are separate and inside the clip', () => {
  assert.deepEqual(flapHits, [76, 69, 62, 54]);
  assert.ok(Math.max(...flapHits) < inputs['181'].frames);
});
test('183 EAST to WEST only changes the first two glyphs', () => {
  const a = boardPattern('EAST'),
    b = boardPattern('WEST');
  assert.notDeepEqual(a, b);
  for (let i = 0; i < 7; i++) assert.deepEqual(a[i].slice(12), b[i].slice(12));
});
test('184 bright intervals sort within a row and keep their colors', () => {
  const pixels = new Uint8ClampedArray([
    241, 214, 244, 255, 124, 120, 128, 255, 212, 207, 212, 255, 20, 10, 10, 255, 23, 22, 15, 255, 6, 7, 8,
    255,
  ]);
  const after = sorted(pixels, 3, 2);
  assert.deepEqual(after.slice(0, 4), pixels.slice(4, 8));
  assert.deepEqual(after.slice(4, 8), pixels.slice(8, 12));
  assert.deepEqual(after.slice(8, 12), pixels.slice(0, 4));
  assert.deepEqual(after.slice(12), pixels.slice(12));
});
test('188 every triangular face keeps its edge lengths and both ends close', () => {
  for (const u of frameTimes('188')) {
    const corners = hullState(u);
    for (const { A, B, C, E } of corners) {
      near(dist(A, E), 159);
      near(dist(E, C), 184);
      near(dist(A, B), Math.hypot(265, 184));
      near(dist(B, C), 424);
      near(dist(A, C), Math.hypot(159, 184));
    }
    if (u >= 0.736) for (let j of [0, 1]) near(dist(corners[j].C, corners[j + 2].C), 0);
  }
});
test('190 the climbing tip moves up and alternates sides of its support', () => {
  const start = coilPoint(0),
    finish = coilPoint(2);
  near(start[0], finish[0]);
  near(start[1] - finish[1], 284);
  assert.ok(coilPoint(0.25)[2] * coilPoint(0.75)[2] < 0);
});
test('193 the pile plus falling grains account for all released material', () => {
  const frames = pileFrames();
  assert.equal(frames.length, inputs['193'].frames);
  for (const f of frames) {
    near(sum(f.h) + sum(f.fall.map((p) => p.area)), f.released);
    assert.ok(f.h.every((v) => v >= 0));
  }
  assert.ok(frames.at(-1).released > 30000);
  assert.equal(frames.at(-1).fall.length, 0);
  assert.equal(frames.filter((f) => f.slide === 1).length, 3);
});
test('195 rupture advances along the sphere from one pole to the other', () => {
  const p = [0.692, -0.631, Math.sqrt(1 - 0.692 ** 2 - 0.631 ** 2)];
  assert.equal(puncture, 60);
  near(rupturePhase(...p), 0, 1e-6);
  near(rupturePhase(...p.map((v) => -v)), 1, 1e-6);
});
test('198 frequency detection responds to audio and grains stay on the plate', () => {
  const rate = 24000,
    frameCount = 8;
  const wave = Float32Array.from({ length: 1000 * frameCount }, (_, i) =>
    Math.sin((2 * Math.PI * i * (i < 4000 ? 162 : 245)) / rate),
  );
  const signal = { rate, wave, energy: Array(frameCount).fill(0.8) };
  assert.equal(toneAt(signal, 1), 0);
  assert.equal(toneAt(signal, 6), 1);
  const samples = nodalSand(signal, frameCount);
  assert.deepEqual(
    samples.map((s) => s.which),
    [0, 0, 0, 0, 1, 1, 1, 1],
  );
  for (const { p } of samples) {
    assert.equal(p.length, 22124);
    assert.ok(p.every((v) => v >= 0 && v <= 1));
  }
});
test('199 nine flows and their rounded destination labels sum to 100 at every frame', () => {
  for (const u of frameTimes('199')) {
    const { row, col, data, labels } = commuters(u);
    near(sum(row), 100);
    near(sum(col), 100);
    near(sum(labels), 100);
    assert.ok(data.flat().every((n) => n >= 0));
    for (let i = 0; i < 3; i++) {
      near(sum(data[i]), row[i]);
      near(sum(data.map((r) => r[i])), col[i]);
      near(col[i], Number(labels[i]), 0.101);
    }
  }
});
test('200 fifteen bobs keep their lengths, fan out and rephase at eight seconds', () => {
  const start = pendulums(0.125),
    finish = pendulums(8.125);
  assert.equal(start.length, 15);
  for (const { j, ball } of start) near(dist(ball, finish[j].ball), 0);
  for (let n = 0; n <= 192; n++)
    for (const b of pendulums(0.125 + n / 24)) near(dist(b.origin, b.ball), b.length);
  assert.ok(dist(pendulums(4.125)[1].ball, start[1].ball) > 400);
});
