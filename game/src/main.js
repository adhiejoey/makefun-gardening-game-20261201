// Nenek's Garden — the composer. It creates every system, owns the
// fixed-step loop and the screen flow, and holds no tuning numbers and no
// gameplay rules of its own. Screens: title, how-to, briefing, play, pause,
// day-end, festival ending, lost.
import { createConfig } from './config.js';
import { CROP_IDS, CROPS } from './crops.js';
import { createGarden, PLOT_COUNT } from './garden.js';
import { createSeasons } from './seasons.js';
import { createBees } from './bees.js';
import { createMarket } from './market.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createScreens, SCREEN_TITLE, SCREEN_HOWTO, SCREEN_BRIEFING, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_DAYEND, SCREEN_FESTIVAL, SCREEN_LOST } from './screens.js';
import { createRenderer, plotAt } from './render.js';
import { SEED_BOX, HARVEST_BOX, TOOLBAR } from './hud.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'neneks-garden-best';
const STEP = 1 / 60;
const MAX_FRAME = 0.25;

export function createGame(canvas) {
  const config = createConfig();
  const seasons = createSeasons(config);
  const garden = createGarden(config);
  const bees = createBees(config);
  const market = createMarket(config);
  const audio = createAudio();
  const input = createInput(canvas);
  const screens = createScreens();
  const renderer = createRenderer(canvas, config);

  const game = {
    config, seasons, garden, bees, market, audio, screens,
    cursor: 0, tool: 'plant', selectedSeed: 'tomato',
    message: 'Welcome back, Mira. Grandma’s beds are waiting.',
    lastDay: 1, daySummary: [], festivalScore: 0, best: 0, time: 0,
    screen: SCREEN_TITLE,
    newYear,
  };

  function readBest() {
    try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
  }
  function saveBest(value) {
    try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage can be off */ }
  }
  game.best = readBest();

  function newYear() {
    seasons.setDay(1);
    market.state.coins = config.startCoins;
    market.state.seeds = { ...config.startSeeds };
    market.state.harvest = { tomato: 0, carrot: 0, pumpkin: 0, strawberry: 0, sunflower: 0, corn: 0 };
    market.state.sold = 0;
    market.state.earned = 0;
    for (const plot of garden.plots) {
      plot.crop = null; plot.progress = 0; plot.moisture = 55; plot.dryDays = 0; plot.withered = false;
    }
    bees.dawn(garden.plots, 1);
    game.cursor = 0; game.tool = 'plant'; game.selectedSeed = 'tomato';
    game.festivalScore = 0;
    game.message = 'Day 1 — Spring. Plant something, then water it.';
  }

  function applyTool(index) {
    if (game.tool === 'plant') {
      const plot = garden.plots[index];
      if (plot.crop || plot.withered) { game.message = 'That bed is taken — water it or clear it first.'; return; }
      if (!market.spendSeed(game.selectedSeed)) {
        game.message = `No ${CROPS[game.selectedSeed].name} seeds left — press B to buy one.`;
        return;
      }
      garden.plant(index, game.selectedSeed);
      audio.plant();
      game.message = `${CROPS[game.selectedSeed].name} planted. Water it so it grows.`;
    } else if (game.tool === 'water') {
      garden.water(index);
      audio.water();
      game.message = 'Splish — the soil drinks it in. Moisture carries to tomorrow.';
    } else {
      const cropId = garden.harvest(index);
      if (!cropId) { game.message = 'Nothing ripe here yet — wait for READY.'; return; }
      market.addHarvest(cropId);
      audio.harvest();
      game.message = `${CROPS[cropId].name} harvested! Sell it at the stall, or save it for the festival.`;
    }
  }

  function endDay() {
    const day = seasons.state.day;
    const result = garden.endDay(seasons.season(), seasons.state.weather, bees.state.visits);
    game.lastDay = day;
    const nextDay = day + 1;
    if (nextDay > config.totalDays) {
      game.festivalScore = market.festivalScore('autumn');
      if (game.festivalScore > game.best) { game.best = game.festivalScore; saveBest(game.best); }
      audio.jingle();
      screens.set(SCREEN_FESTIVAL);
      game.screen = SCREEN_FESTIVAL;
      return;
    }
    seasons.setDay(nextDay);
    const beeCount = bees.dawn(garden.plots, nextDay);
    if (seasons.state.weather === 'rain') audio.rain();
    game.daySummary = [
      `${result.grown} crop${result.grown === 1 ? '' : 's'} grew a stage  •  ${result.withered} withered`,
      `Tomorrow: Day ${nextDay} — ${seasons.label()}, ${config.weatherLabel[seasons.state.weather]}.`,
      beeCount > 0 ? `${beeCount} bee${beeCount === 1 ? '' : 's'} came to the flowers — growth is faster today.` : 'No flowers open yet — plant sunflowers to call the bees.',
      `Coins: ${market.state.coins}  •  Harvest in basket: ${market.harvestCount()}  •  Festival score so far: ${market.festivalScore(seasons.season())}`,
    ];
    if (garden.state.witheredCount >= 6) {
      audio.fail();
      screens.set(SCREEN_LOST);
      game.screen = SCREEN_LOST;
      return;
    }
    audio.click();
    screens.set(SCREEN_DAYEND);
    game.screen = SCREEN_DAYEND;
  }

  function seedAt(x, y) {
    if (x < SEED_BOX.x || x > SEED_BOX.x + SEED_BOX.w || y < SEED_BOX.y + 40 || y > SEED_BOX.y + 136) return null;
    const i = Math.floor((x - SEED_BOX.x - 14) / 71);
    return CROP_IDS[i] ?? null;
  }

  function handleClicks() {
    for (const click of input.takeClicks()) {
      audio.unlock();
      const screen = screens.get();
      if (screen !== SCREEN_PLAY) continue;
      const seed = seedAt(click.x, click.y);
      if (seed) {
        game.selectedSeed = seed;
        game.tool = 'plant';
        audio.click();
        game.message = `${CROPS[seed].name} selected — ${CROPS[seed].days} days to grow, sells for ${CROPS[seed].sell}c.`;
        continue;
      }
      if (click.x >= HARVEST_BOX.x + 356 && click.x <= HARVEST_BOX.x + 432 && click.y >= HARVEST_BOX.y + 40 && click.y <= HARVEST_BOX.y + 84) {
        const total = market.sellAll();
        if (total > 0) { audio.coin(); game.message = `Sold the whole basket for ${total} coins!`; }
        else game.message = 'The basket is empty — harvest something ripe first.';
        continue;
      }
      const ed = TOOLBAR.endDay;
      if (click.x >= ed.x && click.x <= ed.x + ed.w && click.y >= ed.y && click.y <= ed.y + ed.h) { endDay(); continue; }
      const plot = plotAt(click.x, click.y);
      if (plot >= 0) { game.cursor = plot; applyTool(plot); continue; }
      for (let t = 0; t < 3; t += 1) {
        const x = 20 + t * 180;
        if (click.x >= x && click.x <= x + 164 && click.y >= TOOLBAR.y + 16 && click.y <= TOOLBAR.y + 60) {
          game.tool = ['plant', 'water', 'harvest'][t];
          audio.click();
        }
      }
    }
  }

  function handleKeys() {
    const screen = screens.get();
    if (input.pressed('m') || input.pressed('M')) {
      const muted = audio.toggleMute();
      game.message = muted ? 'Sound off.' : 'Sound on.';
    }
    if (screen === SCREEN_TITLE && input.pressed('Enter')) { audio.unlock(); audio.click(); screens.set(SCREEN_HOWTO); game.screen = SCREEN_HOWTO; return; }
    if (screen === SCREEN_HOWTO && input.pressed('Enter')) { audio.click(); screens.set(SCREEN_BRIEFING); game.screen = SCREEN_BRIEFING; return; }
    if (screen === SCREEN_BRIEFING && input.pressed('Enter')) {
      newYear(); audio.click(); screens.set(SCREEN_PLAY); game.screen = SCREEN_PLAY; return;
    }
    if (screen === SCREEN_DAYEND && input.pressed('Enter')) { audio.click(); screens.set(SCREEN_PLAY); game.screen = SCREEN_PLAY; return; }
    if ((screen === SCREEN_FESTIVAL || screen === SCREEN_LOST) && input.pressed('Enter')) {
      newYear(); audio.click(); screens.set(SCREEN_PLAY); game.screen = SCREEN_PLAY; return;
    }
    if (screen === SCREEN_PLAY) {
      if (input.pressed('p') || input.pressed('P') || input.pressed('Escape')) { screens.set(SCREEN_PAUSE); game.screen = SCREEN_PAUSE; return; }
      if (input.pressed('n') || input.pressed('N')) { endDay(); return; }
      if (input.pressed('b') || input.pressed('B')) {
        if (market.buySeed(game.selectedSeed)) { audio.coin(); game.message = `Bought a ${CROPS[game.selectedSeed].name} seed.`; }
        else game.message = 'Not enough coins for that seed.';
        return;
      }
      if (input.pressed('q') || input.pressed('Q')) { game.tool = 'plant'; audio.click(); return; }
      if (input.pressed('w') || input.pressed('W')) { game.tool = 'water'; audio.click(); return; }
      if (input.pressed('e') || input.pressed('E')) { game.tool = 'harvest'; audio.click(); return; }
      for (let i = 0; i < 6; i += 1) {
        if (input.pressed(String(i + 1))) { game.selectedSeed = CROP_IDS[i]; game.tool = 'plant'; audio.click(); }
      }
      if (input.pressed('ArrowLeft')) game.cursor = (game.cursor + 11) % PLOT_COUNT;
      if (input.pressed('ArrowRight')) game.cursor = (game.cursor + 1) % PLOT_COUNT;
      if (input.pressed('ArrowUp')) game.cursor = (game.cursor + 8) % PLOT_COUNT;
      if (input.pressed('ArrowDown')) game.cursor = (game.cursor + 4) % PLOT_COUNT;
      if (input.pressed('Enter') || input.pressed(' ')) { audio.unlock(); applyTool(game.cursor); }
      return;
    }
    if (screen === SCREEN_PAUSE) {
      if (input.pressed('p') || input.pressed('P') || input.pressed('Escape')) { screens.set(SCREEN_PLAY); game.screen = SCREEN_PLAY; }
      if (input.pressed('r') || input.pressed('R')) { newYear(); screens.set(SCREEN_PLAY); game.screen = SCREEN_PLAY; }
      if (input.pressed('q') || input.pressed('Q')) { screens.set(SCREEN_TITLE); game.screen = SCREEN_TITLE; }
    }
  }

  function step(dt) {
    game.time += dt;
    game.screen = screens.get();
    bees.step(dt, game.time);
    handleKeys();
    handleClicks();
  }

  function render() {
    renderer.draw(game, game.time);
  }

  return { game, step, render };
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const canvas = document.getElementById('game');
const { game, step, render } = createGame(canvas);

if (shot) {
  // Shot mode: stage one deterministic frame, paint it twice, stop.
  // Sync the plain screen field too: the loop that normally copies the
  // state machine into it never runs in shot mode.
  stageShot(shot, game);
  game.screen = game.screens.get();
  let painted = 0;
  (function paint() {
    render();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  })();
} else {
  let accumulator = 0;
  let last = performance.now();
  (function frame(now) {
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    let steps = 0;
    while (accumulator >= STEP && steps < 5) { step(STEP); accumulator -= STEP; steps += 1; }
    if (steps === 5) accumulator = 0;
    render();
    requestAnimationFrame(frame);
  })(last);
}
