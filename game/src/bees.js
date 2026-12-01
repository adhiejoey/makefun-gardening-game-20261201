// Bees and pollinators: sunflowers and strawberries in flower draw bees,
// and every bee visit speeds the growth of the plot it lands on.
// The system is visible — bees fly on screen — and it rewards planting flowers.
import { stageOf } from './crops.js';

export function createBees(config) {
  const state = { bees: [], visits: new Set() };
  function reset() { state.bees = []; state.visits = new Set(); }
  // At dawn, one bee per flowering sunflower or strawberry, plus a wanderer.
  function dawn(plots, day) {
    reset();
    let n = 0;
    for (let i = 0; i < plots.length; i += 1) {
      const plot = plots[i];
      if (plot.crop && (plot.crop === 'sunflower' || plot.crop === 'strawberry') && stageOf(plot.progress) >= 3) {
        state.bees.push({ plot: i, x: 0, y: 0, phase: (i * 1.7 + day) % 6.28, speed: 0.9 + (i % 3) * 0.2 });
        state.visits.add(i);
        n += 1;
      }
    }
    if (n === 0 && plots.some((p) => p.crop)) {
      state.bees.push({ plot: -1, x: 0, y: 0, phase: day % 6.28, speed: 1.1 });
    }
    return n;
  }
  function step(dt, time) {
    for (const bee of state.bees) bee.phase += dt * bee.speed;
  }
  return { state, dawn, step };
}
