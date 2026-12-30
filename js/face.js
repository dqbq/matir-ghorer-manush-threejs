"use strict";
/* Face rig (canvas-drawn eyes, brows, mouth) + toon shading with outlines */
var Style = (function () {
  var grad = new THREE.DataTexture(new Uint8Array([150, 205, 255]), 3, 1, THREE.RedFormat);
  grad.needsUpdate = true;
  var inkCache = {};
  function inkFor(r) { // outline width follows the part's size (fine fingers, bolder torso)
    var w = Math.max(0.0038, Math.min(0.013, r * 0.052));
    var key = Math.round(w * 1000);
    if (!inkCache[key]) {
      var m = new THREE.MeshBasicMaterial({ color: 0x2a150c, side: THREE.BackSide });
      m.onBeforeCompile = function (s) {
        s.vertexShader = s.vertexShader.replace("#include <begin_vertex>",
          "vec3 transformed = position + normalize(normal) * " + (key / 1000).toFixed(3) + ";");
      };
      inkCache[key] = m;
    }
    return inkCache[key];
  }
  function toon(m) {
    return new THREE.MeshToonMaterial({ color: m.color, map: m.map, gradientMap: grad, side: m.side,
      transparent: m.transparent, opacity: m.opacity, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity * 0.5 });
  }
  function apply(c) {
    var meshes = [], hair = c.cfg.hair === "grey" ? 0xb8b4ac : (c.cfg.hairColor || 0x241610);
    c.group.traverse(function (o) { if (o.isMesh && o.material.isMeshStandardMaterial) meshes.push(o); });
    meshes.forEach(function (o) {
      o.material = toon(o.material);
      if (o.castShadow && o.material.side !== THREE.DoubleSide && o.material.color.getHex() !== hair) {
        o.geometry.computeBoundingSphere();
        o.add(new THREE.Mesh(o.geometry, inkFor(o.geometry.boundingSphere.radius)));
      }
    });
  }
  return { apply: apply, grad: grad };
})();

