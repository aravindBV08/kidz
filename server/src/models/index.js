import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const Category = model('Category', new Schema({
  id: { type: String, unique: true, required: true },
  name: String,
  emoji: String,
  color: String,
}));

export const Item = model('Item', new Schema({
  id: { type: String, unique: true, required: true },
  name: { type: String, required: true, index: true },
  category: { type: String, required: true, index: true },
  icon: String,
  emoji: String,
  model: String,
  animation: String,
  sound: String,
  dollAnchor: String,
  tags: [String],
}));

export const Favorite = model('Favorite', new Schema({
  deviceId: { type: String, required: true, index: true },
  itemId: { type: String, required: true },
}, { timestamps: true }).index({ deviceId: 1, itemId: 1 }, { unique: true }));

export const PlayStat = model('PlayStat', new Schema({
  itemId: { type: String, required: true },
  category: String,
  character: { type: String, enum: ['boy', 'girl'] },
  count: { type: Number, default: 0 },
}).index({ itemId: 1, character: 1 }, { unique: true }));
