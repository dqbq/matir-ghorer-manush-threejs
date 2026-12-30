"use strict";
/* Prop animation on the scene timeline (seek-safe: everything is a function of t) */
(function () {
  var scene = Scene01.scene;
  function toon(color) { return new THREE.MeshToonMaterial({ color: color, gradientMap: Style.grad }); }
  function ball(parent, r, m, x, y, z, sx, sy, sz) {
    var o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m);
    o.position.set(x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); o.castShadow = true; parent.add(o); return o;
  }
  function group(parent) { var g = new THREE.Group(); parent.add(g); return g; }
  var red = toon(0xc8342a), yellow = toon(0xe8a62a);
  var hens = [[1.9, -0.7, 0xb5652f, 0], [2.45, -1.35, 0xeee3cc, 2.1], [1.35, 0.05, 0x3b2a22, 4.3]].map(function (d) {
    var g = group(scene), body = toon(d[2]);
    ball(g, 0.13, body, 0, 0.19, 0, 0.85, 0.85, 1.2);
    ball(g, 0.07, body, 0, 0.27, -0.15, 0.5, 1.2, 0.8);
    var neck = group(g); neck.position.set(0, 0.23, 0.11);
    ball(neck, 0.062, body, 0, 0.09, 0.04);
    ball(neck, 0.025, red, 0, 0.16, 0.04, 0.5, 1, 1.3);
    ball(neck, 0.022, yellow, 0, 0.085, 0.11, 0.7, 0.6, 1.5);
    var legs = [-1, 1].map(function (s) { var l = group(g); l.position.set(s * 0.05, 0.13, 0); ball(l, 0.014, yellow, 0, -0.065, 0, 1, 5, 1); return l; });
    var wings = [-1, 1].map(function (s) { var w = group(g); w.position.set(s * 0.09, 0.23, 0); ball(w, 0.08, body, s * 0.015, -0.03, -0.01, 0.3, 0.75, 1.25); return w; });
    return { g: g, neck: neck, legs: legs, wings: wings, x: d[0], z: d[1], ph: d[3] };
  });
  var leafGeo = new THREE.CircleGeometry(0.06, 6);
  var leaves = [];
  for (var i = 0; i < 28; i++) {
    var leaf = new THREE.Mesh(leafGeo, new THREE.MeshToonMaterial({ color: i % 3 ? 0x7d9a3a : 0xc99a3c, gradientMap: Style.grad, side: THREE.DoubleSide }));
    leaf.scale.set(0.55, 1, 1); scene.add(leaf); leaves.push(leaf);
  }
  var flies = [0xffb03a, 0xf4f0d8].map(function (color) {
    var g = group(scene), m = new THREE.MeshToonMaterial({ color: color, gradientMap: Style.grad, side: THREE.DoubleSide });
    var wings = [-1, 1].map(function (s) {
      var w = group(g), q = new THREE.Mesh(new THREE.CircleGeometry(0.055, 12), m);
      q.rotation.x = -Math.PI / 2; q.position.x = s * 0.052; w.add(q); return w;
    });
    return { g: g, wings: wings };
  });
  var fire = new THREE.PointLight(0xff8a30, 1, 3.5, 2); fire.position.set(0.95, 0.42, -1.68); scene.add(fire);
  var emberMat = new THREE.MeshBasicMaterial({ color: 0xffb04a });
  var embers = [];
  for (var e = 0; e < 14; e++) embers.push(ball(scene, 0.011, emberMat, 0, 0, 0));

  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x8a6444, 0.55)); // soft fill so faces read

  var update = Scene01.update;
  Scene01.update = function (t, amb) {
    update(t, amb);
    var tt = Scene01.mapT ? Scene01.mapT(Math.min(t, Scene01.DURATION)) : t;
    var scatter = Utils.seg(tt, 53, 56);
    hens.forEach(function (h) {
      var a = t * 0.32 + h.ph, x = h.x + Math.sin(a) * 0.3 + scatter * 0.9, z = h.z + Math.cos(a * 0.8) * 0.25 + scatter * 0.2;
      var peck = scatter > 0.01 ? 0 : Math.max(0, Math.sin(t * 1.3 + h.ph * 3)), run = scatter * (1 - scatter) * 4;
      h.g.position.set(x, run * Math.abs(Math.sin(t * 13 + h.ph)) * 0.16, z);
      h.g.rotation.y = scatter > 0.01 ? 1.35 : Math.atan2(Math.cos(a) * 0.3, -Math.sin(a * 0.8) * 0.2);
      h.neck.rotation.x = peck > 0.55 ? Math.abs(Math.sin(t * 9 + h.ph)) * 1.7 : Math.sin(t * 6 + h.ph) * 0.12;
      h.legs.forEach(function (l, i) { l.rotation.x = peck > 0.55 ? 0 : Math.sin(t * (run ? 18 : 6) + i * Math.PI) * 0.45; });
      h.wings.forEach(function (w, i) { w.rotation.z = (i ? 1 : -1) * run * (0.8 + Math.sin(t * 25) * 0.6); });
    });
    leaves.forEach(function (l, i) {
      var u = (t * (0.07 + (i % 5) * 0.008) + i * 0.137) % 1;
      l.position.set(-4 + (i * 1.73) % 7 + u * 1.6 + Math.sin(t * 1.4 + i) * 0.25, 3.6 * (1 - u) + 0.02, -4.2 + (i * 0.91) % 4.6);
      l.rotation.set(t * 1.7 + i, t * 0.9 + i * 2, t * 1.2);
    });
    flies.forEach(function (f, i) {
      f.g.visible = tt < 11.4 || tt > 51.6; // keep them out of the close-ups
      var a = t * 0.5 + i * 3;
      f.g.position.set(-0.3 + Math.sin(a) * 1.5, 1.35 + Math.sin(a * 2.7) * 0.3, -1.5 + Math.cos(a * 1.3) * 0.8);
      f.g.rotation.y = a + Math.PI / 2;
      f.wings.forEach(function (w, s) { w.rotation.z = (s ? 1 : -1) * Math.sin(t * 16 + i) * 1.1; });
    });
    fire.intensity = 1.3 + Math.sin(t * 11) * 0.3 + Math.sin(t * 23.7) * 0.2;
    embers.forEach(function (m, i) {
      var u = (t * 0.6 + i * 0.071) % 1;
      m.position.set(0.95 + Math.sin(i * 7 + t * 2) * 0.12 * u, 0.3 + u * 0.9, -1.65 + Math.cos(i * 5) * 0.08);
      m.scale.setScalar(1 - u);
    });
  };
})();
