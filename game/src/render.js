// render.js — draws the whole garden on one canvas: the beds and their crops
// at every stage of growth, the watering can in hand, the seed shed, the
// harvest crate, the market orders, and the season calendar. All art is drawn
// in code; there are no image files.
import { BEDS, CROPS, FIELD, PALETTE, PLOT_COUNT } from './config.js';
import { cropById } from './crops.js';
import { calendarWeek, dayInSeason, seasonBonusLine, seasonOfDay } from './seasons.js';
import { daysLeft } from './soil.js';
import { plotIsReady, plotStage } from './state.js';
import { harvestCount } from './inventory.js';

const W = FIELD.width;
const H = FIELD.height;

// ---- layout: every clickable rect, computed once per frame ----
export function layout() {
  const plots = [];
  const bedX = 16;
  const bedW = 808;
  const plotW = 188;
  const plotGap = 8;
  const bedY0 = 84;
  const bedH = 148;
  for (let bed = 0; bed < 3; bed += 1) {
    for (let col = 0; col < 4; col += 1) {
      plots.push({
        x: bedX + 12 + col * (plotW + plotGap),
        y: bedY0 + bed * bedH + 26,
        w: plotW,
        h: 112,
        bed,
        col,
      });
    }
  }
  const seedRows = [];
  for (let i = 0; i < CROPS.length; i += 1) {
    seedRows.push({ x: 844, y: 108 + i * 30, w: 416, h: 28, crop: CROPS[i].id });
  }
  const orderRows = [];
  for (let i = 0; i < 3; i += 1) {
    orderRows.push({ x: 844, y: 452 + i * 32, w: 416, h: 30, index: i });
  }
  return {
    plots,
    seedRows,
    orderRows,
    endDay: { x: 1148, y: 10, w: 116, h: 44 },
    sell: { x: 844, y: 380, w: 416, h: 30 },
    mute: { x: 1080, y: 668, w: 184, h: 36 },
    tools: [
      { x: 16, y: 648, w: 190, h: 56, tool: 'trowel', label: '1 · Trowel — plant' },
      { x: 214, y: 648, w: 190, h: 56, tool: 'can', label: '2 · Watering can' },
      { x: 412, y: 648, w: 190, h: 56, tool: 'basket', label: '3 · Basket — harvest' },
    ],
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 400} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

// ---- plant art: one recognisable drawing per crop, per stage ----
function drawLeaves(ctx, cx, cy, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx - size * 0.45, cy - size * 0.25, size * 0.5, size * 0.22, -0.5, 0, Math.PI * 2);
  ctx.ellipse(cx + size * 0.45, cy - size * 0.25, size * 0.5, size * 0.22, 0.5, 0, Math.PI * 2);
  ctx.ellipse(cx, cy - size * 0.55, size * 0.4, size * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlant(ctx, crop, stage, cx, cy, s) {
  // s = overall size scale; cy = soil line.
  const wilt = stage < 4 ? 0 : 0;
  void wilt;
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    drawLeaves(ctx, 0, -4, 10, crop.sprout);
  } else if (stage === 1) {
    ctx.strokeStyle = '#4a7a2e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -14); ctx.stroke();
    drawLeaves(ctx, 0, -14, 11, crop.sprout);
  } else if (stage === 2) {
    ctx.strokeStyle = '#4a7a2e';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -20); ctx.stroke();
    drawLeaves(ctx, 0, -20, 17, crop.sprout);
  } else if (stage === 3) {
    ctx.strokeStyle = '#4a7a2e';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke();
    drawLeaves(ctx, 0, -24, 21, crop.sprout);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-12, -30, 4, 0, Math.PI * 2); ctx.arc(12, -30, 4, 0, Math.PI * 2); ctx.arc(0, -38, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c230';
    ctx.beginPath(); ctx.arc(-12, -30, 2, 0, Math.PI * 2); ctx.arc(12, -30, 2, 0, Math.PI * 2); ctx.arc(0, -38, 2, 0, Math.PI * 2); ctx.fill();
  } else {
    drawMature(ctx, crop, s);
  }
  ctx.restore();
}

