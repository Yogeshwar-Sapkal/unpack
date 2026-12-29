'use strict';
// All sound is generated here with Web Audio; there are no sound files.
const Sound = (() => {
  let ctx, master, timer, step = 0, muted = false;
  const note = n => 261.63 * 2 ** (n / 12);
  // A slow lullaby-like loop; null is a rest.
  const MELODY = [4, null, 7, null, 9, 7, 4, null, 2, null, 4, null, 0, null, null, null,
                  4, null, 7, null, 12, 9, 7, null, 9, 7, 4, 2, 0, null, null, null];

  function tone(freq, { at = 0, len = 0.25, vol = 0.12, type = 'sine', to } = {}) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + len + 0.05);
  }

  function music() {
    const n = MELODY[step++ % MELODY.length];
    if (n !== null) tone(note(n), { len: 1.4, vol: 0.035 });
  }

  return {
    // Browsers only allow sound after a touch or click.
    start() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 1;
        master.connect(ctx.destination);
        timer = setInterval(() => { if (ctx.state === 'running') music(); }, 420);
      }
      if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
    },
    pause() { if (ctx) ctx.suspend(); },
    setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 1; },
    unbox()  { tone(180, { len: 0.18, vol: 0.16, type: 'triangle', to: 90 }); tone(note(16), { at: 0.1 }); },
    lift()   { tone(note(12), { len: 0.12, vol: 0.07, to: note(19) }); },
    drop()   { tone(150, { len: 0.14, vol: 0.2, type: 'triangle', to: 70 }); },
    settle() { tone(note(16), { len: 0.4 }); tone(note(19), { at: 0.09, len: 0.5 }); },
    goodnight() { [12, 16, 19, 24, 19, 16, 12].forEach((n, i) => tone(note(n), { at: i * 0.32, len: 1.2, vol: 0.1 })); },
  };
})();
