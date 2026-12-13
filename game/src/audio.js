// Synthesised sound: no audio files. A lazy WebAudio context, created on
// the first user gesture, plays short brass-and-steam effects and a soft
// rail-clack loop under combat. Everything degrades silently if the
// browser refuses audio.

let ctx = null;
let clackTimer = null;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.1, delay = 0, low = 400) {
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = low;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  unlock() { ensure(); },
  card() { tone(660, 0.09, 'triangle', 0.08, 880); noise(0.06, 0.04, 0, 2400); },
  hit() { noise(0.14, 0.16, 0, 900); tone(140, 0.16, 'square', 0.07, 70); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.09, 110); noise(0.12, 0.1, 0, 700); },
  block() { tone(392, 0.14, 'triangle', 0.1); tone(587, 0.18, 'triangle', 0.08, null, 0.05); },
  steam() { noise(0.35, 0.09, 0, 3200); },
  coin() { tone(1318, 0.1, 'sine', 0.09); tone(1760, 0.16, 'sine', 0.08, null, 0.07); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'sine', 0.07, null, i * 0.09)); },
  whistle() { tone(740, 0.5, 'sine', 0.09, 988); tone(1108, 0.5, 'sine', 0.06, 1318); },
  death() { tone(330, 0.5, 'triangle', 0.11, 55); noise(0.4, 0.12, 0, 500); },
  victory() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.13)); },
  defeat() { [392, 370, 349, 262].forEach((f, i) => tone(f, 0.42, 'triangle', 0.1, null, i * 0.2)); },
  turn() { noise(0.08, 0.07, 0, 1400); tone(494, 0.1, 'triangle', 0.06); },
};

// The rails under everything: two soft clacks, a breath, repeat.
export function startRailLoop() {
  if (clackTimer || !ensure()) return;
  const clack = () => { noise(0.05, 0.028, 0, 1100); noise(0.05, 0.024, 0.16, 900); };
  clack();
  clackTimer = setInterval(clack, 1450);
}
export function stopRailLoop() {
  if (clackTimer) { clearInterval(clackTimer); clackTimer = null; }
}
