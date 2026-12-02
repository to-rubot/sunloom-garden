// Every tuning number and colour for SUNLOOM GARDEN in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule depends on screen size.

export const FIELD = { width: 1280, height: 720 };

/** The beds: a 6 by 4 grid the whole game is played on. */
export const BEDS = { cols: 6, rows: 4, x: 56, y: 150, plot: 104, gap: 14 };
export const PLOT_COUNT = BEDS.cols * BEDS.rows;

/** One season is 7 days; a full run is spring, summer and autumn, then the reckoning. */
export const SEASONS = ['Spring', 'Summer', 'Autumn'];
export const DAYS_PER_SEASON = 7;
export const RUN_DAYS = SEASONS.length * DAYS_PER_SEASON;

/** Coins earned across the whole run that the season-end rating is judged against. */
export const GOAL_COINS = 600;

/** Energy: every bed action costs 1 sun; sleeping restores them all. */
export const ENERGY_PER_DAY = 16;

export const START_COINS = 30;

/** Soil moisture is 0..100. A crop drinks overnight; below THIRSTY it stops growing. */
export const MOISTURE = { watered: 100, thirsty: 30, drinkMin: 28, drinkMax: 52, rain: 92, sunnyExtraDry: 12 };

export const PALETTE = {
  skySpring: '#bfe8c8', skySummer: '#aee3f5', skyAutumn: '#f7d9a8',
  grass: '#79b657', grassDark: '#679c49', path: '#e8d8ae',
  soilDry: '#b08954', soilWet: '#7a5a34', bedFrame: '#6e4f2a',
  panel: '#fff8ea', panelEdge: '#d9c491', ink: '#3d3125', muted: '#8a7a5f',
  accent: '#e8873a', gold: '#f2b63c', leaf: '#4e9b47', leafDark: '#35702f',
  water: '#4aa8dd', danger: '#d95f4b', white: '#ffffff',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best season rating is kept between visits (this browser only). */
export const BEST_KEY = 'sunloom-garden.best';
