/* 指南首页的交互。中文页和英文页共用，没有这份脚本页面也能读 */
const EN = document.documentElement.lang === 'en', T = (zh, en) => (EN ? en : zh);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* 复制 */
async function copy(button, text) {
  try { await navigator.clipboard.writeText(text); }
  catch { const a = el('textarea', { value: text }); document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); button.focus(); }
  const old = (button.dataset.label ||= button.textContent); button.textContent = T('已复制', 'Copied'); setTimeout(() => { button.textContent = old; }, 1600);
}
$$('[data-copy]').forEach((b) => { b.onclick = () => copy(b, $(b.dataset.copy).textContent.trim()); });

/* 第一屏的片子 */
{
  const v = $('#clip'), go = $('#clip-play'), hear = $('#clip-sound'), tabs = $$('.thumbs button');
  const label = () => { go.textContent = v.paused ? T('播放', 'Play') : T('暂停', 'Pause'); hear.textContent = v.muted ? T('开声音', 'Sound on') : T('静音', 'Mute'); };
  const show = (b, play) => {
    const d = b.dataset; tabs.forEach((x) => x.setAttribute('aria-pressed', x === b)); v.poster = d.poster; v.src = d.film; hear.hidden = !('sound' in d);
    $('#clip-name').textContent = d.name; $('#clip-about').textContent = d.about; $('#clip-code').href = d.code; if (play) v.play().catch(() => {}); label();
  };
  tabs.forEach((b) => { b.onclick = () => show(b, true); });
  go.onclick = () => (v.paused ? v.play().catch(() => {}) : v.pause()); hear.onclick = () => { v.muted = !v.muted; if (v.paused) v.play().catch(() => {}); label(); };
  v.onplay = v.onpause = v.onvolumechange = label; go.hidden = false; v.controls = false; show(tabs[0], !calm.matches);
  let auto = false; new IntersectionObserver(([e]) => { if (!e.isIntersecting && !v.paused) { v.pause(); auto = true; } else if (e.isIntersecting && auto) { auto = false; v.play().catch(() => {}); } }).observe(v);
}

/* 填空下单 */
{
  const q = (n) => $('#o-' + n), look = q('look');
  $$('.cards details').forEach((c) => {
    let g = $$('optgroup', look).find((x) => x.label === c.dataset.group); if (!g) look.append((g = el('optgroup', { label: c.dataset.group })));
    g.append(el('option', { value: c.dataset.look, textContent: c.dataset.look }));
  });
  const write = () => {
    const what = q('what').value.trim(), len = q('len').value.trim(), k = look.value, hot = q('hot').value, card = k && $$('.cards details').find((c) => c.dataset.look === k).dataset.file;
    $('#o-out').textContent = (EN ? [
      'Read Part One of guide/README.md, then make a video by following its eight steps. The guide is in Chinese; work and reply in English.',
      '', `Subject: ${what || '[what it is about]'}`, `Length and size: ${len || '[how long]'}, ${q('size').value}`,
      { both: 'The assets folder has a narration track and music. Time the events to the sentences.', voice: 'The assets folder has a narration track and no music.', music: 'The assets folder has music and no narration. Time the events to the beat.', none: 'There is no narration and no music. Set the timing yourself.' }[q('snd').value],
      k ? `Look: use “${k}”. Read guide/风格库/${card}.md and its card in section 9 first.` : 'Look: your choice. Say why you picked it and what you ruled out.', hot && `Energy: ${hot}`,
      '', 'Do not skip the three concept stills or the self-review. Fix the flaw that hurts the film most before you hand it over.',
    ] : [
      '先读 guide/README.md 的第一部分，然后按里面的八步做一条片。',
      '', `讲什么：${what || '【讲什么】'}`, `多长：${len || '【多长】'}，${q('size').value}`,
      { both: '素材/ 里有旁白和配乐，照旁白的句子排事件。', voice: '素材/ 里有旁白，没有配乐。', music: '素材/ 里有配乐，没有旁白，照拍子排事件。', none: '没有旁白，也没有配乐，时刻你自己定。' }[q('snd').value],
      k ? `画法：用“${k}”做，先读第 9 节里那一张卡片。` : '画法：你自己选，写明为什么选它、排除了哪些。', hot && `热闹程度：${hot}`,
      '', '三张概念静帧和自评都不能省。最影响观感的那条毛病改掉了再交。',
    ]).filter((x, i, a) => x || a[i - 1]).join('\n');
  };
  $$('#order input, #order select').forEach((e) => { e.oninput = write; }); write();
}

/* 按意思找动作：一次看一组，鼠标移上去就播 */
{
  const groups = $$('.meaning'), ask = $('.ask');
  const pick = (k) => { groups.forEach((g, i) => { g.hidden = i !== k; }); $$('button', ask).forEach((b, i) => b.setAttribute('aria-pressed', i === k)); };
  groups.forEach((g, i) => { const h = $('h3', g); h.hidden = true; ask.append(el('button', { type: 'button', textContent: h.textContent, onclick: () => pick(i) })); }); ask.hidden = false; pick(0);
  $$('.tiles a').forEach((a) => {
    let v; const on = () => { if (v || calm.matches) return; v = el('video', { src: a.dataset.film, muted: true, loop: true, playsInline: true }); $('.pic', a).append(v); v.play().catch(() => {}); }, off = () => { v?.remove(); v = null; };
    a.onpointerenter = on; a.onpointerleave = off; a.onfocus = on; a.onblur = off;
  });
}

