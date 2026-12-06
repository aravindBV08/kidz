// Tiny WebAudio synth so every item has a sound effect even before real .mp3 files exist.
// If /assets/sounds/<item.sound> exists it is used instead.
import { soundUrl } from './config.js';

let ctx;
const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());

const SCALES = {
  swing: [392, 440, 392, 349], slide: [784, 659, 523, 392], seesaw: [330, 392, 330, 392], spin: [440, 494, 523, 587],
  climb: [262, 294, 330, 349, 392], dig_sand: [196, 220, 196], crawl: [220, 262, 220], balance: [330, 349, 330],
  rock: [294, 349, 294, 349], jump: [523, 659, 784], ride: [392, 523, 392, 523], kick_ball: [196, 392], bat_ball: [220, 440],
  throw: [440, 554, 659], build_blocks: [262, 330, 392, 523], draw: [523, 587, 659], play_music: [523, 659, 784, 659, 523],
  hug_toy: [392, 440, 523], dance: [523, 587, 659, 784], read: [330, 392, 440], write: [440, 494], ring_bell: [880, 880, 1175],
  pray: [294, 440, 587], run: [330, 392, 330, 392], happy_jump: [523, 659, 784],
};

function blip(freq, start, dur, type = 'sine', gain = 0.12) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, c.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start);
  o.stop(c.currentTime + start + dur + 0.05);
}

export function playItemSound(item) {
  try {
    ac().resume?.();
    const notes = SCALES[item.animation] || SCALES.happy_jump;
    const type = ['ring_bell', 'play_music', 'pray'].includes(item.animation) ? 'triangle' : 'sine';
    notes.forEach((f, i) => blip(f, i * 0.12, 0.28, type));
  } catch { /* audio blocked: ignore */ }
}

export function pop() {
  try { ac().resume?.(); blip(660, 0, 0.1, 'triangle', 0.1); } catch { /* noop */ }
}

// Gentle looping background melody (pentatonic). Returns a stop() function.
export function startMusic() {
  const pent = [262, 294, 330, 392, 440, 523];
  let i = 0;
  const id = setInterval(() => {
    try { blip(pent[(i * 3 + (i >> 2)) % pent.length], 0, 0.7, 'sine', 0.035); } catch { /* noop */ }
    i += 1;
  }, 650);
  return () => clearInterval(id);
}

export { soundUrl };
