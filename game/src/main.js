// main.js — bootstrap: build the state (or a scripted screenshot scene),
// attach input, and run the render loop on a fixed logical field.
import { FIELD } from './config.js';
import { freshState } from './state.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const state = shot ? shotState(shot) : freshState();

attachInput(canvas, state);

// Test hook: headless play-tests drive the real game through this handle.
window.__emberbrook = { state, FIELD };

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(FIELD.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
}

window.addEventListener('resize', resize);
resize();

let frame = 0;
function loop() {
  frame += 1;
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  render(ctx, state, frame);
  const ready = state.plots.filter((p) => p.crop !== null).length;
  status.textContent = `Emberbrook Allotments, day ${state.day} of 28. ${ready} crops growing. ${state.inv.coins} coins.`;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
