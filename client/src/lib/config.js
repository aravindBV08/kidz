// Where GLB + audio files live. Point VITE_ASSET_BASE at a CDN (Cloudinary/S3) in production.
export const ASSET_BASE = (import.meta.env.VITE_ASSET_BASE || '/assets').replace(/\/$/, '');
export const API_BASE = import.meta.env.VITE_API_URL || ''; // e.g. http://localhost:4000 ; empty = analytics/favorites sync off
export const modelUrl = (file) => `${ASSET_BASE}/models/${file}`;
export const soundUrl = (file) => `${ASSET_BASE}/sounds/${file}`;
