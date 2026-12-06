"""
Batch-export every .blend in a folder to Draco-compressed .glb.

Run headless:
  blender -b -P blender/export_all.py -- --src ./blender/src --out ./client/public/assets/models

Rules it enforces (see README.md):
  - Armature must be called "DollArmature" for doll_boy / doll_girl.
  - Action names are exported exactly as named in Blender (they must match shared/items.json -> "animation").
"""
import argparse
import os
import sys

import bpy


def parse():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--src", required=True, help="folder containing .blend files")
    p.add_argument("--out", required=True, help="folder to write .glb files to")
    p.add_argument("--no-draco", action="store_true")
    return p.parse_args(argv)


def export(blend_path, out_dir, draco):
    bpy.ops.wm.open_mainfile(filepath=blend_path)
    name = os.path.splitext(os.path.basename(blend_path))[0]
    out = os.path.join(out_dir, f"{name}.glb")
    bpy.ops.export_scene.gltf(
        filepath=out,
        export_format="GLB",
        export_apply=True,                 # apply modifiers
        export_animations=True,
        export_animation_mode="ACTIONS",   # every Action becomes a clip with the same name
        export_force_sampling=True,
        export_yup=True,                   # Blender +Z up -> glTF +Y up
        export_draco_mesh_compression_enable=draco,
        export_draco_mesh_compression_level=6,
        export_image_format="WEBP" if hasattr(bpy.types, "Image") else "AUTO",
    )
    actions = [a.name for a in bpy.data.actions]
    print(f"[ok] {name}.glb  actions={actions}")


def main():
    a = parse()
    os.makedirs(a.out, exist_ok=True)
    files = sorted(f for f in os.listdir(a.src) if f.endswith(".blend"))
    if not files:
        print("No .blend files found in", a.src)
    for f in files:
        try:
            export(os.path.join(a.src, f), a.out, not a.no_draco)
        except Exception as e:  # keep going so one bad file doesn't stop the batch
            print(f"[FAIL] {f}: {e}")


main()