var Face = (function () {
  function css(n) { return "#" + new THREE.Color(n).getHexString(); }
  function surface(w, h, geo) {
    var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    var tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    var mesh = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: tex, gradientMap: Style.grad, transparent: true,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.18 }));
    return { g: cv.getContext("2d"), tex: tex, mesh: mesh, key: "" };
  }
  function oval(g, x, y, rx, ry, fill) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = fill; g.fill(); }
  function curve(g, a, b, c, width, color) {
    g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]);
    g.lineWidth = width; g.lineCap = "round"; g.strokeStyle = color; g.stroke();
  }
  function drawEyes(s, r, o) {
    var g = s.g; g.clearRect(0, 0, 512, 304);
    var rimW = o.glasses ? 5.5 : (o.female ? 10 : 8);
    [-1, 1].forEach(function (sd) {
      var x = 256 + sd * 122, y = 184;
      // spectacle wearers: the eye sits inside the 3D frame, so draw it a little smaller
      var rx = o.glasses ? 61 : 69, ry = o.big ? (o.glasses ? 47 : 59) : (o.glasses ? 44 : 51);
      var lid = y - ry + 2 * ry * Math.min(1, r.blink + Math.max(0, -r.mood) * 0.22);
      g.save();
      g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip();
      // eye white: soft vertical gradient, brightest just above the lower lid
      var wg = g.createLinearGradient(0, y - ry, 0, y + ry);
      wg.addColorStop(0, "#e6d6c4"); wg.addColorStop(0.45, "#fff9f0"); wg.addColorStop(1, "#fffdf8");
      g.fillStyle = wg; g.fillRect(x - rx, y - ry, 2 * rx, 2 * ry);
      var ix = x + r.lx * 20, iy = y + 4 - r.ly * 14;
      // iris: dark limbal ring, warm centre, black pupil
      var ig = g.createRadialGradient(ix - 3, iy - 4, 3, ix, iy, 36);
      ig.addColorStop(0, "#6b3f1f"); ig.addColorStop(0.5, "#4b2a13"); ig.addColorStop(0.86, "#2a1408"); ig.addColorStop(1, "#150a04");
      oval(g, ix, iy, 33, 36, ig);
      oval(g, ix, iy, 19, 22, "#0d0603");
      // highlights: one broad, one pin-point
      oval(g, ix + 12, iy - 14, 11, 11, "rgba(255,255,255,0.95)");
      oval(g, ix - 12, iy + 14, 4.5, 4.5, "rgba(255,255,255,0.75)");
      // ambient shadow under the upper lid
      var sg = g.createLinearGradient(0, y - ry, 0, y - ry * 0.15);
      sg.addColorStop(0, "rgba(80,45,28,0.45)"); sg.addColorStop(1, "rgba(80,45,28,0)");
      g.fillStyle = sg; g.fillRect(x - rx, y - ry, 2 * rx, ry * 0.9);
      // closing lid fills with skin
      g.fillStyle = o.skin; g.beginPath(); g.moveTo(x - rx, y - ry - 2); g.lineTo(x + rx, y - ry - 2); g.lineTo(x + rx, lid);
      g.quadraticCurveTo(x, lid + 22, x - rx, lid); g.fill();
      g.restore();
      var edge = Math.max(lid, y - ry * 0.55);
      curve(g, [x - rx, edge + 4], [x, (1 - r.blink) * (y - 1.45 * ry) + r.blink * (edge + 24)], [x + rx, edge + 4], rimW, "#24120a");
      if (o.female && !o.glasses) curve(g, [x + sd * rx, edge + 4], [x + sd * (rx + 14), edge - 2], [x + sd * (rx + 20), edge - 16], 8, "#24120a");
      // lower lid: a faint warm crease
      curve(g, [x - rx * 0.7, y + ry * 0.9], [x, y + ry * 1.02], [x + rx * 0.7, y + ry * 0.9], 3, "rgba(120,70,45,0.32)");
      // brow: tapered, mood-driven
      var by = 80 - r.mood * 14, inner = Math.max(0, -r.mood) * 30;
      var bw = o.female ? 12 : 18;
      curve(g, [x - sd * 56, by + 8 - inner], [x, by - 18], [x + sd * 62, by + 10 + inner * 0.4], bw, o.brow);
      curve(g, [x - sd * 40, by + 5 - inner], [x + sd * 6, by - 12], [x + sd * 46, by + 6 + inner * 0.3], bw * 0.45, o.browSoft || o.brow);
    });
  }
  function drawMouth(s, r, o) {
    var g = s.g, x = 128, y = 80, w = 56 * r.wide, h = r.open * 62, smile = r.mood * 16;
    g.clearRect(0, 0, 256, 192);
    if (r.open < 0.07) {
      curve(g, [x - w, y - smile * 0.5], [x, y + smile + 6], [x + w, y - smile * 0.5], 10, "#5a211b");
      curve(g, [x - w * 0.5, y + 17 + smile * 0.3], [x, y + 25 + smile * 0.5], [x + w * 0.5, y + 17 + smile * 0.3], 9, o.lip);
      curve(g, [x - w * 0.22, y + 21 + smile * 0.4], [x, y + 24 + smile * 0.5], [x + w * 0.22, y + 21 + smile * 0.4], 3, "rgba(255,235,225,0.55)");
      return;
    }
    function shape() {
      g.beginPath(); g.moveTo(x - w, y - smile * 0.4);
      g.quadraticCurveTo(x, y - h * 0.3, x + w, y - smile * 0.4);
      g.quadraticCurveTo(x, y + h * 1.7, x - w, y - smile * 0.4); g.closePath();
    }
    g.save(); shape(); g.fillStyle = "#3d0f0c"; g.fill(); g.clip();
    g.fillStyle = "#fff6ea"; g.fillRect(x - w, y - h, 2 * w, h + 3);
    oval(g, x, y + h * 0.9, w * 0.55, h * 0.35, "#d8636a");
    g.restore(); shape(); g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = o.lip; g.stroke();
  }
  function attach(c) {
    var cfg = c.cfg, female = cfg.outfit === "sari" || cfg.outfit === "dress", child = cfg.height < 0.85, beard = cfg.beard || cfg.greyBeard;
    var o = { female: female, big: female || child, glasses: !!cfg.glasses, skin: css(cfg.skin), lip: female ? "#c04452" : "#9a5446",
      brow: cfg.hair === "grey" || cfg.greyBeard ? "#b9b4ac" : "#24120a", browSoft: cfg.hair === "grey" || cfg.greyBeard ? "#d6d2ca" : "#4a2c1c" };
    c.eyes.forEach(function (e) { e.g.visible = false; });
    c.brows.forEach(function (b) { b.visible = false; });
    c.mouth.visible = false;
    var r = c.rig = { blink: 0, lx: 0, ly: 0, mood: 0.2, open: 0, wide: 1, to: [0, 1] };

    var eg = new THREE.SphereGeometry(0.1775, 32, 20, Math.PI / 2 - 0.75, 1.5, 0.8, 0.95);
    var eyes = surface(512, 304, eg);
    eyes.mesh.position.set(0, 0.14, 0); eyes.mesh.scale.set(0.94, 1.06, 0.96);
    var mg = new THREE.PlaneGeometry(0.11, 0.082, 12, 8), p = mg.attributes.position;
    for (var i = 0; i < p.count; i++) p.setZ(i, 0.45 * p.getY(i) - 2.8 * p.getX(i) * p.getX(i));
    mg.computeVertexNormals();
    var mouth = surface(256, 192, mg);
    mouth.mesh.position.set(0, beard ? 0.052 : 0.046, beard ? 0.174 : 0.156);
    mouth.mesh.scale.set(1.55, 1.45, 1);
    c.headInner.add(eyes.mesh, mouth.mesh);

    eyes.mesh.onBeforeRender = function () {
      var key = [r.blink, r.lx, r.ly, r.mood].map(function (v) { return v.toFixed(2); }).join();
      if (key !== eyes.key) { eyes.key = key; drawEyes(eyes, r, o); eyes.tex.needsUpdate = true; }
    };
    mouth.mesh.onBeforeRender = function () {
      r.open += (r.to[0] - r.open) * 0.6; r.wide += (r.to[1] - r.wide) * 0.5;
      var key = [r.open, r.wide, r.mood].map(function (v) { return v.toFixed(2); }).join();
      if (key !== mouth.key) { mouth.key = key; drawMouth(mouth, r, o); mouth.tex.needsUpdate = true; }
    };
  }
  return { attach: attach };
})();

