// The garden itself: bed state, the tools' effects, and what happens overnight. This file holds
// every rule and no drawing, so the screenshot scenes and the live game share one truth.
// Moisture carries between days: a bed watered well tonight is still damp tomorrow morning,
// and a thirsty crop simply waits, growing only on nights it drank enough.

import { DAYS_PER_SEASON, ENERGY_PER_DAY, MOISTURE, PLOT_COUNT, RUN_DAYS, SEASONS, START_COINS } from './config.js';
import { CROPS, TOOL_HARVEST, TOOL_HOE, TOOL_SEED, TOOL_WATER, cropById, sellValue } from './crops.js';

export const WEATHER_SUNNY = 'Sunny';
export const WEATHER_CLOUDY = 'Cloudy';
export const WEATHER_RAIN = 'Rain';

export function seasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

function rollWeather(random, season) {
  const rainChance = season === 'Summer' ? 0.16 : season === 'Spring' ? 0.3 : 0.24;
  const roll = random();
  if (roll < rainChance) return WEATHER_RAIN;
  if (roll < rainChance + 0.28) return WEATHER_CLOUDY;
  return WEATHER_SUNNY;
}

export function createGarden(random) {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    plots.push({ cropId: null, growth: 0, moisture: 42, weed: false, picksLeft: 0 });
  }
  const state = {
    day: 1, coins: START_COINS, earned: 0, energy: ENERGY_PER_DAY,
    weather: WEATHER_SUNNY, selected: 7, tool: TOOL_WATER, seedIndex: 0,
    seeds: { radish: 3, strawberry: 2, tomato: 2, corn: 0, pumpkin: 0 },
    basket: { radish: 0, strawberry: 0, tomato: 0, corn: 0, pumpkin: 0 },
    plots, finished: false, lastNight: '', gardener: { x: 0, y: 0 },
    fx: [], actionFlash: 0,
  };

  function spendEnergy() {
    if (state.energy <= 0) return false;
    state.energy -= 1;
    return true;
  }

  /** Apply the current tool to a plot. Returns a short result word the caller turns into sound. */
  function useTool(index) {
    const plot = state.plots[index];
    if (!plot || state.finished) return 'no';
    if (state.tool === TOOL_WATER) {
      if (!spendEnergy()) return 'tired';
      plot.moisture = MOISTURE.watered;
      state.actionFlash = 0.45;
      return 'water';
    }
    if (state.tool === TOOL_SEED) {
      const crop = CROPS[state.seedIndex];
      if (plot.cropId) return 'no';
      if (state.seeds[crop.id] <= 0) return 'noseed';
      if (!spendEnergy()) return 'tired';
      state.seeds[crop.id] -= 1;
      plot.cropId = crop.id;
      plot.growth = 0;
      plot.picksLeft = crop.regrow ? 2 : 1;
      return 'plant';
    }
    if (state.tool === TOOL_HARVEST) {
      if (!plot.cropId) return 'no';
      const crop = cropById(plot.cropId);
      if (plot.growth < crop.days) return 'no';
      if (!spendEnergy()) return 'tired';
      const value = sellValue(crop, seasonOf(state.day));
      state.coins += value;
      state.earned += value;
      state.basket[crop.id] += 1;
      plot.picksLeft -= 1;
      if (crop.regrow && plot.picksLeft > 0) plot.growth = crop.days - 1;
      else { plot.cropId = null; plot.growth = 0; }
      state.actionFlash = 0.45;
      return 'harvest';
    }
    if (state.tool === TOOL_HOE) {
      if (!plot.weed && !plot.cropId) return 'no';
      if (!spendEnergy()) return 'tired';
      if (plot.weed) { plot.weed = false; return 'weed'; }
      plot.cropId = null; plot.growth = 0; // hoeing a crop out is allowed — and final
      return 'clear';
    }
    return 'no';
  }

  function buySeed(cropId) {
    const crop = cropById(cropId);
    if (state.coins < crop.seedPrice || state.finished) return false;
    state.coins -= crop.seedPrice;
    state.seeds[cropId] += 1;
    return true;
  }

  /** Sleep: crops drink and grow, weeds creep in, tomorrow's weather arrives. */
  function endDay() {
    if (state.finished) return;
    const season = seasonOf(state.day);
    let grew = 0; let thirsty = 0;
    for (const plot of state.plots) {
      if (plot.cropId) {
        const crop = cropById(plot.cropId);
        const inSeason = crop.seasons.includes(season);
        const drank = plot.moisture >= MOISTURE.thirsty;
        const growsTonight = drank && !plot.weed && (inSeason || plot.moisture >= 60);
        if (growsTonight && plot.growth < crop.days) { plot.growth += 1; grew += 1; }
        if (!drank) thirsty += 1;
        let drink = MOISTURE.drinkMin + random() * (MOISTURE.drinkMax - MOISTURE.drinkMin);
        if (state.weather === WEATHER_SUNNY) drink += MOISTURE.sunnyExtraDry;
        plot.moisture = Math.max(0, Math.round(plot.moisture - drink));
      } else {
        plot.moisture = Math.max(0, plot.moisture - 14);
      }
    }
    // Weeds take two empty or neglected beds overnight.
    for (let n = 0; n < 2; n += 1) {
      const plot = state.plots[Math.floor(random() * state.plots.length)];
      if (plot && !plot.weed && random() < 0.55) plot.weed = true;
    }
    state.day += 1;
    if (state.day > RUN_DAYS) {
      state.finished = true;
      state.lastNight = `The season is over. You earned ${state.earned} coins in all.`;
      return;
    }
    state.weather = rollWeather(random, seasonOf(state.day));
    if (state.weather === WEATHER_RAIN) {
      for (const plot of state.plots) plot.moisture = Math.max(plot.moisture, MOISTURE.rain);
    }
    state.energy = ENERGY_PER_DAY;
    state.lastNight = grew > 0
      ? `${grew} crop${grew === 1 ? '' : 's'} grew overnight${thirsty ? ` · ${thirsty} went thirsty` : ''}.`
      : 'Nothing grew — check the water and the weeds.';
  }

  function reset() {
    const fresh = createGarden(random);
    Object.assign(state, fresh.state);
  }

  return { state, useTool, buySeed, endDay, reset };
}

/** A 0..1 growth stage for drawing: 0 seeds, then sprout, leafy, and 1 is ripe. */
export function growthStage(plot) {
  if (!plot.cropId) return -1;
  const crop = cropById(plot.cropId);
  return plot.growth / crop.days;
}
export function isRipe(plot) {
  if (!plot.cropId) return false;
  return plot.growth >= cropById(plot.cropId).days;
}
