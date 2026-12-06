// Procedural "animation clips" for the placeholder doll.
// Each pose returns target rotations/offsets; DollCharacter lerps toward them every frame,
// which behaves like a ~0.4s crossFadeTo between clips. Real GLB dolls use Blender Actions instead.
const s = Math.sin;
const PI = Math.PI;

const base = () => ({ armL: [0, 0, 0.15], armR: [0, 0, -0.15], legL: 0, legR: 0, y: 0, tiltZ: 0, tiltX: 0, headY: 0 });

export function pose(action, t) {
  const p = base();
  switch (action) {
    case 'walk':
    case 'run': {
      const f = action === 'run' ? 11 : 7, a = action === 'run' ? 0.9 : 0.55;
      p.legL = s(t * f) * a; p.legR = -s(t * f) * a;
      p.armL = [-s(t * f) * a, 0, 0.1]; p.armR = [s(t * f) * a, 0, -0.1];
      p.y = Math.abs(s(t * f)) * 0.06; p.tiltX = 0.08;
      break;
    }
    case 'wave':
      p.armR = [0, 0, -2.5 + s(t * 9) * 0.35]; p.headY = s(t * 3) * 0.15;
      break;
    case 'happy_jump':
    case 'jump':
      p.y = Math.abs(s(t * 6)) * 0.5; p.armL = [0, 0, 2.4]; p.armR = [0, 0, -2.4]; p.legL = 0.3; p.legR = -0.3;
      break;
    case 'swing':
      p.tiltX = s(t * 3) * 0.25; p.legL = -1.2 + s(t * 3) * 0.5; p.legR = -1.2 + s(t * 3) * 0.5;
      p.armL = [-1.1, 0, 0.1]; p.armR = [-1.1, 0, -0.1]; p.y = 0.45;
      break;
    case 'slide':
      p.legL = -1.3; p.legR = -1.3; p.armL = [0, 0, 2.2]; p.armR = [0, 0, -2.2]; p.tiltX = -0.2; p.y = 0.2 + s(t * 4) * 0.08;
      break;
    case 'seesaw':
      p.y = 0.3 + s(t * 3) * 0.25; p.legL = -1.2; p.legR = -1.2; p.armL = [-1.2, 0, 0.1]; p.armR = [-1.2, 0, -0.1];
      break;
    case 'spin':
      p.armL = [0, 0, 1.6]; p.armR = [0, 0, -1.6]; p.legL = -1.2; p.legR = -1.2; p.y = 0.2;
      break;
    case 'ride':
      p.legL = s(t * 8) * 0.9 - 0.6; p.legR = -s(t * 8) * 0.9 - 0.6; p.armL = [-1.2, 0, 0.1]; p.armR = [-1.2, 0, -0.1]; p.y = 0.25; p.tiltX = 0.15;
      break;
    case 'rock':
      p.tiltX = s(t * 4) * 0.3; p.legL = -1.2; p.legR = -1.2; p.armL = [-1.2, 0, 0.1]; p.armR = [-1.2, 0, -0.1]; p.y = 0.3;
      break;
    case 'kick_ball':
      p.legR = s(t * 7) * 1.0 - 0.1; p.armL = [0, 0, 1.0]; p.armR = [0, 0, -1.0]; p.tiltX = -s(t * 7) * 0.1;
      break;
    case 'bat_ball':
      p.armL = [-1.4, 0, s(t * 6) * 0.9]; p.armR = [-1.4, 0, s(t * 6) * 0.9 - 0.3]; p.headY = 0.4; p.tiltZ = s(t * 6) * 0.1;
      break;
    case 'throw':
      p.armR = [-s(t * 6) * 2.4 - 0.5, 0, -0.3]; p.armL = [0, 0, 0.4]; p.tiltX = s(t * 6) * 0.1;
      break;
    case 'climb':
      p.armL = [-2.6 + s(t * 5) * 0.4, 0, 0.1]; p.armR = [-2.6 - s(t * 5) * 0.4, 0, -0.1]; p.legL = s(t * 5) * 0.7; p.legR = -s(t * 5) * 0.7; p.y = Math.abs(s(t * 2.5)) * 0.1;
      break;
    case 'crawl':
      p.tiltX = 1.1; p.armL = [-1.4, 0, 0.1]; p.armR = [-1.4, 0, -0.1]; p.legL = s(t * 6) * 0.6; p.legR = -s(t * 6) * 0.6; p.y = -0.35;
      break;
    case 'balance':
      p.armL = [0, 0, 1.5 + s(t * 3) * 0.3]; p.armR = [0, 0, -1.5 + s(t * 3) * 0.3]; p.tiltZ = s(t * 3) * 0.12; p.legL = s(t * 3) * 0.2;
      break;
    case 'dig_sand':
      p.tiltX = 0.7; p.armL = [-0.9 + s(t * 6) * 0.7, 0, 0.1]; p.armR = [-0.9 - s(t * 6) * 0.7, 0, -0.1]; p.y = -0.12;
      break;
    case 'build_blocks':
      p.tiltX = 0.4; p.armL = [-1.4 + s(t * 4) * 0.3, 0, 0.4]; p.armR = [-1.4 - s(t * 4) * 0.3, 0, -0.4]; p.headY = s(t * 2) * 0.2;
      break;
    case 'draw':
    case 'write':
      p.tiltX = 0.3; p.armR = [-1.5 + s(t * 9) * 0.1, 0, -0.5 + s(t * 7) * 0.35]; p.armL = [-0.6, 0, 0.3]; p.headY = 0.2;
      break;
    case 'play_music':
      p.armL = [-1.2 + s(t * 8) * 0.4, 0, 0.3]; p.armR = [-1.2 - s(t * 8) * 0.4, 0, -0.3]; p.tiltZ = s(t * 4) * 0.1; p.y = Math.abs(s(t * 4)) * 0.05;
      break;
    case 'hug_toy':
      p.armL = [-1.1, 0, -0.7]; p.armR = [-1.1, 0, 0.7]; p.tiltZ = s(t * 2.5) * 0.08; p.headY = s(t * 2) * 0.2;
      break;
    case 'dance':
      p.armL = [0, 0, 2.0 + s(t * 6) * 0.5]; p.armR = [0, 0, -2.0 - s(t * 6) * 0.5]; p.tiltZ = s(t * 6) * 0.2; p.y = Math.abs(s(t * 6)) * 0.12; p.legL = s(t * 6) * 0.3; p.legR = -s(t * 6) * 0.3;
      break;
    case 'read':
      p.armL = [-1.3, 0, -0.5]; p.armR = [-1.3, 0, 0.5]; p.tiltX = 0.25; p.headY = s(t * 1.5) * 0.15;
      break;
    case 'ring_bell':
      p.armR = [-2.6 + s(t * 7) * 0.5, 0, -0.1]; p.armL = [0, 0, 0.2];
      break;
    case 'pray':
      p.armL = [-1.2, 0, -0.9]; p.armR = [-1.2, 0, 0.9]; p.tiltX = 0.15 + s(t * 1.5) * 0.04;
      break;
    case 'dig':
      break;
    default: // idle: gentle breathing + sway
      p.y = s(t * 2) * 0.02; p.armL = [0, 0, 0.15 + s(t * 2) * 0.03]; p.armR = [0, 0, -0.15 - s(t * 2) * 0.03]; p.headY = s(t * 0.8) * 0.12;
  }
  return p;
}
export const DOLL_ACTIONS = ['idle', 'wave', 'walk', 'happy_jump'];
export { PI };
