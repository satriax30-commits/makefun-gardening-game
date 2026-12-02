// seasons.js — the 28-day year: 4 seasons of 7 days, and the on-screen
// calendar that shows which season today is and what each crop's bonus is.
import { DAYS_PER_SEASON, SEASONS, SEASON_DAYS } from './config.js';

export function seasonOfDay(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function isLastDay(day) {
  return day >= SEASON_DAYS;
}

/** The 7 day cells the calendar strip shows for the current season. */
export function calendarWeek(day) {
  const start = Math.floor((day - 1) / DAYS_PER_SEASON) * DAYS_PER_SEASON + 1;
  const cells = [];
  for (let i = 0; i < DAYS_PER_SEASON; i += 1) {
    const d = start + i;
    cells.push({ day: d, today: d === day, done: d < day });
  }
  return cells;
}

/** Season bonus line for the calendar panel, e.g. "Spring stars: Radish, Lettuce −1 day". */
export function seasonBonusLine(season, crops) {
  const starred = crops.filter((c) => c.season === season).map((c) => c.name.replace(/^.*? /, ''));
  return `${season} stars: ${starred.join(', ')} −1 day`;
}
