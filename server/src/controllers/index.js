import { z } from 'zod';
import { Category, Item, Favorite, PlayStat } from '../models/index.js';
import { dbReady } from '../lib/db.js';
import { loadSharedItems } from '../lib/sharedItems.js';

const shared = loadSharedItems();
// In-memory fallbacks so the API works without MongoDB.
const memFavs = new Map(); // deviceId -> Set(itemId)
const memStats = new Map(); // `${itemId}:${character}` -> { itemId, category, character, count }

export const schemas = {
  itemsQuery: z.object({
    category: z.string().optional(),
    search: z.string().trim().max(60).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(60),
  }),
  favorite: z.object({ deviceId: z.string().min(6).max(80), itemId: z.string().min(1).max(80), on: z.boolean().default(true) }),
  favoritesQuery: z.object({ deviceId: z.string().min(6).max(80) }),
  play: z.object({ itemId: z.string().min(1).max(80), category: z.string().max(40), character: z.enum(['boy', 'girl']) }),
};

export async function getCategories(_req, res) {
  res.json(dbReady() ? await Category.find({}, { _id: 0, __v: 0 }).lean() : shared.categories);
}

export async function getItems(req, res) {
  const { category, search, page, limit } = req.valid.query;
  if (dbReady()) {
    const q = {};
    if (category) q.category = category;
    if (search) q.name = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const [items, total] = await Promise.all([
      Item.find(q, { _id: 0, __v: 0 }).skip((page - 1) * limit).limit(limit).lean(),
      Item.countDocuments(q),
    ]);
    return res.json({ items, total, page, limit });
  }
  let list = shared.items;
  if (category) list = list.filter((i) => i.category === category);
  if (search) list = list.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()));
  res.json({ items: list.slice((page - 1) * limit, page * limit), total: list.length, page, limit });
}

export async function getItem(req, res) {
  const item = dbReady()
    ? await Item.findOne({ id: req.params.id }, { _id: 0, __v: 0 }).lean()
    : shared.items.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
}

export async function postFavorite(req, res) {
  const { deviceId, itemId, on } = req.body;
  if (dbReady()) {
    if (on) await Favorite.updateOne({ deviceId, itemId }, { deviceId, itemId }, { upsert: true });
    else await Favorite.deleteOne({ deviceId, itemId });
  } else {
    const set = memFavs.get(deviceId) || new Set();
    if (on) set.add(itemId); else set.delete(itemId);
    memFavs.set(deviceId, set);
  }
  res.status(204).end();
}

export async function getFavorites(req, res) {
  const { deviceId } = req.valid.query;
  const ids = dbReady()
    ? (await Favorite.find({ deviceId }).lean()).map((f) => f.itemId)
    : [...(memFavs.get(deviceId) || [])];
  res.json({ itemIds: ids });
}

export async function postPlay(req, res) {
  const { itemId, category, character } = req.body;
  if (dbReady()) {
    await PlayStat.updateOne({ itemId, character }, { $set: { category }, $inc: { count: 1 } }, { upsert: true });
  } else {
    const k = `${itemId}:${character}`;
    const row = memStats.get(k) || { itemId, category, character, count: 0 };
    row.count += 1;
    memStats.set(k, row);
  }
  res.status(204).end();
}
