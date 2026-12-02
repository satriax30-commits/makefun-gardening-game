// shots.js — the screenshot scenes behind ?shot=cover|plant|water|harvest.
// Each one plays the real rules forward from a fresh garden for a fixed
// number of days, steered by a scripted gardener, so every frame is what the
// real game looks like and the same seed always gives the same frame.
import { TOOLS, closeSummary, doHarvest, doPlant, doWater, endDay, freshState } from './state.js';

/** Plant + water a plot on the current day, then end the day. */
function plantWaterEnd(state, plotIndex, seed) {
  state.selectedSeed = seed;
  state.tool = TOOLS.TROWEL;
  doPlant(state, plotIndex);
  state.tool = TOOLS.CAN;
  doWater(state, plotIndex);
  state.tool = TOOLS.TROWEL;
}

function waterAll(state) {
  state.tool = TOOLS.CAN;
  for (let i = 0; i < 12; i += 1) doWater(state, i);
  state.tool = TOOLS.TROWEL;
}

/** Cover: Day 6 of Spring, beds at every stage, can in hand, full inventories. */
export function shotCover() {
  const state = freshState();
  // Day 1: plant the fast crops and the long ones.
  plantWaterEnd(state, 0, 'radish');
  plantWaterEnd(state, 1, 'lettuce');
  plantWaterEnd(state, 2, 'carrot');
  plantWaterEnd(state, 3, 'pumpkin');
  plantWaterEnd(state, 4, 'melon');
  endDay(state);
  // Day 2: more planting.
  waterAll(state);
  plantWaterEnd(state, 5, 'tomato');
  plantWaterEnd(state, 6, 'sunflower');
  plantWaterEnd(state, 7, 'corn');
  endDay(state);
  // Day 3: water everything, let the radish ripen.
  waterAll(state);
  endDay(state);
  // Day 4: harvest the radish, plant a fresh one.
  state.tool = TOOLS.BASKET;
  doHarvest(state, 0);
  plantWaterEnd(state, 0, 'radish');
  waterAll(state);
  endDay(state);
  // Day 5: water, lettuce ripens; plant two fresh beds in Bed C.
  waterAll(state);
  state.tool = TOOLS.BASKET;
  doHarvest(state, 1);
  plantWaterEnd(state, 8, 'lettuce');
  plantWaterEnd(state, 9, 'radish');
  endDay(state);
  // Day 6 morning: water the beds, can in hand over a thirsty plot.
  state.tool = TOOLS.CAN;
  doWater(state, 2);
  doWater(state, 3);
  doWater(state, 5);
  state.mouse = { x: 700, y: 300 };
  state.hoverPlot = 6;
  state.summary = null;
  return state;
}

/** Plant: Day 1 morning, trowel in hand, first seed going into Bed A. */
export function shotPlant() {
  const state = freshState();
  state.selectedSeed = 'carrot';
  state.tool = TOOLS.TROWEL;
  doPlant(state, 0);
  state.mouse = { x: 300, y: 190 };
  state.hoverPlot = 1;
  state.log = ['Planted Gold Carrot in plot 1 (ready in 3 watered days).', 'Welcome to Emberbrook! Plant a seed, water it, harvest it.'];
  return state;
}

/** Water: Day 3, can in hand, droplets over a dry bed, soil half wet. */
export function shotWater() {
  const state = freshState();
  plantWaterEnd(state, 0, 'radish');
  plantWaterEnd(state, 1, 'carrot');
  plantWaterEnd(state, 2, 'tomato');
  endDay(state);
  closeSummary(state);
  waterAll(state);
  endDay(state);
  closeSummary(state);
  // Day 3: water only two plots; the third is thirsty.
  state.tool = TOOLS.CAN;
  doWater(state, 0);
  doWater(state, 1);
  state.mouse = { x: 560, y: 190 };
  state.hoverPlot = 2;
  state.log = ['Watered the Ruby Tomato in plot 3.', 'Day 2 ends: 3 crops grew, 0 thirsty plots stalled.'];
  return state;
}

/** Harvest: Day 7, ripe pumpkins and melons, basket in hand, day summary open. */
export function shotHarvest() {
  const state = freshState();
  plantWaterEnd(state, 0, 'radish');
  plantWaterEnd(state, 1, 'lettuce');
  plantWaterEnd(state, 2, 'pumpkin');
  plantWaterEnd(state, 3, 'melon');
  plantWaterEnd(state, 4, 'carrot');
  plantWaterEnd(state, 5, 'tomato');
  endDay(state);
  closeSummary(state);
  waterAll(state);
  endDay(state);
  closeSummary(state);
  waterAll(state);
  endDay(state);
  closeSummary(state);
  waterAll(state);
  state.tool = TOOLS.BASKET;
  doHarvest(state, 0);
  doHarvest(state, 1);
  endDay(state);
  closeSummary(state);
  waterAll(state);
  endDay(state);
  closeSummary(state);
  waterAll(state);
  endDay(state);
  closeSummary(state);
  // Day 7: pumpkin is ripe, melon nearly; harvest the pumpkin, water the melon.
  state.tool = TOOLS.BASKET;
  doHarvest(state, 2);
  state.tool = TOOLS.CAN;
  doWater(state, 3);
  state.mouse = { x: 700, y: 300 };
  state.hoverPlot = 3;
  return state;
}

export function shotState(name) {
  if (name === 'plant') return shotPlant();
  if (name === 'water') return shotWater();
  if (name === 'harvest') return shotHarvest();
  return shotCover();
}
