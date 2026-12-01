// The screenshot scenes behind ?shot=cover|play|seasons|festival. Each one
// drives the real rules forward from a fresh year with scripted actions, so
// the frame is what a real game looks like and the same shot always gives
// the same frame. No audio, no localStorage, no input in shot mode.
import { SCREEN_PLAY, SCREEN_FESTIVAL } from './screens.js';

function fillMixedGarden(game) {
  const { garden, market } = game;
  // A mid-game garden: every growth stage visible at once.
  const plan = [
    ['tomato', 1.0], ['carrot', 1.0], ['pumpkin', 0.7], ['strawberry', 0.9],
    ['sunflower', 0.45], ['corn', 0.6], ['tomato', 0.2], ['carrot', 0.35],
    ['strawberry', 0.15], ['pumpkin', 0.5], ['sunflower', 1.0], ['corn', 0.8],
  ];
  plan.forEach(([crop, progress], i) => {
    garden.plant(i, crop);
    garden.plots[i].progress = progress;
    garden.plots[i].moisture = 35 + ((i * 37) % 60);
  });
  market.state.seeds = { tomato: 4, carrot: 5, pumpkin: 3, strawberry: 4, sunflower: 6, corn: 3 };
  market.state.harvest = { tomato: 3, carrot: 6, pumpkin: 2, strawberry: 5, sunflower: 4, corn: 2 };
  market.state.coins = 86;
  market.state.sold = 14;
  market.state.earned = 132;
}

export function stageShot(name, game) {
  const { seasons, garden, bees, market, screens } = game;
  game.newYear();
  if (name === 'festival') {
    fillMixedGarden(game);
    seasons.setDay(28);
    market.state.coins = 142;
    market.state.sold = 22;
    market.state.earned = 210;
    market.state.harvest = { tomato: 2, carrot: 3, pumpkin: 1, strawberry: 2, sunflower: 2, corn: 1 };
    game.festivalScore = market.festivalScore('autumn');
    game.best = Math.max(game.best, game.festivalScore);
    screens.set(SCREEN_FESTIVAL);
    return;
  }
  if (name === 'seasons') {
    // Autumn, rain, pumpkins ripe: a visibly different palette and sky.
    fillMixedGarden(game);
    seasons.setDay(18);
    seasons.state.weather = 'rain';
    garden.plots[2].progress = 1.0;
    garden.plots[9].progress = 1.0;
    garden.plots[4].progress = 0.95;
    bees.dawn(garden.plots, 18);
    game.tool = 'harvest';
    game.cursor = 2;
    game.selectedSeed = 'pumpkin';
    game.message = 'Autumn rain waters the beds for free — the pumpkins are READY for the festival table.';
    screens.set(SCREEN_PLAY);
    return;
  }
  if (name === 'play') {
    fillMixedGarden(game);
    seasons.setDay(8);
    garden.plots[0].progress = 0.3;
    garden.plots[1].progress = 0.55;
    garden.plots[6].progress = 0.1;
    bees.dawn(garden.plots, 8);
    game.tool = 'water';
    game.cursor = 1;
    game.selectedSeed = 'tomato';
    game.message = 'Mira waters the summer beds — damp soil is what makes seedlings grow.';
    screens.set(SCREEN_PLAY);
    return;
  }
  // cover: Summer, Day 14, the densest mid-game frame.
  fillMixedGarden(game);
  seasons.setDay(14);
  bees.dawn(garden.plots, 14);
  game.tool = 'water';
  game.cursor = 0;
  game.selectedSeed = 'tomato';
  game.message = 'Summer in Nenek’s garden — water the beds, harvest what is READY, save the star crop for the festival.';
  screens.set(SCREEN_PLAY);
}
