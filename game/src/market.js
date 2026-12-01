// The market stall: coins, seed stock, the harvest basket, and selling.
// Selling is the way coins come back, and coins buy the next season's seeds.
import { CROPS, festivalValue } from './crops.js';

export function createMarket(config) {
  const state = {
    coins: config.startCoins,
    seeds: { ...config.startSeeds },
    harvest: { tomato: 0, carrot: 0, pumpkin: 0, strawberry: 0, sunflower: 0, corn: 0 },
    sold: 0,
    earned: 0,
  };
  function buySeed(cropId) {
    const cost = config.seedCost[cropId];
    if (state.coins < cost) return false;
    state.coins -= cost;
    state.seeds[cropId] += 1;
    return true;
  }
  function spendSeed(cropId) {
    if (state.seeds[cropId] <= 0) return false;
    state.seeds[cropId] -= 1;
    return true;
  }
  function addHarvest(cropId) { state.harvest[cropId] += 1; }
  function sellOne(cropId) {
    if (state.harvest[cropId] <= 0) return 0;
    state.harvest[cropId] -= 1;
    state.coins += CROPS[cropId].sell;
    state.sold += 1;
    state.earned += CROPS[cropId].sell;
    return CROPS[cropId].sell;
  }
  function sellAll() {
    let total = 0;
    for (const id of Object.keys(state.harvest)) {
      while (state.harvest[id] > 0) total += sellOne(id);
    }
    return total;
  }
  function harvestCount() {
    return Object.values(state.harvest).reduce((a, b) => a + b, 0);
  }
  function seedCount() {
    return Object.values(state.seeds).reduce((a, b) => a + b, 0);
  }
  function festivalScore(season) {
    let score = state.earned + state.sold * 2;
    for (const id of Object.keys(state.harvest)) score += festivalValue(id, season, config) * state.harvest[id];
    const variety = Object.values(state.harvest).filter((n) => n > 0).length;
    score += variety * 10;
    return score;
  }
  return { state, buySeed, spendSeed, addHarvest, sellOne, sellAll, harvestCount, seedCount, festivalScore };
}
