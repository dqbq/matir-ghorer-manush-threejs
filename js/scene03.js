"use strict";
/* ================= Scene03 — আত্মীয়ের বাড়ির দাওয়াত =================
   Composition + timeline only, same pattern as Scene02.
   Kader's uthan feast: long tables, guests eating, string lights.
   Rahim's family arrives, is never seated, leaves in silence. 80s. */
var Scene03 = (function () {
  var DURATION = 40.14;
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf3cf9f, 22, 60);
  var camera = new THREE.PerspectiveCamera(46, 9 / 16, 0.1, 220);
  var animated = [];
  function add(comp, x, y, z, rotY, scale) {
    if (x != null) comp.group.position.set(x, y || 0, z || 0);
    if (rotY) comp.group.rotation.y = rotY;
    if (scale) comp.group.scale.setScalar(scale);
    scene.add(comp.group);
    if (comp.update) animated.push(comp.update);
    return comp;
  }
  function box(w, h, d, color, x, y, z, rough) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.85 : rough }));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  /* ---- modern gate (same as Scene02) ---- */
  function ModernGate() {
    var g = new THREE.Group();
    var pillarMat = new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.9 });
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xb5533c, roughness: 0.85 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.4, metalness: 0.7 });
    [-1.55, 1.55].forEach(function (x) {
      var pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.5, 0.42), pillarMat);
      pillar.position.set(x, 1.25, 0); pillar.castShadow = true; pillar.receiveShadow = true;
      g.add(pillar);
      var cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.56), trimMat);
      cap.position.set(x, 2.58, 0); cap.castShadow = true; g.add(cap);
      var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10),
        new THREE.MeshStandardMaterial({ color: 0xfff2cf, roughness: 0.35, emissive: 0x554411 }));
      lamp.position.set(x, 2.82, 0); g.add(lamp);
      var wall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.15, 0.18), pillarMat);
      wall.position.set(x + (x < 0 ? -1.9 : 1.9), 0.58, 0);
      wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
      var wallTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.10, 0.28), trimMat);
      wallTop.position.set(x + (x < 0 ? -1.9 : 1.9), 1.20, 0); g.add(wallTop);
    });
    [-1, 1].forEach(function (side) {
      var leaf = new THREE.Group();
      leaf.position.set(side * 1.34, 0, 0);
      for (var i = 0; i < 6; i++) {
        var bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.85, 0.055), steelMat);
        bar.position.set(-side * (0.14 + i * 0.22), 1.08, 0);
        bar.castShadow = true; leaf.add(bar);
      }
      [0.32, 1.08, 1.92].forEach(function (y) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 0.06), steelMat);
        rail.position.set(-side * 0.67, y, 0); leaf.add(rail);
      });
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.035, 8, 24), steelMat);
      ring.position.set(-side * 0.67, 1.45, 0.02); leaf.add(ring);
      leaf.rotation.y = side < 0 ? 0.85 : -0.85; // both leaves open for the feast
      g.add(leaf);
    });
    return { group: g };
  }

  /* ---- feast table: long table, benches, plates, food bowls ---- */
  function FeastTable(len) {
    var g = new THREE.Group();
    var wood = new THREE.MeshStandardMaterial({ color: 0x70482b, roughness: 0.82 });
    var cloth = new THREE.MeshStandardMaterial({ color: 0xe9dfc8, roughness: 0.96 });
    var redCloth = new THREE.MeshStandardMaterial({ color: 0x8f3432, roughness: 0.98 });
    var goldTrim = new THREE.MeshStandardMaterial({ color: 0xd4a45c, roughness: 0.72 });
    var ceramic = new THREE.MeshStandardMaterial({ color: 0xf7f1e4, roughness: 0.32 });
    var steel = new THREE.MeshStandardMaterial({ color: 0x9ba5a9, roughness: 0.28, metalness: 0.72 });
    var riceMat = new THREE.MeshStandardMaterial({ color: 0xfff7df, roughness: 0.98 });
    var curryCols = [0xc96a1e, 0x9c3d1a, 0x718b2c, 0xb5533c];

    // Solid wooden table beneath a layered cotton tablecloth.
    g.add(box(len, 0.10, 1.12, 0x765033, 0, 0.72, 0));
    g.add(box(len + 0.12, 0.065, 1.18, 0xf1e7d2, 0, 0.80, 0, 0.98));
    g.add(box(len + 0.08, 0.025, 1.20, 0x9b3938, 0, 0.755, 0, 0.98));
    // Hanging cloth panels and woven gold edging give the table a finished silhouette.
    [-1, 1].forEach(function (side) {
      var panel = box(len + 0.08, 0.34, 0.035, 0x9d3c3a, 0, 0.56, side * 0.585, 0.98);
      g.add(panel);
      g.add(box(len + 0.08, 0.035, 0.045, 0xd8b16f, 0, 0.39, side * 0.60, 0.8));
      for (var motif = 0; motif < Math.floor(len * 3); motif++) {
        var dot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), goldTrim);
        dot.position.set(-len / 2 + 0.18 + motif * 0.32, 0.56, side * 0.61);
        g.add(dot);
      }
    });
    [-len / 2 + 0.25, len / 2 - 0.25].forEach(function (x) {
      [-0.43, 0.43].forEach(function (z) {
        var leg = box(0.105, 0.72, 0.105, 0x62432d, x, 0.36, z);
        g.add(leg);
        g.add(box(0.14, 0.06, 0.14, 0x8d633d, x, 0.08, z));
      });
    });
    // A low centre stretcher prevents the long table from looking unsupported.
    g.add(box(len - 0.5, 0.07, 0.07, 0x5d402b, 0, 0.27, 0));

    function dish(x, z, variant) {
      var plate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.145, 0.035, 28), ceramic);
      plate.position.set(x, 0.855, z); plate.castShadow = true; g.add(plate);
      var rim = new THREE.Mesh(new THREE.TorusGeometry(0.151, 0.009, 7, 28), goldTrim);
      rim.rotation.x = Math.PI / 2; rim.position.set(x, 0.876, z); g.add(rim);
      // Rice mound with individual grains so it reads as food rather than a white sphere.
      var rice = new THREE.Mesh(new THREE.SphereGeometry(0.112, 16, 12), riceMat);
      rice.scale.set(1.0, 0.43, 0.78); rice.position.set(x - 0.025, 0.885, z); g.add(rice);
      for (var grain = 0; grain < 7; grain++) {
        var a = grain * 2.399;
        var r = 0.025 + (grain % 3) * 0.018;
        var piece = new THREE.Mesh(new THREE.SphereGeometry(0.018, 7, 5), riceMat);
        piece.scale.set(1.35, 0.55, 0.72);
        piece.position.set(x - 0.025 + Math.cos(a) * r, 0.895 + (grain % 2) * 0.006, z + Math.sin(a) * r);
        piece.rotation.y = a; g.add(piece);
      }
      var curryMat = new THREE.MeshStandardMaterial({ color: curryCols[variant % curryCols.length], roughness: 0.72 });
      var curryBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.047, 0.028, 18), ceramic);
      curryBowl.position.set(x + 0.075, 0.884, z + 0.045); g.add(curryBowl);
      var curry = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 9), curryMat);
      curry.scale.y = 0.48; curry.position.set(x + 0.075, 0.901, z + 0.045); g.add(curry);
      // Small green garnish makes each plate read as a prepared serving.
      var garnish = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0x64843a, roughness: 0.9 }));
      garnish.position.set(x + 0.105, 0.923, z + 0.025); g.add(garnish);
    }
    for (var i = 0; i < 6; i++) {
      var x = -len / 2 + 0.48 + i * (len - 0.96) / 5;
      [-0.31, 0.31].forEach(function (z, zi) { dish(x, z, i + zi); });
      if (i % 2 === 0) {
        // Shared serving bowls: curry, vegetables and dal.
        var bx = x + 0.18;
        var bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.13, 0.13, 24),
          new THREE.MeshStandardMaterial({ color: 0xb9c0c3, roughness: 0.28, metalness: 0.68 }));
        bowl.position.set(bx, 0.89, 0); bowl.castShadow = true; g.add(bowl);
        var food = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 11),
          new THREE.MeshStandardMaterial({ color: curryCols[i % 4], roughness: 0.65 }));
        food.scale.y = 0.34; food.position.set(bx, 0.955, 0); g.add(food);
        var spoon = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8), steel);
        spoon.rotation.z = Math.PI / 2.7; spoon.position.set(bx + 0.12, 1.005, 0.02); g.add(spoon);
      }
    }
    // Water tumblers and a few folded napkins complete the place settings.
    for (var glass = 0; glass < 4; glass++) {
      var gx = -len / 2 + 0.65 + glass * (len - 1.3) / 3;
      var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.043, 0.16, 16, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xbdd9df, transparent: true, opacity: 0.48,
          roughness: 0.12, metalness: 0.12, side: THREE.DoubleSide }));
      cup.position.set(gx, 0.94, 0.48); g.add(cup);
      var water = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.075, 14),
        new THREE.MeshStandardMaterial({ color: 0x9fc9d1, transparent: true, opacity: 0.45 }));
      water.position.set(gx, 0.91, 0.48); g.add(water);
    }
    [-0.49, 0.49].forEach(function (z) {
      var bench = box(len - 0.2, 0.075, 0.34, 0x8a6238, 0, 0.46, z);
      g.add(bench);
      [-len / 2 + 0.4, 0, len / 2 - 0.4].forEach(function (x) {
        g.add(box(0.075, 0.43, 0.28, 0x65452e, x, 0.215, z));
      });
    });
    return { group: g };
  }

  /* ---- string lights over the uthan ---- */
  function StringLights(a, b, sag, bulbs) {
    var g = new THREE.Group();
    var pts = [];
    for (var i = 0; i <= 24; i++) {
      var u = i / 24;
      pts.push(new THREE.Vector3(
        lerp(a[0], b[0], u),
        lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag,
        lerp(a[2], b[2], u)));
    }
    var wire = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x2a2a2a }));
    g.add(wire);
    var bulbMats = [0xffd27f, 0xff9d7f, 0x9fe8ff, 0xc3ffb3].map(function (c) {
      return new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, emissive: c, emissiveIntensity: 0.55 });
    });
    for (var j = 1; j < bulbs; j++) {
      var p = pts[Math.floor(j / bulbs * 24)];
      var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), bulbMats[j % 4]);
      bulb.position.copy(p); bulb.position.y -= 0.09;
      g.add(bulb);
      if (j % 4 === 1) {
        var glow = new THREE.PointLight(bulbMats[j % 4].color, 0.42, 4.2, 2);
        glow.position.copy(bulb.position); glow.position.y -= 0.08;
        g.add(glow);
      }
    }
    return { group: g };
  }

  /* ---- environment ---- */
  add(Props.SkySun());
  add(Props.Lighting());
  add(Props.Ground({ courtyard: true }));
  var roadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(9.5, 0, 13.5), new THREE.Vector3(6.4, 0, 8.0),
    new THREE.Vector3(4.2, 0, 3.6), new THREE.Vector3(2.6, 0, 0.8),
    new THREE.Vector3(2.2, 0, -1.5)
  ]);
  add(Props.MudPath(roadCurve, 0.85));
  add(Props.PaddyField({
    count: 1100,
    sheen: [[-11, -2, 7, 4.5], [11.5, -4, 8, 5], [10, 6, 7, 5], [-12, 7, 8, 5], [0, -15, 16, 6]],
    exclude: function (x, z) {
      if (x > -5.5 && x < 8.5 && z > -11 && z < 0.5) return true; // Kader compound / feast
      for (var k = 0; k <= 10; k++) {
        var pp = roadCurve.getPoint(k / 10);
        if (Math.hypot(x - pp.x, z - pp.z) < 1.3) return true;
      }
      return false;
    }
  }));
  add(Props.RichHouse(), 2.4, 0, -7.6, -0.04);
  add(ModernGate(), 2.2, 0, -1.5);
  add(Props.Motorcycle({ color: 0xb02a30, scale: 1.05 }), 5.6, 0, -2.4, -0.7);
  add(FeastTable(4.6), 1.6, 0, -4.6);
  add(FeastTable(3.6), 1.4, 0, -6.3);
  add(StringLights([-3.3, 3.4, -1.9], [5.2, 3.6, -5.6], 0.55, 13));
  add(StringLights([5.2, 3.6, -5.6], [-0.6, 3.5, -6.8], 0.5, 11));
  add(StringLights([-3.3, 3.4, -1.9], [-0.6, 3.5, -6.8], 0.45, 9));
  // bamboo poles holding the lights
  [[-3.3, -1.9], [5.2, -5.6], [-0.6, -6.8]].forEach(function (p) {
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 3.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x9a7d4a, roughness: 0.9 }));
    pole.position.set(p[0], 1.75, p[1]); pole.castShadow = true;
    scene.add(pole);
  });
  add(Props.BambooFence([
    { from: [-4.8, -1.6], to: [-4.8, -8.6] },
    { from: [7.4, -1.6], to: [7.4, -8.6] }
  ]));
  [[-6.5, -5.5, 6.6, 0.6, 0.4], [8.6, -7.5, 7.2, -0.5, 2.0], [-5.5, -12.5, 7.4, 0.4, 2.8],
   [12, 0.5, 6.6, -0.6, 0.3], [-9, 1.5, 6.0, 0.5, 1.1]].forEach(function (p) {
    add(Props.PalmTree({ height: p[2], lean: p[3] }), p[0], 0, p[1], p[4]);
  });
  add(Props.MangoTree({ scale: 1.15 }), 6.8, 0, -6.4);
  add(Props.MangoTree({ scale: 0.95 }), -3.6, 0, -9.8);
  add(Props.FarScenery());
  [[-3.8, -4.6, 0.7], [-4.1, -4.1, 0.5], [4.9, -3.6, 0.55]].forEach(function (p) {
    add(Props.ClayPot({ scale: p[2] }), p[0], 0, p[1]);
  });
  add(Props.Birds());
  add(Props.DustMotes());

  /* ---- characters ---- */
  var rahim = CharacterTemplate.create(CHARACTERS.rahim);
  var amena = CharacterTemplate.create(CHARACTERS.amena);
  var mitu = CharacterTemplate.create(CHARACTERS.mitu);
  var kader = CharacterTemplate.create(CHARACTERS.kader);
  var rafik = CharacterTemplate.create(CHARACTERS.rafik);
  // seated guests (background): sojib/kashem templates + a woman guest
  var guest1 = CharacterTemplate.create(CHARACTERS.sojib);
  var guest2 = CharacterTemplate.create(CHARACTERS.kashem);
  var mohilaTpl = Object.assign({}, CHARACTERS.amena, {
    name: "মহিলা", topColor: 0x7a4a9e, sleeveColor: 0x7a4a9e, bottomColor: 0x9e6ac9
  });
  var mohila = CharacterTemplate.create(mohilaTpl);
  [rahim, amena, mitu, kader, rafik, guest1, guest2, mohila].forEach(function (c) { scene.add(c.group); });

  /* ---- dialogue / subtitles ---- */
  var SUBS = [
    { who: "মিতু", color: "#ffb3c1", text: "বাবা, আজকে অনেক মজার খাবার হবে, তাই না?", a: 3.5, b: 5.15, sp: "mitu" },
    { who: "রহিম", color: "#ffd27f", text: "হ্যাঁ মা, তোর বড় চাচার বাড়িতে দাওয়াত।", a: 5.65, b: 8.04, sp: "rahim" },
    { who: "কাদের", color: "#ffb27f", text: "আরে রহিম, এসেছিস? বস বস।", a: 9.6, b: 12.31, sp: "kader" },
    { who: "রফিক", color: "#9fd8ff", text: "আমার চাচা... খুব সাধারণ মানুষ। আমাদের লাইফস্টাইল একদম আলাদা।", a: 14.11, b: 18.89, sp: "rafik" },
    { who: "মিতু", color: "#ffb3c1", text: "মা, সবাই খাচ্ছে... আমরা খাব না?", a: 20.69, b: 22.38, sp: "mitu" },
    { who: "আমেনা", color: "#7fe3d0", text: "একটু অপেক্ষা কর মা, ডাকবে।", a: 22.88, b: 25.32, sp: "amena" },
    { who: "মহিলা", color: "#e8b4ff", text: "আপনারা পরে বসুন, এখন জায়গা নেই।", a: 26.76, b: 29.56, sp: "mohila" },
    { who: "রহিম", color: "#ffd27f", text: "চল মা। সব জায়গায় সবাইকে সমান চোখে দেখা হয় না।", a: 31.24, b: 35.64, sp: "rahim" }
  ];

  /* ---- movement: family in through gate, aside, out again ---- */
  // standing spot: edge of the uthan, clear of the tables, facing the feast
  var SPOT = { rahim: [-1.55, -3.15], amena: [-2.25, -3.55], mitu: [-1.30, -2.70] };
  function famCurve(spot, side) {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(7.8 + side, 0, 11.0),
      new THREE.Vector3(5.6 + side * 0.7, 0, 6.2),
      new THREE.Vector3(3.8 + side * 0.5, 0, 2.4),
      new THREE.Vector3(2.2 + side * 0.6, 0, -0.9),
      new THREE.Vector3(0.6 + side, 0, -2.3),
      new THREE.Vector3(spot[0], 0, spot[1])
    ]);
  }
  var fam = [
    { c: rahim, curve: famCurve(SPOT.rahim, 0.0), ph: 4.0, face: 1.15 },
    { c: amena, curve: famCurve(SPOT.amena, -0.55), ph: 5.2, face: 1.25 },
    { c: mitu, curve: famCurve(SPOT.mitu, 0.45), ph: 6.1, face: 1.05 }
  ];
  fam.forEach(function (f) { f.out = new THREE.CatmullRomCurve3(
    f.curve.points.slice().reverse()); });

  // Shot grammar: establish the arrival, reveal the feast, isolate each
  // reaction, then retreat with the family. Keyframes are authored in world
  // space; a time-aware Hermite spline preserves velocity through every key.
  var CAM_KEYS = [
    { t: 0,    p: [8.8, 3.55, 10.2],  l: [4.2, 1.25, 2.7] },
    { t: 9.5,  p: [6.1, 2.85, 4.0],   l: [2.8, 1.20, -1.2] },
    { t: 16,   p: [4.9, 2.75, 0.1],   l: [1.2, 1.20, -4.5] },
    { t: 20,   p: [3.65, 2.35, -1.15],l: [0.45, 1.18, -4.1] },
    { t: 27,   p: [4.75, 2.55, -2.2], l: [2.35, 1.18, -4.8] },
    { t: 38,   p: [2.05, 2.25, -1.45],l: [-1.35, 1.05, -3.45] },
    { t: 44.5, p: [0.15, 1.88, -1.15],l: [-1.45, 1.02, -3.05] },
    { t: 49,   p: [-0.35, 1.72, -1.05],l: [-1.48, 1.03, -3.10] },
    { t: 54,   p: [1.25, 2.05, -1.55], l: [-0.75, 1.04, -3.85] },
    { t: 58,   p: [0.35, 1.82, -1.20], l: [-1.25, 1.02, -3.35] },
    { t: 62,   p: [-0.20, 1.75, -1.05],l: [-1.45, 1.03, -3.10] },
    { t: 67,   p: [1.0, 2.20, 0.2],    l: [-0.55, 1.12, -2.2] },
    { t: 73,   p: [4.1, 3.0, 4.5],     l: [2.8, 1.18, 1.0] },
    { t: 80,   p: [8.0, 3.55, 9.2],    l: [4.5, 1.18, 3.1] }
  ];
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  function sampleCamera(keys, t, field, out) {
    var i = 0;
    while (i < keys.length - 2 && t > keys[i + 1].t) i++;
    var k0 = keys[i], k1 = keys[i + 1];
    var prev = keys[Math.max(0, i - 1)], next = keys[Math.min(keys.length - 1, i + 2)];
    var dt = Math.max(0.0001, k1.t - k0.t);
    var u = clamp((t - k0.t) / dt, 0, 1);
    function tangent(left, right, ta, tb, axis) {
      var span = Math.max(0.0001, tb - ta);
      return (right[field][axis] - left[field][axis]) / span;
    }
    for (var axis = 0; axis < 3; axis++) {
      var m0 = i === 0
        ? tangent(k0, k1, k0.t, k1.t, axis)
        : tangent(prev, k1, prev.t, k1.t, axis);
      var m1 = i + 1 === keys.length - 1
        ? tangent(k0, k1, k0.t, k1.t, axis)
        : tangent(k0, next, k0.t, next.t, axis);
      var p0 = k0[field][axis], p1 = k1[field][axis];
      var u2 = u * u, u3 = u2 * u;
      var value = (2*u3 - 3*u2 + 1) * p0 + (u3 - 2*u2 + u) * dt * m0
        + (-2*u3 + 3*u2) * p1 + (u3 - u2) * dt * m1;
      out.setComponent(axis, value);
    }
    return out;
  }
  function updateCamera(t, amb) {
    sampleCamera(CAM_KEYS, t, "p", camPos);
    sampleCamera(CAM_KEYS, t, "l", camLook);
    if (!reduced) {
      // Restrained operator drift, small enough not to undermine the framing.
      camPos.x += Math.sin(t * 0.43) * 0.012;
      camPos.y += Math.sin(t * 0.57 + 1.3) * 0.009;
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }

  function eatPose(c, amb, ph) { // seated guest: right hand plate -> mouth
    Pose.seated(c);
    var cyc = (amb * 0.55 + ph) % 1;
    var lift = Math.sin(cyc * Math.PI);
    c.armR.sh.rotation.set(-0.55 - lift * 0.55, 0, 0.22);
    c.armR.el.rotation.x = -0.45 - lift * 1.15;
    c.armL.sh.rotation.set(-0.42, 0, -0.25);
    c.armL.el.rotation.x = -0.6;
    c.head.rotation.x = 0.16 - lift * 0.14;
    c.torso.rotation.x = 0.08;
  }

  /* ---- timeline ---- */
    var SUBS_OLD = [{a:10.0,b:13.0,sp:"mitu",text:"বাবা, আজকে অনেক মজার খাবার হবে, তাই না?"},{a:13.5,b:16.0,sp:"rahim",text:"হ্যাঁ মা, তোর বড় চাচার বাড়িতে দাওয়াত।"},{a:20.0,b:23.0,sp:"kader",text:"আরে রহিম, এসেছিস? বস বস।"},{a:30.0,b:35.0,sp:"rafik",text:"আমার চাচা... খুব সাধারণ মানুষ। আমাদের লাইফস্টাইল একদম আলাদা।"},{a:45.0,b:48.0,sp:"mitu",text:"মা, সবাই খাচ্ছে... আমরা খাব না?"},{a:48.5,b:51.0,sp:"amena",text:"একটু অপেক্ষা কর মা, ডাকবে।"},{a:54.0,b:57.0,sp:"mohila",text:"আপনারা পরে বসুন, এখন জায়গা নেই।"},{a:62.0,b:67.0,sp:"rahim",text:"চল মা। সব জায়গায় সবাইকে সমান চোখে দেখা হয় না।"}];
  var MAP_OLD = [0.0, 10.0, 13.0, 13.5, 16.0, 20.0, 23.0, 30.0, 35.0, 45.0, 48.0, 48.5, 51.0, 54.0, 57.0, 62.0, 67.0, 80.0], MAP_NEW = [0.0, 3.5, 5.15, 5.65, 8.04, 9.6, 12.31, 14.11, 18.89, 20.69, 22.38, 22.88, 25.32, 26.76, 29.56, 31.24, 35.64, 40.14];
  function mapT(t) { // tight cut: no dead gaps, 80.0s story in 40.14s
    if (t <= 0) return 0;
    for (var i = 1; i < MAP_NEW.length; i++) if (t <= MAP_NEW[i]) {
      var u = (t - MAP_NEW[i-1]) / (MAP_NEW[i] - MAP_NEW[i-1]);
      return MAP_OLD[i-1] + u * (MAP_OLD[i] - MAP_OLD[i-1]);
    }
    return MAP_OLD[MAP_OLD.length - 1];
  }
  function update(tRaw, amb) {
    var t = mapT(Math.min(tRaw, DURATION));
    var speakerNow = null;
    for (var si = 0; si < SUBS_OLD.length; si++) {
      if (t >= SUBS_OLD[si].a && t <= SUBS_OLD[si].b) { speakerNow = SUBS_OLD[si].sp; break; }
    }

    /* family: walk in 2-16, stand aside, walk out 66-78 */
    fam.forEach(function (f) {
      var c = f.c;
      Pose.idle(c, amb, f.ph);
      var bob = 0;
      if (t < 66) {
        var inU = track(t, [[0, 0], [2, 0], [8.6, 0.54], [10, 0.6], [16.2, 0.6], [19.6, 1]]);
        var stop = seg(t, 9.2, 10) * (1 - seg(t, 16.2, 16.8)); // they pause outside the gate to talk
        var pos = f.curve.getPointAt(inU);
        var walkAmt = seg(t, 2, 3.0) * (1 - stop) * (1 - seg(t, 18.8, 19.6));
        if (walkAmt > 0.01) bob = Pose.walk(c, Pose.gait(c, f.curve.getLength() * inU), walkAmt);
        c.group.position.set(pos.x, bob, pos.z);
        c.group.rotation.y = Utils.blendAngle(Utils.blendAngle(Utils.curveYaw(f.curve, inU), 3.0, stop), f.face, seg(t, 18.6, 20));
        if (walkAmt <= 0.01 && t >= 19.6) {
          var sink = seg(t, 38, 54) * 0.6 + seg(t, 54, 62) * 0.4; // waiting, then dismissed
          Pose.moodSad(c, sink * (c === mitu ? 0.55 : 0.7));
          if (c === rahim) Pose.handsFront(c);
          if (c === amena) { c.armL.sh.rotation.x = -0.3; c.armR.sh.rotation.x = -0.3; }
          if (c === mitu && t >= 44 && t < 54) { // tugs at mother's sari, looks at food
            c.armL.sh.rotation.x = -0.85 + Math.sin(amb * 3.2) * 0.1;
            c.armL.el.rotation.x = -0.5;
          }
        }
      } else {
        var outU = seg(t, 66, 78);
        var opos = f.out.getPointAt(outU);
        var ow = seg(t, 66, 66.7) * (1 - seg(t, 77.2, 78));
        if (ow > 0.01) bob = Pose.walk(c, Pose.gait(c, f.out.getLength() * outU), ow);
        c.group.position.set(opos.x, bob, opos.z);
        c.group.rotation.y = Utils.blendAngle(f.face, Utils.curveYaw(f.out, outU), seg(t, 65.8, 67));
        if (c === mitu) { // holds father's hand on the way out
          c.armL.sh.rotation.x = -0.55; c.armL.el.rotation.x = -0.35;
        }
      }
      Pose.breathe(c, amb, f.ph, 0.92, 1.4);
      c.head.rotation.x = track(t, [[0, 0.02], [16, 0.06], [38, 0.16], [54, 0.3], [62, 0.22], [80, 0.26]])
        + (speakerNow === "mitu" && c === mitu ? Math.sin(amb * 2.6) * 0.03 : 0);
      if (c === mitu && t < 20) c.head.rotation.y = Math.sin(amb * 1.6) * 0.35; // excited, looking everywhere
      Pose.talk(c, (c === mitu && speakerNow === "mitu") || (c === rahim && speakerNow === "rahim") ||
                   (c === amena && speakerNow === "amena"), amb, f.ph);
    });
    /* acting beats */
    var talkTurn = seg(t, 10, 10.6) * (1 - seg(t, 15.8, 16.4));
    if (t >= 9.8) { // absolute values: idle() does not reset head yaw
      mitu.head.rotation.y = 0.4 * talkTurn;
      rahim.head.rotation.y = -0.35 * talkTurn * seg(t, 13.2, 13.8);
    }
    var ahead = seg(t, 8.6, 10) * (1 - seg(t, 16.2, 17.6)); // she runs a step ahead to see the feast
    mitu.group.position.x += 0.45 * ahead;
    mitu.group.position.z -= 0.55 * ahead;
    var hop = Math.abs(Math.sin(amb * 5.5)) * 0.07 * seg(t, 3, 4) * (1 - seg(t, 13, 14.5));
    mitu.group.position.y += hop; // skips with excitement on the way in
    var hello = seg(t, 20.6, 21.4) * (1 - seg(t, 23.2, 24));
    if (hello > 0.01) Pose.raiseArm(rahim, "R", hello * 0.55, amb, false);
    var comfort = seg(t, 48.4, 49.4) * (1 - seg(t, 53, 54));
    if (comfort > 0.01) { amena.armR.sh.rotation.x = -0.75 * comfort; amena.armR.el.rotation.x = -0.45 * comfort; }
    var kneel = seg(t, 59.5, 61.5) * (1 - seg(t, 65, 66.2)); // Rahim comes down to his daughter
    if (kneel > 0.01) {
      rahim.group.position.y -= 0.34 * kneel * rahim.group.scale.y;
      Pose.legIK(rahim.legL, -0.885 + 0.34 * kneel, 0.2 * kneel);
      Pose.legIK(rahim.legR, -0.885 + 0.34 * kneel, -0.2 * kneel);
      rahim.group.rotation.y = Utils.blendAngle(rahim.group.rotation.y, 0.6, kneel);
      rahim.torso.rotation.x = 0.14 * kneel;
      rahim.armL.sh.rotation.x = -0.8 * kneel; rahim.armL.el.rotation.x = -0.5 * kneel;
    }
    Pose.face(mitu, amb, 6.1, 0.5, -0.1, t < 38 ? 0.85 : (t < 54 ? -0.3 : -0.8));
    Pose.face(amena, amb, 5.2, 0.4, -0.15, t < 38 ? 0.35 : -0.55);
    Pose.face(rahim, amb, 4.0, 0.45, -0.1, t < 38 ? 0.25 : (t < 62 ? -0.5 : -0.35));

    /* Kader: brief greeting, then back to his guests — pride, not villainy */
    Pose.idle(kader, amb, 1.2);
    // walks over to greet them, then back to his guests (feet tied to distance, never through a table)
    var greet = seg(t, 19.6, 20.4) * (1 - seg(t, 23.5, 25));
    var kaderTravel = track(t, [[0, 0], [17, 0], [20, 4.4], [25, 4.4], [29, 7.4], [80, 7.4]]);
    var kaderWalk = seg(t, 17, 17.6) * (1 - seg(t, 19.4, 20)) + seg(t, 25, 25.6) * (1 - seg(t, 28.4, 29));
    var kaderBob = kaderWalk > 0.01 ? Pose.walk(kader, Pose.gait(kader, kaderTravel), kaderWalk) : 0;
    kader.group.position.set(track(t, [[0, 4.6], [17, 4.6], [20, 0.25], [25, 0.25], [29, 3.2], [80, 3.2]]), kaderBob,
                             track(t, [[0, -2.4], [17, -2.4], [20, -2.9], [25, -2.9], [29, -2.6], [80, -2.6]]));
    kader.group.rotation.y = track(t, [[0, -1.7], [24.6, -1.7], [25.6, 1.7], [28.4, 1.7], [29.6, 0.5], [80, 0.5]]);
    Pose.breathe(kader, amb, 1, 0.94, 1.3);
    kader.torso.rotation.x = -0.03;
    kader.torso.rotation.z = Math.sin(amb * 0.8 + 1) * 0.012
      + Math.sin(Pose.gait(kader, kaderTravel)) * 0.02 * kaderWalk;
    if (speakerNow === "kader") Pose.gesture(kader, amb);
    else if (greet > 0.4) Pose.raiseArm(kader, "R", greet, amb, false);
    else if (kaderWalk <= 0.01) {
      kader.armL.sh.rotation.set(0.34, 0, -0.30); kader.armL.el.rotation.x = -0.35;
      kader.armR.sh.rotation.set(0.34, 0, 0.30); kader.armR.el.rotation.x = -0.35;
    }
    kader.head.rotation.x = -0.05 + (speakerNow === "kader" ? Math.sin(amb * 2.4) * 0.03 : 0);
    kader.head.rotation.y = Math.sin(amb * 0.7) * 0.22;
    Pose.talk(kader, speakerNow === "kader", amb, 1.3);
    Pose.face(kader, amb, 1.3, 0.2, 0.05, speakerNow === "kader" ? 0.45 : 0.2);

    /* Rafik: phone, dismissive aside to guests */
    Pose.idle(rafik, amb, 2.6);
    rafik.group.position.set(4.7, 0, -3.2);
    rafik.group.rotation.y = track(t, [[0, -0.9], [29, -0.9], [30.5, -2.2], [35, -2.2], [38, -0.9], [80, -0.9]]);
    Pose.breathe(rafik, amb, 2, 0.95, 1.6);
    rafik.torso.rotation.z = Math.sin(amb * 1.0 + 2) * 0.014;
    if (speakerNow === "rafik") Pose.gesture(rafik, amb);
    else Pose.phonePose(rafik, amb);
    Pose.talk(rafik, speakerNow === "rafik", amb, 2.7);
    Pose.face(rafik, amb, 2.7, -0.3, 0.05, speakerNow === "rafik" ? 0.4 : 0.2);

    /* seated guests eating throughout — the feast goes on without them */
    Pose.idle(guest1, amb, 7.3);
    guest1.group.position.set(0.6, -0.30, -5.45);
    guest1.group.rotation.y = 0.08;
    eatPose(guest1, amb, 0.1);
    Pose.face(guest1, amb, 7.3, 0, -0.5, 0.45);
    Pose.idle(guest2, amb, 8.1);
    guest2.group.position.set(2.7, -0.30, -5.45);
    guest2.group.rotation.y = -0.06;
    eatPose(guest2, amb, 0.55);
    Pose.face(guest2, amb, 8.1, 0, -0.5, 0.4);
    Pose.idle(mohila, amb, 9.0);
    mohila.group.position.set(-0.3, -0.30, -3.78);
    mohila.group.rotation.y = track(t, [[0, 3.05], [53, 3.05], [54.5, -1.5], [57, -1.5], [59, 3.05], [80, 3.05]]);
    if (speakerNow === "mohila") {
      Pose.seated(mohila);
      mohila.armR.sh.rotation.set(-0.7, 0, 0.75); // dismissive wave toward the family
      mohila.armR.el.rotation.x = -0.3 + Math.sin(amb * 4) * 0.15;
      mohila.head.rotation.x = -0.05;
    } else eatPose(mohila, amb, 0.8);
    Pose.talk(mohila, speakerNow === "mohila", amb, 9.0);
    Pose.face(mohila, amb, 9.0, -0.4, -0.2, speakerNow === "mohila" ? -0.1 : 0.35);

    SUBS_OLD.forEach(function (sub) {
      if (t >= sub.a && t <= sub.b) {
        Pose.viseme({ mitu: mitu, rahim: rahim, kader: kader, rafik: rafik,
                      amena: amena, mohila: mohila }[sub.sp], sub, t);
      }
    });

    updateCamera(t, amb);
    animated.forEach(function (fn) { fn(amb); });
  }

  return { scene: scene, camera: camera,
           cast: { rahim: rahim, amena: amena, mitu: mitu, kader: kader, rafik: rafik, mohila: mohila },
           SUBS: SUBS, DURATION: DURATION, update: update, mapT: mapT };
})();