/* ---- drive the rig: replaces the sphere-based face / talk / viseme ---- */
Pose.face = function (c, amb, ph, lookX, lookY, mood) {
  var r = c.rig, t = (amb + ph * 1.7) % 3.6;
  r.blink = t < 0.18 ? Math.sin(t / 0.18 * Math.PI) : 0;
  var dart = Math.sin(Math.floor(amb * 1.3 + ph) * 12.9) * 0.2;
  r.lx += (Math.max(-1, Math.min(1, (lookX || 0) + dart)) - r.lx) * 0.3;
  r.ly += ((lookY || 0) - r.ly) * 0.3;
  r.mood += ((mood || 0) - r.mood) * 0.12;
  c.headInner.rotation.y = Math.sin(amb * 0.62 + ph * 2.1) * 0.028 + r.lx * 0.07;
  c.headInner.rotation.x = Math.sin(amb * 0.83 + ph) * 0.016 - r.ly * 0.04 + r.to[0] * 0.035;
};
Pose.talk = function (c, speaking, amb, ph) {
  c.rig.to = speaking ? [0.2 + 0.55 * Math.abs(Math.sin(amb * 9 + ph)), 1] : [0, 1];
};
Pose.viseme = function (c, sub, t) {
  var chars = Array.from(sub.text);
  var ch = chars[Math.min(chars.length - 1, Math.floor((t - sub.a) / (sub.b - sub.a) * chars.length))] || " ";
  c.rig.to = /[আাa]/.test(ch) ? [0.9, 1] : /[ইিঈীএে]/.test(ch) ? [0.35, 1.2] : /[উুঊূওো]/.test(ch) ? [0.6, 0.55]
    : /[মপবফভ ,.?।]/.test(ch) ? [0, 0.95] : [0.4, 0.95];
};
