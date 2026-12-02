// Boot and the one loop for SUNLOOM GARDEN. The garden's rules live in garden.js; this file
// only routes input to them: arrows/WASD and the mouse move the bed selection (the gardener
// walks to stand beside it), clicks and Space use the current tool, number keys and the tool
// bar pick a tool, Q/E cycle the seed, shop rows buy seeds, and N — or the Sleep button —
// ends the day so the crops can drink and grow overnight.
//
// ?seed=N fixes the weather and weeds. ?shot=start|play|harvest|end stages that scene,
// paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, BEDS } from './config.js';
import { CROPS, TOOLS } from './crops.js';
import { createGarden } from './garden.js';
import { createRandom } from './random.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_SLEEP, createInput } from './input.js';
import { createAudio } from './audio.js';
import { SLEEP_RECT, buyRect, createRenderer, plotRect, ratingFor, seedRowRect, toolRect, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const garden = createGarden(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* private windows: best lasts the visit */ }
}
function gardenerHome() {
  const r = plotRect(garden.state.selected);
  garden.state.gardener.x = r.x + r.w - 2;
  garden.state.gardener.y = r.y + r.h + 6;
}
gardenerHome();

function runShot(name) {
  const scene = stageShot(name, garden);
  let best = readBest();
  if (scene.screen === SCREEN_OVER) best = Math.max(best, garden.state.earned);
  let painted = 0;
  function paint() {
    renderer.draw(garden.state, scene.screen, best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

function runGame() {
  const input = createInput(canvas, renderer.toLogical);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let moveCooldown = 0;
  let last = performance.now();

  function announce(message) { status.textContent = message; }
  function startGame() {
    garden.reset(); gardenerHome();
    screen = SCREEN_PLAY;
    announce('A new season. Plant, water and harvest before autumn ends.');
  }
  function finishIfDone() {
    if (!garden.state.finished) return;
    screen = SCREEN_OVER;
    if (garden.state.earned > best) { best = garden.state.earned; saveBest(best); }
    announce(`Season over. You earned ${garden.state.earned} coins. Rating ${ratingFor(garden.state.earned)}.`);
  }
  function playResult(result) {
    if (result === 'water') audio.water();
    else if (result === 'plant') audio.plant();
    else if (result === 'harvest') { audio.harvest(); audio.coin(); }
    else if (result === 'weed' || result === 'clear') audio.weed();
    else audio.error();
  }
  function useSelected() { playResult(garden.useTool(garden.state.selected)); }
  function sleep() {
    audio.sleep();
    garden.endDay();
    gardenerHome();
    finishIfDone();
    if (screen === SCREEN_PLAY) announce(garden.state.lastNight || 'A new day.');
  }

  function handleClick(x, y) {
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) { startGame(); return; }
    if (screen !== SCREEN_PLAY) return;
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inRect(x, y, buyRect(i))) { if (garden.buySeed(CROPS[i].id)) audio.coin(); else audio.error(); return; }
      if (inRect(x, y, seedRowRect(i))) { garden.state.seedIndex = i; audio.plant(); return; }
    }
    for (let i = 0; i < TOOLS.length; i += 1) if (inRect(x, y, toolRect(i))) { garden.state.tool = TOOLS[i]; return; }
    if (inRect(x, y, SLEEP_RECT)) { sleep(); return; }
    for (let i = 0; i < garden.state.plots.length; i += 1) {
      if (inRect(x, y, plotRect(i))) {
        garden.state.selected = i; gardenerHome();
        useSelected();
        return;
      }
    }
  }

  function handleKeys(dt) {
    const toolKey = input.takeToolKey();
    if (toolKey >= 1 && toolKey <= TOOLS.length) garden.state.tool = TOOLS[toolKey - 1];
    const seedStep = input.takeSeedStep();
    if (seedStep) garden.state.seedIndex = (garden.state.seedIndex + seedStep + CROPS.length) % CROPS.length;
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
      else if (screen === SCREEN_PLAY) useSelected();
    }
    if ((actions & ACTION_SLEEP) && screen === SCREEN_PLAY) sleep();
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    }
    // grid movement with a repeat delay, so one tap is one bed
    moveCooldown -= dt;
    if (screen === SCREEN_PLAY && moveCooldown <= 0) {
      let dx = 0; let dy = 0;
      if (input.held.has('ArrowLeft') || input.held.has('KeyA')) dx = -1;
      if (input.held.has('ArrowRight') || input.held.has('KeyD')) dx = 1;
      if (input.held.has('ArrowUp') || input.held.has('KeyW')) dy = -1;
      if (input.held.has('ArrowDown') || input.held.has('KeyS')) dy = 1;
      if (dx || dy) {
        const col = Math.min(BEDS.cols - 1, Math.max(0, (garden.state.selected % BEDS.cols) + dx));
        const row = Math.min(BEDS.rows - 1, Math.max(0, Math.floor(garden.state.selected / BEDS.cols) + dy));
        garden.state.selected = row * BEDS.cols + col;
        gardenerHome();
        moveCooldown = 0.16;
      }
    }
    // hovering a bed selects it and brings the gardener over
    if (screen === SCREEN_PLAY && input.pointer.x >= 0) {
      for (let i = 0; i < garden.state.plots.length; i += 1) {
        if (inRect(input.pointer.x, input.pointer.y, plotRect(i))) {
          if (garden.state.selected !== i) { garden.state.selected = i; gardenerHome(); }
          break;
        }
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    const click = input.takeClick();
    if (click) handleClick(click.x, click.y);
    handleKeys(dt);
    if (garden.state.actionFlash > 0) garden.state.actionFlash = Math.max(0, garden.state.actionFlash - dt);
    renderer.draw(garden.state, screen, best);
  }
  announce('Sunloom Garden. Click or press Space to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
