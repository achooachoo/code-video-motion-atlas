/* 指南首页的交互。中文页和英文页共用，没有这份脚本页面也能读 */
const EN = document.documentElement.lang === 'en', T = (zh, en) => (EN ? en : zh);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* 复制 */
async function copy(button, text) {
  try { await navigator.clipboard.writeText(text); }
  catch { const a = el('textarea', { value: text }); document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); button.focus(); }
  button.dataset.label ||= button.textContent; button.style.minWidth = button.offsetWidth + 'px'; button.textContent = T('已复制', 'Copied'); button.classList.add('done');
  clearTimeout(button.back); button.back = setTimeout(() => { button.textContent = button.dataset.label; button.classList.remove('done'); }, 1800);
}
$$('[data-copy]').forEach((b) => { b.onclick = () => copy(b, $(b.dataset.copy).textContent.trim()); });

/* 放映厅：几条片首尾相接，排在一条时间轨上；场灯跟着大屏那条走 */
{
  const stage = $('#stage'), F = $$('.film', stage), V = F.map((f) => $('video', f)), track = $('#track'), mark = $('i', track), go = $('#go'), snd = $('#snd'), root = document.documentElement;
  const len = F.map((f) => +f.dataset.len), from = len.map((_, i) => len.slice(0, i).reduce((a, b) => a + b, 0)), all = from.at(-1) + len.at(-1), sec = (t) => T(`${t.toFixed(1)} 秒`, `${t.toFixed(1)} s`);
  let cur = 0, playing = false, loud = false, ticking = false;
  const S = F.map((f, i) => { const s = el('span', { textContent: f.dataset.name }); s.style.width = (len[i] / all) * 100 + '%'; track.insertBefore(s, mark); return s; });
  const B = F.map((f, i) => { V[i].controls = false; const b = el('button', { type: 'button', className: 'pick', onclick: () => (i === cur ? set(!playing) : pick(i)), onpointerenter: () => { V[i].preload = 'auto'; } }); f.append(b); return b; });
  track.setAttribute('aria-valuemax', all);
  const draw = () => { const t = Math.min(V[cur].currentTime, len[cur]), at = from[cur] + t; mark.style.left = (at / all) * 100 + '%'; $('#clock').textContent = sec(t); track.setAttribute('aria-valuenow', at.toFixed(1)); track.setAttribute('aria-valuetext', F[cur].dataset.name + T('，', ', ') + sec(t)); };
  const tick = () => { ticking = playing; if (playing) { draw(); requestAnimationFrame(tick); } };
  const lit = () => { V.forEach((v, i) => { v.muted = !(loud && i === cur); }); snd.hidden = !('sound' in F[cur].dataset); snd.textContent = loud ? T('静音', 'Mute') : T('开声音', 'Sound on'); go.textContent = playing ? T('暂停', 'Pause') : T('播放', 'Play'); };
  const roll = () => { lit(); if (!ticking) tick(); V[cur].play().catch((e) => { if (e.name === 'NotAllowedError') { playing = false; lit(); } }); };
  const set = (p) => { playing = p; if (p) roll(); else { V[cur].pause(); lit(); } };
  const swap = (i, at = 0) => {
    if (i !== cur) { V[cur].pause(); V[cur].preload = 'none'; V[cur].load(); }
    cur = i; const d = F[i].dataset;
    F.forEach((f, k) => { f.classList.toggle('on', k === i); S[k].classList.toggle('on', k === i); B[k].setAttribute('aria-label', k === i ? T(`播放或暂停${d.name}`, `Play or pause ${d.name}`) : T(`把${f.dataset.name}放到大屏`, `Show ${f.dataset.name} on the big screen`)); });
    root.style.setProperty('--room', d.room); root.style.setProperty('--room-ink', d.ink); $('meta[name=theme-color]').content = d.room;
    $('#clip-name').textContent = d.name; $('#clip-about').textContent = d.about; $('#clip-code').href = d.code;
    V[i].preload = 'auto'; V[i].currentTime = at; if (playing) roll(); else lit(); draw();
  };
  /* 点了才让画面走过去；自己接到下一条时直接换，不打扰正在往下读的人 */
  const pick = (i) => { playing = true; if (!document.startViewTransition || calm.matches) return swap(i); F.forEach((f, k) => { f.style.viewTransitionName = 'film' + k; }); document.startViewTransition(() => swap(i)).finished.finally(() => F.forEach((f) => { f.style.viewTransitionName = ''; })); };
  const seek = (t) => { t = Math.max(0, Math.min(all - 0.1, t)); let i = F.length - 1; while (from[i] > t) i--; if (i !== cur) swap(i, t - from[i]); else { V[cur].currentTime = t - from[cur]; draw(); } };
  V.forEach((v, i) => { v.onended = () => i === cur && swap((i + 1) % F.length); v.onseeked = () => i === cur && draw(); v.oncanplaythrough = () => { if (i === cur) V[(i + 1) % F.length].preload = 'auto'; }; });   // 这条够播完了，就先下好下一条，接上去不用等
  go.onclick = () => set(!playing); snd.onclick = () => { loud = !loud; if (loud && !playing) set(true); else lit(); };
  let drag = false; const at = (e) => { const r = track.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * all); };
  track.onpointerdown = (e) => { drag = true; track.setPointerCapture(e.pointerId); at(e); }; track.onpointermove = (e) => drag && at(e); track.onpointerup = track.onpointercancel = () => { drag = false; };
  track.onkeydown = (e) => { const t = from[cur] + V[cur].currentTime, n = { ArrowLeft: t - 1, ArrowRight: t + 1, Home: 0, End: all }[e.key]; if (n != null) { e.preventDefault(); seek(n); } else if (e.key === ' ') { e.preventDefault(); set(!playing); } };
  swap(0); if (!calm.matches) set(true);
  let away = false; new IntersectionObserver(([e]) => { if (!e.isIntersecting && playing) { set(false); away = true; } else if (e.isIntersecting && away) { away = false; set(true); } }).observe(stage);
}

