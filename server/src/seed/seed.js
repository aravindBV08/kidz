import mongoose from 'mongoose';
import { config } from '../lib/config.js';
import { loadSharedItems } from '../lib/sharedItems.js';
import { Category, Item } from '../models/index.js';

if (!config.mongoUri) {
  console.error('Set MONGO_URI in server/.env before seeding.');
  process.exit(1);
}
const data = loadSharedItems();
await mongoose.connect(config.mongoUri);
await Promise.all([Category.deleteMany({}), Item.deleteMany({})]);
await Category.insertMany(data.categories);
await Item.insertMany(data.items);
console.log(`Seeded ${data.categories.length} categories and ${data.items.length} items.`);
await mongoose.disconnect();
