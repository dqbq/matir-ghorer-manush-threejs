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
```

Serve over HTTP (GitHub Pages or any static server); opening via `file://` also works since scripts are plain, not modules.


## Animation / retention patch (2026-12-28)

- Rahim's Scene 01 entrance now begins at the same timeline point that makes him visible; his walk cycle is synchronized with the full path instead of appearing to stand and then glide.
- Rahim's longer Scene 02 road approach now keeps a continuous gait for the full journey and eases into a stop at the gate.
- Both scenes open with a short, readable Bengali story hook before the film title card. The hook copy is scene-specific and disappears before dialogue subtitles begin.


## Cinematic / animation quality pass (2026-12-29)

- Scene 03 family walk and exit cycles now remain active for the full path duration, with eased starts/stops and distance-driven gait.
- Kader's move across the courtyard now includes footwork and body bob instead of translating as a static pose.
- Scene 03 camera is a time-aware Hermite move between motivated compositions (arrival, feast reveal, dialogue reactions, departure), avoiding stop-start easing at every key.
- Feast tables now have layered cloth, woven trim, fuller place settings, rice grains, curry, garnish, serving bowls, spoons and water tumblers.
- Scene 03 now receives the same geometry/material polish and cartoon-outline pass as Scenes 01 and 02.
- String-light bulbs now contribute warm local illumination; Scene 03 dialogue uses Bengali phoneme-timed fallback mouth shapes where per-line amplitude data is not present.
- Scene 02's departure gait now remains active across the full exit path.
