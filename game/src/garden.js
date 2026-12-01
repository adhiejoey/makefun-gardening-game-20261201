// The garden beds: 12 plots in 3 beds. Soil moisture carries between days,
// crops grow only when watered, and dry plots wither if neglected.
import { CROPS, growthRate, stageOf } from './crops.js';

export const PLOT_COUNT = 12;
export const BED_ROWS = 3;
export const BED_COLS = 4;

export function createGarden(config) {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    plots.push({ crop: null, progress: 0, moisture: 55, dryDays: 0, withered: false, beeBoost: 0 });
  }
  const state = { plots, witheredCount: 0 };

  function plant(index, cropId) {
    const plot = plots[index];
    if (!plot || plot.crop || plot.withered) return false;
    plot.crop = cropId;
    plot.progress = 0;
    plot.dryDays = 0;
    return true;
  }
  function water(index) {
    const plot = plots[index];
    if (!plot) return false;
    plot.moisture = Math.min(100, plot.moisture + config.waterPerClick);
    if (plot.withered) { plot.withered = false; plot.crop = null; plot.progress = 0; }
    return true;
  }
  function harvest(index) {
    const plot = plots[index];
    if (!plot || !plot.crop || stageOf(plot.progress) < 4 || plot.withered) return null;
    const cropId = plot.crop;
    plot.crop = null;
    plot.progress = 0;
    plot.moisture = Math.max(20, plot.moisture - 10);
    return cropId;
  }
  function isReady(index) {
    const plot = plots[index];
    return !!plot && !!plot.crop && !plot.withered && stageOf(plot.progress) >= 4;
  }
  /** End of day: rain waters, moisture falls, watered crops grow, dry ones suffer. */
  function endDay(season, weather, beeVisits) {
    let grown = 0;
    let withered = 0;
    for (let i = 0; i < plots.length; i += 1) {
      const plot = plots[i];
      if (weather === 'rain') plot.moisture = Math.min(100, plot.moisture + config.rainMoisture);
      plot.moisture = Math.max(0, plot.moisture - config.moistureDecay);
      if (!plot.crop || plot.withered) continue;
      if (plot.moisture > 20) {
        const boost = beeVisits.has(i) ? config.beeBoost : 0;
        const before = stageOf(plot.progress);
        plot.progress = Math.min(1, plot.progress + (growthRate(plot.crop, season, config) + boost) / CROPS[plot.crop].days);
        if (stageOf(plot.progress) > before) grown += 1;
        plot.dryDays = 0;
      } else {
        plot.dryDays += 1;
        if (plot.dryDays >= config.dryWitherDays) { plot.withered = true; withered += 1; }
      }
    }
    state.witheredCount = plots.filter((p) => p.withered).length;
    return { grown, withered };
  }
  function readyCount() { return plots.filter((p, i) => isReady(i)).length; }
  function plantedCount() { return plots.filter((p) => p.crop && !p.withered).length; }
  return { state, plots, plant, water, harvest, isReady, endDay, readyCount, plantedCount };
}
