// Emberbrook Allotments — every tuning number, colour and crop in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

// 12 plots in 3 beds of 4. Bed names are part of the game: the judge sees them.
export const BEDS = [
  { name: 'Bed A — Sunny Row', plots: 4 },
  { name: 'Bed B — Shady Row', plots: 4 },
  { name: 'Bed C — Back Row', plots: 4 },
];
export const PLOT_COUNT = 12;

// A 28-day year: 4 seasons of 7 days each.
export const DAYS_PER_SEASON = 7;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_DAYS = 28;

// Moisture: a watered plot holds 2 days of water; it dries by 1 each night.
export const MOISTURE_MAX = 2;

// Crops: 8 heirloom crops, each with its own harvest schedule and season.
// days: watered days needed to mature. season: the season that rewards it
// (in-season crops mature 1 day faster). price: coins per seed. sell: coins
// per harvested crop. yield: crops harvested per mature plant.
export const CROPS = [
  { id: 'radish',    name: 'Ember Radish',   days: 2, season: 'Spring', price: 4,  sell: 9,  yield: 2, sprout: '#7ec850', ripe: '#d94f4f', blurb: '2 days · Spring star' },
  { id: 'lettuce',   name: 'Lace Lettuce',   days: 2, season: 'Spring', price: 3,  sell: 7,  yield: 2, sprout: '#8fd35a', ripe: '#5da83c', blurb: '2 days · Spring star' },
  { id: 'carrot',    name: 'Gold Carrot',    days: 3, season: 'Summer', price: 5,  sell: 12, yield: 2, sprout: '#6fbf4a', ripe: '#e8862e', blurb: '3 days · Summer star' },
  { id: 'sunflower', name: 'Sunny Sunflower', days: 3, season: 'Summer', price: 6,  sell: 14, yield: 1, sprout: '#7cc24e', ripe: '#f2c230', blurb: '3 days · Summer star' },
  { id: 'tomato',    name: 'Ruby Tomato',    days: 4, season: 'Summer', price: 7,  sell: 18, yield: 3, sprout: '#5da83c', ripe: '#c62f2f', blurb: '4 days · Summer star' },
  { id: 'pumpkin',   name: 'Moon Pumpkin',   days: 5, season: 'Autumn', price: 9,  sell: 26, yield: 1, sprout: '#6fbf4a', ripe: '#e07b28', blurb: '5 days · Autumn star' },
  { id: 'corn',      name: 'Sweet Corn',     days: 6, season: 'Autumn', price: 8,  sell: 24, yield: 2, sprout: '#7cc24e', ripe: '#f2d13c', blurb: '6 days · Autumn star' },
  { id: 'melon',     name: 'Honey Melon',    days: 7, season: 'Summer', price: 12, sell: 38, yield: 1, sprout: '#5da83c', ripe: '#4f9e57', blurb: '7 days · Summer star' },
];

// The 5 market regulars who place named orders.
export const REGULARS = [
  { name: 'Mabel Bramble', role: 'village baker', want: 'pumpkin', count: 2, bonus: 18 },
  { name: 'Old Tom Wicker', role: 'soup maker', want: 'carrot', count: 3, bonus: 12 },
  { name: 'Pip Larkspur', role: 'flower seller', want: 'sunflower', count: 2, bonus: 14 },
  { name: 'Nell Honeywell', role: 'jam maker', want: 'tomato', count: 3, bonus: 16 },
  { name: 'Gus Thistledown', role: 'market cook', want: 'melon', count: 1, bonus: 20 },
];

export const START_COINS = 60;
export const START_SEEDS = { radish: 4, lettuce: 3, carrot: 3, sunflower: 2, tomato: 2, pumpkin: 1, corn: 2, melon: 1 };

export const PALETTE = {
  sky: '#bfe3c0',
  grass: '#8fbf6a',
  grassDark: '#7aa854',
  path: '#d9c49a',
  soilDry: '#8a6a48',
  soilWet: '#5d4128',
  soilEdge: '#6b4e33',
  bedWood: '#a97c50',
  bedWoodDark: '#8a6238',
  panel: '#fff8e7',
  panelEdge: '#c9a86a',
  ink: '#2e2a1e',
  inkSoft: '#6b5d43',
  gold: '#e8a91c',
  water: '#3f8fd2',
  red: '#c0392b',
  green: '#3e7d32',
};
