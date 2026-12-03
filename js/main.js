(function () {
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

  // ── idioma ──
  let lang = 'en';
  try { lang = localStorage.getItem('lang') || 'en'; } catch (e) {}
  if (lang !== 'es' && lang !== 'en') lang = 'en';
  const t = k => (UI[lang] && UI[lang][k]) || UI.es[k] || k;

  const PILLAR_COLORS = {
    juegos: ['cochinilla', 'noche', 'lana', 'anil'],
    web: ['maiz', 'noche', 'lana', 'anil'],
    software: ['chilca', 'noche', 'lana', 'anil'],
  };

  const LINK_ORDER = ['play', 'live', 'repo', 'itch'];
  const hasCover = p => (p.img || p.video ? 1 : 0);
  const imgsOf = p => (Array.isArray(p.img) ? p.img : p.img ? [p.img] : []);
  const imgUrl = src => (src.startsWith('http') ? src : (src.includes('.') ? `img/${src}` : `img/${src}.webp`));
  const videoPoster = v => (v.poster != null ? v.poster : (v.loop ? `video/${v.loop}.webp` : null));

  // todo lo que se ve en la ficha: el tráiler, las portadas de la tarjeta y la galería de data.js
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

  function linkEls(p) {
    const L = p[lang];
    const links = LINK_ORDER.filter(k => p.links[k]).map(k =>
      h('a', { href: p.links[k], ...(p.links[k].startsWith('http') ? { target: '_blank', rel: 'noopener' } : {}) },
        t('link.' + k), h('span', { 'aria-hidden': 'true', text: ' ↗' })));
    if (p.video && p.video.full)
      links.splice(1, 0, h('button', { type: 'button', class: 'card__watch', 'data-open': p.id, 'data-at': 0 },
        h('span', { 'aria-hidden': 'true', text: '▶ ' }), t('link.video')));
    if (!p.links.repo && !p.links.live && !p.links.play && !p.links.itch)
      links.push(h('span', { class: 'card__private', text: t('card.private') }));
    return links;
  }

  // qué hice yo y el problema difícil, y las cifras medidas si las hay
  const roleEl = L => L.role ? h('p', { class: 'card__role' },
    h('span', { class: 'card__role-k', text: t('card.role') }), L.role) : null;
  const statsEl = L => L.stats ? h('ul', { class: 'card__nums' },
    L.stats.map(([n, label]) => h('li', {}, h('b', { text: n }), h('span', { text: label })))) : null;

  function card(p) {
    const L = p[lang];
    const pillar = PILLARS.find(x => x.id === p.pillar);
    const imgs = imgsOf(p);

    let media;
    if (p.video) {
      const v = p.video;
      const vid = h('video', { 'data-src': `video/${v.loop}.mp4`, poster: videoPoster(v),
                     muted: '', loop: v.alternate ? undefined : '', playsinline: '', preload: 'none', 'aria-label': L.title });
      const box = h('div', { class: `card__media card__media--video${v.fit === 'contain' ? ' is-contain' : ''}${v.alternate ? ' card__media--swap' : ''}`,
                             style: v.bg ? `background:${v.bg}` : null }, vid);
      if (v.alternate) {
        // portada alterna: vídeo → captura → vídeo…
        box.append(h('img', { class: 'card__swap-still', src: imgUrl(imgs[0] || v.poster), alt: '', loading: 'lazy' }));
        if (reducedMotion) box.classList.add('is-still');
      }
      media = box;
    } else if (imgs.length) {
      media = h('div', { class: `card__media${imgs.length > 1 ? ' card__media--duo' : ''}` },
        imgs.map((src, i) => h('img', { src: imgUrl(src), alt: i === 0 ? L.title : '', loading: 'lazy' })),
        p.credit ? h('p', { class: 'card__credit', text: p.credit }) : null);
    } else {
      const cv = h('canvas', { class: 'card__cover', 'data-cover': p.id, 'data-pillar': p.pillar, 'aria-hidden': 'true' });
      media = h('div', { class: 'card__media card__media--woven' }, cv,
        h('p', { class: 'card__stamp', text: L.status }));
    }

    const n = gallery(p).length;
    if (n > 1) media.append(h('p', { class: 'card__count', 'aria-hidden': 'true', text: `▦ ${n} ${t('card.media')}` }));

    const cardColor = p.customColor || pillar.color;
    return h('article', { class: `card reveal${p.featured ? ' card--featured' : ''}`, style: `--c:${cardColor}`, 'data-id': p.id },
      media,
      h('div', { class: 'card__body' },
        h('p', { class: 'card__meta' }, h('span', { text: p.year }), h('span', { class: 'card__status', text: L.status })),
        h('h3', { class: 'card__title' }, h('button', { type: 'button', class: 'card__open', 'data-open': p.id, text: L.title })),
        h('p', { class: 'card__text', text: L.text }),
        roleEl(L), statsEl(L),
        h('ul', { class: 'card__tags' }, p.tags.map(tag => h('li', { text: tag }))),
        h('p', { class: 'card__links' }, linkEls(p))));
  }

  // prototipos sin capturas: una lista plegada al final de la sección, no tarjetas que diluyan la rejilla
  function lab(items) {
    if (!items.length) return null;
    return h('details', { class: 'lab' },
      h('summary', {}, h('span', { class: 'lab__title', text: t('lab.title') }),
        h('span', { class: 'lab__n', text: `${items.length} ${t('lab.note')}` })),
      h('ul', { class: 'lab__list' }, items.map(p => {
        const L = p[lang];
        return h('li', { class: 'lab__item' },
          h('p', { class: 'card__meta' }, h('span', { text: p.year }), h('span', { class: 'card__status', text: L.status })),
          h('h3', { class: 'lab__name' }, h('button', { type: 'button', class: 'card__open', 'data-open': p.id, text: L.title })),
          h('p', { class: 'lab__text', text: L.text }),
          h('ul', { class: 'card__tags' }, p.tags.map(tag => h('li', { text: tag }))));
      })));
  }

  // ── experiencia: línea de tiempo breve ──
  const tx = v => (v && typeof v === 'object' ? v[lang] : v);
  function experience() {
    return EXPERIENCE.map(e => h('li', { class: 'exp__item' },
      h('p', { class: 'exp__when', text: tx(e.when) || '' }),
      h('div', {},
        h('h3', { class: 'exp__role' }, e[lang].role, h('span', { class: 'exp__org', text: ` · ${tx(e.org)}` })),
        h('p', { class: 'exp__text', text: e[lang].text }))));
  }

  // ── habilidades: lista técnica y fortalezas ──
  function skillsSection() {
    const S = SKILLS[lang];
    const list = h('ul', { class: 'skills__list' }, S.list.map(item => h('li', { text: item })));
    const strengths = h('ul', { class: 'skills__strengths-list' }, S.strengths.items.map(item => h('li', { text: item })));
    return { list, strengths };
  }

  // ── bloque de IA local: por qué, qué se despliega y cómo se usa ──
  function flow(f) {
    const L = f[lang];
    const pipe = h('ol', { class: 'pipe', 'aria-label': L.title },
      L.steps.map(([k, v, out], i) => h('li', { class: 'pipe__node', style: `--i:${i}` },
        h('span', { class: 'pipe__k', text: k }),
        h('span', { class: 'pipe__v', text: v }),
        out ? h('span', { class: 'pipe__out', text: out }) : null)));
    const proof = L.proof ? h('p', { class: 'flow__proof' }, h('b', { text: L.proof[0] }), h('span', { text: L.proof[1] })) : null;
    return h('article', { class: 'flow' },
      h('div', { class: 'flow__head' },
        h('div', {}, h('h4', { class: 'flow__title', text: L.title }), h('p', { class: 'flow__text', text: L.text })),
        proof),
      h('div', { class: 'pipe__scroll' }, pipe));
  }

  function aiBlock(p) {
    const A = AI_BLOCK[lang];
    return h('section', { class: 'pillar ai wrap', id: p.id, style: `--c:${p.color}`, 'aria-labelledby': `h-${p.id}` },
      h('header', { class: 'pillar__head' },
        h('h2', { class: 'section__title', id: `h-${p.id}`, text: p[lang].name }),
        h('p', { class: 'ai__lead', text: A.lead })),
      h('span', { class: 'thread thread--wide', 'aria-hidden': 'true' }),
      h('div', { class: 'ai__why' }, A.why.map(([k, v]) => h('div', {}, h('h3', { text: k }), h('p', { text: v })))),
      h('h3', { class: 'ai__sub', text: A.flowsTitle }),
      h('div', { class: 'ai__flows' }, AI_BLOCK.flows.map(flow)),
      h('h3', { class: 'ai__sub', text: A.stackTitle }),
      h('dl', { class: 'ai__stack' }, AI_BLOCK.stack.map(s => h('div', {},
        h('dt', { text: s[lang] }),
        h('dd', {}, h('ul', {}, s.items.map(i => h('li', { text: i }))))))),
      h('p', { class: 'ai__hw', text: A.hw }));
  }

  // ── Scroll Reveal (definido antes de render para usarlo dentro) ──
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  function render() {
    try {
      document.documentElement.lang = lang;
      document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
      document.querySelectorAll('[data-lang]').forEach(el => el.classList.toggle('on', el.dataset.lang === lang));

      // hilos (leyenda que también sirve de índice)
      const threadsList = $('.threads__list');
      threadsList.replaceChildren(...PILLARS.map(p => {
        const label = p.custom
          ? `${AI_BLOCK.flows.length} ${t('threads.flows')}`
          : `${PROJECTS.filter(x => x.pillar === p.id).length} ${t('threads.projects')}`;
        return h('li', { style: `--c:${p.color}` },
          h('a', { href: '#' + p.id },
            h('span', { class: 'thread', 'aria-hidden': 'true' }),
            h('span', { class: 'threads__name', text: p[lang].name }),
            h('span', { class: 'threads__n', text: label })));
      }));

      // secciones por pilar
      $('.pillars').replaceChildren(...PILLARS.map(p => p.custom ? aiBlock(p) :
        h('section', { class: 'pillar wrap', id: p.id, style: `--c:${p.color}`, 'aria-labelledby': `h-${p.id}` },
          h('header', { class: 'pillar__head' },
            h('h2', { class: 'section__title', id: `h-${p.id}`, text: p[lang].name }),
            h('p', { class: 'pillar__blurb', text: p[lang].blurb })),
          h('span', { class: 'thread thread--wide', 'aria-hidden': 'true' }),
          h('div', { class: 'grid' }, PROJECTS.filter(x => x.pillar === p.id && !x.lab)
            .sort((a, b) => hasCover(b) - hasCover(a))
            .map(card)),
          lab(PROJECTS.filter(x => x.pillar === p.id && x.lab)))));

      $('.exp__list').replaceChildren(...experience());

      // habilidades
      const { list: skillsList, strengths } = skillsSection();
      $('.skills__list').replaceChildren(...skillsList.children);
      $('.skills__strengths-list').replaceChildren(...strengths.children);

      // CV
      document.querySelectorAll('[data-cv]').forEach(a => { a.hidden = !CV; if (CV) a.href = CV; });

      // contacto
      $('.foot__links').replaceChildren(
        ...(CV ? [h('li', {}, h('a', { href: CV, download: '', class: 'is-cv', text: t('hero.cv') + ' ↓' }))] : []),
        ...CONTACT.filter(c => c.href).map(c => c.href.startsWith('mailto:')
          ? h('li', {}, h('a', { href: c.href, text: c.href.slice(7) }))
          : h('li', {}, h('a', { href: c.href, target: '_blank', rel: 'noopener me', text: c.label + ' ↗' }))));

      setTimeout(drawCovers, 0);
      watchVideos();
      watchSwaps();
      document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
    } catch (err) {
      console.error('Render error:', err);
    }
  }

  // ── vídeos: los bucles solo cargan y corren a la vista ──
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const e of entries) {
      const v = e.target;
      const box = v.closest('.card__media--swap');
      if (box) box.dataset.visible = e.isIntersecting ? '1' : '';
      if (e.isIntersecting) {
        if (!v.src) v.src = v.dataset.src;
        if (box && box.classList.contains('is-still')) {
          if (!v.error) swapReplay(box);
        } else v.play().catch(() => {});
      } else v.pause();
    }
  }, { threshold: 0.35 }) : null;

  function watchVideos() {
    if (reducedMotion || !io) return;
    document.querySelectorAll('video[data-src]').forEach(v => { v.muted = true; io.observe(v); });
  }

  // portada alterna (vídeo → captura → vídeo…): al terminar el vídeo se muestra la imagen
  // y unos segundos después vuelve a empezar.
  function swapReplay(box) {
    const v = box.querySelector('video');
    if (!v || v.error) return;
    box.classList.remove('is-still');
    v.currentTime = 0;
    v.play().catch(() => {});
  }

  function watchSwaps() {
    document.querySelectorAll('.card__media--swap').forEach(box => {
      const v = box.querySelector('video');
      if (!v) return;
      const still = () => box.classList.add('is-still');
      v.addEventListener('ended', () => {
        still();
        clearTimeout(box._swapTimer);
        box._swapTimer = setTimeout(() => {
          if (box.dataset.visible === '1') swapReplay(box);
        }, 4200);
      });
      v.addEventListener('error', still);
      if (reducedMotion) still();
    });
  }

  // ── ficha del trabajo: visor grande con capturas y vídeos ──
  const detail = $('.detail');
  const stage = $('.detail__stage');
  let cur = null;

  function openDetail(id, at = 0) {
    const p = PROJECTS.find(x => x.id === id);
    if (!p) return;
    const L = p[lang];
    cur = { p, items: gallery(p), i: 0 };
    detail.style.setProperty('--c', PILLARS.find(x => x.id === p.pillar).color);
    $('.detail__title').textContent = L.title;
    const thumbs = $('.detail__thumbs');
    thumbs.hidden = cur.items.length < 2;
    thumbs.replaceChildren(...cur.items.map((it, i) =>
      h('button', { type: 'button', class: `detail__thumb${it.video ? ' is-video' : ''}`, 'data-i': i,
                    'aria-label': `${i + 1} / ${cur.items.length}` },
        it.poster || it.img ? h('img', { src: it.video ? it.poster : it.img.replace('.1920x1080.', '.600x338.'), alt: '', loading: 'lazy' }) : null)));
    $('.detail__body').replaceChildren(...[
      h('p', { class: 'card__meta' }, h('span', { text: p.year }), h('span', { class: 'card__status', text: L.status })),
      h('p', { class: 'detail__text', text: L.text }),
      roleEl(L), statsEl(L),
      h('ul', { class: 'card__tags' }, p.tags.map(tag => h('li', { text: tag }))),
      h('p', { class: 'card__links' }, linkEls(p).filter(el => !el.classList.contains('card__watch')))].filter(Boolean));
    detail.showModal();
    show(at);
  }

  function show(i) {
    const { p, items } = cur;
    const n = items.length;
    const old = stage.querySelector('video');
    if (old) old.pause();
    if (!n) {
      const cv = h('canvas', { class: 'card__cover', 'aria-hidden': 'true' });
      stage.replaceChildren(cv, h('p', { class: 'card__stamp', text: p[lang].status }));
      Telar.cover(cv, p.id, PILLAR_COLORS[p.pillar]);
      return;
    }
    cur.i = (i + n) % n;
    const it = items[cur.i];
    const el = it.video
      ? h('video', { src: it.video, poster: it.poster, controls: '', playsinline: '', preload: 'metadata' })
      : h('img', { src: it.img, alt: `${p[lang].title} · ${cur.i + 1} / ${n}` });
    const nav = n > 1 ? [
      h('button', { type: 'button', class: 'detail__nav detail__nav--prev', 'data-step': -1, 'aria-label': t('detail.prev'), text: '‹' }),
      h('button', { type: 'button', class: 'detail__nav detail__nav--next', 'data-step': 1, 'aria-label': t('detail.next'), text: '›' }),
      h('p', { class: 'detail__count', text: `${cur.i + 1} / ${n}` })] : [];
    stage.replaceChildren(el, ...nav);
    if (it.video) el.play().catch(() => {});
    document.querySelectorAll('.detail__thumb').forEach((b, k) => b.setAttribute('aria-current', k === cur.i));
    const on = document.querySelector('.detail__thumb[aria-current="true"]');
    if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]');
    if (o) { openDetail(o.dataset.open, +(o.dataset.at || 0)); return; }
    const c = e.target.closest('.card[data-id]');
    if (c && !e.target.closest('a, button')) openDetail(c.dataset.id);
  });
  detail.addEventListener('click', e => {
    if (e.target === detail) return closeDetailSmooth();
    const s = e.target.closest('[data-step]');
    if (s) return show(cur.i + +s.dataset.step);
    const th = e.target.closest('[data-i]');
    if (th) show(+th.dataset.i);
  });
  detail.addEventListener('keydown', e => {
    if (!cur || e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowRight') show(cur.i + 1);
    if (e.key === 'ArrowLeft') show(cur.i - 1);
  });
  function closeDetailSmooth() {
    if (!detail || !detail.open) return;
    detail.classList.add('is-closing');
    setTimeout(() => {
      detail.close();
      detail.classList.remove('is-closing');
    }, 200);
  }

  detail.addEventListener('close', () => {
    if (detail.open) return;
    const v = stage.querySelector('video');
    if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
    stage.replaceChildren();
    cur = null;
  });
  $('.detail__close').addEventListener('click', closeDetailSmooth);

  function drawCovers() {
    document.querySelectorAll('canvas[data-cover]').forEach(cv =>
      Telar.cover(cv, cv.dataset.cover, PILLAR_COLORS[cv.dataset.pillar]));
  }
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(drawCovers, 200); });

  $('.lang').addEventListener('click', () => {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('lang', lang); } catch (e) {}
    MatrixHero.setLang(lang);
    render();
  });

  // ── matriz de datos del hero ──
  let streamId = Math.floor(Math.random() * 1e8);
  const showStreamId = () => { $('.seed__n').textContent = streamId; };
  const matrixCanvas = $('.matrix-hero');
  MatrixHero.init(matrixCanvas, lang);
  $('.seed__btn').addEventListener('click', () => {
    streamId = Math.floor(Math.random() * 1e8);
    showStreamId();
    MatrixHero.reboot();
  });

  render();
  showStreamId();
  Telar.mark($('.nav__mark'), streamId);

  // ── Hero terminal: reloj en vivo y decodificación del nombre ──
  const heroClock = document.getElementById('hero-clock');
  const tickClock = () => {
    if (heroClock) heroClock.textContent = new Date().toTimeString().slice(0, 8);
  };
  tickClock();
  setInterval(tickClock, 1000);

  function decodeHeroName() {
    if (reducedMotion) return;
    const glyphs = '01ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&/*+-<>';
    document.querySelectorAll('.hero__name-line').forEach((el, idx) => {
      const target = el.dataset.text || el.textContent;
      const frames = 24;
      let f = 0;
      setTimeout(() => {
        const id = setInterval(() => {
          f++;
          const solved = Math.floor((f / frames) * target.length);
          el.textContent = target.replace(/./g, (ch, i) =>
            i < solved || ch === ' ' ? ch : glyphs[Math.floor(Math.random() * glyphs.length)]);
          if (f >= frames) { clearInterval(id); el.textContent = target; }
        }, 34);
      }, idx * 220);
    });
  }
  decodeHeroName();

  // ── Títulos de sección: se decodifican al entrar en pantalla ──
  if (!reducedMotion) {
    const glyphs = '01ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&/*+-<>';
    const titleIO = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        titleIO.unobserve(el);
        const target = el.textContent.trim();
        if (!target) return;
        const frames = 16;
        let f = 0;
        const id = setInterval(() => {
          f++;
          const solved = Math.floor((f / frames) * target.length);
          el.textContent = target.replace(/./g, (ch, i) =>
            i < solved || ch === ' ' ? ch : glyphs[Math.floor(Math.random() * glyphs.length)]);
          if (f >= frames) { clearInterval(id); el.textContent = target; }
        }, 30);
      });
    }, { threshold: .45 });
    document.querySelectorAll('.section__title, .foot__title').forEach(el => titleIO.observe(el));
  }

  // ── Typewriter ──
  let typewriterIdx = 0, typewriterChar = 0, typewriterDir = 1, typewriterTimer = 0;
  const typewriterEl = document.createElement('span');
  typewriterEl.className = 'typewriter';
  const typewriterCursor = document.createElement('span');
  typewriterCursor.className = 'typewriter__cursor';
  typewriterCursor.textContent = '_';
  let currentPhrase = '';

  function typewriterLoop() {
    const phrases = (UI[lang] && UI[lang]['hero.typewriter']) || [];
    if (!phrases.length) return;
    const phrase = phrases[typewriterIdx];
    const now = performance.now();
    if (now - typewriterTimer < (typewriterDir === 1 ? 60 : 30)) {
      requestAnimationFrame(typewriterLoop);
      return;
    }
    typewriterTimer = now;
    if (typewriterDir === 1) {
      currentPhrase = phrase.slice(0, typewriterChar + 1);
      typewriterChar++;
      if (typewriterChar >= phrase.length) { typewriterDir = -1; typewriterTimer = now + 1200; }
    } else {
      currentPhrase = phrase.slice(0, typewriterChar - 1);
      typewriterChar--;
      if (typewriterChar <= 0) { typewriterDir = 1; typewriterIdx = (typewriterIdx + 1) % phrases.length; }
    }
    typewriterEl.textContent = currentPhrase;
    typewriterEl.appendChild(typewriterCursor);
    requestAnimationFrame(typewriterLoop);
  }

  const heroRoleEl = document.querySelector('.hero__role');
  if (heroRoleEl) {
    heroRoleEl.style.display = 'flex';
    heroRoleEl.style.alignItems = 'center';
    heroRoleEl.style.gap = '6px';
    heroRoleEl.insertAdjacentElement('afterend', typewriterEl);
  }
  requestAnimationFrame(typewriterLoop);

  // ── Pills de habilidades → resaltar proyectos ──
  const skillEls = document.querySelectorAll('.skills__list li, .skills__strengths-list li');
  const projectCards = document.querySelectorAll('.card[data-id]');

  function highlightProjects(skillText) {
    const skillLower = skillText.toLowerCase();
    projectCards.forEach(card => {
      const tags = Array.from(card.querySelectorAll('.card__tags li')).map(li => li.textContent.toLowerCase());
      const match = tags.some(tag => skillLower.includes(tag) || tag.includes(skillLower));
      card.style.opacity = match || skillText === '' ? '1' : '0.35';
      card.style.filter = match ? 'none' : 'grayscale(0.6)';
      card.style.transition = 'all 0.3s ease';
    });
  }

  skillEls.forEach(el => {
    el.addEventListener('mouseenter', () => {
      const tooltip = document.createElement('div');
      tooltip.className = 'skill-tooltip';
      tooltip.textContent = el.textContent;
      el.appendChild(tooltip);
      requestAnimationFrame(() => { tooltip.style.opacity = '1'; });
      highlightProjects(el.textContent);
    });
    el.addEventListener('mouseleave', () => {
      const tooltip = el.querySelector('.skill-tooltip');
      if (tooltip) tooltip.remove();
      projectCards.forEach(card => { card.style.opacity = '1'; card.style.filter = 'none'; });
    });
  });

  // ── Nodos de metodología interactivos ──
  const pipeNodes = document.querySelectorAll('.pipe__node');
  pipeNodes.forEach(node => {
    node.addEventListener('mouseenter', () => {
      node.style.borderColor = '#00FF41';
      node.style.boxShadow = '0 0 16px rgba(0, 255, 65, 0.6)';
      node.style.background = 'rgba(0, 255, 65, 0.2)';
    });
    node.addEventListener('mouseleave', () => {
      node.style.borderColor = '';
      node.style.boxShadow = '';
      node.style.background = '';
    });
  });

  // ── Riel izquierdo: puntero de scroll en regla SVG ───────────────────
  const railPointer = document.getElementById('rail-pointer');
  const railLeftCounter = document.getElementById('rail-left-counter');
  const railLeftSection = document.getElementById('rail-left-section');
  const railRightSection = document.getElementById('rail-right-section');
  const navProgress = document.querySelector('.nav__progress i');

  const SECTION_LABELS = {
    juegos: 'JUEGOS', web: 'WEB', software: 'SOFTWARE', trabajos: 'PROJECTS',
    habilidades: 'SKILLS', experiencia: 'EXPERIENCE', metodo: 'METHOD'
  };

  function updateRailSection() {
    const probe = (window.scrollY || document.documentElement.scrollTop) + window.innerHeight * 0.35;
    let id = '';
    document.querySelectorAll('main section[id]').forEach(sec => {
      const top = sec.getBoundingClientRect().top + window.scrollY;
      if (top <= probe) id = sec.id;
    });
    const label = SECTION_LABELS[id] || (id ? id.toUpperCase() : 'HERO');
    if (railLeftSection) railLeftSection.textContent = label;
    if (railRightSection) railRightSection.textContent = label;
  }

  function updateRailPointer() {
    if (!railPointer || !railLeftCounter) return;

    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? scrollTop / scrollHeight : 0;

    // La regla va de y=180 (0%) a y=700 (100%) dentro del viewBox
    const rulerTop = 180;
    const rulerBottom = 700;
    const pointerY = rulerTop + (rulerBottom - rulerTop) * progress;
    railPointer.setAttribute('cy', String(Math.max(rulerTop, Math.min(rulerBottom, pointerY))));

    // Contador dinámico LOC // XX%
    const locPercent = Math.round(progress * 100);
    railLeftCounter.textContent = `LOC // ${locPercent.toString().padStart(3, '0')}%`;
    if (navProgress) navProgress.style.transform = `scaleX(${progress})`;
    updateRailSection();
  }

  window.addEventListener('scroll', updateRailPointer, { passive: true });
  updateRailPointer();

  // telemetría viva en el riel derecho
  const railStatusDetail = document.getElementById('rail-right-status-detail');
  if (railStatusDetail && !reducedMotion) {
    const states = ['NOMINAL', 'STABLE', 'LOCKED', 'SYNCED'];
    setInterval(() => {
      if (railStatusDetail.textContent.includes('CORRUPTED')) return;
      railStatusDetail.textContent = `SIGNAL ${states[Math.floor(Math.random() * states.length)]} · ${8 + Math.floor(Math.random() * 34)}ms`;
    }, 3400);
  }

  // ── Riel derecho: easter egg del Pug en el radar ─────────────────────
  const pugFace = document.getElementById('hud-pug');
  const staticOverlay = document.getElementById('static-overlay');
  const radarGroup = document.getElementById('radar-group');
  const statusText = document.getElementById('rail-right-status');
  const statusDetail = document.getElementById('rail-right-status-detail');
  const scanlineBar = document.querySelector('.scanline-bar');

  let pugTimeoutId = null;
  let pugVisible = false;

  function schedulePug() {
    if (pugTimeoutId) clearTimeout(pugTimeoutId);
    const delay = 8000 + Math.random() * 7000; // 8 a 15 segundos
    pugTimeoutId = setTimeout(() => {
      showPug();
    }, delay);
  }

  function showPug() {
    if (!pugFace || !staticOverlay || !radarGroup || !statusText) return;
    pugVisible = true;

    // Aparecer cara del pug
    pugFace.style.opacity = '1';
    pugFace.style.transform = 'scale(1)';

    // Estática e interferencia
    staticOverlay.style.opacity = '0.35';
    radarGroup.classList.add('static-interference');
    document.querySelector('.hud-rail--right').classList.add('static-interference');

    // Cambiar estado
    if (statusText) {
      statusText.textContent = 'STATUS // ANOMALOUS_UNIT';
      statusText.classList.add('hud-rail__status-text');
    }
    if (statusDetail) statusDetail.textContent = 'SIGNAL CORRUPTED';

    // Línea de escaneo
    if (scanlineBar) {
      scanlineBar.classList.add('active');
      setTimeout(() => scanlineBar.classList.remove('active'), 500);
    }

    // Desaparecer tras 3 segundos
    setTimeout(() => {
      pugFace.style.opacity = '0';
      pugFace.style.transform = 'scale(1)';
      staticOverlay.style.opacity = '0';
      radarGroup.classList.remove('static-interference');
      document.querySelector('.hud-rail--right').classList.remove('static-interference');
      if (statusText) {
        statusText.textContent = 'STATUS // SECURE';
      }
      if (statusDetail) statusDetail.textContent = 'SIGNAL NOMINAL';
      pugVisible = false;

      // Programar siguiente aparición
      schedulePug();
    }, 3000);
  }

  // Iniciar el ciclo del pug
  schedulePug();

  // ── HUD rails: ocultar en Hero, mostrar al hacer scroll ──
  const hero = document.querySelector('.hero');
  const hudRails = document.querySelectorAll('.hud-rail');
  let railsWereActive = false;

  if (hero && hudRails.length) {
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const isVisible = !entry.isIntersecting;
        hudRails.forEach(rail => {
          if (isVisible) {
            rail.classList.add('is-active');
          } else {
            rail.classList.remove('is-active');
          }
        });
        // Reiniciar ciclo del pug cuando los rieles aparecen
        if (isVisible && !railsWereActive) {
          railsWereActive = true;
          if (typeof schedulePug === 'function') {
            setTimeout(() => schedulePug(), 1500);
          }
        }
        if (!isVisible) railsWereActive = false;
      });
    }, { threshold: 0.1 });
    heroObserver.observe(hero);
  }
})();
