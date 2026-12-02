// Synthesized WebAudio sounds — no audio files. Each garden action gets a tiny voice:
// a soft pop for a seed, a falling splash for the watering can, a bright chime for a harvest,
// a coin tick for a purchase and a low lullaby arpeggio when the gardener sleeps.

export function createAudio() {
  let context = null;
  function ac() {
    if (!context) {
      try { context = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }
  function tone(freq, dur, type, gain, slideTo) {
    const a = ac(); if (!a) return;
    const osc = a.createOscillator(); const g = a.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, a.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    osc.connect(g).connect(a.destination);
    osc.start(); osc.stop(a.currentTime + dur);
  }
  function splash() {
    const a = ac(); if (!a) return;
    const buffer = a.createBuffer(1, a.sampleRate * 0.25, a.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = a.createBufferSource(); src.buffer = buffer;
    const filter = a.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 1400;
    const g = a.createGain(); g.gain.value = 0.12;
    src.connect(filter).connect(g).connect(a.destination); src.start();
  }
  return {
    plant() { tone(320, 0.12, 'sine', 0.15, 180); },
    water() { splash(); tone(600, 0.3, 'sine', 0.05, 240); },
    harvest() { tone(660, 0.12, 'triangle', 0.16); setTimeout(() => tone(880, 0.18, 'triangle', 0.16), 70); },
    coin() { tone(1180, 0.09, 'square', 0.07); setTimeout(() => tone(1560, 0.14, 'square', 0.07), 60); },
    weed() { tone(220, 0.1, 'sawtooth', 0.06, 160); },
    error() { tone(150, 0.16, 'square', 0.08); },
    sleep() { [523, 440, 392, 330].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sine', 0.1), i * 110)); },
  };
}
