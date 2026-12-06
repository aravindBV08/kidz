import raw from './items.json';

export const categories = raw.categories;
export const items = raw.items;
export const itemById = Object.fromEntries(items.map((i) => [i.id, i]));
export const itemsByCategory = (cat) => items.filter((i) => i.category === cat);
