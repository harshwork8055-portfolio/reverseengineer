// Zero-file Web Audio API sound synthesis engine
let audioCtx = null;

function getCtx() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  return audioCtx;
}

function unlockAudio() {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  // Silent 1-sample buffer unlock for Safari/Chrome
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore
  }
}

function triggerClickBuffer(ctx) {
  const len = Math.floor(ctx.sampleRate * 0.018);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1800;

  const gain = ctx.createGain();
  gain.gain.value = 0.22;

  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
}

export function playClick() {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().then(() => {
      if (ctx.state === 'running') triggerClickBuffer(ctx);
    }).catch(() => {});
    return;
  }
  triggerClickBuffer(ctx);
}

export function playChime(freqStart = 587.33, freqEnd = 880) {
  const ctx = getCtx();
  if (!ctx) return;
  const play = () => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  };
  if (ctx.state === 'suspended') {
    ctx.resume().then(() => {
      if (ctx.state === 'running') play();
    }).catch(() => {});
    return;
  }
  play();
}

export function initGlobalSounds() {
  getCtx();
  const events = ['pointerdown', 'keydown', 'touchstart', 'click'];
  const onFirstGesture = () => {
    unlockAudio();
    if (audioCtx && audioCtx.state === 'running') {
      events.forEach((ev) => document.removeEventListener(ev, onFirstGesture, true));
    }
  };
  events.forEach((ev) => document.addEventListener(ev, onFirstGesture, { capture: true, passive: true }));

  document.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) playClick();
  });
}
