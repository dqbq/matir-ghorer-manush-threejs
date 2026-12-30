"use strict";
/* ================= Dust — footstep dust puffs =================
   A small pool of soft sprites. Pose.walk spawns one when a foot plants
   (swing -> stance), Dust.update fades it out over ~0.45 s.           */
var Dust = (function () {
  var pool = [], N = 32, idx = 0;
  function sceneOf(c) {
    if (c._dustScene !== undefined) return c._dustScene;
    var o = c.group;
    while (o && !o.isScene) o = o.parent;
    c._dustScene = o || null;
    return c._dustScene;
  }
  function spawn(pos, scale, scene) {
    if (!scene) return;
    var s = pool[idx];
    if (!s) {
      s = new THREE.Sprite(new THREE.SpriteMaterial({ map: Textures.soft, color: 0xdcbf96, transparent: true, opacity: 0, depthWrite: false, fog: true }));
      pool[idx] = s;
    }
    if (s.parent !== scene) { if (s.parent) s.parent.remove(s); scene.add(s); }
    s.position.copy(pos); s.position.y += 0.04;
    s.userData.life = 0; s.userData.max = 0.45; s.userData.sc = scale || 0.22;
    s.material.opacity = 0.3; s.scale.set(0.12, 0.12, 1);
    idx = (idx + 1) % N;
  }
  function update(dt) {
    for (var i = 0; i < pool.length; i++) {
      var s = pool[i], u = s.userData;
      if (u.life == null || u.life >= u.max) continue;
      u.life += dt;
      var t = Math.min(1, u.life / u.max);
      s.material.opacity = 0.30 * (1 - t) * (1 - t);
      var sc = u.sc * (0.5 + t * 1.4);
      s.scale.set(sc, sc * 0.55, 1);
      s.position.y += dt * 0.22;
      if (t >= 1) s.material.opacity = 0;
    }
  }
  return { spawn: spawn, update: update, sceneOf: sceneOf };
})();
