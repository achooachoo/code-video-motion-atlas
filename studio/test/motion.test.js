'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const shots = require('../shots.json'),
  inputs = require('../inputs.json');

const film = (id) => shots[id].reel.startsWith('films/');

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
