# মাটির ঘরের মানুষ — Three.js

Three.js দিয়ে বানানো "মাটির ঘরের মানুষ" 2D অ্যানিমেশন চলচ্চিত্রের দৃশ্য ১ (গ্রামের সকাল) — ৯:১৬, ৬০ সেকেন্ড, বাংলা সাবটাইটেলসহ।

## Component architecture

- **CharacterTemplate** — one reusable template (palette/height/build, 6 outfits, 6 hair styles, accessories) + separate Pose API (idle/walk/talk/seated/stir/arm-raise/head-tilt/mood). All 7 characters (Rahim, Amina, Sojib, Mitu, Kader, Rafik, Kashem) are template values.
- **Props** — each prop its own builder component: MudHouse, RichHouse, ClayStove, PalmTree, MangoTree, BambooFence, Clothesline, ClayPot, Bucket, Pond, PaddyField, MudPath, Motorcycle, RicePlate, Birds, SkySun.
- **Scene01** — composition + timeline/camera/subtitles only.

Open `index.html` in a browser (or enable GitHub Pages). The page has a component-library tab showing all characters and props separately.

## Files

```
index.html                  shell + script imports
js/vendor/three.min.js      Three.js (vendored)
js/utils.js                 Utils + Textures
js/props.js                 Props.* — every prop its own builder component
js/character-template.js    CharacterTemplate — one reusable template builder
js/characters.js            CHARACTERS — all 7 characters as template values
js/pose.js                  Pose API (idle/walk/talk/seated/stir/...)
js/scene01.js               Scene01 — composition + timeline only
js/library.js               LibraryScene — every component on its own
js/main.js                  Player UI + main loop
js/rig2.js                  Rig2 — 3D two-bone IK (legs/arms), foot roll, spine bends
js/physics2.js              CharPhysics — hair chains + skirt cloth (verlet)
js/cine2.js                 Cine — HDR bloom + filmic grade post chain
js/ambience.js              Ambience — drifting motes for outdoor sets
js/dust.js                  Dust — footstep puffs
```

Serve over HTTP (GitHub Pages or any static server); opening via `file://` also works since scripts are plain, not modules.


## Animation / retention patch (2026-12-28)

- Rahim's Scene 01 entrance now begins at the same timeline point that makes him visible; his walk cycle is synchronized with the full path instead of appearing to stand and then glide.
- Rahim's longer Scene 02 road approach now keeps a continuous gait for the full journey and eases into a stop at the gate.
- Both scenes open with a short, readable Bengali story hook before the film title card. The hook copy is scene-specific and disappears before dialogue subtitles begin.


## Character face, ambience and detail pass (2026-12-30, part 2)

- **Faces** — the painted eyes are redrawn: soft eye-white gradient, iris with a dark limbal ring and warm centre, twin highlights, an ambient shadow under the upper lid and a faint lower-lid crease; spectacle wearers get smaller eyes with thin rims so the 3D frames no longer double up; closed mouths get a lower-lip highlight.
- **Ambience (`js/ambience.js`)** — drifting dust motes / pollen in the sunlit outdoor sets (Scenes 1, 2, 3, 9, 10), a pure function of the clock so renders stay reproducible.
- **Footstep dust (`js/dust.js`)** — a soft puff each time a walking foot plants.
- **Idle life** — standing characters now shift their weight slowly from one leg to the other.
- **Soft shadows** — the renderer uses PCF soft shadow filtering.
- Fixed the skirt hem ribbon: it now wraps the hem edge in the character's own space (it previously could land on the ground) and has proper normals.

## Premium rig, physics and cinematic pass (2026-12-30)

- **Rig2 (`js/rig2.js`)** — full 3D two-bone IK with pole directions: legs solve in world space (knees bend forward, ankles land exactly on their targets, soles stay flat with heel-strike / toe-off roll), arms get pole-controlled elbows, and a spine helper distributes bends over torso + head. `Pose.walk` now drives both legs through this IK (foot-planting gait, no sliding), and `Pose.reach` delegates to the new arm IK, so every scene's hand-target poses get better elbows.
- **CharPhysics (`js/physics2.js`)** — verlet simulations stepped with the scene: Mitu's braid is re-driven by a rope with shape memory, the women get small hair wisps, the grey beard tip sways, and every skirt hem (sari, dress, lungi, panjabi) is a cloth tube pinned to the pleated rigid skirt — it swings with the walk, collides with legs / body / ground, and carries the gold hem ribbon. Scrub-tolerant (settles in ~0.3 s; scene switches reset it).
- **Cartoon polish** — ink outlines now scale with each part's size (fine fingers, bolder torsos and props) instead of one fixed offset.
- **Cine (`js/cine2.js`)** — HDR render target + restrained bloom (lamps, stove flames, sky) + filmic final pass (ACES, gentle saturation/contrast grade, warm lift, vignette, fine grain). `?nopost` falls back to the plain renderer.
- **Offline rendering** — `window.renderFilmFrame(t, amb, dt)` renders one complete frame (scene update + physics step + post); `tools/render_frames.py` and the GitHub Actions workflow use it, so exported frames match the player exactly.

## Cinematic / animation quality pass (2026-12-29)

- Scene 03 family walk and exit cycles now remain active for the full path duration, with eased starts/stops and distance-driven gait.
- Kader's move across the courtyard now includes footwork and body bob instead of translating as a static pose.
- Scene 03 camera is a time-aware Hermite move between motivated compositions (arrival, feast reveal, dialogue reactions, departure), avoiding stop-start easing at every key.
- Feast tables now have layered cloth, woven trim, fuller place settings, rice grains, curry, garnish, serving bowls, spoons and water tumblers.
- Scene 03 now receives the same geometry/material polish and cartoon-outline pass as Scenes 01 and 02.
- String-light bulbs now contribute warm local illumination; Scene 03 dialogue uses Bengali phoneme-timed fallback mouth shapes where per-line amplitude data is not present.
- Scene 02's departure gait now remains active across the full exit path.
