// The HUD: header with the story line, the side panels (seed inventory,
// harvest inventory, season calendar), the toolbar, and every non-play screen.
import { CROP_IDS, CROPS } from './crops.js';
import { SCREEN_TITLE, SCREEN_HOWTO, SCREEN_BRIEFING, SCREEN_PAUSE, SCREEN_DAYEND, SCREEN_FESTIVAL, SCREEN_LOST } from './screens.js';

export const TOOLBAR = { y: 584, h: 116, endDay: { x: 1050, y: 600, w: 190, h: 44 } };
export const SEED_BOX = { x: 810, y: 76, w: 440, h: 150 };
export const HARVEST_BOX = { x: 810, y: 236, w: 440, h: 120 };
export const CALENDAR_BOX = { x: 810, y: 366, w: 440, h: 200 };

function panel(ctx, box, pal, title) {
  ctx.fillStyle = pal.panel;
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.panelInk;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, box.x + 14, box.y + 26);
}

export function drawHeader(ctx, view, pal) {
  const { config, seasons, market } = view;
  ctx.fillStyle = pal.ink;
  ctx.fillRect(0, 0, config.canvasWidth, 64);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText("NENEK'S GARDEN", 20, 30);
  ctx.font = '15px sans-serif'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText("Mira restores Grandma Sari's garden for the Harvest Festival", 20, 52);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff8e7'; ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`DAY ${seasons.state.day}/28  •  ${seasons.label()}  •  ${config.weatherLabel[seasons.state.weather].toUpperCase()}`, 1260, 28);
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`🪙 ${market.state.coins} coins`, 1260, 52);
  ctx.textAlign = 'left';
}

