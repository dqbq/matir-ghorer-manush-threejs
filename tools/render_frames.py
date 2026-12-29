"""Deterministic frame-step render (one shard).

Captures the whole #stage element, so the title card, subtitles and
fade are the exact HTML/CSS the player shows — nothing re-typeset.
Usage: render_frames.py <scene 1|2|3|4|5> <start> <end> <fps> <outdir>
"""
import os, sys, time
from playwright.sync_api import sync_playwright
scene, start, end, fps = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4])
out = sys.argv[5]; os.makedirs(out, exist_ok=True)
mod = {'1': 'Scene01', '2': 'Scene02', '3': 'Scene03', '4': 'Scene04', '5': 'Scene05'}[scene]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox', '--use-angle=swiftshader'])
    page = b.new_page(viewport={'width': 760, 'height': 1400})
    page.goto(f'http://localhost:8931/index.html?scene={scene}')
    page.wait_for_timeout(3000)
    page.add_style_tag(content=(
        '.stage{width:720px!important;height:1280px!important;max-width:none!important}'
        '.tabs,.controls,.hud,.big-play{display:none!important}'))
    page.evaluate('() => { window.requestAnimationFrame=()=>0; started=true; playing=false; resize(); }')
    page.wait_for_timeout(500)
    stage = page.locator('#stage')
    t0 = time.time()
    for i in range(int(start*fps), int(end*fps)):
        t = i/fps
        page.evaluate(
            f'(t)=>{{tNow=t;ambNow=t;ended=false;{mod}.update(t,t);refreshUI();'
            f'renderer.render({mod}.scene,{mod}.camera);}}', t)
        stage.screenshot(path=f'{out}/f{i:04d}.jpg', type='jpeg', quality=90)
    print('scene', scene, 'shard', start, end, 'in', round(time.time()-t0, 1), 's')
    b.close()
