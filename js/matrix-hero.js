/**
 * MatrixHero — Lluvia de datos estilo hacker para el Hero
 * Módulo independiente. NO toca Telar.cover ni Telar.mark de loom.js.
 */
(function () {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Paleta ──
  const C_BG = '#050805';
  const C_HEAD = '#00FF41';
  const C_TRAIL_1 = '#008F11';
  const C_TRAIL_2 = '#003B00';
  const C_CYAN = '#4EB9DA';
  const C_GLITCH = ['#E8366E', '#4EB9DA', '#FFFFFF'];
  const CORRUPT_CHARS = '01#%@*&$';

  // ── Textos de error (bilingüe) ──
  const TEXTS = {
    es: {
      overload: 'SOBRECARGA DEL SISTEMA // CORRUPCIÓN DE DATOS CRÍTICA',
      rebooting: 'REINICIANDO SISTEMA...'
    },
    en: {
      overload: 'SYSTEM OVERLOAD // CRITICAL_DATA_CORRUPTION',
      rebooting: 'REBOOTING SYSTEM...'
    }
  };

  let canvas, ctx, width, height, animationId;
  let columns = [];
  let mouse = { x: -1000, y: -1000 };
  let isPressed = false;
  let pressStart = 0;
  let pressProgress = 0;
  let state = 'normal'; // normal | error | rebooting
  let errorStart = 0;
  let rebootStart = 0;
  let collapseHandler = null;
  const ERROR_DURATION = 800;
  const REBOOT_DURATION = 3000;
  const PRESS_THRESHOLD = 1600;
  let lang = 'en';

  // ── Parallax ──
  let parallaxX = 0, parallaxY = 0, targetParallaxX = 0, targetParallaxY = 0;
  const LERP = 0.08;

  function rand(min, max) { return Math.random() * (max - min) + min; }
  function chance(p) { return Math.random() < p; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function createColumn() {
    const len = 5 + Math.random() * 25;
    return {
      x: Math.random() * width,
      y: rand(-height, 0),
      speed: 2 + Math.random() * 6,
      length: len,
      chars: Array.from({ length: Math.floor(len) }, () => ({
        c: Math.random() < 0.5 ? '0' : '1',
        y: 0
      })),
      headColor: C_HEAD,
      trailColor: C_TRAIL_1
    };
  }

  function initColumns() {
    columns = [];
    const colCount = Math.floor((width / (reduced ? 24 : 16)) * 3);
    for (let i = 0; i < colCount; i++) columns.push(createColumn());
  }

  function resizeCanvas() {
    if (!canvas) return;
    const parent = canvas.parentElement;
    const rect = parent.getBoundingClientRect();
    const cw = Math.floor(rect.width);
    const ch = Math.floor(rect.height);
    width = canvas.width = cw;
    height = canvas.height = ch;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    initColumns();
  }

  function drawChar(x, y, char, color, alpha = 1, offsetX = 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.font = reduced ? '13px Martian Mono, monospace' : '16px Martian Mono, monospace';
    ctx.fillText(char, x + offsetX, y);
    ctx.restore();
  }

  function getIntensity(dist, radius) {
    if (dist >= radius || radius <= 0) return 0;
    return Math.max(0, 1 - dist / radius);
  }

  function drawNormal() {
    // Estela de desvanecimiento
    ctx.fillStyle = 'rgba(5, 8, 5, 0.08)';
    ctx.fillRect(0, 0, width, height);

    // Progreso de presión mantenida
    if (isPressed && state === 'normal') {
      const elapsed = performance.now() - pressStart;
      pressProgress = Math.min(elapsed / PRESS_THRESHOLD, 1);
      if (pressProgress >= 1) triggerCollapse();
    }

    const radius = reduced ? 0 : (isPressed ? 150 + pressProgress * 250 : 110);

    // Desplazamiento parallax aplicado a la lluvia
    const offsetX = parallaxX * 0.35;
    const offsetY = parallaxY * 0.35;

    for (const col of columns) {
      if (!reduced && state === 'normal' && !isPressed) {
        col.y += col.speed;
        if (col.y > height + 40) {
          col.y = rand(-height, -20);
          col.speed = 2 + Math.random() * 6;
          col.length = 5 + Math.random() * 25;
          col.chars = Array.from({ length: Math.floor(col.length) }, () => ({
            c: Math.random() < 0.5 ? '0' : '1',
            y: 0
          }));
        }
      }

      const cx = col.x;
      const baseY = col.y;
      const dx = cx - mouse.x;
      const dy = baseY - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const intensity = getIntensity(dist, radius);

      for (let i = 0; i < col.chars.length; i++) {
        const cy = baseY + i * 18;
        if (cy < -25 || cy > height + 25) continue;

        let char = col.chars[i].c;
        let color = i === 0 ? C_HEAD : (i === 1 ? C_TRAIL_1 : C_TRAIL_2);
        let alpha = 1 - i / col.chars.length;
        let offsetX = 0;

        if (intensity > 0 && !reduced && state === 'normal') {
          const g = intensity * (isPressed ? pressProgress : 0.5);
          if (chance(g * 0.35)) {
            char = CORRUPT_CHARS[Math.floor(Math.random() * CORRUPT_CHARS.length)];
            color = C_GLITCH[Math.floor(Math.random() * C_GLITCH.length)];
          }
          if (chance(g * 0.5)) {
            offsetX = (Math.random() - 0.5) * 10 * g;
          }
          alpha *= (1 - g * 0.4);
        }

        if (!reduced && chance(0.004)) color = C_CYAN;

        drawChar(cx + offsetX, cy + offsetY, char, color, alpha, offsetX);
      }

      const headY = baseY;
      if (headY > -15 && headY < height + 15) {
        let headColor = C_HEAD;
        let headAlpha = 1;
        let headOffset = 0;
        if (intensity > 0 && !reduced && state === 'normal') {
          const g = intensity * (isPressed ? pressProgress : 0.5);
          if (chance(g * 0.45)) headColor = C_GLITCH[Math.floor(Math.random() * C_GLITCH.length)];
          headOffset = (Math.random() - 0.5) * 12 * g;
          headAlpha = 1 - g * 0.5;
        }
        drawChar(cx + offsetX, headY + offsetY, col.chars[0] ? col.chars[0].c : '1', headColor, headAlpha, headOffset);
      }
    }

    // Líneas de tearing al mantener presionado
    if (isPressed && pressProgress > 0.5 && !reduced && state === 'normal') {
      ctx.strokeStyle = 'rgba(232, 54, 110, 0.25)';
      ctx.lineWidth = 1;
      const tears = Math.floor(pressProgress * 4) + 1;
      for (let i = 0; i < tears; i++) {
        const ty = Math.random() * height;
        ctx.beginPath();
        ctx.moveTo(0, ty);
        ctx.lineTo(width, ty);
        ctx.stroke();
      }
    }
  }

  function drawStaticReduced() {
    ctx.fillStyle = C_BG;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = C_HEAD;
    ctx.font = '13px Martian Mono, monospace';
    for (let y = 20; y < height; y += 22) {
      for (let x = 12; x < width; x += 20) {
        ctx.fillText(Math.random() < 0.5 ? '0' : '1', x, y);
      }
    }
  }

  function drawError() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    const shake = Math.sin(performance.now() / 25) * 5;
    const text = (TEXTS[lang] && TEXTS[lang].overload) || TEXTS.en.overload;

    ctx.save();
    ctx.translate(width / 2 + shake, height / 2 - 25);
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px Martian Mono, monospace';
    ctx.fillStyle = '#FF3333';
    ctx.globalAlpha = 0.8 + Math.sin(performance.now() / 45) * 0.2;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function drawReboot() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    const elapsed = performance.now() - rebootStart;
    const progress = Math.min(elapsed / REBOOT_DURATION, 1);
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.16;
    const thickness = 6;

    const blink = Math.sin(performance.now() / 100) > 0;
    if (blink) {
      ctx.fillStyle = C_HEAD;
      ctx.font = 'bold 17px Martian Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText((TEXTS[lang] && TEXTS[lang].rebooting) || TEXTS.en.rebooting, cx, cy - 45);
    }

    ctx.fillStyle = C_CYAN;
    ctx.font = 'bold 30px Martian Mono, monospace';
    ctx.fillText(Math.round(progress * 100) + '%', cx, cy - 10);

    ctx.beginPath();
    ctx.arc(cx, cy + 20, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(0, 255, 65, 0.12)';
    ctx.lineWidth = thickness;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy + 20, radius, -Math.PI / 2, -Math.PI / 2 + progress * 2 * Math.PI);
    ctx.strokeStyle = C_HEAD;
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';
    ctx.stroke();

    if (progress >= 1) {
      const flash = Math.sin(performance.now() / 20) > 0 ? 1 : 0.4;
      ctx.strokeStyle = `rgba(0, 255, 65, ${flash})`;
      ctx.beginPath();
      ctx.arc(cx, cy + 20, radius + 4, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }

  function hideOverlay() {
    const panel = document.querySelector('.hero__panel');
    const seed = document.querySelector('.seed');
    if (panel) panel.classList.add('hero-hidden');
    if (seed) seed.classList.add('hero-hidden');
  }

  function showOverlay() {
    const panel = document.querySelector('.hero__panel');
    const seed = document.querySelector('.seed');
    if (panel) panel.classList.remove('hero-hidden');
    if (seed) seed.classList.remove('hero-hidden');
  }

  function triggerCollapse() {
    if (typeof collapseHandler === 'function') {
      isPressed = false;
      pressProgress = 0;
      collapseHandler();
      return;
    }
    state = 'error';
    errorStart = performance.now();
    hideOverlay();
    setTimeout(() => {
      state = 'rebooting';
      rebootStart = performance.now();
      setTimeout(() => {
        state = 'normal';
        pressProgress = 0;
        isPressed = false;
        initColumns();
        showOverlay();
      }, REBOOT_DURATION);
    }, ERROR_DURATION);
  }

  function loop() {
    if (state === 'normal') {
      if (reduced) drawStaticReduced();
      else drawNormal();
    } else if (state === 'error') {
      drawError();
    } else if (state === 'rebooting') {
      drawReboot();
    }
    animationId = requestAnimationFrame(loop);
  }

  function startPress(e) {
    if (state !== 'normal') return;
    const target = e && e.target;
    if (target && target.closest) {
      if (target.closest('a, button, input, textarea, select, .term__bar, .win, .taskbar, .curtain, .desktop, .hud-rail')) return;
      const hero = document.querySelector('.hero');
      if (hero && !hero.contains(target)) return;
    }
    isPressed = true;
    pressStart = performance.now();
    pressProgress = 0;
  }

  function endPress() {
    if (!isPressed) return;
    isPressed = false;
    pressProgress = 0;
  }

  // ── API pública ──
  window.MatrixHero = {
    init(canvasEl, currentLang) {
      canvas = canvasEl;
      lang = currentLang || 'en';
      ctx = canvas.getContext('2d', { alpha: false });
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);

      const ro = new ResizeObserver(() => resizeCanvas());
      ro.observe(canvas.parentElement);

      canvas.addEventListener('mousemove', e => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      });
      window.addEventListener('mousedown', startPress);
      window.addEventListener('mouseup', endPress);
      canvas.addEventListener('mouseleave', endPress);

      canvas.addEventListener('touchmove', e => {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const t = e.touches[0];
        mouse.x = t.clientX - rect.left;
        mouse.y = t.clientY - rect.top;
      }, { passive: false });
      canvas.addEventListener('touchstart', e => {
        e.preventDefault();
        startPress(e);
      }, { passive: false });
      window.addEventListener('touchend', endPress);

      cancelAnimationFrame(animationId);
      loop();

      // Parallax del hero: listener de movimiento del cursor
      const hero = document.querySelector('.hero');
      if (hero) {
        hero.addEventListener('mousemove', e => {
          if (reduced) return;
          const rect = hero.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          targetParallaxX = x * 14;
          targetParallaxY = y * 14;
        });
      }
    },
    setLang(newLang) {
      lang = newLang || 'en';
    },
    setCollapseHandler(fn) {
      collapseHandler = typeof fn === 'function' ? fn : null;
    },
    reboot() {
      state = 'normal';
      pressProgress = 0;
      isPressed = false;
      initColumns();
    },
    destroy() {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousedown', startPress);
      window.removeEventListener('mouseup', endPress);
      window.removeEventListener('touchend', endPress);
    }
  };

  // ── Bucle de parallax (lerp) ──
  function parallaxLoop() {
    parallaxX = lerp(parallaxX, targetParallaxX, LERP);
    parallaxY = lerp(parallaxY, targetParallaxY, LERP);
    // El panel del hero ahora es arrastrable: su transform lo controla main.js.
    requestAnimationFrame(parallaxLoop);
  }
  parallaxLoop();
})();
