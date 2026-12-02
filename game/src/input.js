// input.js — mouse and keyboard: pick a tool, click a plot to plant, water or
// harvest, click a seed row to buy or select, click an order to fill it.
import { TOOLS, closeSummary, doBuySeed, doFillOrder, doHarvest, doPlant, doSellAll, doWater, endDay } from './state.js';
import { layout } from './render.js';
import { setMuted, sfxClick, sfxCoin, sfxEndDay, sfxError, sfxHarvest, sfxPlant, sfxWater } from './audio.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, state) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  function hoverAt(x, y) {
    const L = layout();
    state.hoverPlot = -1;
    for (let i = 0; i < L.plots.length; i += 1) {
      if (inside(x, y, L.plots[i])) {
        state.hoverPlot = i;
        return;
      }
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    hoverAt(p.x, p.y);
  });

  canvas.addEventListener('click', (event) => {
    const p = toLogical(event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    const L = layout();
    if (state.summary) {
      if (state.summary.finished) {
        window.location.reload();
        return;
      }
      closeSummary(state);
      sfxClick();
      return;
    }
    if (inside(p.x, p.y, L.endDay)) {
      endDay(state);
      sfxEndDay();
      return;
    }
    if (inside(p.x, p.y, L.sell)) {
      const earned = doSellAll(state);
      if (earned > 0) sfxCoin(); else sfxError();
      return;
    }
    if (inside(p.x, p.y, L.mute)) {
      state.muted = !state.muted;
      setMuted(state.muted);
      sfxClick();
      return;
    }
    for (const t of L.tools) {
      if (inside(p.x, p.y, t)) {
        state.tool = t.tool;
        sfxClick();
        return;
      }
    }
    for (const row of L.seedRows) {
      if (inside(p.x, p.y, row)) {
        const already = state.selectedSeed === row.crop;
        state.selectedSeed = row.crop;
        state.tool = TOOLS.TROWEL;
        if (already) {
          if (doBuySeed(state, row.crop)) sfxCoin(); else sfxError();
        } else {
          sfxClick();
        }
        return;
      }
    }
    for (const row of L.orderRows) {
      if (inside(p.x, p.y, row)) {
        const order = state.orders[row.index];
        if (order && !order.done) {
          const pay = doFillOrder(state, order.id);
          if (pay > 0) sfxCoin(); else sfxError();
        }
        return;
      }
    }
    for (let i = 0; i < L.plots.length; i += 1) {
      if (inside(p.x, p.y, L.plots[i])) {
        if (state.tool === TOOLS.TROWEL) {
          if (doPlant(state, i)) sfxPlant(); else sfxError();
        } else if (state.tool === TOOLS.CAN) {
          if (doWater(state, i)) sfxWater(); else sfxError();
        } else if (state.tool === TOOLS.BASKET) {
          if (doHarvest(state, i)) sfxHarvest(); else sfxError();
        }
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    if (state.summary) {
      closeSummary(state);
      return;
    }
    const key = event.key.toLowerCase();
    if (key === '1') { state.tool = TOOLS.TROWEL; sfxClick(); }
    else if (key === '2') { state.tool = TOOLS.CAN; sfxClick(); }
    else if (key === '3') { state.tool = TOOLS.BASKET; sfxClick(); }
    else if (key === 'e') { endDay(state); sfxEndDay(); }
    else if (key === 'b') { if (doBuySeed(state, state.selectedSeed)) sfxCoin(); else sfxError(); }
    else if (key === 'm') { state.muted = !state.muted; setMuted(state.muted); sfxClick(); }
  });
}
