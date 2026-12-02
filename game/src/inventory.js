// inventory.js — coins, seed packets, the harvest crate, and the market
// orders from the 5 named regulars. Selling is the loop's payoff.
import { CROPS, REGULARS, START_COINS, START_SEEDS } from './config.js';
import { cropById } from './crops.js';

export function freshInventory() {
  return {
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: {},
    soldTotal: 0,
    earnedTotal: 0,
  };
}

/** Buy one seed packet. Returns false when the coins are short. */
export function buySeed(inv, cropId) {
  const crop = cropById(cropId);
  if (inv.coins < crop.price) return false;
  inv.coins -= crop.price;
  inv.seeds[cropId] = (inv.seeds[cropId] || 0) + 1;
  return true;
}

/** Add a harvested crop to the crate (yield per plant). */
export function addHarvest(inv, cropId) {
  const crop = cropById(cropId);
  inv.harvest[cropId] = (inv.harvest[cropId] || 0) + crop.yield;
}

/** Sell everything in the crate at market prices. Returns coins earned. */
export function sellAll(inv) {
  let earned = 0;
  for (const crop of CROPS) {
    const n = inv.harvest[crop.id] || 0;
    earned += n * crop.sell;
    inv.harvest[crop.id] = 0;
  }
  inv.coins += earned;
  inv.soldTotal += earned;
  inv.earnedTotal += earned;
  return earned;
}

export function harvestCount(inv) {
  return Object.values(inv.harvest).reduce((sum, n) => sum + n, 0);
}

/** Three live orders, drawn deterministically from the 5 regulars. */
export function freshOrders(rng) {
  const shuffled = [...REGULARS];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, 3).map((r, i) => ({
    id: i,
    name: r.name,
    role: r.role,
    want: r.want,
    count: r.count,
    bonus: r.bonus,
    done: false,
  }));
}

/** Fill an order from the crate. Returns the coins paid, or 0 when short. */
export function fillOrder(inv, order) {
  if (order.done) return 0;
  const have = inv.harvest[order.want] || 0;
  if (have < order.count) return 0;
  inv.harvest[order.want] = have - order.count;
  const crop = cropById(order.want);
  const pay = order.count * crop.sell + order.bonus;
  inv.coins += pay;
  inv.earnedTotal += pay;
  order.done = true;
  return pay;
}
