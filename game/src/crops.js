// The six crops of Nenek's Garden. Each has its own growth time, payoff,
// favourite season and drawing, so planting is a real choice, not a reskin.
export const CROPS = {
  tomato:     { name: 'Tomato',     days: 3, sell: 12, best: 'summer', colour: '#e23c2e', leaf: '#2f8f2f', shape: 'round' },
  carrot:     { name: 'Carrot',     days: 2, sell: 8,  best: 'winter', colour: '#ff7a1a', leaf: '#3f9e3f', shape: 'root' },
  pumpkin:    { name: 'Pumpkin',    days: 5, sell: 25, best: 'autumn', colour: '#ff8a1a', leaf: '#4a7d2f', shape: 'round' },
  strawberry: { name: 'Strawberry', days: 4, sell: 18, best: 'spring', colour: '#ff2e63', leaf: '#2f8f2f', shape: 'berry' },
  sunflower:  { name: 'Sunflower',  days: 3, sell: 10, best: 'summer', colour: '#ffc81a', leaf: '#3f7d2f', shape: 'flower' },
  corn:       { name: 'Corn',       days: 4, sell: 15, best: 'summer', colour: '#ffd94d', leaf: '#4a8f2f', shape: 'tall' },
};
export const CROP_IDS = Object.keys(CROPS);

/** Growth multiplier for a crop in a season: favourite season grows fast, winter is slow. */
export function growthRate(cropId, season, config) {
  const crop = CROPS[cropId];
  let rate = 1;
  if (crop.best === season) rate = 1.5;
  if (season === 'winter' && crop.best !== 'winter') rate = 0.5;
  if (season === 'autumn' && cropId === 'pumpkin') rate = 1.6;
  return rate;
}

/** Festival value of one harvested crop: star crop of its season pays double. */
export function festivalValue(cropId, season, config) {
  const base = CROPS[cropId].sell;
  return config.starCrop[season] === cropId ? base * 2 : base;
}

/** Stage 0..4 from growth progress 0..1: seed, sprout, growing, flowering, ready. */
export function stageOf(progress) {
  if (progress <= 0) return 0;
  if (progress < 0.25) return 1;
  if (progress < 0.55) return 2;
  if (progress < 0.9) return 3;
  return 4;
}
