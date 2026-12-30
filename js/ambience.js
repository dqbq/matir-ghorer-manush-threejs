"use strict";
/* ================= Ambience — drifting dust motes / pollen =================
   Cheap, deterministic (pure function of the ambient clock) particles that
   give sunlit outdoor sets depth: motes drift slowly upward, sway sideways and
   twinkle. One Points object per scene; only the active scene is updated.  */
var Ambience = (function () {
  var systems = [];
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function motes(scene, opts) {
    opts = opts || {};
    var n = opts.count || 150, pos = new Float32Array(n * 3), seed = new Float32Array(n), base = new Float32Array(n * 3);
    var ex = opts.extent || [8, 3.2, 5.5], y0 = opts.y0 || 0.35;
    for (var i = 0; i < n; i++) {
      base[i * 3] = (hash(i * 1.3) - 0.5) * 2 * ex[0];
      base[i * 3 + 1] = y0 + hash(i * 2.7) * ex[1];
      base[i * 3 + 2] = (hash(i * 3.9) - 0.5) * 2 * ex[2] + (opts.zOffset || 0);
      seed[i] = hash(i * 5.1);
      pos[i * 3] = base[i * 3]; pos[i * 3 + 1] = base[i * 3 + 1]; pos[i * 3 + 2] = base[i * 3 + 2];
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({ map: Textures.soft, color: opts.color || 0xffe2a8, size: opts.size || 0.075, transparent: true,
      opacity: opts.opacity || 0.5, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: true });
    var pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false; pts.renderOrder = 5;
    scene.add(pts);
    systems.push({ pts: pts, geo: geo, pos: pos, base: base, seed: seed, n: n, scene: scene, span: ex[1], y0: y0, drift: opts.drift || 0.045 });
    return pts;
  }
  function update(t, scene) {
    for (var s = 0; s < systems.length; s++) {
      var sys = systems[s];
      if (scene && sys.scene !== scene) continue;
      var p = sys.pos, b = sys.base, sd = sys.seed, n = sys.n;
      for (var i = 0; i < n; i++) {
        var ph = sd[i] * 6.283, rise = ((b[i * 3 + 1] - sys.y0) + t * sys.drift * (0.5 + sd[i])) % sys.span;
        p[i * 3] = b[i * 3] + Math.sin(t * 0.21 + ph) * 0.45 + Math.sin(t * 0.7 + ph * 2.3) * 0.08;
        p[i * 3 + 1] = sys.y0 + rise;
        p[i * 3 + 2] = b[i * 3 + 2] + Math.cos(t * 0.17 + ph * 1.4) * 0.35;
      }
      sys.geo.attributes.position.needsUpdate = true;
      sys.pts.material.opacity = 0.40 + 0.12 * Math.sin(t * 0.8);
    }
  }
  return { motes: motes, update: update };
})();
