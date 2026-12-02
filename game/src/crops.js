// crops.js — everything about the 8 heirloom crops: their schedules, their
// seasons, their stages, and how a plant looks at each stage of growth.
import { CROPS, SEASONS } from './config.js';

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export function cropIndex(id) {
  return CROPS.findIndex((c) => c.id === id);
}

/** Days a crop needs when planted on `day`: 1 fewer in its own season, 1 more in Winter. */
export function daysToGrow(crop, day) {
  const season = SEASONS[Math.floor((day - 1) / 7) % 4];
  let days = crop.days;
  if (crop.season === season) days -= 1;
  if (season === 'Winter') days += 1;
  return Math.max(1, days);
}

/** Growth stage 0..4 from watered days banked (`progress`) and the target. */
export function growthStage(progress, target) {
  if (progress <= 0) return 0;
  if (progress >= target) return 4;
  return Math.min(3, Math.floor((progress / target) * 4));
}

export function isMature(progress, target) {
  return progress >= target;
}

/** Short stage name shown on a plot's tooltip. */
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Blooming', 'Ready to pick'];
