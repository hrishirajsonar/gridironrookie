# The referee

He is a 3D model, photographed by Blender. Same man, same uniform, a new pose for every signal.

- **Body:** the MakeHuman base mesh, released as CC0 (free for any use). Get `base.obj`, `default.mhskel`, `default_weights.mhw` and the files in `t/` from `makehumancommunity/makehuman` under `makehuman/data` (`3dobjs`, `rigs`, `targets/macrodetails`).
- **Shirt:** cut from the body, moved outwards, then simulated as cloth, so it folds by itself. Stripes, cuffs, cap and belt are made in `referee.py`.
- **Poses:** each signal is one short function in `referee.py` that says where a wrist goes, where the elbow points and which way the palm faces. Add one, then add it to `POSE`.

Run: `pip install bpy`, then `python3 referee.py fast touchdown` for a quick look, or without `fast` for the final picture in `out/` (about three minutes each). Crop and save as `docs/img/ref-<name>.webp`.

## Finished pictures
The 3D renders are pose guides. The finished referee is a Gemini edit of a render, cut off its blue background by `cutout.py` and saved in `final/`. Done so far: time-out.