export function drawSeedPanel(ctx, view, pal) {
  const { market } = view;
  panel(ctx, SEED_BOX, pal, 'SEED INVENTORY — click a seed, then a plot');
  CROP_IDS.forEach((id, i) => {
    const x = SEED_BOX.x + 14 + i * 71;
    const y = SEED_BOX.y + 40;
    const selected = view.selectedSeed === id;
    ctx.fillStyle = selected ? '#ffd94d' : '#ffffff';
    ctx.strokeStyle = pal.ink; ctx.lineWidth = selected ? 4 : 2;
    ctx.beginPath(); ctx.roundRect(x, y, 62, 96, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = CROPS[id].colour;
    ctx.beginPath(); ctx.arc(x + 31, y + 30, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = pal.panelInk; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(CROPS[id].name, x + 31, y + 62);
    ctx.font = '13px sans-serif';
    ctx.fillText(`x${market.state.seeds[id]}`, x + 31, y + 80);
    ctx.font = '11px sans-serif'; ctx.fillStyle = '#7a5a2e';
    ctx.fillText(`${view.config.seedCost[id]}c`, x + 31, y + 94);
    ctx.textAlign = 'left';
  });
}

export function drawHarvestPanel(ctx, view, pal) {
  const { market } = view;
  panel(ctx, HARVEST_BOX, pal, 'HARVEST BASKET — SELL ALL at the market stall');
  CROP_IDS.forEach((id, i) => {
    const x = HARVEST_BOX.x + 14 + i * 56;
    const y = HARVEST_BOX.y + 44;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, 52, 56, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = CROPS[id].colour;
    ctx.beginPath(); ctx.arc(x + 26, y + 20, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = pal.ink; ctx.stroke();
    ctx.fillStyle = pal.panelInk; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`x${market.state.harvest[id]}`, x + 26, y + 46);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#2f8f2f';
  ctx.strokeStyle = pal.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(HARVEST_BOX.x + 356, HARVEST_BOX.y + 40, 76, 44, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SELL ALL', HARVEST_BOX.x + 394, HARVEST_BOX.y + 68);
  ctx.textAlign = 'left';
  ctx.fillStyle = pal.panelInk; ctx.font = '13px sans-serif';
  ctx.fillText(`Sold: ${market.state.sold}  •  Earned: ${market.state.earned}c`, HARVEST_BOX.x + 14, HARVEST_BOX.y + 112);
}

export function drawCalendar(ctx, view, pal) {
  const { config, seasons } = view;
  panel(ctx, CALENDAR_BOX, pal, 'SEASON CALENDAR — ★ star crop pays DOUBLE');
  const day = seasons.state.day;
  config.seasonNames.forEach((season, s) => {
    const y = CALENDAR_BOX.y + 44 + s * 38;
    const current = season === seasons.season();
    if (current) {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.roundRect(CALENDAR_BOX.x + 8, y - 6, 88, 26, 8); ctx.fill();
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.fillStyle = pal.panelInk;
    ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(config.seasonLabels[season], CALENDAR_BOX.x + 14, y + 14);
    for (let d = 0; d < 7; d += 1) {
      const dayNum = s * 7 + d + 1;
      const x = CALENDAR_BOX.x + 100 + d * 38;
      const isToday = dayNum === day;
      const past = dayNum < day;
      ctx.fillStyle = isToday ? '#ff5a3c' : past ? '#c9b896' : '#ffffff';
      ctx.strokeStyle = pal.ink; ctx.lineWidth = isToday ? 3 : 1.5;
      ctx.beginPath(); ctx.roundRect(x, y - 2, 34, 26, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isToday ? '#ffffff' : pal.panelInk;
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(dayNum), x + 17, y + 16);
      ctx.textAlign = 'left';
    }
    ctx.fillStyle = '#7a5a2e'; ctx.font = '11px sans-serif';
    ctx.fillText(`★ ${CROPS[config.starCrop[season]].name}`, CALENDAR_BOX.x + 368, y + 14);
  });
}

export function drawToolbar(ctx, view, pal) {
  const { config } = view;
  const bar = TOOLBAR;
  ctx.fillStyle = pal.ink;
  ctx.fillRect(0, bar.y, config.canvasWidth, bar.h);
  const tools = [
    { id: 'plant', label: '🌱 PLANT (Q)' },
    { id: 'water', label: '💧 WATER (W)' },
    { id: 'harvest', label: '🧺 HARVEST (E)' },
  ];
  tools.forEach((tool, i) => {
    const x = 20 + i * 180;
    const selected = view.tool === tool.id;
    ctx.fillStyle = selected ? '#ffd94d' : '#fff8e7';
    ctx.strokeStyle = '#fff8e7'; ctx.lineWidth = selected ? 4 : 2;
    ctx.beginPath(); ctx.roundRect(x, bar.y + 16, 164, 44, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.ink; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(tool.label, x + 82, bar.y + 44);
    ctx.textAlign = 'left';
  });
  const ed = bar.endDay;
  ctx.fillStyle = '#ff5a3c';
  ctx.strokeStyle = '#fff8e7'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(ed.x, ed.y, ed.w, ed.h, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('END DAY  (N)', ed.x + ed.w / 2, ed.y + 29);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8'; ctx.font = '15px sans-serif';
  ctx.fillText(view.message, 20, bar.y + 88);
  ctx.fillStyle = '#fff8e7'; ctx.font = '13px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(`Bees: ${view.bees.state.bees.length} pollinating  •  M mute  •  P pause`, 1260, bar.y + 88);
  ctx.textAlign = 'left';
}

function overlay(ctx, config, title, lines, foot) {
  ctx.fillStyle = 'rgba(20, 26, 18, 0.82)';
  ctx.fillRect(0, 0, config.canvasWidth, config.canvasHeight);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(title, 640, 150);
  ctx.font = '20px sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, 640, 220 + i * 34));
  ctx.font = 'bold 22px sans-serif'; ctx.fillStyle = '#ffd94d';
  ctx.fillText(foot, 640, 220 + lines.length * 34 + 30);
  ctx.textAlign = 'left';
}

export function drawScreen(ctx, view, pal) {
  const { config, seasons, market, garden } = view;
  const screen = view.screen;
  if (screen === SCREEN_TITLE) {
    overlay(ctx, config, "NENEK'S GARDEN", [
      'Grandma Sari left Mira her old garden — dry beds, empty jars,',
      'and one letter: "Bring it back to life before the Harvest Festival."',
      'Plant 6 crops across 4 seasons. Water the soil. Keep the bees.',
      'Sell the harvest, and let the festival judge your year.',
      '',
      '6 CROPS  •  4 SEASONS  •  BEES  •  WEATHER  •  28 DAYS',
    ], 'Press ENTER to begin');
  } else if (screen === SCREEN_HOWTO) {
    overlay(ctx, config, 'HOW TO PLAY', [
      'Mouse: click a seed, then a plot to plant. Click a plot to water or harvest.',
      'Keys 1–6 pick a seed  •  Q/W/E switch tool  •  Arrows move Mira  •  Enter plants/waters',
      'N ends the day  •  P pauses  •  M mutes  •  B buys a seed at the stall',
      'Crops grow only in damp soil. Rain waters for free. Dry plots wither in 2 days.',
      'Sunflowers + strawberries in flower draw bees — bees speed nearby growth.',
      'Each season has a ★ star crop worth DOUBLE at the Harvest Festival.',
    ], 'Press ENTER for the briefing');
  } else if (screen === SCREEN_BRIEFING) {
    overlay(ctx, config, 'THE FESTIVAL BRIEFING', [
      '28 days. 4 seasons. One neglected garden.',
      'Goal: festival score 350+ by the end of Day 28 — coins earned,',
      'harvest sold, and every crop kind grown at least once (+10 each).',
      'Spring ★ Strawberry  •  Summer ★ Sunflower  •  Autumn ★ Pumpkin  •  Winter ★ Carrot',
      'Neglect kills: if 6 beds wither at once, the garden is lost.',
    ], 'Press ENTER to start Day 1 — Spring');
  } else if (screen === SCREEN_PAUSE) {
    overlay(ctx, config, 'PAUSED', [
      `Day ${seasons.state.day} of 28 — ${seasons.label()} — ${market.state.coins} coins`,
      `Planted: ${garden.plantedCount()} beds  •  Ready: ${garden.readyCount()}  •  Withered: ${garden.state.witheredCount}`,
    ], 'P / Esc to resume  •  R restart  •  Q quit to title');
  } else if (screen === SCREEN_DAYEND) {
    overlay(ctx, config, `DAY ${view.lastDay} ENDS`, view.daySummary, 'Press ENTER for the next day');
  } else if (screen === SCREEN_FESTIVAL) {
    const score = view.festivalScore;
    const won = score >= config.festivalTarget;
    overlay(ctx, config, won ? '🏆 HARVEST FESTIVAL — GRANDMA WOULD BE PROUD' : 'HARVEST FESTIVAL', [
      `Mira carried ${market.state.sold} baskets to the festival table.`,
      `Festival score: ${score}  (target ${config.festivalTarget})`,
      won ? 'The judges taste the pumpkin pie, smell the strawberries,' : 'The table is thin this year — but the soil remembers.',
      won ? 'and pin the blue ribbon on the gate of Nenek’s garden.' : 'Mira writes down what the seasons taught her, and plants again.',
      `Coins earned all year: ${market.state.earned}  •  Best score: ${view.best}`,
    ], won ? 'YOU WIN — press ENTER to play again' : 'Press ENTER to try another year');
  } else if (screen === SCREEN_LOST) {
    overlay(ctx, config, 'THE GARDEN WITHERED', [
      'Six beds dried out at once, and the weeds moved back in.',
      'Grandma Sari’s letter is still on the table. The soil waits.',
      `You reached Day ${seasons.state.day} with ${market.state.coins} coins.`,
    ], 'Press ENTER to start over');
  }
}
