"""Deterministic frame-step render of Scene 01 (one shard)."""
import base64, os, sys, time
from playwright.sync_api import sync_playwright
start, end, fps = float(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3])
out = sys.argv[4]; os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox', '--use-angle=swiftshader'])
    page = b.new_page(viewport={'width': 760, 'height': 1400})
    page.goto('http://localhost:8931/index.html')
    page.wait_for_timeout(3000)
    page.add_style_tag(content='.stage{width:720px!important;height:1280px!important;max-width:none!important}')
    page.evaluate('() => { window.requestAnimationFrame=()=>0; started=true; resize(); }')
    page.wait_for_timeout(500)
    t0 = time.time()
    for i in range(int(start*fps), int(end*fps)):
        t = i/fps
        data = page.evaluate(
            '(t)=>{tNow=t;ambNow=t;Scene01.update(t,t);'
            'renderer.render(Scene01.scene,Scene01.camera);'
            'return renderer.domElement.toDataURL("image/jpeg",0.9)}', t)
        open(f'{out}/f{i:04d}.jpg', 'wb').write(base64.b64decode(data.split(',')[1]))
    print('shard', start, end, 'frames', int((end-start)*fps), 'in', round(time.time()-t0,1), 's')
    b.close()
