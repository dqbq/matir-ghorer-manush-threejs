"use strict";
/* ================= 1. Utils / Textures ================= */
var Utils = (function () {
  function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function smooth(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  function seg(t, a, b) { return smooth((t - a) / (b - a)); }
  function easeIO(u) { return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
  function track(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (var i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        var u = (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
        return lerp(keys[i - 1][1], keys[i][1], smooth(u));
      }
    }
    return keys[keys.length - 1][1];
  }
  function blendAngle(a, b, u) {
    var d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return a + d * u;
  }
  function curveYaw(curve, u) {
    var tan = curve.getTangentAt(clamp(u, 0.001, 0.999));
    return Math.atan2(tan.x, tan.z);
  }
  function mat(color, rough, metal) {
    return new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.85 : rough, metalness: metal == null ? 0 : metal });
  }
  // cylinder stretched between two points (frames, rails, stands)
  function tube(a, b, r, material) {
    var dir = new THREE.Vector3().subVectors(b, a);
    var len = dir.length();
    var mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), material);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    return mesh;
  }
  return { rand: mulberry(20261227), clamp: clamp, lerp: lerp, smooth: smooth, seg: seg,
           easeIO: easeIO, track: track, blendAngle: blendAngle, curveYaw: curveYaw, mat: mat, tube: tube };
})();
var rand = Utils.rand, clamp = Utils.clamp, lerp = Utils.lerp, seg = Utils.seg,
    easeIO = Utils.easeIO, track = Utils.track, mat = Utils.mat;

var Textures = (function () {
  function canvasTex(w, h, draw, rx, ry) {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx || 1, ry || 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }
  function softCircle() {
    var c = document.createElement("canvas"); c.width = c.height = 64;
    var g = c.getContext("2d");
    var grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.55, "rgba(255,255,255,.45)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  function checked(base, line, size) {
    return canvasTex(128, 128, function (g, w, h) {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      g.fillStyle = line;
      for (var i = 0; i < w; i += size) { g.fillRect(i, 0, 3, h); g.fillRect(0, i, w, 3); }
      g.globalAlpha = 0.35;
      for (var j = size / 2; j < w; j += size) { g.fillRect(j, 0, 1.6, h); g.fillRect(0, j, w, 1.6); }
      g.globalAlpha = 1;
    }, 3, 2);
  }
  // Bengali name label sprite (library view); redrawn once webfonts arrive
  var labelRedraws = [];
  function label(text, width, accent) {
    var c = document.createElement("canvas"); c.width = 320; c.height = 96;
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    function draw() {
      var g = c.getContext("2d");
      g.clearRect(0, 0, 320, 96);
      g.fillStyle = "rgba(24,14,5,.78)";
      g.strokeStyle = accent || "rgba(255,214,150,.65)";
      g.lineWidth = 3;
      var r = 30, x = 8, y = 14, w = 304, h = 68;
      g.beginPath();
      g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.arcTo(x + w, y, x + w, y + r, r);
      g.lineTo(x + w, y + h - r); g.arcTo(x + w, y + h, x + w - r, y + h, r);
      g.lineTo(x + r, y + h); g.arcTo(x, y + h, x, y + h - r, r);
      g.lineTo(x, y + r); g.arcTo(x, y, x + r, y, r); g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = "#fff3da";
      g.font = "700 40px 'Noto Sans Bengali','Hind Siliguri',sans-serif";
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(text, 160, 52);
      tex.needsUpdate = true;
    }
    draw();
    labelRedraws.push(draw);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
    sp.scale.set(width || 1.05, (width || 1.05) * 0.3, 1);
    sp.renderOrder = 20;
    return sp;
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { labelRedraws.forEach(function (f) { f(); }); });
  }
  return { canvasTex: canvasTex, soft: softCircle(), checked: checked, label: label };
})();
var canvasTex = Textures.canvasTex, softTex = Textures.soft;

function simCloth(mesh, wind, maxZ) {
  var geo = mesh.geometry, pos = geo.attributes.position, nx = geo.parameters.widthSegments + 1;
  var rest = [], P = null, Q = [], links = [], last = 0, acc = 0, h = 1 / 60, v = new THREE.Vector3(), inv = new THREE.Matrix4();
  for (var i = 0; i < pos.count; i++) rest.push(new THREE.Vector3().fromBufferAttribute(pos, i));
  mesh.frustumCulled = false;
  function world(i) { return rest[i].clone().applyMatrix4(mesh.matrixWorld); }
  function reset() {
    P = rest.map(function (_, i) { return world(i); }); Q = P.map(function (p) { return p.clone(); });
    links = [];
    P.forEach(function (p, i) {
      [i % nx < nx - 1 ? i + 1 : -1, i + nx, i % nx < nx - 1 ? i + nx + 1 : -1, i % nx ? i + nx - 1 : -1].forEach(function (j) {
        if (j >= 0 && j < P.length) links.push([i, j, p.distanceTo(P[j])]);
      });
    });
  }
  mesh.onBeforeRender = function () {
    var now = performance.now() / 1000;
    acc = Math.min(acc + now - (last || now), 3 * h); last = now;
    if (!P || P[0].distanceTo(world(0)) > 0.5) reset(); // first frame or timeline seek
    for (; acc >= h; acc -= h) {
      P.forEach(function (p, i) {
        if (i < nx) { p.copy(world(i)); return; }
        v.subVectors(p, Q[i]).multiplyScalar(0.97); Q[i].copy(p); p.add(v);
        p.y -= 6 * h * h;
        p.z += wind * (0.5 + Math.sin(now * 2.3 + p.x * 3 + p.y * 2)) * h * h;
      });
      for (var k = 0; k < 5; k++) links.forEach(function (l) {
        var a = P[l[0]], b = P[l[1]];
        v.subVectors(b, a); var d = v.length() || 1e-6;
        v.multiplyScalar((d - l[2]) / d);
        if (l[0] < nx) b.sub(v); else { v.multiplyScalar(0.5); a.add(v); b.sub(v); }
      });
    }
    inv.copy(mesh.matrixWorld).invert();
    P.forEach(function (p, i) {
      v.copy(p).applyMatrix4(inv);
      if (maxZ != null && v.z > maxZ) { v.z = maxZ; p.copy(v).applyMatrix4(mesh.matrixWorld); }
      pos.setXYZ(i, v.x, v.y, v.z);
    });
    pos.needsUpdate = true; geo.computeVertexNormals();
  };
}

