// audio.js — all sound is WebAudio synth in code: no audio files, no network.
// Short blips for plant, water, harvest, coins, a click, and the end-of-day chime.
let ctx = null;
let muted = false;

function audioCtx() {
  if (ctx !== null) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch (e) {
    ctx = null;
  }
  return ctx;
}

export function setMuted(m) {
  muted = m;
}

export function isMuted() {
  return muted;
}

/** A single synth note: frequency slides from `from` to `to` over `dur` seconds. */
function blip(from, to, dur, type, gain) {
  if (muted) return;
  const ac = audioCtx();
  if (ac === null) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), ac.currentTime + dur);
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur + 0.02);
  } catch (e) {
    // Audio is decoration; a blocked context never breaks the game.
  }
}

export function sfxPlant() { blip(180, 90, 0.14, 'triangle', 0.18); }
export function sfxWater() { blip(900, 300, 0.28, 'sine', 0.12); }
export function sfxHarvest() { blip(520, 780, 0.12, 'square', 0.10); blip(780, 1040, 0.14, 'square', 0.08); }
export function sfxCoin() { blip(1180, 1560, 0.16, 'sine', 0.14); }
export function sfxClick() { blip(660, 660, 0.05, 'sine', 0.06); }
export function sfxEndDay() { blip(392, 392, 0.18, 'triangle', 0.12); blip(523, 523, 0.22, 'triangle', 0.12); }
export function sfxError() { blip(160, 110, 0.16, 'sawtooth', 0.08); }
