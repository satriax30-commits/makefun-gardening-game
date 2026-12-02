// soil.js — the 12 plots: what is planted in each, how wet its soil is, and
// how water and soil carry between days. Water is the heart of the game: a
// plot only grows on a day that ends with wet soil.
import { MOISTURE_MAX, PLOT_COUNT } from './config.js';
import { cropById, daysToGrow, isMature } from './crops.js';

/** A fresh empty plot. */
export function emptyPlot() {
  return { crop: null, plantedDay: 0, progress: 0, moisture: 0, wilted: false };
}

export function freshPlots() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) plots.push(emptyPlot());
  return plots;
}

/** Plant a seed in an empty plot. Returns false when the plot is taken. */
export function plantSeed(plot, cropId, day) {
  if (plot.crop !== null) return false;
  plot.crop = cropId;
  plot.plantedDay = day;
  plot.progress = 0;
  plot.wilted = false;
  return true;
}

/** Water a plot: soil holds MOISTURE_MAX days of water. */
export function waterPlot(plot) {
  plot.moisture = MOISTURE_MAX;
  plot.wilted = false;
}

/** Harvest a mature plot: returns the crop id, or null when not ready. */
export function harvestPlot(plot) {
  if (plot.crop === null) return null;
  const crop = cropById(plot.crop);
  const target = daysToGrow(crop, plot.plantedDay);
  if (!isMature(plot.progress, target)) return null;
  const id = plot.crop;
  plot.crop = null;
  plot.plantedDay = 0;
  plot.progress = 0;
  return id;
}

/** One night passes: wet plots grow, dry plots stall, all soil dries by 1. */
export function overnight(plot, day) {
  if (plot.crop === null) {
    plot.moisture = Math.max(0, plot.moisture - 1);
    return;
  }
  const crop = cropById(plot.crop);
  const target = daysToGrow(crop, plot.plantedDay);
  if (plot.moisture > 0) {
    plot.progress += 1;
  } else {
    plot.wilted = true;
  }
  plot.moisture = Math.max(0, plot.moisture - 1);
  if (isMature(plot.progress, target)) plot.wilted = false;
}

/** Days left until a planted crop is ready, from today. */
export function daysLeft(plot, day) {
  if (plot.crop === null) return 0;
  const crop = cropById(plot.crop);
  const target = daysToGrow(crop, plot.plantedDay);
  return Math.max(0, target - plot.progress);
}
