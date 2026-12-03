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
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  function applyI18n() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-lang]').forEach(el => el.classList.toggle('on', el.dataset.lang === lang));
  }

  // ── Scroll Reveal (hero) ──
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  // ── Hero: ventana arrastrable ──
  function setupDrag() {
    const panel = $('.hero__panel');
    const bar = $('.term__bar');
    if (!panel || !bar) return;
    let dx = 0, dy = 0, baseLeft = 0, baseTop = 0;

    bar.title = lang === 'es' ? 'Arrastra para mover la ventana' : 'Drag to move this window';

    bar.addEventListener('pointerdown', e => {
      if (e.target.closest('a, button')) return;
      e.preventDefault();
      const startX = e.clientX, startY = e.clientY;
      const startDx = dx, startDy = dy;
      const r = panel.getBoundingClientRect();
      baseLeft = r.left - dx;
      baseTop = r.top - dy;
      const minX = 12 - baseLeft;
      const maxX = innerWidth - 12 - (baseLeft + r.width);
      const minY = 72 - baseTop;
      const maxY = innerHeight - 12 - (baseTop + r.height);
      panel.classList.add('is-dragging');
      try { bar.setPointerCapture?.(e.pointerId); } catch (err) {}

      const clamp = (v, lo, hi) => (hi < lo ? lo : Math.min(Math.max(v, lo), hi));

      const move = ev => {
        dx = clamp(startDx + ev.clientX - startX, minX, maxX);
        dy = clamp(startDy + ev.clientY - startY, minY, maxY);
        panel.style.transform = `translate(${dx}px, ${dy}px)`;
      };
      const up = () => {
        panel.classList.remove('is-dragging');
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    });

    addEventListener('resize', () => {
      dx = 0; dy = 0;
      panel.style.transform = '';
    });
  }

  // ── Hero: reloj, decodificación y typewriter ──
  function setupHeroText() {
    const heroClock = document.getElementById('hero-clock');
    const tickClock = () => {
      if (heroClock) heroClock.textContent = new Date().toTimeString().slice(0, 8);
    };
    tickClock();
    setInterval(tickClock, 1000);

    if (!reducedMotion) {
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

    // Typewriter de frases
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
  }

  // ── Rieles HUD ──
  const railPointer = document.getElementById('rail-pointer');
  const railLeftCounter = document.getElementById('rail-left-counter');
  const railLeftSection = document.getElementById('rail-left-section');
  const railRightSection = document.getElementById('rail-right-section');
  const navProgress = document.querySelector('.nav__progress i');
  const taskbar = document.querySelector('.taskbar');
  const SECTION_LABELS = { escritorio: 'DESKTOP' };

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
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? scrollTop / scrollHeight : 0;

    if (railPointer && railLeftCounter) {
      const rulerTop = 180, rulerBottom = 700;
      const pointerY = rulerTop + (rulerBottom - rulerTop) * progress;
      railPointer.setAttribute('cy', String(Math.max(rulerTop, Math.min(rulerBottom, pointerY))));
      railLeftCounter.textContent = `LOC // ${Math.round(progress * 100).toString().padStart(3, '0')}%`;
    }
    if (navProgress) navProgress.style.transform = `scaleX(${progress})`;
    updateRailSection();
  }

  // ── Cortina matrix ─────────────────────────────────────────────────
  const curtain = $('.curtain');
  const curtainText = $('#curtain-text');
  const curtainRain = curtain ? Desktop.rain($('.curtain__rain')) : null;
  let transitioning = false;
  let armed = true;

  function lockScroll(on) {
    document.documentElement.classList.toggle('is-locked', on);
    if (on) {
      const sbw = window.innerWidth - document.documentElement.clientWidth;
      if (sbw > 0) document.body.style.paddingRight = sbw + 'px';
    } else {
      document.body.style.paddingRight = '';
    }
  }

  function transitionTo(target, label, after) {    if (transitioning) return;
    if (!curtain || reducedMotion) {
      window.scrollTo(0, target);
      if (after) after();
      return;
    }
    transitioning = true;
    if (window.SFX) SFX.transition();
    if (curtainText) curtainText.textContent = label;
    curtain.classList.remove('is-open');
    curtain.classList.add('is-active');
    lockScroll(true);
    if (curtainRain) curtainRain.start();
    document.documentElement.style.scrollBehavior = 'auto';

    setTimeout(() => {
      window.scrollTo({ top: target, behavior: 'instant' });
      curtain.classList.add('is-open');
      setTimeout(() => {
        curtain.classList.remove('is-active', 'is-open');
        lockScroll(false);
        document.documentElement.style.scrollBehavior = '';
        if (curtainRain) curtainRain.stop();
        transitioning = false;
        if (after) after();
      }, 780);
    }, 1250);
  }

  function setupTransition() {
    const desk = $('#escritorio');
    if (!desk) return;

    const onScroll = () => {
      updateRailPointer();
      if (taskbar) taskbar.classList.toggle('is-on', window.scrollY > desk.offsetTop - window.innerHeight * 0.2);

      const y = window.scrollY;
      if (!transitioning && armed && y > desk.offsetTop * 0.45 && y < desk.offsetTop + 220) {
        armed = false;
        transitionTo(desk.offsetTop, t('curtain.desktop'));
      }
      if (y < desk.offsetTop * 0.35) armed = true;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // arranca la transición en cuanto el usuario intenta bajar desde el hero
    const startDown = () => {
      if (!armed || transitioning) return;
      armed = false;
      transitionTo(desk.offsetTop, t('curtain.desktop'));
    };
    window.addEventListener('wheel', e => { if (e.deltaY > 0) startDown(); }, { passive: true });
    let touchStartY = 0;
    window.addEventListener('touchstart', e => { touchStartY = e.touches[0] ? e.touches[0].clientY : 0; }, { passive: true });
    window.addEventListener('touchmove', e => {
      if (!e.touches[0]) return;
      if (touchStartY - e.touches[0].clientY > 36) startDown();
    }, { passive: true });
    window.addEventListener('keydown', e => {
      if (scrollY < desk.offsetTop && ['PageDown', 'ArrowDown', 'End'].includes(e.key)) startDown();
    });

    document.addEventListener('click', e => {
      if (e.target.closest('.skip')) return;
      const a = e.target.closest('a[href="#escritorio"], a[href="#contacto"]');
      if (!a) return;
      e.preventDefault();
      const already = Math.abs(window.scrollY - desk.offsetTop) < 24;
      const toContact = () => {
        const w = $('#contacto');
        if (!w) return;
        Desktop.closeAll();
        const r = w.getBoundingClientRect();
        if (r.top < 64 || r.bottom > window.innerHeight) w.scrollIntoView({ behavior: 'smooth', block: 'center' });
        w.classList.add('is-ping');
        setTimeout(() => w.classList.remove('is-ping'), 1200);
      };
      if (already) { if (a.getAttribute('href') === '#contacto') toContact(); return; }
      transitionTo(desk.offsetTop, t('curtain.desktop'), () => {
        if (a.getAttribute('href') === '#contacto') toContact();
      });
    });

    if (taskbar) {
      taskbar.addEventListener('click', e => {
        const b = e.target.closest('[data-action]');
        if (!b) return;
        if (b.dataset.action === 'home') {
          armed = true;
          transitionTo(0, t('curtain.hero'));
        } else if (b.dataset.action === 'projects') {
          Desktop.closeAll();
          $('#desktop-icons')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (b.dataset.action === 'contact') {
          Desktop.closeAll();
          const w = $('#contacto');
          const r = w && w.getBoundingClientRect();
          if (w && (r.top < 64 || r.bottom > window.innerHeight)) w.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (w) {
            w.classList.add('is-ping');
            setTimeout(() => w.classList.remove('is-ping'), 1200);
          }
        }
      });
    }
  }

  // ── Seed / flujo ──
  let streamId = Math.floor(Math.random() * 1e8);
  const showStreamId = () => { const el = $('.seed__n'); if (el) el.textContent = streamId; };

  // ── Pug easter egg en el radar ──
  function setupPug() {
    const pugFace = document.getElementById('hud-pug');
    const staticOverlay = document.getElementById('static-overlay');
    const radarGroup = document.getElementById('radar-group');
    const statusText = document.getElementById('rail-right-status');
    const statusDetail = document.getElementById('rail-right-status-detail');
    const scanlineBar = document.querySelector('.scanline-bar');
    const rightRail = document.querySelector('.hud-rail--right');
    let pugTimeoutId = null;

    function schedulePug() {
      if (pugTimeoutId) clearTimeout(pugTimeoutId);
      pugTimeoutId = setTimeout(showPug, 8000 + Math.random() * 7000);
    }

    function showPug() {
      if (!pugFace || !staticOverlay || !radarGroup || !statusText) return;
      if (window.SFX) SFX.warn();
      pugFace.style.opacity = '1';
      pugFace.style.transform = 'scale(1)';
      staticOverlay.style.opacity = '0.35';
      radarGroup.classList.add('static-interference');
      if (rightRail) rightRail.classList.add('static-interference');
      statusText.textContent = 'STATUS // ANOMALOUS_UNIT';
      if (statusDetail) statusDetail.textContent = 'SIGNAL CORRUPTED';
      if (scanlineBar) {
        scanlineBar.classList.add('active');
        setTimeout(() => scanlineBar.classList.remove('active'), 500);
      }
      setTimeout(() => {
        pugFace.style.opacity = '0';
        pugFace.style.transform = 'scale(1)';
        staticOverlay.style.opacity = '0';
        radarGroup.classList.remove('static-interference');
        if (rightRail) rightRail.classList.remove('static-interference');
        statusText.textContent = 'STATUS // SECURE';
        if (statusDetail) statusDetail.textContent = 'SIGNAL NOMINAL';
        schedulePug();
      }, 3000);
    }

    schedulePug();

    const railStatusDetail = document.getElementById('rail-right-status-detail');
    if (railStatusDetail && !reducedMotion) {
      const states = ['NOMINAL', 'STABLE', 'LOCKED', 'SYNCED'];
      setInterval(() => {
        if (railStatusDetail.textContent.includes('CORRUPTED')) return;
        railStatusDetail.textContent = `SIGNAL ${states[Math.floor(Math.random() * states.length)]} · ${8 + Math.floor(Math.random() * 34)}ms`;
      }, 3400);
    }
  }

  // ── Rieles: mostrar al salir del hero y reiniciar telemetría ──
  function setupRails() {
    const hero = document.querySelector('.hero');
    const rails = document.querySelectorAll('.hud-rail');
    if (!hero || !rails.length) return;
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const active = !entry.isIntersecting;
        rails.forEach(rail => rail.classList.toggle('is-active', active));
      });
    }, { threshold: 0.1 });
    heroObserver.observe(hero);
  }

  // ── Rieles interactivos: radar/Pug y matriz binaria ──
  function setupRailFX() {
    const wrap = document.querySelector('.hud-radar-wrap');
    const bubble = document.getElementById('hud-bubble');
    const pug = document.getElementById('hud-pug');
    const petCount = document.getElementById('rail-pet-count');
    const rightRail = document.querySelector('.hud-rail--right');
    const leftRail = document.querySelector('.hud-rail--left');
    const hex = document.getElementById('hex-matrix');
    let pets = 0;
    let bubbleTimer = 0;
    let pugHideTimer = 0;

    const poke = () => {
      if (!wrap || !bubble) return;
      if (window.SFX) SFX.bark();
      pets++;
      if (petCount) petCount.textContent = `PET // ${String(pets).padStart(2, '0')}`;
      bubble.textContent = t('pug.woof');
      bubble.classList.add('is-on');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => bubble.classList.remove('is-on'), 1400);
      if (pug) {
        pug.style.setProperty('--px', (Math.random() * 12 - 6).toFixed(1) + 'px');
        pug.style.setProperty('--py', (Math.random() * 10 - 5).toFixed(1) + 'px');
        pug.classList.remove('is-poked');
        void pug.getBoundingClientRect();
        pug.classList.add('is-poked');
        setTimeout(() => pug.classList.remove('is-poked'), 750);
        pug.style.opacity = '1';
        clearTimeout(pugHideTimer);
        pugHideTimer = setTimeout(() => { pug.style.opacity = '0'; }, 2600);
      }
      if (rightRail) {
        rightRail.classList.add('static-interference');
        setTimeout(() => rightRail.classList.remove('static-interference'), 340);
      }
      if (leftRail) {
        leftRail.classList.add('is-ping');
        setTimeout(() => leftRail.classList.remove('is-ping'), 400);
      }
    };

    const ping = (x, y) => {
      if (!wrap) return;
      const ring = document.createElement('span');
      ring.className = 'radar-ping';
      ring.style.left = x + 'px';
      ring.style.top = y + 'px';
      wrap.append(ring);
      setTimeout(() => ring.remove(), 950);
    };

    if (wrap) {
      wrap.addEventListener('click', e => {
        const r = wrap.getBoundingClientRect();
        if (window.SFX) SFX.ping();
        ping(e.clientX - r.left, e.clientY - r.top);
        poke();
      });
      wrap.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          ping(80, 80);
          poke();
        }
      });
    }

    if (hex) {
      const scramble = () => {
        if (window.SFX) SFX.glitch(.35);
        hex.querySelectorAll('text').forEach(tx => {
          const c = tx.textContent;
          if (c === '0' || c === '1') tx.textContent = Math.random() < 0.5 ? '0' : '1';
        });
        hex.classList.remove('is-poked');
        void hex.getBoundingClientRect();
        hex.classList.add('is-poked');
        setTimeout(() => hex.classList.remove('is-poked'), 650);
      };
      hex.addEventListener('click', scramble);
      hex.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); scramble(); }
      });
      hex.setAttribute('title', lang === 'es' ? 'Recompilar matriz' : 'Recompile matrix');
    }
  }

  // ── Glitch progresivo / glitch suave del escritorio ──
  let pressFxStop = () => {};
  const SCRAMBLE_GLYPHS = '01#%&$@*ABCDEF';

  function scrambleText(el, frames = 4) {
    if (!el || el.dataset.scrambling) return;
    const target = el.dataset.text || el.textContent;
    if (!target) return;
    el.dataset.scrambling = '1';
    let n = 0;
    const id = setInterval(() => {
      n++;
      el.textContent = target.replace(/./g, ch =>
        ch === ' ' ? ' ' : (Math.random() < .55 ? SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)] : ch));
      if (n >= frames) {
        clearInterval(id);
        el.textContent = target;
        delete el.dataset.scrambling;
      }
    }, 35);
  }

  const DESK_SELECTORS = '.desktop__label, .icon-group__title, .icon__name, .icon__meta, .widget__name, .widget__alias, .widget__text, .widget__sub, .widget__tags li, .widget__list li, .widget__links a, .widget__foot span';

  function scrambleDesktop(frames = 9) {
    document.querySelectorAll(DESK_SELECTORS).forEach(el => scrambleText(el, frames));
  }

  let softCount = 0;

  function rewriteDesktop() {
    const els = [...document.querySelectorAll(DESK_SELECTORS)]
      .filter(el => el.textContent.trim() && !el.dataset.scrambling);
    if (!els.length) return;

    const desk = document.querySelector('.desktop');
    if (desk) desk.classList.add('is-rewriting');
    if (window.SFX) { SFX.glitch(.5); SFX.hack(); }
    const typing = setInterval(() => { if (window.SFX) SFX.tick(); }, 110);

    let remaining = els.length;
    els.forEach(el => {
      const text = el.dataset.text || el.textContent;
      el.dataset.scrambling = '1';
      el.textContent = '';
      el.classList.add('is-rewriting');

      const delay = 120 + Math.random() * 900;
      const per = Math.max(1, Math.ceil(text.length / 80));
      const step = 14 + Math.random() * 12;
      setTimeout(() => {
        let pos = 0;
        const id = setInterval(() => {
          pos += per;
          el.textContent = text.slice(0, pos);
          if (pos >= text.length) {
            clearInterval(id);
            el.textContent = text;
            el.classList.remove('is-rewriting');
            delete el.dataset.scrambling;
            if (--remaining <= 0) {
              clearInterval(typing);
              if (desk) desk.classList.remove('is-rewriting');
            }
          }
        }, step);
      }, delay);
    });
  }

  const heroPressing = () => !!document.querySelector('.hero.is-pressing');

  function softGlitch() {
    const desk = document.querySelector('.desktop');
    const fx = document.querySelector('.preglitch');
    const sys = document.querySelector('.sysfx');
    if (!desk || !fx || transitioning) return;
    if (sys && sys.classList.contains('is-on')) return;
    if (heroPressing() || desk.classList.contains('is-pressing')) return;
    const r = desk.getBoundingClientRect();
    if (r.bottom < 80 || r.top > window.innerHeight) return;
    if (desk.classList.contains('is-rewriting')) return;

    softCount++;
    fx.style.setProperty('--p', '.38');
    fx.classList.remove('is-pulse');
    void fx.offsetWidth;
    fx.classList.add('is-on', 'is-pulse');
    desk.classList.add('is-glitching');
    if (softCount % 3 === 0) rewriteDesktop();
    else scrambleDesktop(20);
    if (window.SFX) { SFX.glitch(.4); SFX.hack(); }

    setTimeout(() => {
      if (heroPressing() || desk.classList.contains('is-pressing')) return;
      fx.classList.remove('is-on', 'is-pulse');
      fx.style.removeProperty('--p');
      desk.classList.remove('is-glitching');
    }, 900);
  }

  function setupProgressiveGlitch() {
    const hero = document.querySelector('.hero');
    const desk = document.querySelector('.desktop');
    const fx = document.querySelector('.preglitch');
    if (!hero || !fx) return;

    const THRESHOLD = 1600;
    let active = false;
    let raf = 0;
    let started = 0;
    let stepDone = -1;

    function pulse() {
      fx.classList.remove('is-pulse');
      void fx.offsetWidth;
      fx.classList.add('is-pulse');
      setTimeout(() => fx.classList.remove('is-pulse'), 140);
      if (window.SFX) SFX.tick();
      if (reducedMotion) return;
      document.querySelectorAll('.hero__name-line').forEach(el => scrambleText(el, 4));
      scrambleText(document.querySelector('.term__cmd b'), 4);
      scrambleText(document.querySelector('.hero__role'), 4);
      if (desk && desk.getBoundingClientRect().top < window.innerHeight) scrambleDesktop(6);
    }

    function stop() {
      if (!active) return;
      active = false;
      cancelAnimationFrame(raf);
      hero.classList.remove('is-pressing');
      if (desk) { desk.classList.remove('is-pressing'); desk.style.removeProperty('--p'); }
      fx.classList.remove('is-on', 'is-pulse');
      hero.style.removeProperty('--p');
      fx.style.removeProperty('--p');
      if (window.SFX) SFX.pressStop();
    }

    function start() {
      if (active) return;
      const sys = document.querySelector('.sysfx');
      if (sys && sys.classList.contains('is-on')) return;
      active = true;
      started = performance.now();
      stepDone = -1;
      hero.style.setProperty('--p', '0');
      fx.style.setProperty('--p', '0');
      fx.classList.add('is-on');
      hero.classList.add('is-pressing');
      if (desk) { desk.classList.add('is-pressing'); desk.style.setProperty('--p', '0'); }
      if (window.SFX) SFX.pressStart();

      const loop = now => {
        if (!active) return;
        const p = Math.min(1, (now - started) / THRESHOLD);
        hero.style.setProperty('--p', p.toFixed(3));
        fx.style.setProperty('--p', p.toFixed(3));
        if (desk) desk.style.setProperty('--p', p.toFixed(3));
        if (window.SFX) SFX.pressLevel(p);
        const step = Math.floor(p * 8);
        if (step > stepDone && step > 0) {
          stepDone = step;
          pulse();
        }
        if (p >= 1) { stop(); return; }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    const canStart = e => {
      if (e.button && e.button !== 0) return false;
      if (e.target.closest('a, button, input, textarea, select, .term__bar, .hud-rail, .win, .taskbar, .icon, .widget')) return false;
      return true;
    };
    hero.addEventListener('pointerdown', e => { if (canStart(e)) start(); });
    if (desk) desk.addEventListener('pointerdown', e => { if (canStart(e)) start(); });
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    window.addEventListener('blur', stop);
    pressFxStop = stop;
  }

  function setupDesktopRefresh() {
    const desk = document.querySelector('.desktop');
    if (!desk) return;
    let timer = 0;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const r = desk.getBoundingClientRect();
        const visible = !document.hidden && r.bottom > 80 && r.top < window.innerHeight;
        if (visible) softGlitch();
        schedule();
      }, 5000 + Math.random() * 5000);
    };
    const start = () => {
      if (timer) return;
      schedule();
    };
    const stop = () => {
      clearTimeout(timer);
      timer = 0;
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) start(); else stop(); });
      }, { threshold: .25 }).observe(desk);
    } else {
      start();
    }
  }

  // ── Glitch de pantalla completa + defensa + reinicio del sistema ──
  function runSystemGlitch() {
    const fx = document.querySelector('.sysfx');
    const log = document.getElementById('sysfx-log');
    if (!fx || fx.classList.contains('is-on')) return;
    pressFxStop();

    fx.classList.add('is-on');
    if (window.SFX) { SFX.glitch(1); SFX.alarm(1.4); }
    document.documentElement.classList.add('is-locked');
    if (curtainRain) curtainRain.stop();

    const err = fx.querySelector('.sysfx__err span');
    const sub = document.getElementById('sysfx-sub');
    const ticker = document.getElementById('sysfx-ticker');
    const grid = document.getElementById('sysfx-grid');

    const ips = ['45.13.202.9', '91.204.17.33', '10.0.0.7', '185.220.101.4', '172.16.9.12', '203.0.113.42'];
    const acts = ['BLOCK', 'DROP', 'TRACE', 'QUARANTINE', 'NULL ROUTE', 'SANITIZE', 'REJECT'];
    const states = ['OK', 'OK', 'OK', 'RETRY', 'LOCKED'];
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const hex = n => Array.from({ length: n }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join(' ');
    const line = () => {
      const r = Math.random();
      if (r < .30) return `[${String(Math.floor(Math.random() * 900) + 100)}] ${pick(acts)} ${pick(ips)} :: ${pick(states)}`;
      if (r < .50) return `MEM ${hex(4)}  ${hex(4)}  ${hex(2)}`;
      if (r < .68) return `PORT ${String(Math.floor(Math.random() * 65535)).padStart(5, '0')} // ${pick(['DROP', 'FILTER', 'OPEN', 'SCAN'])}`;
      if (r < .84) return `PROC ${String(Math.floor(Math.random() * 999)).padStart(3, '0')} ${pick(['KILLED', 'QUARANTINED', 'TRACED'])}`;
      return `ICMP ${pick(ips)} TTL ${String(Math.floor(Math.random() * 64)).padStart(2, '0')} LOSS ${Math.floor(Math.random() * 30)}%`;
    };

    const cols = [];
    if (grid) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const nCols = Math.max(1, Math.min(7, Math.round(vw / 330)));
      const fontSize = vw <= 640 ? 8 : 9.5;
      const rows = Math.max(18, Math.ceil((vh * 0.88) / (fontSize * 1.45)));
      grid.style.gridTemplateColumns = `repeat(${nCols}, 1fr)`;
      grid.replaceChildren();
      for (let c = 0; c < nCols; c++) {
        const col = document.createElement('div');
        for (let i = 0; i < rows; i++) {
          const s = document.createElement('span');
          s.textContent = line();
          col.append(s);
        }
        grid.append(col);
        cols.push(col);
      }
    }

    let threats = 0;
    let packets = 0;
    let beat = 0;
    const tick = setInterval(() => {
      beat++;
      threats += 1 + Math.floor(Math.random() * 7);
      packets += 3 + Math.floor(Math.random() * 18);
      cols.forEach(col => {
        const spans = col.children;
        for (let k = 0; k < 3; k++) {
          const s = spans[Math.floor(Math.random() * spans.length)];
          s.textContent = line();
          s.className = Math.random() < .18 ? 'warn' : (Math.random() < .10 ? 'hot' : '');
        }
      });
      if (ticker) ticker.textContent = `THREATS BLOCKED ${String(threats).padStart(6, '0')} // PACKETS ${String(packets).padStart(6, '0')} // FIREWALL ACTIVE`;
      if (sub) sub.textContent = Math.random() < .5
        ? 'INTRUSION DETECTED // COUNTERMEASURES ACTIVE'
        : 'DEFENDING SYSTEM // TRACING SOURCE';
      if (err && Math.random() < .55) err.textContent = '// 0x' + Math.random().toString(16).slice(2, 10).toUpperCase();
      if (window.SFX && beat % 6 === 0) SFX.hack();
    }, reducedMotion ? 160 : 40);

    const sysLines = [
      'TAMARINGO BIOS v4.1.0',
      'COPYRIGHT (C) 1984-2026 TAMARINGO SYSTEMS',
      '----------------------------------------',
      'CPU: MATRIX CORE i9 @ 4.77 MHz',
      'MEMORY TEST: 640K ............... OK',
      'EXTENDED MEMORY: 16384K ......... OK',
      'VIDEO: CRT-80x25 GREEN .......... OK',
      'AUDIO: PC SPEAKER 1-BIT ......... OK',
      'NET: MATRIX-LINK 10BASE-T ....... OK',
      'DISK 0: TAMARINGO_HDD 512MB ..... OK',
      'DISK 1: PROJECTS.IMG 8192MB ..... OK',
      'IRQ 0: TIMER ................... OK',
      'IRQ 1: KEYBOARD ................ OK',
      'IRQ 14: IDE0 ................... OK',
      'ROM CHECKSUM ................... OK',
      'MOUNT /home/tamaringo ........... OK',
      'FILESYSTEM CHECK ................ OK',
      'LOADING KERNEL matrix.sys ....... OK',
      'DECOMPRESS assets.tar.gz ........ OK',
      'STARTING DESKTOP SERVICE ........ OK',
      'RESTORING SESSION ............... OK'
    ];

    const treeLines = [
      'tamaringo@portfolio:~$ tree -L 3 ~/portfolio',
      '/home/tamaringo/portfolio',
      '├── index.html',
      '├── .nojekyll',
      '├── css/',
      '│   └── style.css',
      '├── js/',
      '│   ├── main.js',
      '│   ├── desktop.js',
      '│   ├── data.js',
      '│   ├── loom.js',
      '│   ├── matrix-hero.js',
      '│   └── sfx.js',
      '├── img/',
      '│   ├── favicon.svg',
      '│   ├── protocolo-alfa.png',
      '│   ├── yoru-gameplay.png',
      '│   └── yoru-menu.png',
      '└── video/',
      '    └── protocolo-alfa.mp4',
      '',
      '4 directories, 14 files'
    ];

    const tree = document.getElementById('sysfx-tree');
    const bootstat = document.getElementById('sysfx-bootstat');

    setTimeout(() => {
      clearInterval(tick);
      fx.classList.add('is-boot');
      if (log) log.textContent = '';
      if (tree) tree.textContent = '';
      if (window.SFX) { SFX.secure(); SFX.boot(); }

      let printed = 0;
      const print = (el, text) => {
        if (!el) return;
        const s = document.createElement('span');
        s.textContent = text;
        el.append(s);
        printed++;
        if (printed % 2 === 0 && window.SFX) SFX.tick();
      };

      sysLines.forEach((line, i) => setTimeout(() => print(log, line), 160 + i * 80));
      treeLines.forEach((line, i) => setTimeout(() => print(tree, line), 300 + i * 55));
      setTimeout(() => { if (bootstat) bootstat.textContent = 'MOUNTING ~/portfolio // FILESYSTEM OK'; }, 800);
      setTimeout(() => { if (bootstat) bootstat.textContent = 'KERNEL LOADED // STARTING DESKTOP'; }, 1600);

      const total = Math.max(160 + sysLines.length * 80, 300 + treeLines.length * 55) + 700;
      setTimeout(() => {
        if (bootstat) bootstat.textContent = 'SESSION RESTORED // BIOS CHECKSUM OK';
        if (window.SFX) SFX.ready();
      }, total);
      setTimeout(() => { window.location.reload(); }, total + 700);
    }, 1500);
  }

  // ── Sonido: gestos, clics y toggle ──
  function setupSound() {
    document.addEventListener('pointerdown', () => { if (window.SFX) SFX.init(); }, { once: true });
    document.addEventListener('click', e => {
      const el = e.target.closest('a, button, [data-action]');
      if (!el) return;
      if (el.closest('.snd, .icon, .win__close, .win__min, .taskbar__win, .hud-radar-wrap')) return;
      if (window.SFX) SFX.click();
    });
    document.querySelectorAll('.nav__links a').forEach(a =>
      a.addEventListener('pointerenter', () => { if (window.SFX) SFX.hover(); }));

    const sndBtn = $('.snd');
    if (sndBtn) {
      const sync = () => {
        const on = window.SFX ? SFX.isOn() : false;
        sndBtn.textContent = on ? 'SND//ON' : 'SND//OFF';
        sndBtn.classList.toggle('is-off', !on);
      };
      sync();
      sndBtn.addEventListener('click', () => {
        if (!window.SFX) return;
        const on = SFX.toggle();
        sync();
        if (on) SFX.click();
      });
    }
  }

  // ── Arranque ──
  applyI18n();
  if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
  MatrixHero.init($('.matrix-hero'), lang);
  MatrixHero.setCollapseHandler(runSystemGlitch);
  Desktop.init(lang);
  Desktop.render(lang);
  setupRails();
  setupDrag();
  setupHeroText();
  setupPug();
  setupRailFX();
  setupProgressiveGlitch();
  setupDesktopRefresh();
  setupTransition();
  setupSound();

  showStreamId();
  const seedBtn = $('.seed__btn');
  if (seedBtn) {
    seedBtn.addEventListener('click', () => {
      streamId = Math.floor(Math.random() * 1e8);
      showStreamId();
      MatrixHero.reboot();
    });
  }

  const navMark = $('.nav__mark');
  if (navMark) Telar.mark(navMark, streamId);

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ── cambio de idioma ──
  const langBtn = $('.lang');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      lang = lang === 'es' ? 'en' : 'es';
      try { localStorage.setItem('lang', lang); } catch (e) {}
      MatrixHero.setLang(lang);
      applyI18n();
      Desktop.render(lang);
      const bar = $('.term__bar');
      if (bar) bar.title = lang === 'es' ? 'Arrastra para mover la ventana' : 'Drag to move this window';
      const hex = document.getElementById('hex-matrix');
      if (hex) hex.setAttribute('title', lang === 'es' ? 'Recompilar matriz' : 'Recompile matrix');
      updateRailPointer();
    });
  }
})();
