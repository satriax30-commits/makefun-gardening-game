// state.js — the whole game state and every rule that changes it: planting,
// watering, harvesting, buying seeds, filling orders, and ending the day.
// Nothing here reads the clock or unseeded randomness.
import { CROPS, PLOT_COUNT, SEASON_DAYS } from './config.js';
import { GAME_SEED, mulberry32 } from './random.js';
import { cropById, daysToGrow, growthStage, isMature } from './crops.js';
import { seasonOfDay } from './seasons.js';
import { addHarvest, buySeed, fillOrder, freshInventory, freshOrders, harvestCount, sellAll } from './inventory.js';
import { emptyPlot, freshPlots, harvestPlot, overnight, plantSeed, waterPlot } from './soil.js';

export const TOOLS = { TROWEL: 'trowel', CAN: 'can', BASKET: 'basket' };

export function freshState() {
  const rng = mulberry32(GAME_SEED);
  return {
    day: 1,
    season: seasonOfDay(1),
    coins: freshInventory().coins,
    inv: freshInventory(),
    plots: freshPlots(),
    orders: freshOrders(rng),
    tool: TOOLS.TROWEL,
    selectedSeed: 'radish',
    log: ['Welcome to Emberbrook! Plant a seed, water it, harvest it.'],
    summary: null,
    muted: false,
    hoverPlot: -1,
    mouse: { x: 640, y: 300 },
    plantedTotal: 0,
    wateredTotal: 0,
    harvestedTotal: 0,
  };
}

function log(state, line) {
  state.log.unshift(line);
  if (state.log.length > 3) state.log.length = 3;
}

/** Plant the selected seed in a plot. Returns true when something happened. */
export function doPlant(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || plot.crop !== null) return false;
  const seed = state.selectedSeed;
  if ((state.inv.seeds[seed] || 0) <= 0) {
    log(state, `No ${cropById(seed).name} seeds left — buy more in the Seed Shed.`);
    return false;
  }
  if (!plantSeed(plot, seed, state.day)) return false;
  state.inv.seeds[seed] -= 1;
  state.plantedTotal += 1;
  log(state, `Planted ${cropById(seed).name} in plot ${plotIndex + 1} (ready in ${daysToGrow(cropById(seed), state.day)} watered days).`);
  return true;
}

/** Water a plot. Returns true when something happened. */
export function doWater(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return false;
  if (plot.moisture >= 2) {
    log(state, `Plot ${plotIndex + 1} is already soaked.`);
    return false;
  }
  waterPlot(plot);
  state.wateredTotal += 1;
  log(state, plot.crop ? `Watered the ${cropById(plot.crop).name} in plot ${plotIndex + 1}.` : `Watered plot ${plotIndex + 1} — soil ready for seed.`);
  return true;
}

/** Harvest a mature plot into the crate. Returns true when something happened. */
export function doHarvest(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || plot.crop === null) return false;
  const id = harvestPlot(plot);
  if (id === null) {
    log(state, `The ${cropById(plot.crop).name} in plot ${plotIndex + 1} is not ripe yet.`);
    return false;
  }
  addHarvest(state.inv, id);
  state.harvestedTotal += 1;
  log(state, `Harvested ${cropById(id).name} ×${cropById(id).yield} into the crate!`);
  return true;
}

/** Buy one packet of a seed. */
export function doBuySeed(state, cropId) {
  if (buySeed(state.inv, cropId)) {
    log(state, `Bought ${cropById(cropId).name} seeds for ${cropById(cropId).price} coins.`);
    return true;
  }
  log(state, `Not enough coins for ${cropById(cropId).name} seeds.`);
  return false;
}

/** Sell the whole harvest crate. */
export function doSellAll(state) {
  const earned = sellAll(state.inv);
  if (earned > 0) log(state, `Sold the harvest crate for ${earned} coins.`);
  else log(state, 'The crate is empty — harvest something first.');
  return earned;
}

/** Fill a market order from the crate. */
export function doFillOrder(state, orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return 0;
  const pay = fillOrder(state.inv, order);
  if (pay > 0) log(state, `${order.name} paid ${pay} coins for ${order.count} ${cropById(order.want).name}!`);
  else log(state, `Need ${order.count} ${cropById(order.want).name} in the crate for ${order.name}.`);
  return pay;
}

/** End the day: night falls, crops grow on wet soil, soil dries, a summary shows. */
export function endDay(state) {
  const grown = [];
  const stalled = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    const plot = state.plots[i];
    const wasCrop = plot.crop;
    const wasProgress = plot.progress;
    overnight(plot, state.day);
    if (wasCrop && plot.progress > wasProgress) grown.push(i);
    if (wasCrop && plot.progress === wasProgress && plot.moisture === 0) stalled.push(i);
  }
  const rng = mulberry32(GAME_SEED + state.day * 97);
  const summary = {
    day: state.day,
    season: state.season,
    grown: grown.length,
    stalled: stalled.length,
    ready: state.plots.filter((p) => p.crop && isMature(p.progress, daysToGrow(cropById(p.crop), p.plantedDay))).length,
    harvest: harvestCount(state.inv),
    coins: state.inv.coins,
  };
  state.summary = summary;
  state.day += 1;
  if (state.day > SEASON_DAYS) {
    state.day = SEASON_DAYS;
    state.summary.finished = true;
  } else {
    state.season = seasonOfDay(state.day);
  }
  if (state.day % 3 === 1 && state.orders.filter((o) => !o.done).length < 3) {
    state.orders = freshOrders(rng);
  }
  log(state, `Day ${summary.day} ends: ${grown.length} crops grew, ${stalled.length} thirsty plots stalled.`);
  return summary;
}

export function closeSummary(state) {
  state.summary = null;
}

/** Plot stage for the renderer, 0..4, or -1 when empty. */
export function plotStage(plot) {
  if (plot.crop === null) return -1;
  const crop = cropById(plot.crop);
  return growthStage(plot.progress, daysToGrow(crop, plot.plantedDay));
}

export function plotIsReady(plot) {
  if (plot.crop === null) return false;
  const crop = cropById(plot.crop);
  return isMature(plot.progress, daysToGrow(crop, plot.plantedDay));
}

export function emptyPlotCount(state) {
  return state.plots.filter((p) => p.crop === null).length;
}

export { CROPS, emptyPlot };
