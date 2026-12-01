// The garden scene: sky, beds, crops at every growth stage, Mira the
// gardener with her watering can in hand, and the bees. Flat poster colours
// with ink keylines, so the garden reads at thumbnail size.
import { CROPS, stageOf } from './crops.js';
import { drawHeader, drawSeedPanel, drawHarvestPanel, drawCalendar, drawToolbar, drawScreen } from './hud.js';
import { SCREEN_PLAY } from './screens.js';

export const BED_X = 30;
export const BED_W = 760;
export const BED_Y = [100, 250, 400];
export const PLOT_W = 175;
export const PLOT_H = 110;
export const PLOT_GAP = 20;

export function plotRect(index) {
  const row = Math.floor(index / 4);
  const col = index % 4;
  return { x: BED_X + col * (PLOT_W + PLOT_GAP), y: BED_Y[row] + 10, w: PLOT_W, h: PLOT_H };
}
export function plotAt(x, y) {
  for (let i = 0; i < 12; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function drawCrop(ctx, cropId, stage, x, y, size, pal) {
  const crop = CROPS[cropId];
  const cx = x + size / 2;
  const base = y + size - 6;
  ctx.strokeStyle = pal.ink; ctx.lineWidth = 2;
  if (stage === 0) {
    ctx.fillStyle = '#5a3a1e';
    [[-8, 0], [6, -4], [0, 4]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(cx + dx, base - 6 + dy, 3, 0, Math.PI * 2); ctx.fill();
    });
    return;
  }
  // Stem + leaves, taller with stage.
  const h = 14 + stage * 12;
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - h); ctx.stroke();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath(); ctx.ellipse(cx - 12, base - h * 0.55, 13, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 12, base - h * 0.7, 13, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  if (stage >= 3) {
    // Flowering: the crop's own colour blooms.
    ctx.fillStyle = crop.colour;
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 10, base - h - 6 + Math.sin(a) * 10, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(cx, base - h - 6, 6, 0, Math.PI * 2); ctx.fill();
  }
  if (stage >= 4) {
    // Ripe fruit, drawn in the crop's own shape.
    ctx.fillStyle = crop.colour;
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 2;
    if (crop.shape === 'tall') {
      ctx.beginPath(); ctx.roundRect(cx - 9, base - 52, 18, 44, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff3b0';
      for (let r = 0; r < 3; r += 1) { ctx.fillRect(cx - 6, base - 46 + r * 13, 12, 3); }
    } else if (crop.shape === 'root') {
      ctx.beginPath(); ctx.moveTo(cx - 10, base - 22); ctx.lineTo(cx + 10, base - 22); ctx.lineTo(cx, base - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (crop.shape === 'flower') {
      for (let p = 0; p < 8; p += 1) {
        const a = (p / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 16, base - h - 10 + Math.sin(a) * 16, 8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#7a4a12';
      ctx.beginPath(); ctx.arc(cx, base - h - 10, 11, 0, Math.PI * 2); ctx.fill();
    } else {
      const r = crop.shape === 'berry' ? 11 : 15;
      ctx.beginPath(); ctx.arc(cx - 8, base - 14, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 10, base - 8, r * 0.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
}

function drawGardener(ctx, view, pal) {
  const plot = plotRect(view.cursor);
  const x = plot.x + plot.w / 2;
  const y = plot.y + plot.h + 4;
  // Mira, standing at the cursor plot, watering can in her right hand.
  ctx.fillStyle = '#ff7fa5';
  ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x - 13, y + 8, 26, 34, 8); ctx.fill(); ctx.stroke(); // dress
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath(); ctx.arc(x, y - 2, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); // head
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath(); ctx.arc(x, y - 8, 12, Math.PI, 0); ctx.fill(); // hair
  ctx.fillStyle = '#2f6fb2';
  ctx.beginPath(); ctx.roundRect(x - 26, y + 30, 10, 20, 4); ctx.fill(); ctx.stroke(); // leg
  ctx.beginPath(); ctx.roundRect(x + 16, y + 30, 10, 20, 4); ctx.fill(); ctx.stroke();
  // The watering can, held out to the right, tipped toward the bed.
  ctx.fillStyle = '#3a9e4a';
  ctx.beginPath(); ctx.roundRect(x + 14, y + 2, 30, 22, 6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 44, y + 8); ctx.lineTo(x + 62, y + 20); ctx.lineTo(x + 58, y + 26); ctx.lineTo(x + 42, y + 16); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7ec8f0';
  if (view.tool === 'water') {
    for (let d = 0; d < 4; d += 1) {
      ctx.beginPath(); ctx.arc(x + 58 + d * 3, y + 34 + d * 8, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = pal.ink; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('MIRA', x, y + 62);
  ctx.textAlign = 'left';
}

function drawBee(ctx, bee, view, pal, time) {
  const plot = bee.plot >= 0 ? plotRect(bee.plot) : { x: 380, y: 300, w: 100, h: 100 };
  const cx = plot.x + plot.w / 2 + Math.cos(bee.phase) * 34;
  const cy = plot.y + 20 + Math.sin(bee.phase * 1.3) * 16;
  ctx.fillStyle = '#ffd94d';
  ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(cx, cy, 8, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(cx - 2, cy - 7, 6, 3.5, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 4, cy - 7, 6, 3.5, 0.4, 0, Math.PI * 2); ctx.fill();
}

function drawPlot(ctx, view, pal, index) {
  const garden = view.garden;
  const plot = garden.plots[index];
  const r = plotRect(index);
  const selected = view.cursor === index;
  ctx.fillStyle = pal.bed;
  ctx.strokeStyle = pal.ink; ctx.lineWidth = selected ? 4 : 2.5;
  ctx.beginPath(); ctx.roundRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = plot.moisture > 40 ? pal.soil : pal.soilDark;
  ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3;
  for (let f = 1; f < 4; f += 1) {
    ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + (f * r.h) / 4); ctx.lineTo(r.x + r.w - 8, r.y + (f * r.h) / 4); ctx.stroke();
  }
  if (plot.withered) {
    ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(r.x + 60, r.y + 30); ctx.lineTo(r.x + 115, r.y + 80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.x + 115, r.y + 30); ctx.lineTo(r.x + 60, r.y + 80); ctx.stroke();
    ctx.fillStyle = '#fff8e7'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('WITHERED — water to clear', r.x + r.w / 2, r.y + r.h - 8);
    ctx.textAlign = 'left';
  } else if (plot.crop) {
    const stage = stageOf(plot.progress);
    drawCrop(ctx, plot.crop, stage, r.x + 18, r.y + 8, 84, pal);
    drawCrop(ctx, plot.crop, stage, r.x + 78, r.y + 8, 84, pal);
    if (stage === 4) {
      ctx.fillStyle = '#ffd94d';
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(r.x + r.w - 58, r.y + 4, 52, 20, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = pal.ink; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('READY!', r.x + r.w - 32, r.y + 19);
      ctx.textAlign = 'left';
    }
  }
  // Soil moisture bar.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 6, r.y + r.h - 12, r.w - 12, 7);
  ctx.fillStyle = plot.moisture > 40 ? '#4aa8e0' : plot.moisture > 20 ? '#e0a83c' : '#e23c2e';
  ctx.fillRect(r.x + 6, r.y + r.h - 12, (r.w - 12) * (plot.moisture / 100), 7);
}

export function createRenderer(canvas, config) {
  const ctx = canvas.getContext('2d');
  function draw(view, time) {
    const pal = config.palettes[view.seasons.season()];
    // Sky: the season's own light.
    const sky = ctx.createLinearGradient(0, 0, 0, 720);
    sky.addColorStop(0, pal.sky); sky.addColorStop(1, pal.sky2);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
    // Grass.
    ctx.fillStyle = pal.grass;
    ctx.fillRect(0, 76, 1280, 644);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath(); ctx.ellipse(120 + i * 160, 88 + (i % 2) * 8, 40, 7, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (view.screen === SCREEN_PLAY || view.screen === 'pause') {
      // Beds.
      for (let b = 0; b < 3; b += 1) {
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.beginPath(); ctx.roundRect(BED_X - 12, BED_Y[b], BED_W + 24, 142, 12); ctx.fill();
      }
      for (let i = 0; i < 12; i += 1) drawPlot(ctx, view, pal, i);
      drawGardener(ctx, view, pal);
      for (const bee of view.bees.state.bees) drawBee(ctx, bee, view, pal, time);
      // Rain: the weather is visible, not just a label.
      if (view.seasons.state.weather === 'rain') {
        ctx.strokeStyle = 'rgba(90,140,220,0.7)'; ctx.lineWidth = 2;
        for (let d = 0; d < 40; d += 1) {
          const rx = (d * 97 + Math.floor(time * 40) * 3) % 1280;
          const ry = (d * 53 + Math.floor(time * 300)) % 560 + 76;
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 14); ctx.stroke();
        }
      }
      drawSeedPanel(ctx, view, pal);
      drawHarvestPanel(ctx, view, pal);
      drawCalendar(ctx, view, pal);
      drawToolbar(ctx, view, pal);
    }
    drawHeader(ctx, view, pal);
    if (view.screen !== SCREEN_PLAY) drawScreen(ctx, view, pal);
  }
  return { draw };
}
