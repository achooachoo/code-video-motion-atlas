// No fetches or module imports: the same library also opens directly from disk.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const one = (selector, root = document) => root.querySelector(selector);
  const en = document.documentElement.lang === 'en';
  const tr = (zh, english) => (en ? english : zh);
  const pad = (i) => String(i).padStart(2, '0');
  const room = $('film-room'),
    video = $('room-film');
  const language = one('.language-link');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const simplified = !!navigator.connection?.saveData;
  const supportsPlayer = typeof room.showModal === 'function';
  const preventJump = { preventScroll: true };
  const movie = (id) => 'media/' + id + '.mp4';
  const poster = (id) => 'media/posters/' + id + '.jpg';
  function syncLanguage() {
    language.href = language.dataset.path + location.hash;
  }
  function isLocalClick(e) {
    return e.button === 0 && !e.metaKey && !e.shiftKey && !e.ctrlKey && !e.altKey;
  }
  function replaceAnchor(hash) {
    try {
      history.replaceState(history.state, '', hash || location.pathname + location.search);
    } catch {
      location.hash = hash;
    }
    syncLanguage();
  }
  const featureMovie = (id) => (id === '062' ? 'assets/feature-062.mp4' : movie(id));
  function makeFeature() {
    const film = $('feature-film'),
      box = one('.footage');
    const items = all('.still'),
      toggle = one('.feature-toggle'),
      link = $('feature-link');
    let index = 0,
      wanted = !reduced.matches && !simplified,
      visible = false;
    const update = () => {
      box.dataset.playing = String(!film.paused);
      toggle.setAttribute('aria-label', film.paused ? tr('播放', 'Play') : tr('暂停', 'Pause'));
    };
    const meter = one('.progress i', box);
    let timer;
    function progress() {
      meter.style.transform = 'scaleX(' + (film.duration ? film.currentTime / film.duration : 0) + ')';
      if (!film.paused && !reduced.matches) timer = requestAnimationFrame(progress);
    }
    function sync() {
      if (!visible || !wanted || document.hidden || room.open || preview.isConnected) {
        film.pause();
        return;
      }
      if (!film.getAttribute('src')) film.src = featureMovie(items[index].dataset.feature);
      film.play().catch(update);
    }
    function show(n) {
      index = (n + items.length) % items.length;
      const chosen = items[index],
        id = chosen.dataset.feature,
        title = chosen.getAttribute('aria-label').slice(4);
      items.forEach((item) => item.setAttribute('aria-current', String(item === chosen)));
      film.pause();
      film.poster = poster(id);
      film.setAttribute('aria-label', title);
      film.src = featureMovie(id);
      meter.style.transform = 'scaleX(0)';
      link.href = $('feature-open').href = '#entry-' + id;
      one('.no', link).textContent = id;
      one('.title', link).textContent = title;
      one('.position').textContent = pad(index + 1) + ' / ' + pad(items.length);
      wanted = true;
      sync();
    }
    const switchPlay = () => {
      wanted = film.paused;
      sync();
    };
    toggle.addEventListener('click', switchPlay);
    film.addEventListener('click', switchPlay);
    film.addEventListener('play', () => {
      update();
      cancelAnimationFrame(timer);
      progress();
    });
    film.addEventListener('pause', () => {
      update();
      cancelAnimationFrame(timer);
      progress();
    });
    film.addEventListener('timeupdate', () => {
      if (reduced.matches) progress();
    });
    film.addEventListener('error', () => {
      wanted = false;
      update();
    });
    $('feature-prev').onclick = () => show(index - 1);
    $('feature-next').onclick = () => show(index + 1);
    items.forEach((item, i) =>
      item.addEventListener('click', (event) => {
        if (!isLocalClick(event)) return;
        event.preventDefault();
        show(i);
      }),
    );
    if (window.IntersectionObserver) {
      new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          sync();
        },
        { threshold: 0.08 },
      ).observe(box);
    } else visible = true;
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener?.('change', () => {
      wanted = !reduced.matches && !simplified;
      sync();
    });
    update();
    return sync;
  }
  const syncFeature = makeFeature();
  // A single muted decoder follows deliberate pointer hovers on desktop.
  const preview = document.createElement('video');
  preview.muted = true;
  preview.playsInline = true;
  preview.loop = true;
  preview.setAttribute('aria-hidden', 'true');
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  let pendingPreview;
  function stopPreview() {
    clearTimeout(pendingPreview);
    if (!preview.parentElement) return;
    preview.pause();
    preview.remove();
    preview.removeAttribute('src');
    preview.load();
    syncFeature();
  }
  preview.onerror = stopPreview;
  for (const tile of all('.open-study')) {
    tile.addEventListener('pointerenter', (event) => {
      if (
        event.pointerType !== 'mouse' ||
        !finePointer.matches ||
        simplified ||
        reduced.matches ||
        room.open
      )
        return;
      stopPreview();
      pendingPreview = setTimeout(() => {
        if (!tile.matches(':hover') || room.open || document.hidden || tile.closest('[hidden]')) return;
        const id = tile.closest('.card').dataset.number;
        preview.poster = poster(id);
        preview.src = movie(id);
        one('.poster', tile).append(preview);
        syncFeature();
        preview.play().catch(() => {
          if (preview.getAttribute('src') === movie(id)) stopPreview();
        });
      }, 420);
    });
    tile.addEventListener('pointerleave', stopPreview);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopPreview();
  });
  const data = all('.family').map((family) => ({
    family,
    slug: family.id.slice(2),
    clips: all('.card', family).map((card) => {
      const id = card.dataset.number;
      return {
        id,
        card,
        title: one('.sample-title', card).textContent,
        frames: Number(card.dataset.frameCount),
        sound: card.dataset.audioState === 'audio',
        effects: card.dataset.effects.split(' '),
        scenes: card.dataset.scenes.split(' '),
        text: [
          id,
          movie(id),
          one('h3', family).textContent,
          family.dataset.info,
          one('.sample-title', card).textContent,
          one('.study-notes', card).textContent,
        ]
          .join(' ')
          .normalize('NFKC')
          .toLowerCase(),
      };
    }),
  }));
  const clips = data.flatMap((group) => group.clips);
  const byId = new Map(clips.map((clip) => [clip.id, clip]));
  const clipOf = (node) => byId.get(node.closest('.card')?.dataset.number);
  const selection = () => clips.filter((clip) => !clip.card.hidden);
  const savedKey = 'achooachoo.motion-atlas.saved';
  let saved;
  try {
    const values = JSON.parse(localStorage.getItem(savedKey) || '[]');
    saved = new Set(values.filter((id) => byId.has(id)));
  } catch {
    saved = new Set();
  }
  function marks() {
    $('saved-count').textContent = saved.size;
    clips.forEach(({ card, id }) =>
      one('.bookmark', card).setAttribute('aria-pressed', String(saved.has(id))),
    );
  }
  marks();
  if (supportsPlayer) document.documentElement.classList.add('enhanced');
  // FILTERS
  // Shared keys keep the same selections in both languages.
  const filters = $('filter-box'),
    search = $('search');
  const selectors = ['family', 'method', 'fx-type', 'effect'].map($);
  const scenePicker = $('usage-picker');
  const options = all('#usage-picker input');
  let mode = 'all';
  function changeFilters(open) {
    filters.hidden = !open;
    if (!open) scenePicker.open = false;
    $('filter-open').setAttribute('aria-expanded', String(open));
  }
  function apply() {
    stopPreview();
    const words = search.value.trim().normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
    const selected = options.filter((input) => input.checked);
    const requested = selected.map((el) => el.value),
      labels = selected.map((el) => el.nextElementSibling.textContent);
    $('scene-choice').textContent =
      labels.length > 1
        ? tr('已选 ' + labels.length + ' 个场景', labels.length + ' selected')
        : labels[0] || tr('全部', 'All');
    one('summary', scenePicker).title = labels.join(', ');
    let total = 0,
      families = 0;
    for (const group of data) {
      const inFamily = !$('family').value || $('family').value === group.slug;
      let matches = 0;
      for (const c of group.clips) {
        const d = c.card.dataset;
        const show =
          inFamily &&
          (mode === 'all' ||
            (mode === 'audio' && c.sound) ||
            (mode === 'curated' && 'pick' in d) ||
            (mode === 'saved' && saved.has(c.id))) &&
          (!$('method').value || $('method').value === d.method) &&
          (!$('fx-type').value || $('fx-type').value === d.type) &&
          (!$('effect').value || c.effects.includes($('effect').value)) &&
          (!requested.length || requested.some((usage) => c.scenes.includes(usage))) &&
          words.every((word) =>
            /^#?\d{1,3}$/.test(word)
              ? word.replace('#', '').padStart(3, '0') === c.id
              : c.text.includes(word),
          );
        c.card.hidden = !show;
        if (show) matches++;
      }
      one('.subtotal', group.family).textContent = pad(matches);
      group.family.hidden = !matches;
      if (matches) families++;
      total += matches;
    }
    const n = selectors.filter((s) => s.value).length + Number(requested.length > 0);
    $('filter-count').textContent = n || '';
    $('reset').hidden = !(n || words.length || mode !== 'all');
    $('filtered-blind').disabled = !total;
    $('empty').hidden = total !== 0;
    if (!total) {
      one('p', $('empty')).textContent =
        mode === 'saved' && !saved.size
          ? tr(
              '还没有收藏。点击卡片下方的书签即可保存。',
              'Use the bookmark below any poster to save it here.',
            )
          : tr(
              '没有匹配的动效。可以删掉一个关键词，或放宽筛选条件。',
              'No clips match. Remove a search term or relax a filter.',
            );
    }
    all('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    $('result').textContent = tr(
      total + ' 个动效　·　' + families + ' 个家族',
      total +
        (total === 1 ? ' clip' : ' clips') +
        '  ·  ' +
        families +
        (families === 1 ? ' family' : ' families'),
    );
  }
  function stateAnchor() {
    const p = new URLSearchParams();
    if (mode !== 'all') p.set('set', mode);
    if (search.value.trim()) p.set('q', search.value.trim());
    for (const el of selectors) if (el.value) p.set(el.id, el.value);
    const selected = options.filter((i) => i.checked);
    if (selected.length) p.set('use', selected.map((i) => i.value).join(','));
    return '#catalog' + (p.toString() ? '?' + p : '');
  }
  function loadOptions(raw = '') {
    const p = new URLSearchParams(raw);
    mode = ['curated', 'audio', 'saved'].includes(p.get('set')) ? p.get('set') : 'all';
    search.value = (p.get('q') || '').slice(0, 120);
    for (const el of selectors) el.value = p.get(el.id) || '';
    const use = (p.get('use') || '').split(',');
    for (const el of options) el.checked = use.includes(el.value);
    scenePicker.open = false;
    apply();
  }
  function refresh() {
    apply();
    replaceAnchor(stateAnchor());
  }
  function reset() {
    loadOptions();
    changeFilters(false);
    replaceAnchor('#catalog');
  }
  $('filter-open').onclick = () => changeFilters(filters.hidden);
  $('reset').onclick = reset;
  $('empty-reset').onclick = () => {
    reset();
    $('catalog').scrollIntoView();
  };
  search.addEventListener('input', refresh);
  for (const el of selectors.concat(options)) el.addEventListener('change', refresh);
  for (const b of all('[data-mode]'))
    b.onclick = () => {
      mode = b.dataset.mode;
      refresh();
    };
  function collapseScenes() {
    scenePicker.open = false;
    one('summary', scenePicker).focus(preventJump);
  }
  $('scene-done').onclick = collapseScenes;
  for (const event of ['click', 'focusin'])
    document.addEventListener(event, (e) => {
      if (scenePicker.open && !scenePicker.contains(e.target)) scenePicker.open = false;
    });
  const up = one('.jump-top');
  function showBack() {
    up.hidden = window.scrollY < $('catalog').offsetTop + 440;
  }
  addEventListener('scroll', showBack, { passive: true });
  showBack();
  // The marker on the contents bar follows the section being read, as on the front page.
  const rail = one('.rail'),
    marker = one('i', rail),
    stops = all('a', rail).map((link) => [link, one(link.getAttribute('href'))]);
  let moving = 0,
    reading = null;
  function followSection() {
    moving = 0;
    const line = innerHeight * 0.35;
    let stop = stops.filter(([, section]) => section.getBoundingClientRect().top <= line).pop();
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) stop = stops.at(-1);
    marker.classList.toggle('on', !!stop);
    const link = stop?.[0] ?? null;
    if (link !== reading) {
      reading?.removeAttribute('aria-current');
      link?.setAttribute('aria-current', 'true');
      reading = link;
      if (link && rail.scrollWidth > rail.clientWidth)
        rail.scrollTo({ left: link.offsetLeft - 60, behavior: reduced.matches ? 'auto' : 'smooth' });
    }
    if (!stop) return;
    const box = stop[1].getBoundingClientRect();
    const part = Math.max(0, Math.min(1, (line - box.top) / box.height));
    marker.style.transform =
      'translateX(' + (link.offsetLeft + 10 + part * (link.offsetWidth - 42)) + 'px)';
  }
  addEventListener('scroll', () => (moving ||= requestAnimationFrame(followSection)), { passive: true });
  addEventListener('resize', followSection);
  followSection();

  function notice(msg) {
    const el = room.open ? one('.notice-box', room) : one('body>.notice-box');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(el.timer);
    el.timer = setTimeout(() => (el.hidden = true), 2500);
  }
  function bookmark(clip) {
    if (!clip) return;
    if (saved.has(clip.id)) saved.delete(clip.id);
    else saved.add(clip.id);
    let temporary = false;
    try {
      localStorage.setItem(savedKey, JSON.stringify([...saved]));
    } catch {
      temporary = true;
    }
    marks();
    if (room.open) one('.bookmark', room).setAttribute('aria-pressed', String(saved.has(clip.id)));
    if (mode === 'saved') apply();
    notice(
      temporary
        ? tr(
            '浏览器限制了存储，收藏仅在本页保留',
            'Bookmarks last only on this page because storage is unavailable.',
          )
        : saved.has(clip.id)
          ? tr('已收藏 ', 'Saved ') + clip.id
          : tr('已移出收藏 ', 'Removed ') + clip.id,
    );
  }
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const active = document.activeElement,
        parent = room.open ? room : document.body;
      const tmp = document.createElement('textarea');
      tmp.value = value;
      tmp.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;';
      parent.append(tmp);
      tmp.focus(preventJump);
      tmp.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {}
      tmp.remove();
      active?.focus(preventJump);
      if (!ok) {
        window.prompt(tr('请复制以下内容', 'Copy this text'), value);
        return;
      }
    }
    notice(tr('已复制', 'Copied'));
  }

  // The inlined VTT cues also work when the atlas is opened directly from disk.
  const cues = JSON.parse($('captions').textContent);
  let track = null;
  function subtitles(id) {
    if (!window.VTTCue) return;
    if (track) {
      track.mode = 'hidden';
      for (const cue of Array.from(track.cues || [])) track.removeCue(cue);
      track.mode = 'disabled';
    }
    if (!cues[id]) return;
    if (!track) track = video.addTextTrack('subtitles', 'English', 'en');
    track.mode = 'hidden';
    for (const [start, end, text] of cues[id]) {
      const cue = new VTTCue(start, end, text);
      if (['017', '018', '019'].includes(id)) cue.line = 1;
      track.addCue(cue);
    }
    track.mode = en ? 'showing' : 'disabled';
  }
  const frameCount = $('frame-count');
  let current = null,
    queue = [],
    idx = 0,
    blind = false,
    answerShown = false,
    source = null,
    returnTo = '';
  const validFrame = (n) => Math.max(0, Math.min(n, current.frames - 1));
  const at = (t) => validFrame(Math.floor(t * 24 + 0.0001));
  frameCount.title = tr('从第 0 帧开始计数', 'Frames are zero-based');
  function displayFrame() {
    if (!current) return;
    frameCount.value =
      'F ' + String(at(video.currentTime)).padStart(3, '0') + ' / ' + (current.frames - 1);
  }
  let raf;
  function tick() {
    displayFrame();
    if (!video.paused) raf = requestAnimationFrame(tick);
  }
  video.onplay = () => {
    cancelAnimationFrame(raf);
    tick();
  };
  video.onpause = () => {
    cancelAnimationFrame(raf);
    displayFrame();
  };
  video.onseeked = video.ontimeupdate = displayFrame;
  video.onloadedmetadata = () => {
    video.playbackRate = parseFloat($('speed').value);
    displayFrame();
  };
  video.onerror = () => {
    if (room.open && video.getAttribute('src')) $('room-error').hidden = false;
  };
  function step(dir) {
    if (!current || !video.readyState) return;
    video.pause();
    // Seek just inside a frame to avoid a floating point tie on the boundary.
    video.currentTime = (validFrame(at(video.currentTime) + dir) + 0.125) / 24;
    displayFrame();
  }
  function toggleVideo() {
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }
  $('prev-frame').onclick = () => step(-1);
  $('next-frame').onclick = () => step(1);
  $('speed').onchange = () => {
    video.playbackRate = parseFloat($('speed').value);
  };
  $('repeat').onclick = () => {
    video.loop = !video.loop;
    $('repeat').setAttribute('aria-pressed', String(video.loop));
  };
  function answer() {
    const hidden = blind && !answerShown;
    $('room-name').textContent = hidden
      ? tr('盲看', 'Blind screening')
      : current.id + '　' + current.title;
    $('room-notes').hidden = hidden;
    $('room-answer').hidden = !blind;
    $('room-answer').textContent = hidden
      ? tr('揭晓名称与做法', 'Reveal the technique')
      : tr('隐藏答案', 'Hide answer');
    $('room-answer').setAttribute('aria-expanded', String(!hidden));
    video.setAttribute('aria-label', $('room-name').textContent);
  }
  function loadClip(autoPlay) {
    current = queue[idx];
    const { id, card, frames, sound } = current;
    answerShown = false;
    video.pause();
    $('room-error').hidden = true;
    $('room-count').textContent = idx + 1 + ' / ' + queue.length;
    $('room-prev').disabled = $('room-next').disabled = queue.length < 2;
    $('spec').textContent =
      '1280 × 720　24 fps　' +
      (frames / 24).toFixed(2) +
      ' s　' +
      (sound ? tr('有声', 'Audio') : tr('静音', 'Silent'));
    $('room-content').replaceChildren(one('.study-notes', card).cloneNode(true));
    $('room-notes').scrollTop = 0;
    one('.bookmark', room).setAttribute('aria-pressed', String(saved.has(id)));
    $('download').href = movie(id);
    $('download').download = 'achooachoo-' + id + '.mp4';
    video.poster = poster(id);
    video.src = movie(id);
    video.load();
    subtitles(id);
    answer();
    room.scrollTop = 0;
    displayFrame();
    if (autoPlay) video.play().catch(() => {});
  }
  function openClip(candidates, index, trigger, isBlind = false, autoPlay = true) {
    if (!supportsPlayer || !candidates.length) return;
    if (!room.open) {
      source = trigger;
      returnTo = /^#(?:entry-|sample-|screening)/.test(location.hash) ? '#catalog' : location.hash;
      room.showModal();
      stopPreview();
      syncFeature();
    }
    blind = isBlind;
    queue = candidates.slice();
    if (blind) {
      for (let i = queue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
    }
    idx = Math.max(0, index);
    loadClip(autoPlay);
  }
  function move(dir) {
    if (queue.length < 2) return;
    idx = (idx + dir + queue.length) % queue.length;
    loadClip(true);
    if (!blind) replaceAnchor('#entry-' + current.id);
  }
  function closePlayer(restore = true) {
    if (!room.open) return;
    const anchor = returnTo;
    video.pause();
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
    subtitles('');
    $('room-content').replaceChildren();
    room.close();
    if (restore) {
      replaceAnchor(anchor || '#top');
      if (source && source.isConnected && !source.closest('[hidden]')) source.focus(preventJump);
      else if (current && !current.card.hidden) {
        one('.open-study', current.card).focus(preventJump);
        current.card.scrollIntoView({ block: 'center' });
      }
    }
    current = null;
    queue = [];
    source = null;
    syncFeature();
  }
  function showFromList(clip, trigger, play = true) {
    if (!clip) return;
    if (clip.card.hidden) loadOptions();
    const list = selection();
    openClip(list, list.indexOf(clip), trigger, false, play);
  }
  function clickToStudy(clip, trigger) {
    if (!clip || !supportsPlayer) return;
    if (!room.open) {
      try {
        history.pushState(history.state, '', location.hash || '#top');
      } catch {}
    }
    showFromList(clip, trigger);
    replaceAnchor('#entry-' + clip.id);
  }
  $('hero-blind').onclick = (e) => openClip(clips, 0, e.currentTarget, true);
  $('filtered-blind').onclick = (e) => openClip(selection(), 0, e.currentTarget, true);
  $('room-prev').onclick = () => move(-1);
  $('room-next').onclick = () => move(1);
  $('room-close').onclick = () => closePlayer();
  $('room-answer').onclick = () => {
    answerShown = !answerShown;
    answer();
  };
  $('share').onclick = () => {
    const url = new URL(location.href);
    url.hash = 'entry-' + current.id;
    copy(url.href);
  };
  room.addEventListener('cancel', (event) => {
    event.preventDefault();
    closePlayer();
  });
  room.addEventListener('click', (e) => {
    if (e.target !== room) return;
    const r = room.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      closePlayer();
  });

  // Original #sample-* links and the numbered Markdown references both resolve here.
  function linkedClip(hash) {
    const el = $(hash.slice(1));
    return el && clipOf(el);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b?.matches('.bookmark')) {
      bookmark(room.contains(b) ? current : clipOf(b));
      return;
    }
    if (b?.matches('.copy-quick')) {
      copy(one('.entry-prompt pre', clipOf(b).card).textContent);
      return;
    }
    if (b?.matches('[data-copy]')) {
      copy(one('pre', b.closest('.prompt-box')).textContent);
      return;
    }
    const a = e.target.closest('a');
    if (!a || e.defaultPrevented || !isLocalClick(e) || !supportsPlayer) return;
    const href = a.getAttribute('href') || '';
    const clip = a.matches('.open-study') ? clipOf(a) : href.startsWith('#') ? linkedClip(href) : null;
    if (clip) {
      e.preventDefault();
      clickToStudy(clip, a);
      return;
    }
    if (href.startsWith('#f-') && $(href.slice(1))?.hidden) loadOptions();
    if (href === '#catalog' && stateAnchor() !== '#catalog') {
      e.preventDefault();
      replaceAnchor(stateAnchor());
      $('catalog').scrollIntoView();
    }
  });
  function route() {
    syncLanguage();
    const hash = location.hash,
      clip = linkedClip(hash);
    if (clip && supportsPlayer) {
      showFromList(clip, null, false);
      return;
    }
    if (hash === '#screening') {
      openClip(clips, 0, null, true, false);
      return;
    }
    if (room.open) closePlayer(false);
    if (hash.startsWith('#use-') || hash.startsWith('#catalog?') || hash === '#catalog') {
      const use = hash.startsWith('#use-');
      loadOptions(use ? 'use=' + hash.slice(5) : hash.split('?')[1]);
      changeFilters(use || Boolean($('filter-count').textContent));
      if (hash !== '#catalog') $('catalog').scrollIntoView();
    } else if (hash.startsWith('#f-')) {
      const family = $(hash.slice(1));
      if (family?.hidden) {
        loadOptions();
        family.scrollIntoView();
      }
    }
  }
  addEventListener('hashchange', route);
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey || e.isComposing) return;
    const key = e.key.toLowerCase();
    if (e.target.closest('select,input,textarea,[contenteditable="true"]')) return;
    if (room.open) {
      if (key === 'arrowleft' || key === 'arrowright') {
        e.preventDefault();
        step(key === 'arrowleft' ? -1 : 1);
      }
      if (key === 'j' || key === 'k') {
        e.preventDefault();
        move(key === 'j' ? 1 : -1);
      }
      if (key === ' ' && !e.target.closest('a,summary,button:not(#room-close)')) {
        e.preventDefault();
        toggleVideo();
      }
      return;
    }
    if (key === 'escape' && scenePicker.open) {
      e.preventDefault();
      collapseScenes();
    }
    if (key === '/') {
      e.preventDefault();
      $('catalog').scrollIntoView();
      search.focus(preventJump);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
  });
  apply();
  route();
})();