/* 填空下单 */
const Look = $('#o-look'), cards = $$('.cards details').map((d) => ({ name: d.dataset.look, group: d.dataset.group, file: d.dataset.file, hex: $$('.sw i', d).map((i) => i.getAttribute('style').split(':')[1]), notes: $('dl', d) })), groups = [...new Set(cards.map((c) => c.group))];
groups.forEach((g) => { const o = el('optgroup', { label: g }); o.append(...cards.filter((c) => c.group === g).map((c) => el('option', { value: c.name, textContent: c.name }))); Look.append(o); });
{
  const form = $('#order form'), v = (n) => $(`input[name=${n}]:checked`, form).value, em = (s, hole) => el('em', { textContent: s || hole, className: s ? '' : 'empty' });
  const write = () => {
    const what = em($('#o-what').value.trim(), T('【讲什么】', '[what it is about]')), len = em($('#o-len').value.trim(), T('【多长】', '[how long]')), hot = v('hot'), card = cards.find((c) => c.name === Look.value);
    $('#o-out').replaceChildren(...(EN ? [
      'Read Part One of guide/README.md, then make a video by following its eight steps. The guide is in Chinese; work and reply in English.\n\nSubject: ', what, '\nLength and size: ', len, ', ', em(v('size')), '\nSound: ',
      em({ both: 'The assets folder has a narration track and music. Time the events to the sentences.', voice: 'The assets folder has a narration track and no music.', music: 'The assets folder has music and no narration. Time the events to the beat.', none: 'There is no narration and no music. Set the timing yourself.' }[v('snd')]),
      '\nLook: ', em(card ? `Use “${card.name}”. Read guide/风格库/${card.file}.md and its card in section 9 first.` : 'Your choice. Say why you picked it and what you ruled out.'), ...(hot ? ['\nEnergy: ', em(hot)] : []),
      '\n\nDo not skip the three concept stills or the self-review. Fix the flaw that hurts the film most before you hand it over.',
    ] : [
      '先读 guide/README.md 的第一部分，然后按里面的八步做一条片。\n\n讲什么：', what, '\n多长：', len, '，', em(v('size')), '\n声音：',
      em({ both: '素材/ 里有旁白和配乐，照旁白的句子排事件。', voice: '素材/ 里有旁白，没有配乐。', music: '素材/ 里有配乐，没有旁白，照拍子排事件。', none: '没有旁白，也没有配乐，时刻你自己定。' }[v('snd')]),
      '\n画法：', em(card ? `用“${card.name}”做，先读第 9 节里那一张卡片。` : '你自己选，写明为什么选它、排除了哪些。'), ...(hot ? ['\n热闹程度：', em(hot)] : []),
      '\n\n三张概念静帧和自评都不能省。最影响观感的那条毛病改掉了再交。',
    ]));
  };
  form.onsubmit = (e) => e.preventDefault(); form.addEventListener('input', write); Look.addEventListener('change', write); write();
}

