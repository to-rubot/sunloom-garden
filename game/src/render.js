// Drawing only: garden state in, pixels out. The beds are the hero — big soil plots in the
// middle, each crop drawn recognisably at every stage (seed dots, sprout, leafy, ripe fruit) —
// with the season calendar across the top, the seed and harvest inventories on the right,
// and the tool bar along the bottom. The gardener stands by the selected bed, tool in hand:
// pick the watering can and the can is what she holds, spout tipped over the soil.
import { BEDS, DAYS_PER_SEASON, ENERGY_PER_DAY, FIELD, FONT, GOAL_COINS, PALETTE, RUN_DAYS, SEASONS } from './config.js';
import { CROPS, TOOLS, TOOL_HARVEST, TOOL_HOE, TOOL_SEED, TOOL_WATER, cropById, sellValue } from './crops.js';
import { dayInSeason, growthStage, isRipe, seasonOf } from './garden.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** Click geometry shared with main.js: where the beds, shop rows and buttons live. */
export function plotRect(index) {
  const col = index % BEDS.cols; const row = Math.floor(index / BEDS.cols);
  return { x: BEDS.x + col * (BEDS.plot + BEDS.gap), y: BEDS.y + row * (BEDS.plot + BEDS.gap), w: BEDS.plot, h: BEDS.plot };
}
export const PANEL = { x: 786, y: 150, w: 438, h: 458 };
export function seedRowRect(i) { return { x: PANEL.x + 14, y: PANEL.y + 64 + i * 56, w: PANEL.w - 28, h: 50 }; }
export function buyRect(i) { const r = seedRowRect(i); return { x: r.x + r.w - 74, y: r.y + 9, w: 62, h: 32 }; }
export function toolRect(i) { return { x: 56 + i * 128, y: 632, w: 116, h: 60 }; }
export const SLEEP_RECT = { x: 1064, y: 632, w: 160, h: 60 };
export function ratingFor(earned) {
  if (earned >= 900) return 'S · Sunloom Master';
  if (earned >= GOAL_COINS) return 'A · Goal reached!';
  if (earned >= 400) return 'B · A fine garden';
  if (earned >= 200) return 'C · Green shoots';
  return 'D · Fallow fields';
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }
  function toLogical(clientX, clientY) {
    const ratio = window.devicePixelRatio || 1;
    return { x: (clientX * ratio - view.x) / view.scale, y: (clientY * ratio - view.y) / view.scale };
  }
  function text(value, x, y, size, color, align = 'left', bold = false) {
    context.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
    context.fillStyle = color; context.textAlign = align; context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }
  function roundRect(x, y, w, h, r, fill) {
    context.fillStyle = fill;
    context.beginPath(); context.roundRect(x, y, w, h, r); context.fill();
  }
  function circle(x, y, r, fill) { context.fillStyle = fill; context.beginPath(); context.arc(x, y, r, 0, Math.PI * 2); context.fill(); }

  function drawCrop(plot, rect) {
    const cx = rect.x + rect.w / 2; const cy = rect.y + rect.h / 2 + 8;
    const crop = cropById(plot.cropId);
    const stage = growthStage(plot);
    if (stage <= 0) { // seeds: three dark dots in a row
      for (let i = -1; i <= 1; i += 1) circle(cx + i * 16, cy + 6, 4, '#5a4028');
      return;
    }
    if (stage < 0.5) { // sprout: a stem and two baby leaves
      context.strokeStyle = PALETTE.leafDark; context.lineWidth = 3;
      context.beginPath(); context.moveTo(cx, cy + 14); context.lineTo(cx, cy - 2); context.stroke();
      circle(cx - 8, cy - 4, 7, crop.leaf); circle(cx + 8, cy - 6, 7, crop.leaf);
      return;
    }
    if (stage < 1) { // leafy: a bush sized by crop, buds hinting at the fruit
      const tall = crop.id === 'corn' ? 26 : crop.id === 'tomato' ? 14 : 4;
      circle(cx - 14, cy + 6, 15, crop.leaf); circle(cx + 14, cy + 6, 15, crop.leaf);
      circle(cx, cy - 6 - tall / 2, 17, crop.leaf); circle(cx, cy + 10, 15, PALETTE.leafDark);
      if (crop.id === 'corn') { context.fillStyle = crop.leaf; context.fillRect(cx - 3, cy - 34, 6, 30); circle(cx, cy - 36, 6, '#ffe9a0'); }
      else circle(cx + 8, cy - 2, 5, crop.fruit);
      return;
    }
    // ripe: the fruit itself, unmistakable
    if (crop.id === 'radish') { circle(cx - 12, cy + 4, 11, '#f3f0e6'); circle(cx - 12, cy + 10, 10, crop.fruit); circle(cx + 12, cy + 6, 10, crop.fruit); circle(cx, cy - 12, 9, crop.leaf); }
    else if (crop.id === 'strawberry') { circle(cx, cy + 8, 16, crop.leaf); for (const [dx, dy] of [[-14, 2], [0, 12], [14, 2], [0, -6]]) circle(cx + dx, cy + dy, 7, crop.fruit); }
    else if (crop.id === 'tomato') { circle(cx, cy + 4, 18, crop.leaf); for (const [dx, dy] of [[-13, 0], [10, -8], [4, 13]]) circle(cx + dx, cy + dy, 9, crop.fruit); }
    else if (crop.id === 'corn') { context.fillStyle = crop.leaf; context.fillRect(cx - 4, cy - 38, 8, 52); circle(cx - 13, cy - 18, 8, crop.fruit); circle(cx + 13, cy - 26, 8, crop.fruit); circle(cx, cy - 42, 7, '#ffe9a0'); }
    else { circle(cx - 14, cy + 10, 15, crop.fruit); circle(cx + 13, cy + 12, 13, crop.fruit); circle(cx, cy + 2, 17, crop.fruit); context.fillStyle = PALETTE.leafDark; context.fillRect(cx - 3, cy - 18, 6, 8); }
  }

  function drawGardener(state) {
    const { x, y } = state.gardener;
    circle(x, y - 34, 11, '#f2c79b'); // head
    context.fillStyle = '#f2b63c'; context.beginPath(); context.arc(x, y - 38, 13, Math.PI, Math.PI * 2); context.fill(); // straw hat
    context.fillRect(x - 16, y - 40, 32, 4);
    roundRect(x - 10, y - 24, 20, 26, 6, '#e8873a'); // apron body
    context.fillStyle = '#7a5a34'; context.fillRect(x - 10, y + 2, 8, 10); context.fillRect(x + 3, y + 2, 8, 10); // boots
    // the tool in hand, drawn at her right side
    if (state.tool === TOOL_WATER) {
      roundRect(x + 10, y - 18, 18, 14, 4, PALETTE.water);
      context.fillStyle = PALETTE.water; context.beginPath(); context.moveTo(x + 28, y - 12); context.lineTo(x + 40, y - 4); context.lineTo(x + 28, y - 6); context.fill();
      if (state.actionFlash > 0) for (let i = 0; i < 5; i += 1) circle(x + 40 + (i % 3) * 5, y + 2 + i * 5, 2.5, PALETTE.water);
    } else if (state.tool === TOOL_SEED) { roundRect(x + 10, y - 16, 14, 12, 3, '#b08954'); circle(x + 17, y - 10, 3, '#5a4028'); }
    else if (state.tool === TOOL_HOE) { context.strokeStyle = '#8a6a3e'; context.lineWidth = 4; context.beginPath(); context.moveTo(x + 12, y - 22); context.lineTo(x + 24, y + 2); context.stroke(); context.fillStyle = '#9aa3ad'; context.fillRect(x + 20, y - 26, 10, 6); }
    else { circle(x + 16, y - 8, 6, '#f2c79b'); } // harvest: an open hand
  }

  function drawBeds(state) {
    for (let i = 0; i < state.plots.length; i += 1) {
      const plot = state.plots[i]; const r = plotRect(i);
      roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10, PALETTE.bedFrame);
      const wet = plot.moisture / 100;
      context.fillStyle = wet > 0.55 ? PALETTE.soilWet : PALETTE.soilDry;
      context.fillRect(r.x, r.y, r.w, r.h);
      context.fillStyle = 'rgba(0,0,0,0.10)';
      for (let rowLine = 1; rowLine < 4; rowLine += 1) context.fillRect(r.x + 8, r.y + rowLine * 26, r.w - 16, 3);
      if (plot.cropId) drawCrop(plot, r);
      if (plot.weed) { context.fillStyle = '#6fbf4a'; for (const dx of [12, 26, 84, 94]) { context.beginPath(); context.moveTo(r.x + dx, r.y + r.h - 8); context.lineTo(r.x + dx + 4, r.y + r.h - 24); context.lineTo(r.x + dx + 8, r.y + r.h - 8); context.fill(); } }
      if (plot.cropId && !isRipe(plot) && plot.moisture < 30) text('dry!', r.x + r.w / 2, r.y + 18, 14, '#ffe1a8', 'center', true);
      if (isRipe(plot)) { roundRect(r.x + r.w - 34, r.y + 6, 28, 20, 9, PALETTE.gold); text('✓', r.x + r.w - 20, r.y + 21, 15, PALETTE.ink, 'center', true); }
      // moisture pip: a droplet that empties as the soil dries
      circle(r.x + 13, r.y + 14, 6, plot.moisture >= 30 ? PALETTE.water : '#cbb59a');
      if (i === state.selected) { context.strokeStyle = '#ffffff'; context.lineWidth = 4; context.beginPath(); context.roundRect(r.x - 7, r.y - 7, r.w + 14, r.h + 14, 12); context.stroke(); }
    }
  }

  function drawTop(state) {
    const season = seasonOf(state.day);
    text('☀ SUNLOOM GARDEN', 56, 44, 27, PALETTE.ink, 'left', true);
    text(`🪙 ${state.coins}   earned ${state.earned} / goal ${GOAL_COINS}`, 56, 76, 19, PALETTE.ink);
    let suns = ''; for (let i = 0; i < ENERGY_PER_DAY; i += 1) suns += i < state.energy ? '●' : '○';
    text(`energy ${suns}`, 56, 102, 13, PALETTE.accent);
    // the season calendar: 21 dots in three season groups, today ringed
    text('SEASON CALENDAR', 640, 34, 14, PALETTE.muted, 'center', true);
    for (let d = 1; d <= RUN_DAYS; d += 1) {
      const group = Math.floor((d - 1) / DAYS_PER_SEASON); const within = (d - 1) % DAYS_PER_SEASON;
      const x = 408 + group * 168 + within * 21; const y = 62;
      circle(x, y, d === state.day ? 9 : 6, d < state.day ? PALETTE.leaf : d === state.day ? PALETTE.accent : '#d8cdb2');
      if (within === 0) text(SEASONS[group], x + 3 * 21, 96, 13, PALETTE.muted, 'center');
    }
    const weatherIcon = state.weather === 'Rain' ? '🌧' : state.weather === 'Cloudy' ? '☁' : '☀';
    text(state.finished ? `Season complete — ${weatherIcon} ${state.weather}` : `${season} · Day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON} — ${weatherIcon} ${state.weather}`, 1224, 44, 20, PALETTE.ink, 'right', true);
    text(state.weather === 'Rain' ? 'Rain soaked every bed' : state.weather === 'Sunny' ? 'Sun dries the soil faster' : 'A gentle, grey day', 1224, 72, 15, PALETTE.muted, 'right');
    if (state.lastNight) text(state.lastNight, 1224, 98, 14, PALETTE.muted, 'right');
  }

  function drawPanel(state) {
    roundRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14, PALETTE.panel);
    context.strokeStyle = PALETTE.panelEdge; context.lineWidth = 2; context.beginPath(); context.roundRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14); context.stroke();
    const season = seasonOf(state.day);
    const demand = CROPS.find((c) => c.demand === season);
    text('SEEDS · SHOP — click a row to pick it, BUY to stock up', PANEL.x + 16, PANEL.y + 30, 14.5, PALETTE.ink, 'left', true);
    text(`Market loves ${demand.name} this ${season}: sells ×1.5`, PANEL.x + 16, PANEL.y + 52, 14, PALETTE.accent);
    CROPS.forEach((crop, i) => {
      const r = seedRowRect(i);
      roundRect(r.x, r.y, r.w, r.h, 8, i === state.seedIndex ? '#fdeeda' : '#f4ecd7');
      circle(r.x + 22, r.y + 25, 10, crop.fruit);
      text(`${crop.name}`, r.x + 40, r.y + 22, 15.5, PALETTE.ink, 'left', true);
      text(`${crop.blurb} · sell ${crop.sellPrice}${season === crop.demand ? '→' + Math.ceil(crop.sellPrice * 1.5) : ''}`, r.x + 40, r.y + 42, 12.5, PALETTE.muted);
      text(`×${state.seeds[crop.id]}`, r.x + r.w - 92, r.y + 31, 17, PALETTE.ink, 'right', true);
      const b = buyRect(i);
      roundRect(b.x, b.y, b.w, b.h, 8, state.coins >= crop.seedPrice ? PALETTE.gold : '#ddd2b8');
      text(`BUY ${crop.seedPrice}`, b.x + b.w / 2, b.y + 21, 13, PALETTE.ink, 'center', true);
    });
    const basketY = PANEL.y + 356;
    text('HARVEST BASKET', PANEL.x + 16, basketY, 14.5, PALETTE.ink, 'left', true);
    CROPS.forEach((crop, i) => {
      const bx = PANEL.x + 16 + (i % 3) * 140;
      const by = basketY + Math.floor(i / 3) * 26;
      circle(bx + 8, by + 24, 8, crop.fruit);
      text(`${crop.short} ×${state.basket[crop.id]}`, bx + 20, by + 30, 14, PALETTE.ink);
    });
    text(`Selected seed: ${CROPS[state.seedIndex].name} (Q / E to change)`, PANEL.x + 16, basketY + 88, 14, PALETTE.muted);
  }

  function drawTools(state) {
    const names = [['🌱 Seeds', '1'], ['💧 Water can', '2'], ['🧺 Harvest', '3'], ['⛏ Hoe', '4']];
    TOOLS.forEach((tool, i) => {
      const r = toolRect(i);
      roundRect(r.x, r.y, r.w, r.h, 10, state.tool === tool ? '#fdeeda' : PALETTE.panel);
      context.strokeStyle = state.tool === tool ? PALETTE.accent : PALETTE.panelEdge; context.lineWidth = state.tool === tool ? 3 : 2;
      context.beginPath(); context.roundRect(r.x, r.y, r.w, r.h, 10); context.stroke();
      text(names[i][0], r.x + r.w / 2, r.y + 30, 14.5, PALETTE.ink, 'center', true);
      text(`key ${names[i][1]}`, r.x + r.w / 2, r.y + 50, 11.5, PALETTE.muted, 'center');
    });
    text('Move: WASD / arrows · Use: click a bed or Space', 812, 664, 14.5, PALETTE.ink, 'center');
    text('Hover a bed — the gardener walks over, tool in hand.', 812, 686, 12.5, PALETTE.muted, 'center');
    roundRect(SLEEP_RECT.x, SLEEP_RECT.y, SLEEP_RECT.w, SLEEP_RECT.h, 10, '#3d4a6b');
    text('🌙 Sleep (N)', SLEEP_RECT.x + SLEEP_RECT.w / 2, SLEEP_RECT.y + 38, 17, '#ffffff', 'center', true);
  }

  function drawOverlay(title, lines, prompt) {
    context.fillStyle = 'rgba(40,32,18,0.45)'; context.fillRect(0, 0, FIELD.width, FIELD.height);
    const w = 640; const h = 150 + lines.length * 30 + 60; const x = (FIELD.width - w) / 2; const y = (FIELD.height - h) / 2;
    roundRect(x, y, w, h, 16, PALETTE.panel);
    text(title, FIELD.width / 2, y + 66, 38, PALETTE.ink, 'center', true);
    lines.forEach((line, i) => text(line, FIELD.width / 2, y + 118 + i * 30, 17.5, PALETTE.muted, 'center'));
    text(prompt, FIELD.width / 2, y + h - 28, 18, PALETTE.accent, 'center', true);
  }

  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#5d8a48'; context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    const season = seasonOf(Math.min(state.day, RUN_DAYS));
    context.fillStyle = season === 'Spring' ? PALETTE.skySpring : season === 'Summer' ? PALETTE.skySummer : PALETTE.skyAutumn;
    context.fillRect(0, 0, FIELD.width, 118);
    context.fillStyle = PALETTE.grass; context.fillRect(0, 118, FIELD.width, FIELD.height - 118);
    context.fillStyle = PALETTE.path; context.fillRect(0, 616, FIELD.width, 104);
    drawTop(state);
    drawBeds(state);
    drawGardener(state);
    drawPanel(state);
    drawTools(state);
    if (screen === SCREEN_TITLE) drawOverlay('SUNLOOM GARDEN', [
      'Plant, water, harvest — earn 600 coins before autumn ends.',
      'Crops grow overnight, only in soil that drank enough.',
      'Water carries between days. Seasons reward different crops.',
      best ? `Best season so far: ${best} coins earned` : 'Your first season awaits.',
    ], 'Click or press Space to start gardening');
    else if (screen === SCREEN_PAUSED) drawOverlay('Paused', ['The garden waits, patient as soil.'], 'Press P to keep gardening');
    else if (screen === SCREEN_OVER) drawOverlay('THE SEASON IS OVER', [
      `You earned ${state.earned} coins (goal ${GOAL_COINS}).`,
      `Rating: ${ratingFor(state.earned)}`,
      `Basket: ${CROPS.map((c) => `${c.short} ×${state.basket[c.id]}`).join(' · ')}`,
      best ? `Best season: ${best} coins` : '',
    ], 'Click or press Space for a new season');
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical };
}
