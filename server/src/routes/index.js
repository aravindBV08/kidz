import { Router } from 'express';
import * as c from '../controllers/index.js';
import { validate } from '../middleware/index.js';

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const r = Router();

r.get('/categories', wrap(c.getCategories));
r.get('/items', validate(c.schemas.itemsQuery, 'query'), wrap(c.getItems));
r.get('/items/:id', wrap(c.getItem));
r.get('/favorites', validate(c.schemas.favoritesQuery, 'query'), wrap(c.getFavorites));
r.post('/favorites', validate(c.schemas.favorite), wrap(c.postFavorite));
r.post('/analytics/play', validate(c.schemas.play), wrap(c.postPlay));

export default r;
