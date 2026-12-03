/**
 * SFX — efectos de sonido sintetizados con Web Audio.
 * Sin archivos externos: blips, clicks, glitch, arranque BIOS, ladrido, etc.
 */
window.SFX = (function () {
  let ctx = null;
  let master = null;
  let enabled = true;
  try { enabled = localStorage.getItem('sfx') !== 'off'; } catch (e) {}

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
      master = ctx.createGain();
      master.gain.value = .42;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur = .08, type = 'square', vol = .05, slideTo = null, delay = 0) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo != null) o.frequency.exponentialRampToValueAtTime(Math.max(24, slideTo), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + .006);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g).connect(master);
    o.start(t0);
    o.stop(t0 + dur + .03);
  }

  function noise(dur = .18, vol = .05, freq = 1200, delay = 0) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = .8;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    src.connect(f).connect(g).connect(master);
    src.start(t0);
  }

  // ── sonido continuo del clic mantenido ──
  let pressOsc = null, pressGain = null, pressNoise = null, pressNoiseGain = null;

  function pressStart() {
    const c = ensure();
    if (!c) return;
    pressStop();
    pressOsc = c.createOscillator();
    pressGain = c.createGain();
    pressOsc.type = 'sawtooth';
    pressOsc.frequency.value = 55;
    pressGain.gain.value = .0001;
    pressOsc.connect(pressGain).connect(master);
    pressOsc.start();

    const len = Math.floor(c.sampleRate * 1.5);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    pressNoise = c.createBufferSource();
    pressNoise.buffer = buf;
    pressNoise.loop = true;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 850;
    f.Q.value = .7;
    pressNoiseGain = c.createGain();
    pressNoiseGain.gain.value = .0001;
    pressNoise.connect(f).connect(pressNoiseGain).connect(master);
    pressNoise.start();
  }

  function pressLevel(p) {
    if (!ctx || !pressOsc || !pressGain) return;
    const t = ctx.currentTime;
    pressOsc.frequency.setTargetAtTime(55 + p * 260, t, .05);
    pressGain.gain.setTargetAtTime(.008 + p * .05, t, .06);
    if (pressNoiseGain) pressNoiseGain.gain.setTargetAtTime(.004 + p * .03, t, .06);
  }

  function pressStop() {
    if (pressOsc) { try { pressOsc.stop(); } catch (e) {} pressOsc.disconnect(); pressOsc = null; }
    if (pressGain) { pressGain.disconnect(); pressGain = null; }
    if (pressNoise) { try { pressNoise.stop(); } catch (e) {} pressNoise.disconnect(); pressNoise = null; }
    if (pressNoiseGain) { pressNoiseGain.disconnect(); pressNoiseGain = null; }
  }

  const api = {
    init() { ensure(); },

    click() { tone(1180, .035, 'square', .035); },
    hover() { tone(1720, .02, 'sine', .015); },

    open() {
      tone(380, .10, 'square', .05, 880);
      noise(.06, .015, 1600);
    },
    close() {
      tone(760, .10, 'square', .045, 220);
    },
    minimize() {
      tone(620, .08, 'triangle', .04, 260);
    },
    restore() {
      tone(320, .08, 'triangle', .04, 720);
    },

    ping() {
      tone(940, .26, 'sine', .055, 420);
      noise(.1, .012, 1200);
    },

    bark() {
      tone(190, .07, 'sawtooth', .1, 95, 0);
      tone(145, .09, 'square', .07, 72, .075);
      noise(.05, .03, 520, 0);
    },

    transition() {
      noise(.45, .045, 700);
      tone(130, .5, 'sawtooth', .025, 55);
    },

    glitch(level = .6) {
      const v = .02 + Math.max(0, Math.min(1, level)) * .06;
      noise(.12 + level * .18, v, 800 + Math.random() * 1600);
      const n = 2 + Math.floor(level * 4);
      for (let i = 0; i < n; i++) {
        tone(220 + Math.random() * 1800, .03, 'square', v * .45, null, Math.random() * .12);
      }
    },

    alarm(duration = 1.3) {
      const c = ensure();
      if (!c) return;
      const t0 = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'square';
      const step = .15;
      for (let t = 0; t < duration; t += step) {
        o.frequency.setValueAtTime(Math.floor(t / step) % 2 === 0 ? 760 : 1040, t0 + t);
      }
      g.gain.setValueAtTime(.0001, t0);
      g.gain.linearRampToValueAtTime(.028, t0 + .03);
      g.gain.setValueAtTime(.028, t0 + Math.max(.1, duration - .08));
      g.gain.exponentialRampToValueAtTime(.0001, t0 + duration);
      o.connect(g).connect(master);
      o.start(t0);
      o.stop(t0 + duration + .05);
    },

    hack() {
      const n = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        tone(500 + Math.random() * 2200, .02 + Math.random() * .03, 'square', .018 + Math.random() * .02, null, i * .04);
      }
      noise(.07, .018, 1500 + Math.random() * 1400);
    },

    warn() {
      tone(240, .14, 'sawtooth', .03, 170);
      tone(240, .14, 'sawtooth', .03, 170, .18);
    },

    secure() {
      tone(660, .08, 'square', .04);
      tone(990, .12, 'square', .04, null, .1);
    },

    boot() {
      tone(1000, .12, 'square', .05);
      tone(1480, .09, 'square', .035, null, .14);
    },
    tick() { tone(2100, .016, 'square', .012); },
    ready() {
      tone(880, .09, 'square', .045);
      tone(1320, .12, 'square', .04, null, .12);
    },

    pressStart, pressLevel, pressStop,

    toggle() {
      enabled = !enabled;
      try { localStorage.setItem('sfx', enabled ? 'on' : 'off'); } catch (e) {}
      if (!enabled) pressStop();
      else ensure();
      return enabled;
    },
    isOn() { return enabled; }
  };

  return api;
})();
