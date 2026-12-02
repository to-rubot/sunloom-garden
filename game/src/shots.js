// The screenshot scenes behind ?shot=start|play|harvest|end. Each scene is staged by playing
// the garden's own rules and then arranging a believable mid-game morning by hand — mixed
// growth stages across the beds, a half-filled basket, the calendar part-way through its
// season — so every screenshot is a real render of the game's own code, and the same seed
// always gives the same frame.
import { WEATHER_CLOUDY, WEATHER_RAIN, WEATHER_SUNNY } from './garden.js';
import { TOOL_HARVEST, TOOL_WATER } from './crops.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, plotRect } from './render.js';

function setPlot(garden, index, cropId, growth, moisture, weed = false) {
  const plot = garden.state.plots[index];
  plot.cropId = cropId; plot.growth = growth; plot.moisture = moisture; plot.weed = weed;
  plot.picksLeft = cropId ? 1 : 0;
}
function standBeside(garden, index) {
  const r = plotRect(index);
  garden.state.selected = index;
  garden.state.gardener.x = r.x + r.w - 2;
  garden.state.gardener.y = r.y + r.h + 6;
}

/** A spring morning, day 5: every growth stage on show, the can in hand over a thirsty tomato. */
function stagePlay(garden) {
  const s = garden.state;
  s.day = 5; s.weather = WEATHER_SUNNY; s.coins = 64; s.earned = 96; s.energy = 11;
  s.seeds = { radish: 2, strawberry: 1, tomato: 2, corn: 1, pumpkin: 0 };
  s.basket = { radish: 3, strawberry: 1, tomato: 0, corn: 0, pumpkin: 0 };
  setPlot(garden, 0, 'radish', 2, 58); setPlot(garden, 1, 'radish', 1, 74);
  setPlot(garden, 2, 'strawberry', 2, 66); setPlot(garden, 3, 'strawberry', 3, 48);
  setPlot(garden, 4, 'tomato', 1, 24); setPlot(garden, 5, 'tomato', 0, 82);
  setPlot(garden, 6, 'radish', 0, 90); setPlot(garden, 7, 'strawberry', 1, 36, true);
  setPlot(garden, 8, null, 0, 55); setPlot(garden, 9, 'tomato', 2, 61);
  setPlot(garden, 12, 'radish', 2, 70); setPlot(garden, 13, null, 0, 40, true);
  setPlot(garden, 18, 'strawberry', 0, 95);
  s.tool = TOOL_WATER; s.seedIndex = 2; s.actionFlash = 0.4;
  s.lastNight = '3 crops grew overnight · 1 went thirsty.';
  standBeside(garden, 4);
  return { screen: SCREEN_PLAY, best: 0 };
}

/** A summer morning, day 11: tall corn and ripe tomatoes, basket filling, harvest tool ready. */
function stageHarvest(garden) {
  const s = garden.state;
  s.day = 11; s.weather = WEATHER_CLOUDY; s.coins = 148; s.earned = 312; s.energy = 9;
  s.seeds = { radish: 1, strawberry: 0, tomato: 3, corn: 2, pumpkin: 1 };
  s.basket = { radish: 4, strawberry: 3, tomato: 2, corn: 1, pumpkin: 0 };
  setPlot(garden, 0, 'corn', 4, 62); setPlot(garden, 1, 'corn', 3, 70);
  setPlot(garden, 2, 'tomato', 3, 55); setPlot(garden, 3, 'tomato', 2, 44);
  setPlot(garden, 4, 'corn', 1, 86); setPlot(garden, 5, 'tomato', 0, 92);
  setPlot(garden, 6, 'corn', 2, 58); setPlot(garden, 7, 'strawberry', 3, 64);
  setPlot(garden, 8, 'tomato', 3, 50); setPlot(garden, 9, null, 0, 35, true);
  setPlot(garden, 12, 'corn', 0, 78); setPlot(garden, 14, 'pumpkin', 2, 68);
  setPlot(garden, 19, 'tomato', 1, 28);
  s.tool = TOOL_HARVEST; s.seedIndex = 3;
  s.lastNight = '5 crops grew overnight.';
  standBeside(garden, 2);
  return { screen: SCREEN_PLAY, best: 0 };
}

/** The title over a young spring garden on a rainy first morning. */
function stageStart(garden) {
  const s = garden.state;
  s.day = 1; s.weather = WEATHER_RAIN;
  setPlot(garden, 1, 'radish', 1, 92); setPlot(garden, 7, 'strawberry', 0, 92);
  setPlot(garden, 8, 'radish', 0, 92);
  s.tool = TOOL_WATER;
  standBeside(garden, 7);
  return { screen: SCREEN_TITLE, best: 0 };
}

/** The reckoning: autumn done, the goal cleared, the basket full. */
function stageEnd(garden) {
  const scene = stageHarvest(garden);
  const s = garden.state;
  s.day = 22; s.finished = true; s.coins = 236; s.earned = 684; s.energy = 16;
  s.weather = WEATHER_SUNNY;
  s.basket = { radish: 9, strawberry: 7, tomato: 8, corn: 6, pumpkin: 3 };
  setPlot(garden, 14, 'pumpkin', 5, 60); setPlot(garden, 15, 'pumpkin', 4, 52);
  return { screen: SCREEN_OVER, best: 684 };
}

export function stageShot(name, garden) {
  garden.reset();
  if (name === 'play') return stagePlay(garden);
  if (name === 'harvest') return stageHarvest(garden);
  if (name === 'end') return stageEnd(garden);
  return stageStart(garden);
}
