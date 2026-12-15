// sound-webaudio.js — one job: tiny synthesized feedback, no audio files.
// A coin-bright arpeggio for a plant, a paper stamp thud for a decoy,
// a low century-bell when he plants another. Created on first gesture.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + at);
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

// Paper-stamp thud: filtered noise burst under the low square tone.
function thud() {
  const ac = ensureContext();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * 0.16);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(0.32, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.18);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

// Street ambience after the first gesture: soft filtered noise (crowd +
// tram hum) with a distant bell now and then. Kept very quiet.
let ambienceStarted = false;
export function startAmbience() {
  if (ambienceStarted) return;
  const ac = ensureContext();
  if (!ac) return;
  ambienceStarted = true;
  const len = ac.sampleRate * 2;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = last * 0.96 + (Math.random() * 2 - 1) * 0.04;
    data[i] = last * 3;
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 640;
  const amp = ac.createGain();
  amp.gain.value = 0.016;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
  setInterval(() => {
    if (Math.random() < 0.4) tone(1175, 0, 0.5, 'sine', 0.028);
  }, 9000);
}

export function playEvent(event, arg = 0) {
  switch (event) {
    case 'plant':
      tone(784, 0, 0.14, 'triangle', 0.2);
      tone(1046, 0.09, 0.16, 'triangle', 0.2);
      tone(1568, 0.18, 0.24, 'sine', 0.16);
      break;
    case 'decoy':
    case 'miss':
      thud();
      tone(160, 0, 0.22, 'square', 0.1);
      tone(110, 0.08, 0.28, 'square', 0.09);
      break;
    case 'planted-another':
      tone(196, 0, 0.7, 'sine', 0.22);
      tone(185, 0.32, 0.8, 'sine', 0.2);
      break;
    case 'hint':
      tone(1318, 0, 0.12, 'sine', 0.14);
      tone(1760, 0.08, 0.18, 'sine', 0.12);
      break;
    case 'street-won':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.18));
      break;
    case 'street-lost':
      [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.14, 0.34, 'triangle', 0.16));
      break;
    case 'stake':
      // Higher stake, higher click: 1x/2x/3x are audible blind.
      tone(660 + arg * 220, 0, 0.07, 'square', 0.07);
      if (arg === 3) tone(1540, 0.07, 0.1, 'triangle', 0.1);
      break;
    default:
      break;
  }
}
