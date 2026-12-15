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

export function playEvent(event) {
  switch (event) {
    case 'plant':
      tone(784, 0, 0.14, 'triangle', 0.2);
      tone(1046, 0.09, 0.16, 'triangle', 0.2);
      tone(1568, 0.18, 0.24, 'sine', 0.16);
      break;
    case 'decoy':
    case 'miss':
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
      tone(880, 0, 0.07, 'square', 0.07);
      break;
    default:
      break;
  }
}
