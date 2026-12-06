import { API_BASE } from './config.js';

function deviceId() {
  let id = localStorage.getItem('kkpz-device');
  if (!id) {
    id = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now();
    localStorage.setItem('kkpz-device', id);
  }
  return id;
}

// Fire-and-forget helpers: the app is fully usable offline, the API only adds sync + stats.
const post = (path, body) => {
  if (!API_BASE) return;
  fetch(`${API_BASE}/api${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => {});
};

export const trackPlay = (item, character) => post('/analytics/play', { itemId: item.id, category: item.category, character });
export const syncFavorite = (itemId, on) => post('/favorites', { deviceId: deviceId(), itemId, on });
