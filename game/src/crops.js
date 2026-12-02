// The five crops of SUNLOOM GARDEN. Each pays off on its own schedule: radishes are quick pocket
// money, moon pumpkins are a slow fortune, sun tomatoes keep giving after the first picking.
// `seasons` is where a crop grows at full speed; planted out of season it only grows on a
// well-watered night. `demand` is the season whose market pays the bonus price for it.

export const TOOL_SEED = 'seed';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';
export const TOOL_HOE = 'hoe';
export const TOOLS = [TOOL_SEED, TOOL_WATER, TOOL_HARVEST, TOOL_HOE];

export const CROPS = [
  {
    id: 'radish', name: 'Swift Radish', short: 'Radish',
    days: 2, seedPrice: 4, sellPrice: 11, waterUse: 30,
    seasons: ['Spring', 'Autumn'], demand: 'Spring',
    fruit: '#e85d75', leaf: '#4e9b47', blurb: '2 days · quick coin',
  },
  {
    id: 'strawberry', name: 'Star Strawberry', short: 'Berry',
    days: 3, seedPrice: 8, sellPrice: 24, waterUse: 40,
    seasons: ['Spring', 'Autumn'], demand: 'Autumn',
    fruit: '#e23b3b', leaf: '#3f8f3a', blurb: '3 days · spring & fall',
  },
  {
    id: 'tomato', name: 'Sunloom Tomato', short: 'Tomato',
    days: 3, seedPrice: 9, sellPrice: 22, waterUse: 44, regrow: 2,
    seasons: ['Summer'], demand: 'Summer',
    fruit: '#e8542f', leaf: '#4e9b47', blurb: '3 days · picks twice',
  },
  {
    id: 'corn', name: 'Golden Corn', short: 'Corn',
    days: 4, seedPrice: 11, sellPrice: 34, waterUse: 48,
    seasons: ['Summer'], demand: 'Summer',
    fruit: '#f2b63c', leaf: '#5da24e', blurb: '4 days · tall earner',
  },
  {
    id: 'pumpkin', name: 'Moon Pumpkin', short: 'Pumpkin',
    days: 5, seedPrice: 14, sellPrice: 52, waterUse: 38,
    seasons: ['Autumn'], demand: 'Autumn',
    fruit: '#e8873a', leaf: '#35702f', blurb: '5 days · slow fortune',
  },
];

export function cropById(id) {
  for (const crop of CROPS) if (crop.id === id) return crop;
  return CROPS[0];
}

/** The market bonus: a crop in its demand season sells for half as much again, rounded up. */
export function sellValue(crop, season) {
  return season === crop.demand ? Math.ceil(crop.sellPrice * 1.5) : crop.sellPrice;
}
