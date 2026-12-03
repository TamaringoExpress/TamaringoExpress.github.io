/**
 * Desktop — escritorio tipo sistema operativo para el portafolio.
 * Iconos de proyectos, widget de perfil, ventanas flotantes arrastrables
 * y lluvia matrix reutilizable (escritorio + cortina).
 */
window.Desktop = (function () {
  const $ = (s, el = document) => el.querySelector(s);
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k != null) el.append(k);
    return el;
  };

  const PILLAR_COLORS = {
    juegos: ['cochinilla', 'noche', 'lana', 'anil'],
    web: ['maiz', 'noche', 'lana', 'anil'],
    software: ['chilca', 'noche', 'lana', 'anil'],
  };
  const LINK_ORDER = ['play', 'live', 'repo', 'itch'];

  let lang = 'en';
  let zTop = 30;
  const open = new Map();
  let previewEl = null;
  let previewTimer = 0;

  const t = k => (UI[lang] && UI[lang][k]) || UI.es[k] || k;
  const sfx = (name, ...args) => {
    if (window.SFX && typeof SFX[name] === 'function') SFX[name](...args);
  };
  const splitRole = () => {
    const raw = (UI[lang] && UI[lang]['hero.role']) || '';
    const parts = raw.split('·');
    return (parts[1] || '').trim() || raw;
  };

  const imgsOf = p => (Array.isArray(p.img) ? p.img : p.img ? [p.img] : []);
  const imgUrl = src => (src.startsWith('http') ? src : (src.includes('.') ? `img/${src}` : `img/${src}.webp`));
  const videoPoster = v => (v && v.poster != null ? v.poster : (v && v.loop ? `video/${v.loop}.webp` : null));

  function gallery(p) {
    const items = [];
    const v = p.video;
    if (v && v.full) items.push({ video: v.full[lang], poster: videoPoster(v) });
    else if (v) items.push({ video: `video/${v.loop}.mp4`, poster: videoPoster(v) });
    imgsOf(p).forEach(src => items.push({ img: imgUrl(src) }));
    (p.gallery || []).forEach(g => items.push(typeof g === 'string' ? { img: imgUrl(g) }
      : { video: g.src, poster: g.poster }));
    return items;
  }

  const coverSrc = p => {
    const imgs = imgsOf(p);
    if (imgs.length) return imgUrl(imgs[0]);
    if (p.video) return videoPoster(p.video);
    return null;
  };

  function linkEls(p) {
    return LINK_ORDER.filter(k => p.links[k]).map(k =>
      h('a', { href: p.links[k], ...(p.links[k].startsWith('http') ? { target: '_blank', rel: 'noopener' } : {}) },
        `[ ${t('link.' + k)} ]`));
  }

  // ── iconos ─────────────────────────────────────────────────────────
  function iconEl(p) {
    const L = p[lang];
    const src = coverSrc(p);
    const thumb = h('span', { class: 'icon__thumb' });
    if (src) thumb.append(h('img', { src, alt: '', loading: 'lazy' }));
    else thumb.append(h('canvas', { 'data-cover': p.id, 'data-pillar': p.pillar, 'aria-hidden': 'true' }));

    return h('li', {},
      h('button', { type: 'button', class: 'icon', 'data-project': p.id, 'aria-label': `${L.title} — ${t('win.open')}` },
        thumb,
        h('span', { class: 'icon__name', text: L.title }),
        h('span', { class: 'icon__meta', text: L.status })));
  }

  function renderIcons() {
    const host = $('#desktop-icons');
    if (!host) return;
    host.replaceChildren(...PILLARS.map(pil => {
      const items = PROJECTS.filter(p => p.pillar === pil.id);
      if (!items.length) return null;
      return h('div', { class: 'icon-group' },
        h('p', { class: 'icon-group__title', text: pil[lang].name }),
        h('ul', { class: 'icon-list' }, items.map(iconEl)));
    }).filter(Boolean));

    requestAnimationFrame(() => {
      document.querySelectorAll('.icon canvas[data-cover]').forEach(cv => {
        cv.width = 88; cv.height = 88;
        Telar.cover(cv, cv.dataset.cover, PILLAR_COLORS[cv.dataset.pillar]);
      });
    });
  }

  // ── previsualización al pasar el ratón por los iconos ──
  function ensurePreview() {
    if (previewEl) return previewEl;
    previewEl = h('div', { class: 'icon-preview', 'aria-hidden': 'true' });
    document.body.append(previewEl);
    return previewEl;
  }

  function positionPreview(icon) {
    if (!previewEl) return;
    const r = icon.getBoundingClientRect();
    const w = previewEl.offsetWidth;
    const hgt = previewEl.offsetHeight;
    let left = r.right + 16;
    if (left + w > innerWidth - 12) left = r.left - w - 16;
    left = Math.max(12, Math.min(left, innerWidth - w - 12));
    let top = r.top - 8;
    top = Math.max(64, Math.min(top, innerHeight - hgt - 64));
    previewEl.style.left = left + 'px';
    previewEl.style.top = top + 'px';
  }

  function showPreview(p, icon) {
    if (!matchMedia('(hover: hover)').matches) return;
    const el = ensurePreview();
    const L = p[lang];
    const src = coverSrc(p);

    const media = h('div', { class: 'ip__media' });
    if (src) media.append(h('img', { src, alt: '', loading: 'lazy' }));
    else {
      const cv = h('canvas', { 'aria-hidden': 'true' });
      media.append(cv);
      requestAnimationFrame(() => {
        cv.width = Math.floor(cv.getBoundingClientRect().width) || 288;
        cv.height = Math.floor(cv.getBoundingClientRect().height) || 162;
        Telar.cover(cv, p.id, PILLAR_COLORS[p.pillar]);
      });
    }

    el.replaceChildren(
      h('div', { class: 'ip__bar' },
        h('span', { class: 'term__dots' }, h('i'), h('i'), h('i')),
        h('span', { class: 'ip__path', text: `~/preview/${p.id}` }),
        h('span', { class: 'term__live', text: '● PREVIEW' })),
      media,
      h('div', { class: 'ip__body' },
        h('p', { class: 'ip__meta' },
          h('span', { text: p.year }),
          h('span', { class: 'ip__status', text: L.status })),
        h('p', { class: 'ip__title', text: L.title }),
        h('p', { class: 'ip__text', text: L.text }),
        h('ul', { class: 'ip__tags' }, p.tags.map(x => h('li', { text: '#' + x }))),
        h('p', { class: 'ip__hint', text: `${t('win.open')} →` })));

    el.dataset.id = p.id;
    el.setAttribute('aria-hidden', 'false');
    el.classList.add('is-on');
    positionPreview(icon);
    sfx('hover');
  }

  function hidePreview() {
    clearTimeout(previewTimer);
    if (!previewEl) return;
    previewEl.classList.remove('is-on');
    previewEl.setAttribute('aria-hidden', 'true');
  }

  // ── widget de perfil ───────────────────────────────────────────────
  function renderWidget() {
    const host = $('#widget-body');
    if (!host) return;
    const S = SKILLS[lang];
    const links = CONTACT.filter(c => c.href);

    host.replaceChildren(
      h('p', { class: 'widget__kicker', text: '$ whoami' }),
      h('h2', { class: 'widget__name', text: 'Victor Casas' }),
      h('p', { class: 'widget__alias', text: `> TamaringoExpress // ${splitRole()}` }),
      h('p', { class: 'widget__text', text: AI_BLOCK[lang].lead }),
      h('p', { class: 'widget__sub', text: t('desk.skills') }),
      h('ul', { class: 'widget__tags' }, S.list.map(x => h('li', { text: x }))),
      h('p', { class: 'widget__sub', text: t('desk.strengths') }),
      h('ul', { class: 'widget__list' }, S.strengths.items.map(x => h('li', { text: x }))),
      h('p', { class: 'widget__sub', text: t('desk.contact') }),
      h('ul', { class: 'widget__links' }, links.map(c => h('li', {},
        h('a', {
          href: c.href,
          ...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener me' } : {}),
        }, c.href.startsWith('mailto:') ? `[ ${c.href.slice(7)} ]` : `[ ${c.label} ↗ ]`)))),
      h('p', { class: 'widget__foot' },
        h('span', { text: '[ OK ]' }),
        h('span', { class: 'widget__uptime', text: ' uptime 04:20:00' })));
  }

  // ── ventanas flotantes ─────────────────────────────────────────────
  function focusWin(el) {
    el.style.zIndex = ++zTop;
    document.querySelectorAll('.win').forEach(w => w.classList.remove('is-focus'));
    el.classList.add('is-focus');
  }

  function makeDraggable(win, handle) {
    handle.addEventListener('pointerdown', e => {
      if (e.target.closest('button, a, video, input')) return;
      e.preventDefault();
      focusWin(win);
      const parent = win.parentElement.getBoundingClientRect();
      const offX = e.clientX - win.getBoundingClientRect().left;
      const offY = e.clientY - win.getBoundingClientRect().top;
      win.classList.add('is-drag');

      const move = ev => {
        let x = ev.clientX - parent.left - offX;
        let y = ev.clientY - parent.top - offY;
        const maxX = Math.max(8, parent.width - win.offsetWidth - 8);
        const maxY = Math.max(8, parent.height - win.offsetHeight - 8);
        win.style.left = Math.min(Math.max(8, x), maxX) + 'px';
        win.style.top = Math.min(Math.max(8, y), maxY) + 'px';
      };
      const up = () => {
        win.classList.remove('is-drag');
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    });
  }

  function openProject(id) {
    const p = PROJECTS.find(x => x.id === id);
    if (!p) return;
    if (open.has(id)) {
      const win = open.get(id);
      win.classList.remove('is-min');
      if (win._chip) win._chip.classList.remove('is-min');
      const v = win.querySelector('video');
      if (v) v.play().catch(() => {});
      focusWin(win);
      sfx('restore');
      return;
    }

    const L = p[lang];
    const items = gallery(p);
    let current = 0;

    const stage = h('div', { class: 'win__media' });
    const thumbs = h('div', { class: 'win__thumbs' });
    const win = h('article', { class: 'win', 'data-id': id, role: 'dialog', 'aria-label': L.title });

    const bar = h('header', { class: 'win__bar' },
      h('span', { class: 'term__dots' }, h('i'), h('i'), h('i')),
      h('span', { class: 'win__title', text: `~/projects/${p.id}.log` }),
      h('button', { type: 'button', class: 'win__min', 'aria-label': t('win.min'), text: '[ – ]' }),
      h('button', { type: 'button', class: 'win__close', 'aria-label': t('win.close'), text: '[ x ]' }));

    function show(i) {
      if (!items.length) return;
      current = (i + items.length) % items.length;
      const it = items[current];
      stage.replaceChildren();
      if (it.video) {
        const v = h('video', { src: it.video, poster: it.poster || null, controls: '', muted: '', playsinline: '', preload: 'metadata' });
        v.muted = true;
        stage.append(v);
        v.play().catch(() => {});
      } else {
        stage.append(h('img', { src: it.img, alt: `${L.title} · ${current + 1} / ${items.length}` }));
      }
      thumbs.querySelectorAll('.win__thumb').forEach((b, k) => b.setAttribute('aria-current', k === current));
    }

    if (items.length > 1) {
      items.forEach((it, i) => {
        const thumb = h('button', { type: 'button', class: `win__thumb${it.video ? ' is-video' : ''}`, 'data-i': i, 'aria-label': `${i + 1} / ${items.length}` },
          it.video ? (it.poster ? h('img', { src: it.poster, alt: '', loading: 'lazy' }) : null)
                   : h('img', { src: it.img, alt: '', loading: 'lazy' }));
        thumb.addEventListener('click', () => show(i));
        thumbs.append(thumb);
      });
    }

    if (!items.length) {
      const cv = h('canvas', { class: 'win__cover', 'aria-hidden': 'true' });
      stage.append(cv);
      requestAnimationFrame(() => {
        cv.width = Math.floor(cv.getBoundingClientRect().width) || 480;
        cv.height = Math.floor(cv.getBoundingClientRect().height) || 270;
        Telar.cover(cv, p.id, PILLAR_COLORS[p.pillar]);
      });
    }

    const body = h('div', { class: 'win__body' },
      h('p', { class: 'win__cmd', text: `$ cat ./${p.id}.log` }),
      h('p', { class: 'win__meta' },
        h('span', { text: p.year }),
        h('span', { class: 'win__status', text: L.status })),
      h('h2', { class: 'win__name', text: L.title }),
      h('p', { class: 'win__text', text: L.text }),
      L.role ? h('p', { class: 'win__role' },
        h('span', { class: 'win__role-k', text: t('card.role') }), L.role) : null,
      h('ul', { class: 'win__tags' }, p.tags.map(x => h('li', { text: '#' + x }))),
      h('p', { class: 'win__links' }, linkEls(p)));

    win.append(bar, stage, thumbs, body);
    const layer = $('#desktop-windows');
    layer.append(win);

    const n = open.size;
    const maxLeft = Math.max(8, layer.clientWidth - win.offsetWidth - 8);
    const left = Math.min(maxLeft, Math.max(8, Math.round((layer.clientWidth - win.offsetWidth) / 2) + (n % 4) * 26 - 30));
    const top = Math.min(Math.max(8, layer.clientHeight - win.offsetHeight - 8), 84 + (n % 4) * 26);
    win.style.left = left + 'px';
    win.style.top = Math.max(8, top) + 'px';

    // chip en la taskbar y minimizar
    const winsBar = $('#taskbar-wins');
    const chip = h('button', { type: 'button', class: 'taskbar__win', 'data-id': id, title: L.title, 'aria-label': `${t('win.open')}: ${L.title}` },
      h('span', { class: 'taskbar__win-dot', 'aria-hidden': 'true', text: '▣' }),
      h('span', { class: 'taskbar__win-name', text: L.title }));
    chip.addEventListener('click', () => {
      win.classList.remove('is-min');
      chip.classList.remove('is-min');
      const v = win.querySelector('video');
      if (v) v.play().catch(() => {});
      focusWin(win);
      sfx('restore');
    });
    win._chip = chip;
    if (winsBar) winsBar.append(chip);

    bar.querySelector('.win__min').addEventListener('click', () => {
      win.classList.add('is-min');
      chip.classList.add('is-min');
      const v = win.querySelector('video');
      if (v) v.pause();
      sfx('minimize');
    });

    bar.querySelector('.win__close').addEventListener('click', () => {
      const v = win.querySelector('video');
      if (v) v.pause();
      if (win._chip) win._chip.remove();
      win.remove();
      open.delete(id);
      sfx('close');
    });

    makeDraggable(win, bar);
    focusWin(win);
    open.set(id, win);
    show(0);
    sfx('open');
  }

  function refreshWindows() {
    const ids = [...open.keys()];
    const minimized = ids.filter(id => open.get(id).classList.contains('is-min'));
    open.forEach(win => win.remove());
    open.clear();
    document.querySelectorAll('.taskbar__win').forEach(c => c.remove());
    ids.forEach(openProject);
    minimized.forEach(id => {
      const win = open.get(id);
      if (!win) return;
      win.classList.add('is-min');
      if (win._chip) win._chip.classList.add('is-min');
    });
  }

  function clampWindows() {
    const layer = $('#desktop-windows');
    if (!layer) return;
    open.forEach(win => {
      if (win.classList.contains('is-min')) return;
      const w = win.offsetWidth;
      const h = win.offsetHeight;
      if (!w || !h) return;
      let x = parseFloat(win.style.left) || 0;
      let y = parseFloat(win.style.top) || 0;
      x = Math.max(8, Math.min(x, Math.max(8, layer.clientWidth - w - 8)));
      y = Math.max(8, Math.min(y, Math.max(8, layer.clientHeight - h - 8)));
      win.style.left = x + 'px';
      win.style.top = y + 'px';
    });
  }

  // ── lluvia matrix reutilizable ─────────────────────────────────────
  function createRain(canvas) {
    if (!canvas) return { start() {}, stop() {} };
    const ctx = canvas.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const FS = 15;
    let w = 1, h = 1, cols = 1, drops = [], raf = 0, running = false;

    function resize() {
      const r = canvas.getBoundingClientRect();
      w = canvas.width = Math.max(1, Math.floor(r.width));
      h = canvas.height = Math.max(1, Math.floor(r.height));
      cols = Math.max(1, Math.floor(w / FS));
      drops = Array.from({ length: cols }, () => Math.random() * -h);
      ctx.fillStyle = '#020503';
      ctx.fillRect(0, 0, w, h);
    }

    function frame() {
      if (!running) return;
      ctx.fillStyle = 'rgba(2, 6, 4, 0.13)';
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${FS}px Martian Mono, monospace`;
      for (let i = 0; i < cols; i++) {
        const x = i * FS;
        const y = drops[i];
        ctx.fillStyle = Math.random() < 0.06 ? '#4EB9DA' : '#00FF41';
        ctx.globalAlpha = 0.7;
        ctx.fillText(Math.random() < 0.5 ? '0' : '1', x, y);
        ctx.globalAlpha = 1;
        drops[i] = y > h && Math.random() > 0.975 ? 0 : y + FS;
      }
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running) return;
      running = true;
      resize();
      if (reduced) return;
      frame();
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    addEventListener('resize', () => {
      if (!running) return;
      cancelAnimationFrame(raf);
      resize();
      if (!reduced) frame();
    });

    return { start, stop };
  }

  // ── init / render ──────────────────────────────────────────────────
  function init(currentLang) {
    lang = currentLang || lang;

    const desk = $('#escritorio');
    const rain = createRain($('.desktop__rain'));
    if (desk && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) rain.start(); else rain.stop(); });
      }, { threshold: 0.05 });
      io.observe(desk);
    }

    const icons = $('#desktop-icons');
    if (icons) {
      icons.addEventListener('click', e => {
        const b = e.target.closest('[data-project]');
        if (b) { hidePreview(); openProject(b.dataset.project); }
      });
      icons.addEventListener('pointerover', e => {
        const b = e.target.closest('.icon[data-project]');
        if (!b) return;
        if (previewEl && previewEl.classList.contains('is-on') && previewEl.dataset.id === b.dataset.project) return;
        clearTimeout(previewTimer);
        const p = PROJECTS.find(x => x.id === b.dataset.project);
        if (!p) return;
        previewTimer = setTimeout(() => showPreview(p, b), 140);
      });
      icons.addEventListener('pointerout', e => {
        const b = e.target.closest('.icon[data-project]');
        if (!b) return;
        const to = e.relatedTarget;
        if (to && b.contains(to)) return;
        hidePreview();
      });
      icons.addEventListener('focusin', e => {
        const b = e.target.closest('.icon[data-project]');
        if (!b) return;
        const p = PROJECTS.find(x => x.id === b.dataset.project);
        if (p) showPreview(p, b);
      });
      icons.addEventListener('focusout', hidePreview);
    }
    addEventListener('scroll', hidePreview, { passive: true });
    addEventListener('resize', () => { hidePreview(); clampWindows(); });

    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || !open.size) return;
      let top = null;
      open.forEach(w => { if (!top || +w.style.zIndex > +top.style.zIndex) top = w; });
      if (top) top.querySelector('.win__close')?.click();
    });

    const clock = $('#taskbar-clock');
    const tick = () => { if (clock) clock.textContent = new Date().toTimeString().slice(0, 8); };
    tick();
    setInterval(tick, 1000);
  }

  function render(newLang) {
    lang = newLang || lang;
    hidePreview();
    renderIcons();
    renderWidget();
    refreshWindows();
  }

  function closeAll() {
    if (open.size) sfx('close');
    open.forEach(win => win.remove());
    open.clear();
    document.querySelectorAll('.taskbar__win').forEach(c => c.remove());
  }

  return { init, render, openProject, closeAll, rain: createRain, get lang() { return lang; } };
})();
