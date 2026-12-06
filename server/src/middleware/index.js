import { ZodError } from 'zod';

export const validate = (schema, source = 'body') => (req, _res, next) => {
  try {
    const parsed = schema.parse(req[source]);
    // Express 5 makes req.query read-only, so keep parsed values on req.valid too.
    req.valid = { ...(req.valid || {}), [source]: parsed };
    if (source !== 'query') req[source] = parsed;
    next();
  } catch (e) {
    next(e);
  }
};

export const notFound = (_req, res) => res.status(404).json({ error: 'Not found' });

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: 'Invalid request', details: err.issues });
  }
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
};
