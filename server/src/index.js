import { app } from './app.js';
import { config } from './lib/config.js';
import { connectDb } from './lib/db.js';

await connectDb();
app.listen(config.port, () => console.log(`[api] listening on http://localhost:${config.port}`));