/* 二十五种画法：折叠的说明换成色卡，细节在那一行下面展开 */
{
  let open = null; const panel = el('div', { className: 'panel', id: 'panel' }), sw = (x) => el('i', { style: 'background:' + x });
  const close = () => { open?.setAttribute('aria-expanded', 'false'); open = null; panel.remove(); };
  const show = (b, c) => {
    if (open === b) return close();
    close(); open = b; b.setAttribute('aria-expanded', 'true');
    const use = el('button', { type: 'button', className: 'btn plain', textContent: T('下单时用它', 'Use in the brief'), onclick: () => { Look.value = c.name; Look.dispatchEvent(new Event('change')); $('#order').scrollIntoView(); $('#o-what').focus({ preventScroll: true }); } });
    const notes = $$('dt', c.notes).map((dt) => el('dl', {}, dt.cloneNode(true), dt.nextElementSibling.cloneNode(true)));
    panel.replaceChildren(el('div', { className: 'name' }, el('b', { textContent: c.name }), el('div', { className: 'hex' }, ...c.hex.map((x) => el('span', {}, sw(x), x))), use), ...notes); b.closest('.pg').append(panel);
  };
  const chip = (c) => { const b = el('button', { type: 'button', className: 'pal', onclick: () => show(b, c) }, el('span', { className: 'sw' }, ...c.hex.map(sw)), el('b', { textContent: c.name })); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'panel'); return b; };
  const pals = el('div', { className: 'pals' }, ...groups.map((g) => el('div', { className: 'pg' }, el('h4', { textContent: g }), el('div', { className: 'row' }, ...cards.filter((c) => c.group === g).map(chip)))));
  $('.cards').replaceWith(pals); $('.pal', pals).click();
}

/* 十二个动作：点哪个，就在那 2.4 秒里来回放 */
{
  const v = $('.moves video'), note = $('#move-note'), whole = note.textContent, L = 2.4, B = $$('.mv button'); let on = -1;
  const bar = (i, p) => B[i].firstElementChild.style.setProperty('--p', p);
  const mark = () => { const name = on < 0 ? '' : $('b', B[on]).textContent; B.forEach((b, i) => { b.setAttribute('aria-pressed', i === on); bar(i, 0); }); note.textContent = name ? T(`正在反复放“${name}”。再点一次，接着往下放。`, `Looping “${name}”. Click it again to carry on.`) : whole; };
  B.forEach((b, i) => { b.onclick = () => { on = on === i ? -1 : i; mark(); if (on >= 0) { v.currentTime = i * L + 0.02; v.play().catch(() => {}); } }; }); mark();
  const run = () => { if (v.paused) return; const t = v.currentTime, k = Math.min(11, Math.floor(t / L)); if (on >= 0 && !v.seeking && (t >= (on + 1) * L - 0.05 || t < on * L - 0.1)) v.currentTime = on * L + 0.02; else B.forEach((_, i) => bar(i, i === k ? (t - k * L) / L : 0)); requestAnimationFrame(run); };
  v.onplay = run; v.onseeking = () => { if (on >= 0 && Math.abs(v.currentTime - (on + 0.5) * L) > L) { on = -1; mark(); } };
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); }).observe(v);
}

/* 按意思找动作：一次看一组，鼠标移上去就播 */
{
  const sets = $$('.meaning'), ask = $('.ask');
  const pick = (k) => { sets.forEach((g, i) => { g.hidden = i !== k; }); $$('button', ask).forEach((b, i) => b.setAttribute('aria-pressed', i === k)); };
  sets.forEach((g, i) => { const h = $('h3', g); h.hidden = true; ask.append(el('button', { type: 'button', className: 'chip', textContent: h.textContent, onclick: () => pick(i) })); }); ask.hidden = false; pick(0);
  $$('.tiles a').forEach((a) => {
    let v, line; const off = () => { v?.remove(); line?.remove(); v = null; };
    const walk = () => { if (!v) return; if (v.duration) line.style.width = (v.currentTime / v.duration) * 100 + '%'; requestAnimationFrame(walk); };
    const on = () => { if (v || calm.matches) return; v = el('video', { src: a.dataset.film, muted: true, loop: true, playsInline: true }); line = el('i'); $('.pic', a).append(v, line); v.play().catch(() => {}); walk(); };
    a.onpointerenter = (e) => e.pointerType === 'mouse' && on(); a.onpointerleave = off; a.onfocus = () => a.matches(':focus-visible') && on(); a.onblur = off;
  });
}

/* 目录上的小标：走到读着的那一处 */
{
  const rail = $('.rail'), mark = $('i', rail), A = $$('a', rail), S = A.map((a) => $(a.getAttribute('href'))); let wait = 0, was = -1;
  const move = () => {
    wait = 0; const y = innerHeight * 0.35; let k = -1; S.forEach((s, i) => { if (s.getBoundingClientRect().top <= y) k = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = A.length - 1; mark.classList.toggle('on', k >= 0);
    if (k !== was) { was = k; A.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); if (k >= 0 && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: A[k].offsetLeft - 60, behavior: calm.matches ? 'auto' : 'smooth' }); }
    if (k < 0) return;
    const r = S[k].getBoundingClientRect(), p = Math.max(0, Math.min(1, (y - r.top) / r.height)), a = A[k]; mark.style.transform = `translateX(${a.offsetLeft + 10 + p * (a.offsetWidth - 42)}px)`;
  };
  addEventListener('scroll', () => wait || (wait = requestAnimationFrame(move)), { passive: true }); addEventListener('resize', move); move();
}
