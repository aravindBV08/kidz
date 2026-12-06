# Koushik Kidzz Playing Zone

A mobile-first 3D play world for kids. Choose a Boy or Girl doll, pick one of five places
(Garden, House, Farm Land, School, Temple), tap a toy and the doll walks over and plays with it.
Drag to rotate 360 degrees, pinch to zoom.

**Stack:** React (Vite) + React Three Fiber + drei + Zustand + Framer Motion + Tailwind CSS, Node/Express, MongoDB (Mongoose).

## Quick start
```bash
npm install
npm run dev          # API on :4000, client on :5173
```
Open http://localhost:5173 (use your browser's phone view, 360-430px wide, for the main layout).

No database is required in development: without `MONGO_URI` the API serves `shared/items.json` from memory.

### With MongoDB
```bash
cp server/.env.example server/.env     # set MONGO_URI (local or Atlas)
npm run seed                            # loads 5 categories + 180 items
npm run dev
```
### Client environment (`client/.env`)
| Variable | Purpose |
|---|---|
| `VITE_API_URL` | API origin, e.g. `http://localhost:4000`. Leave empty to run offline (favourites stay in localStorage, no play stats). |
| `VITE_ASSET_BASE` | Where GLB/audio files live. Default `/assets`. Set to a CDN (Cloudinary/S3) URL in production. |

### Server environment (`server/.env`)
`PORT`, `MONGO_URI`, `CLIENT_ORIGIN` (comma separated list of allowed origins).

## How it works
- **Data:** `shared/items.json` is the single source of truth (5 categories, 180 items, each with `emoji`, `model`, `animation`, `sound`, `dollAnchor`). The client copies it on `dev`/`build` (`client/scripts/sync-shared.mjs`), the server seeds from it.
- **Tap flow:** `ItemGrid` -> `store.playItem` -> `DollCharacter` walks to the anchor (smooth tween), blends from `idle` to the item's action, `PlayItem` pops the item in, a sound plays, `Confetti` bursts, "Playing: ..." label shows. Tap another item to switch, or Stop to return to the centre.
- **Placeholders:** `ProceduralDoll` + `PlayItem` primitives + procedural environments mean everything works before any Blender model exists.
- **Real models:** drop `.glb` files into `client/public/assets/models/`. See `blender/README.md`. The app detects them automatically and falls back per file if one is missing.

## Project structure
```
client/src/{components,scenes,models,hooks,store,pages,i18n,lib,data}
server/src/{routes,controllers,models,seed,middleware,lib}
shared/items.json
blender/{README.md,CHECKLIST.md,export_all.py}
```
Key components: `DollCharacter`, `PlayItem`, `CategoryButton`, `ItemGrid`, `BottomSheet`, `StageCanvas`.

## API
`GET /api/categories` - `GET /api/items?category=garden&search=swing&page=1` - `GET /api/items/:id`
`GET /api/favorites?deviceId=` - `POST /api/favorites {deviceId,itemId,on}` - `POST /api/analytics/play {itemId,category,character}`
Validated with zod; helmet, CORS, rate limiting and an error middleware are enabled.

## Deployment
- **Client (Vercel/Netlify):** root `client`, build `npm run build`, output `dist`. Set `VITE_API_URL` and (optionally) `VITE_ASSET_BASE`. If the repo root is not the monorepo, make sure `client/src/data/items.json` is committed.
- **Server (Render/Railway):** root `server`, start `npm start`. Set `MONGO_URI` (MongoDB Atlas), `CLIENT_ORIGIN`. When deploying `server` alone, copy `shared/items.json` to `server/src/data/items.json`. Run `npm run seed` once.
- **Assets:** keep GLB/audio on a CDN and set `VITE_ASSET_BASE`, or serve them from `server/public/assets`.

## Choices made (change freely)
- Item icons are emoji (the `icon` field is reserved for future SVGs).
- School (30) and Temple (20) item lists are my proposal; edit `shared/items.json` and `blender/CHECKLIST.md`.
- Category switching happens with the five round buttons on the stage; the sheet chips filter All / Favourites / Recent.
- The sound effects are synthesised with WebAudio until real `.mp3` files are added.
- Language toggle covers the interface (English, Telugu, Hindi, Kannada); item names are English for now.
- Settings sit behind a small parental gate (a multiplication question).
- PWA: installable, app shell cached; GLB/audio are cached on first use.