/* 真片：清单在 home-films.js，空着就什么都不做 */
{
  const D = window.HOME_FILMS || {}, L = EN ? 'en' : 'zh', films = D.films || [], say = (x) => (typeof x === 'string' ? x : x?.[L] || x?.zh || '');
  if (films.length) {
    $$('[data-films]').forEach((e) => { e.hidden = false; });
    $('#films h2').textContent = say(D.title); $('#films-note').textContent = say(D.note);
    const V = [], H = [], dur = D.dur || 30, track = $('#track'), mark = $('#track i'), go = $('#films-play'), dlg = $('#dlg'), sec = (t) => T(`${t.toFixed(1)} 秒`, `${t.toFixed(1)} s`);
    films.forEach((f, i) => {
      const v = el('video', { src: f.src, poster: f.poster || '', muted: true, preload: 'metadata', playsInline: true, tabIndex: 0 }), h = el('button', { type: 'button', textContent: T('听这条', 'Listen') });
      v.setAttribute('aria-label', `${say(f.name)}${T('，看大的', ', enlarge')}`); h.setAttribute('aria-pressed', 'false');
      h.onclick = () => { const on = v.muted; V.forEach((x, j) => { x.muted = !(on && j === i); H[j].setAttribute('aria-pressed', !x.muted); }); };
      const big = () => { set(false); const w = $('video', dlg); w.src = f.full || f.src; dlg.showModal(); w.play().catch(() => {}); };
      v.onclick = big; v.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); big(); } };
      V.push(v); H.push(h); $('#wall').append(el('figure', {}, v, el('figcaption', {}, el('span', {}, el('b', { textContent: say(f.name) }), el('span', { textContent: `　${[say(f.look), f.model].filter(Boolean).join(T('，', ', '))}` })), h)));
    });
    const lines = D.lines || []; lines.forEach((l, i) => { const a = i ? l.at : 0, b = lines[i + 1]?.at ?? dur, s = el('span', { textContent: say(l) }); s.style.width = ((b - a) / dur) * 100 + '%'; track.insertBefore(s, mark); });
    const S = $$('span', track); track.setAttribute('aria-valuemax', dur);
    const show = (t) => { mark.style.left = (t / dur) * 100 + '%'; $('#films-clock').textContent = sec(t); track.setAttribute('aria-valuenow', t.toFixed(1)); track.setAttribute('aria-valuetext', sec(t)); let k = 0; lines.forEach((l, i) => { if (t >= l.at) k = i; }); S.forEach((s, i) => s.classList.toggle('on', i === k)); };
    let playing = false, began = false; const tick = () => { if (!playing) return; const t = V[0].currentTime; show(t); V.forEach((v) => { if (Math.abs(v.currentTime - t) > 0.18 && !v.seeking && v.readyState > 2) v.currentTime = t; }); if (V[0].ended) set(false); requestAnimationFrame(tick); };
    const seek = (t) => { t = Math.max(0, Math.min(dur - 0.1, t)); began = true; V.forEach((v) => { if (v.readyState) v.currentTime = t; }); show(t); };
    function set(p) { playing = p; go.textContent = p ? T('暂停', 'Pause') : T('播放', 'Play'); V.forEach((v) => (p ? v.play().catch(() => {}) : v.pause())); if (p) requestAnimationFrame(tick); }
    go.onclick = () => { if (!playing && (!began || V[0].currentTime > dur - 0.3)) seek(0); set(!playing); };
    let drag = false; const at = (e) => { const r = track.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * dur); };
    track.onpointerdown = (e) => { drag = true; track.setPointerCapture(e.pointerId); at(e); }; track.onpointermove = (e) => drag && at(e); track.onpointerup = () => { drag = false; };
    track.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); seek(V[0].currentTime + d); } };
    if (!films.every((f) => f.poster)) V.forEach((v) => { v.addEventListener('loadeddata', () => { if (!began) v.currentTime = D.cover ?? 1; }, { once: true }); });
    show(0); new IntersectionObserver(([e]) => { if (!e.isIntersecting && playing) set(false); }).observe($('#wall'));
    $('button', dlg).onclick = () => dlg.close(); dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); }; dlg.onclose = () => $('video', dlg).pause();
  }
}

/* 页内导航跟着亮 */
{
  const A = $$('.jump a').filter((a) => !a.hidden), S = A.map((a) => $(a.getAttribute('href'))), box = $('.jump .frame'); let was = -2;
  const f = () => { let k = -1; S.forEach((s, i) => { if (s.getBoundingClientRect().top < 160) k = i; }); if (k === was) return; was = k; A.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); if (k >= 0) box.scrollLeft = A[k].offsetLeft - box.offsetLeft - 40; };
  addEventListener('scroll', f, { passive: true }); f();
}
