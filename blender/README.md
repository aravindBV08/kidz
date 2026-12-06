# Blender pipeline

The app works with procedural placeholders. Every real model you export replaces its placeholder automatically:
drop the `.glb` into `client/public/assets/models/` (or your CDN) and reload. No code changes.

## Files the app looks for
| File | Purpose |
|---|---|
| `doll_boy.glb`, `doll_girl.glb` | the two dolls (shared skeleton + action names) |
| `<item.model>` e.g. `swing.glb` | a play item (name comes from `shared/items.json`) |
| `env_garden.glb`, `env_house.glb`, `env_farm.glb`, `env_school.glb`, `env_temple.glb` | optional replacement for each procedural environment |

If a file is missing, or fails to load, the app shows a coloured primitive with the item name above it.

## Modelling guidelines
- Style: cute, rounded, low-poly / clay toy look. Chunky proportions, big head, simple faces.
- Budget: doll 5k-15k tris, each toy under 3k tris, each environment under 40k tris.
- One material atlas per asset (1024x1024 or 2048x2048 max). Bake colour into a single texture where possible.
- Origin at the feet (items: at the centre of the base). Scale: the doll is about 1.8 m tall; items are authored at real toy scale relative to it.
- Orientation: Blender **+Z up**, model faces **-Y** (Blender front view). The glTF exporter converts to +Y up, +Z forward.
- Item "seat" or "top" anchors: model the item so the seat/top of the slide is about 0.45 m (swing) / 1.9 m (slide top) above the origin; the doll stands at the item origin.

## Rigging and animation
- Doll armature name: `DollArmature`. Both dolls use the **same bone names**, so every action works on both.
- Actions are exported by name. Names must match the `animation` field in `shared/items.json`:

`idle`, `wave`, `walk`, `happy_jump` (required), then:
`swing`, `slide`, `seesaw`, `spin`, `climb`, `dig_sand`, `crawl`, `balance`, `rock`, `jump`, `ride`, `kick_ball`, `bat_ball`, `throw`, `build_blocks`, `draw`, `write`, `play_music`, `hug_toy`, `dance`, `read`, `ring_bell`, `pray`, `run`

- Loop `idle`, `walk`, `run` and all play actions. Make `wave` and `happy_jump` loop too (the app crossfades for 0.4 s).
- If an action is missing the app plays `happy_jump`, then `idle`.
- Per-item props (a ball, a bell) belong in the item's own `.glb`, not in the doll.

## Export (manual)
1. Select the objects (+ armature for dolls). File -> Export -> glTF 2.0 (.glb).
2. Format: GLB. Include: Selected Objects (optional). Transform: **+Y Up**.
3. Data -> Mesh: **Apply Modifiers**. Compression: **Draco** (level 6).
4. Animation: **Actions** mode, include all actions (disable "Limit to playback range" if actions differ in length).
5. Optional extra optimisation:
   ```bash
   npx gltf-transform optimize in.glb out.glb --compress draco --texture-compress webp
   # or
   npx gltf-pipeline -i in.glb -o out.glb -d
   ```

## Export (batch)
```bash
blender -b -P blender/export_all.py -- --src ./blender/src --out ./client/public/assets/models
```
Put the `.blend` files in `blender/src/` and name each file exactly like the item's `model` (without `.glb`), for example `swing.blend` -> `swing.glb`.

## Sounds
Optional. Add `client/public/assets/sounds/<item.sound>` (e.g. `swing.mp3`). Until then the app plays a short synthesised jingle per animation type.

## Checklist
See [`CHECKLIST.md`](./CHECKLIST.md): every item, its model file, its animation name and a status column. Regenerate it from `shared/items.json` whenever the list changes.