function drawMature(ctx, crop, s) {
  const k = s / 20;
  if (crop.id === 'radish') {
    drawLeaves(ctx, 0, -16, 16, crop.sprout);
    ctx.fillStyle = crop.ripe;
    ctx.beginPath(); ctx.arc(0, -2, 13 * k, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath(); ctx.arc(0, 4, 6 * k, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'lettuce') {
    ctx.fillStyle = crop.ripe;
    ctx.beginPath(); ctx.arc(-8, -6, 11 * k, 0, Math.PI * 2); ctx.arc(8, -6, 11 * k, 0, Math.PI * 2); ctx.arc(0, -14, 12 * k, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a5d97a';
    ctx.beginPath(); ctx.arc(0, -12, 6 * k, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'carrot') {
    drawLeaves(ctx, 0, -22, 16, crop.sprout);
    ctx.fillStyle = crop.ripe;
    ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(8, -8); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
  } else if (crop.id === 'sunflower') {
    ctx.strokeStyle = '#4a7a2e';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
    drawLeaves(ctx, 0, -18, 13, crop.sprout);
    ctx.fillStyle = crop.ripe;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * 15, -38 + Math.sin(a) * 15, 7, 4, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath(); ctx.arc(0, -38, 9, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'tomato') {
    drawLeaves(ctx, 0, -14, 19, crop.sprout);
    ctx.fillStyle = crop.ripe;
    ctx.beginPath(); ctx.arc(-11, -8, 7 * k, 0, Math.PI * 2); ctx.arc(10, -12, 7 * k, 0, Math.PI * 2); ctx.arc(0, -4, 7 * k, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'pumpkin') {
    drawLeaves(ctx, 0, -20, 15, crop.sprout);
    ctx.fillStyle = crop.ripe;
    ctx.beginPath(); ctx.ellipse(0, -6, 20 * k, 14 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b85c14';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(-8, -6, 0, 8); ctx.moveTo(0, -20); ctx.quadraticCurveTo(8, -6, 0, 8); ctx.stroke();
  } else if (crop.id === 'corn') {
    ctx.strokeStyle = '#4a7a2e';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -38); ctx.stroke();
    drawLeaves(ctx, 0, -16, 14, crop.sprout);
    ctx.fillStyle = crop.ripe;
    ctx.beginPath(); ctx.ellipse(-9, -24, 5, 10, -0.3, 0, Math.PI * 2); ctx.ellipse(9, -28, 5, 10, 0.3, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'melon') {
    drawLeaves(ctx, 0, -12, 15, crop.sprout);
    ctx.fillStyle = crop.ripe;
    ctx.beginPath(); ctx.ellipse(0, -2, 17 * k, 12 * k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2f6b38';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-8, -13); ctx.quadraticCurveTo(-12, -2, -8, 9); ctx.moveTo(8, -13); ctx.quadraticCurveTo(12, -2, 8, 9); ctx.stroke();
  }
}

// ---- the watering can that follows the mouse when the can is in hand ----
export function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || 0);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f8fd2';
  ctx.beginPath(); ctx.ellipse(0, 0, 22, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2f6fb0';
  ctx.fillRect(-24, -8, 10, 16);
  ctx.strokeStyle = '#2f6fb0';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(20, -4); ctx.lineTo(38, -14); ctx.stroke();
  ctx.fillStyle = '#9ecfec';
  ctx.beginPath(); ctx.arc(40, -16, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2f6fb0';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-2, -14, 12, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

function drawDroplets(ctx, x, y) {
  ctx.fillStyle = '#7ec3ee';
  for (let i = 0; i < 5; i += 1) {
    const dx = (i - 2) * 7;
    const dy = (i % 2) * 8;
    ctx.beginPath(); ctx.arc(x + dx, y + 14 + dy, 3, 0, Math.PI * 2); ctx.fill();
  }
}

// ---- main frame ----
export function render(ctx, state, frame) {
  const L = layout();
  // Sky + grass + path.
  ctx.fillStyle = PALETTE.sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f7e9a8';
  ctx.beginPath(); ctx.arc(1180, 52, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(240, 40, 60, 14, 0, 0, Math.PI * 2); ctx.ellipse(300, 48, 44, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 64, W, H - 64);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 40; i += 1) {
    const gx = ((i * 173) % 1280);
    const gy = 90 + ((i * 97) % 460);
    ctx.fillRect(gx, gy, 3, 8);
  }
  // Fence along the top of the garden.
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(16, 72, 808, 6);
  for (let i = 0; i < 12; i += 1) ctx.fillRect(24 + i * 68, 64, 8, 20);

  // ---- top bar: title, season calendar, coins, End Day ----
  ctx.fillStyle = 'rgba(46,42,30,0.92)';
  rr(ctx, 0, 0, W, 64, 0);
  ctx.fill();
  text(ctx, 'EMBERBROOK ALLOTMENTS', 16, 28, 24, '#ffe9a8', 800);
  text(ctx, '12 beds · 8 heirloom crops · 4 seasons · 28 days · 5 market regulars', 16, 50, 13, '#d9c49a', 400);
  // Calendar strip.
  const season = seasonOfDay(state.day);
  const week = calendarWeek(state.day);
  text(ctx, `${season} — Day ${dayInSeason(state.day)} of 7`, 470, 24, 16, '#ffffff', 700, 'left');
  text(ctx, seasonBonusLine(season, CROPS), 470, 44, 12, '#bfe3c0', 400, 'left');
  for (let i = 0; i < 7; i += 1) {
    const cell = week[i];
    const cx = 700 + i * 34;
    ctx.fillStyle = cell.today ? '#e8a91c' : cell.done ? '#5da83c' : '#fff8e7';
    rr(ctx, cx, 12, 30, 30, 6);
    ctx.fill();
    text(ctx, String(cell.day), cx + 15, 33, 14, cell.today ? '#2e2a1e' : '#2e2a1e', 700, 'center');
  }
  text(ctx, `Day ${state.day} / 28`, 700, 58, 12, '#d9c49a', 400, 'left');
  // Coins + End Day.
  text(ctx, `🪙 ${state.inv.coins} coins`, 1010, 32, 20, '#ffe9a8', 700);
  text(ctx, `earned ${state.inv.earnedTotal}`, 1010, 52, 12, '#d9c49a', 400);
  ctx.fillStyle = '#e8a91c';
  rr(ctx, L.endDay.x, L.endDay.y, L.endDay.w, L.endDay.h, 8);
  ctx.fill();
  text(ctx, 'End Day →', L.endDay.x + 58, L.endDay.y + 29, 16, '#2e2a1e', 800, 'center');

  // ---- garden beds ----
  for (let bed = 0; bed < 3; bed += 1) {
    const bedY = 84 + bed * 148;
    text(ctx, BEDS[bed].name, 28, bedY + 16, 14, '#2e2a1e', 700);
    ctx.fillStyle = PALETTE.bedWood;
    rr(ctx, 16, bedY + 22, 808, 120, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.bedWoodDark;
    rr(ctx, 16, bedY + 130, 808, 8, 4);
    ctx.fill();
  }
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    const r = L.plots[i];
    const plot = state.plots[i];
    const hovered = state.hoverPlot === i;
    ctx.fillStyle = plot.moisture > 0 ? PALETTE.soilWet : PALETTE.soilDry;
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = hovered ? '#ffe9a8' : PALETTE.soilEdge;
    ctx.lineWidth = hovered ? 4 : 2;
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    // Soil furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let f = 1; f <= 3; f += 1) {
      ctx.beginPath(); ctx.moveTo(r.x + 10, r.y + (r.h / 4) * f); ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * f); ctx.stroke();
    }
    if (plot.crop !== null) {
      const crop = cropById(plot.crop);
      const stage = plotStage(plot);
      const ready = plotIsReady(plot);
      if (ready) {
        ctx.strokeStyle = '#ffe9a8';
        ctx.lineWidth = 3;
        rr(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 6);
        ctx.stroke();
      }
      drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 18, 20);
      if (plot.wilted && !ready) {
        text(ctx, '💧 thirsty', r.x + r.w / 2, r.y + 18, 12, '#ffd27d', 700, 'center');
      }
      text(ctx, crop.name, r.x + 8, r.y + 16, 12, '#ffffff', 700);
      text(ctx, ready ? 'READY!' : `${daysLeft(plot, state.day)}d left`, r.x + r.w - 8, r.y + 16, 12, ready ? '#ffe9a8' : '#e8dcc0', 700, 'right');
    } else {
      text(ctx, `Plot ${i + 1}`, r.x + r.w / 2, r.y + r.h / 2 + 4, 13, 'rgba(255,255,255,0.55)', 600, 'center');
    }
    if (plot.moisture > 0) {
      ctx.fillStyle = '#7ec3ee';
      ctx.beginPath(); ctx.arc(r.x + r.w - 14, r.y + r.h - 14, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      text(ctx, '💧', r.x + r.w - 14, r.y + r.h - 10, 9, '#ffffff', 400, 'center');
    }
  }

  // ---- right panel: Seed Shed, Harvest Crate, Market Orders ----
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 836, 76, 428, 476, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  rr(ctx, 836, 76, 428, 476, 12);
  ctx.stroke();
  text(ctx, '🌱 SEED SHED — click a row to plant it', 852, 100, 15, PALETTE.ink, 800);
  for (let i = 0; i < CROPS.length; i += 1) {
    const row = L.seedRows[i];
    const crop = CROPS[i];
    const count = state.inv.seeds[crop.id] || 0;
    const selected = state.selectedSeed === crop.id;
    if (selected) {
      ctx.fillStyle = '#ffe9a8';
      rr(ctx, row.x, row.y, row.w, row.h, 6);
      ctx.fill();
    }
    ctx.fillStyle = crop.ripe;
    ctx.beginPath(); ctx.arc(row.x + 12, row.y + 14, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, row.x + 26, row.y + 18, 13, PALETTE.ink, selected ? 800 : 600);
    text(ctx, crop.blurb, row.x + 150, row.y + 18, 12, PALETTE.inkSoft, 400);
    text(ctx, `×${count}`, row.x + 296, row.y + 18, 13, count > 0 ? PALETTE.ink : '#c0392b', 700);
    text(ctx, `${crop.price}c`, row.x + 330, row.y + 18, 13, PALETTE.gold, 700);
    text(ctx, count > 0 ? 'buy +1' : 'buy', row.x + 360, row.y + 18, 12, '#2f6fb0', 700);
  }
  text(ctx, '🧺 HARVEST CRATE', 852, 372, 15, PALETTE.ink, 800);
  const crate = CROPS.filter((c) => (state.inv.harvest[c.id] || 0) > 0);
  if (crate.length === 0) {
    text(ctx, 'Empty — harvest a ripe crop with the basket.', 852, 392, 12, PALETTE.inkSoft, 400);
  } else {
    text(ctx, crate.map((c) => `${c.name} ×${state.inv.harvest[c.id]}`).join(' · '), 852, 392, 12, PALETTE.ink, 600);
  }
  ctx.fillStyle = '#3e7d32';
  rr(ctx, L.sell.x, L.sell.y, L.sell.w, L.sell.h, 6);
  ctx.fill();
  text(ctx, `Sell crate — ${harvestCount(state.inv)} crops`, L.sell.x + 208, L.sell.y + 20, 13, '#ffffff', 700, 'center');
  text(ctx, '🏪 MARKET ORDERS — 5 regulars, 3 live', 852, 442, 15, PALETTE.ink, 800);
  for (let i = 0; i < 3; i += 1) {
    const row = L.orderRows[i];
    const order = state.orders[i];
    if (!order) continue;
    const crop = cropById(order.want);
    ctx.fillStyle = order.done ? '#d9ead3' : '#fff3d6';
    rr(ctx, row.x, row.y, row.w, row.h, 6);
    ctx.fill();
    text(ctx, order.done ? '✓ done' : '○ open', row.x + 8, row.y + 20, 12, order.done ? '#3e7d32' : '#b85c14', 700);
    text(ctx, `${order.name} (${order.role})`, row.x + 66, row.y + 20, 12, PALETTE.ink, 700);
    text(ctx, `${order.count}× ${crop.name.replace(/^.*? /, '')} +${order.bonus}c`, row.x + row.w - 8, row.y + 20, 12, PALETTE.inkSoft, 600, 'right');
  }

  // ---- bottom bar: tools, selected seed, log, hints ----
  ctx.fillStyle = 'rgba(46,42,30,0.92)';
  rr(ctx, 0, 560, W, 160, 0);
  ctx.fill();
  text(ctx, 'TOOLS — click a tool, then click a plot', 16, 584, 13, '#d9c49a', 700);
  for (const t of L.tools) {
    const active = state.tool === t.tool;
    ctx.fillStyle = active ? '#e8a91c' : '#fff8e7';
    rr(ctx, t.x, t.y, t.w, t.h, 8);
    ctx.fill();
    if (t.tool === 'can') drawWateringCan(ctx, t.x + 28, t.y + 30, 0.8, -0.25);
    if (t.tool === 'trowel') {
      ctx.fillStyle = '#8a6238';
      ctx.fillRect(t.x + 14, t.y + 18, 26, 6);
      ctx.beginPath(); ctx.moveTo(t.x + 40, t.y + 12); ctx.lineTo(t.x + 52, t.y + 30); ctx.lineTo(t.x + 40, t.y + 44); ctx.lineTo(t.x + 32, t.y + 30); ctx.closePath(); ctx.fill();
    }
    if (t.tool === 'basket') {
      ctx.fillStyle = '#a97c50';
      ctx.beginPath(); ctx.moveTo(t.x + 12, t.y + 24); ctx.lineTo(t.x + 44, t.y + 24); ctx.lineTo(t.x + 40, t.y + 46); ctx.lineTo(t.x + 16, t.y + 46); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a6238';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(t.x + 28, t.y + 24, 10, Math.PI, 0); ctx.stroke();
    }
    text(ctx, t.label, t.x + 62, t.y + 34, 13, active ? '#2e2a1e' : PALETTE.ink, active ? 800 : 600);
  }
  const sel = cropById(state.selectedSeed);
  text(ctx, `Seed in hand: ${sel.name} — ${sel.days} days, ${sel.price} coins`, 620, 668, 14, '#ffffff', 700);
  text(ctx, 'Keys: 1 trowel · 2 can · 3 basket · E end day · B buy seed · M mute', 620, 692, 12, '#d9c49a', 400);
  // Log.
  for (let i = 0; i < state.log.length; i += 1) {
    text(ctx, state.log[i], 16, 606 + i * 18, 12, i === 0 ? '#ffe9a8' : '#d9c49a', i === 0 ? 700 : 400);
  }
  // Mute button.
  ctx.fillStyle = '#fff8e7';
  rr(ctx, L.mute.x, L.mute.y, L.mute.w, L.mute.h, 8);
  ctx.fill();
  text(ctx, state.muted ? '🔇 Sound off (M)' : '🔊 Sound on (M)', L.mute.x + 92, L.mute.y + 24, 13, PALETTE.ink, 700, 'center');

  // ---- watering can in hand, following the mouse ----
  if (state.tool === 'can') {
    const bob = Math.sin(frame / 12) * 2;
    drawWateringCan(ctx, state.mouse.x, state.mouse.y + bob, 1.1, -0.3);
    if (state.hoverPlot >= 0) drawDroplets(ctx, state.mouse.x + 30, state.mouse.y + 6);
  } else if (state.tool === 'trowel') {
    ctx.fillStyle = 'rgba(255,233,168,0.9)';
    ctx.beginPath(); ctx.arc(state.mouse.x, state.mouse.y, 5, 0, Math.PI * 2); ctx.fill();
  }

  // ---- end-of-day summary sheet ----
  if (state.summary) {
    const s = state.summary;
    ctx.fillStyle = 'rgba(20,18,10,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, 390, 150, 500, 380, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    rr(ctx, 390, 150, 500, 380, 16);
    ctx.stroke();
    text(ctx, s.finished ? '🌻 The 28-day year is done!' : `🌙 Day ${s.day} of ${s.season} ends`, 640, 200, 24, PALETTE.ink, 800, 'center');
    text(ctx, `${s.grown} crops grew tonight`, 640, 250, 16, PALETTE.ink, 600, 'center');
    text(ctx, `${s.stalled} thirsty plots stalled — water them!`, 640, 278, 16, PALETTE.ink, 600, 'center');
    text(ctx, `${s.ready} crops are ripe and ready to pick`, 640, 306, 16, PALETTE.ink, 600, 'center');
    text(ctx, `Harvest crate holds ${s.harvest} crops · ${s.coins} coins in purse`, 640, 334, 16, PALETTE.ink, 600, 'center');
    text(ctx, s.finished ? 'Final tally — sell the crate and count your coins!' : 'Tomorrow: water first, then plant, then harvest.', 640, 362, 14, PALETTE.inkSoft, 400, 'center');
    ctx.fillStyle = '#e8a91c';
    rr(ctx, 540, 420, 200, 48, 10);
    ctx.fill();
    text(ctx, s.finished ? 'Play again' : 'Start Day ' + (s.day + 1), 640, 451, 18, '#2e2a1e', 800, 'center');
    text(ctx, 'click anywhere to continue', 640, 500, 12, PALETTE.inkSoft, 400, 'center');
  }

  // Screen-reader status lives in the DOM, not the canvas.
  return L;
}
