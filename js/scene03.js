"use strict";
/* ================= Scene03 — আত্মীয়ের বাড়ির দাওয়াত =================
   Composition + timeline only, same pattern as Scene02.
   Kader's uthan feast: long tables, guests eating, string lights.
   Rahim's family arrives, is never seated, leaves in silence. 80s. */
var Scene03 = (function () {
  var DURATION = 80;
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
    var cloth = box(len, 0.07, 1.05, 0xf4ead2, 0, 0.78, 0, 0.95); g.add(cloth);
    g.add(box(len, 0.34, 0.98, 0xd94f4f, 0, 0.58, 0, 0.95)); // red cloth skirt
    [-len / 2 + 0.25, len / 2 - 0.25].forEach(function (x) {
      [-0.42, 0.42].forEach(function (z) { g.add(box(0.09, 0.78, 0.09, 0x6b4a2f, x, 0.39, z)); });
    });
    [-0.85, 0.85].forEach(function (z) { // benches
      g.add(box(len - 0.2, 0.07, 0.34, 0x8a6238, 0, 0.46, z));
      [-len / 2 + 0.4, len / 2 - 0.4].forEach(function (x) {
        g.add(box(0.08, 0.46, 0.3, 0x6b4a2f, x, 0.23, z));
      });
    });
    var plateMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
    var riceMat = new THREE.MeshStandardMaterial({ color: 0xfdf6e0, roughness: 1 });
    var curryCols = [0xc96a1e, 0x9c3d1a, 0x7a9a2e, 0xb5533c];
    for (var i = 0; i < 6; i++) {
      var x = -len / 2 + 0.55 + i * (len - 1.1) / 5;
      [-0.30, 0.30].forEach(function (z, zi) {
        var plate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.035, 20), plateMat);
        plate.position.set(x, 0.835, z); plate.castShadow = true; g.add(plate);
        var rice = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), riceMat);
        rice.scale.y = 0.45; rice.position.set(x, 0.865, z); g.add(rice);
        var curry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8),
          new THREE.MeshStandardMaterial({ color: curryCols[(i + zi) % 4], roughness: 0.6 }));
        curry.scale.y = 0.5; curry.position.set(x + 0.07, 0.88, z + (zi ? -0.05 : 0.05)); g.add(curry);
      });
      if (i % 2 === 0) { // shared serving bowl down the middle
        var bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.12, 0.13, 18),
          new THREE.MeshStandardMaterial({ color: 0xb8bcc2, roughness: 0.3, metalness: 0.7 }));
        bowl.position.set(x + 0.3, 0.88, 0); bowl.castShadow = true; g.add(bowl);
        var food = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10),
          new THREE.MeshStandardMaterial({ color: curryCols[i % 4], roughness: 0.55 }));
        food.scale.y = 0.4; food.position.set(x + 0.3, 0.95, 0); g.add(food);
      }
    }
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
  add(StringLights([-1.2, 3.4, -2.2], [5.2, 3.6, -5.6], 0.55, 13));
  add(StringLights([5.2, 3.6, -5.6], [-0.6, 3.5, -6.8], 0.5, 11));
  add(StringLights([-1.2, 3.4, -2.2], [-0.6, 3.5, -6.8], 0.45, 9));
  // bamboo poles holding the lights
  [[-1.2, -2.2], [5.2, -5.6], [-0.6, -6.8]].forEach(function (p) {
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
  [[-1.6, -3.2, 0.7], [-2.1, -3.0, 0.5], [4.9, -3.6, 0.55]].forEach(function (p) {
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
    { who: "মিতু", color: "#ffb3c1", text: "বাবা, আজকে অনেক মজার খাবার হবে, তাই না?", a: 10, b: 13, sp: "mitu" },
    { who: "রহিম", color: "#ffd27f", text: "হ্যাঁ মা, তোর বড় চাচার বাড়িতে দাওয়াত।", a: 13.5, b: 16, sp: "rahim" },
    { who: "কাদের", color: "#ffb27f", text: "আরে রহিম, এসেছিস? বস বস।", a: 20, b: 23, sp: "kader" },
    { who: "রফিক", color: "#9fd8ff", text: "আমার চাচা... খুব সাধারণ মানুষ। আমাদের লাইফস্টাইল একদম আলাদা।", a: 30, b: 35, sp: "rafik" },
    { who: "মিতু", color: "#ffb3c1", text: "মা, সবাই খাচ্ছে... আমরা খাব না?", a: 45, b: 48, sp: "mitu" },
    { who: "আমেনা", color: "#7fe3d0", text: "একটু অপেক্ষা কর মা, ডাকবে।", a: 48.5, b: 51, sp: "amena" },
    { who: "মহিলা", color: "#e8b4ff", text: "আপনারা পরে বসুন, এখন জায়গা নেই।", a: 54, b: 57, sp: "mohila" },
    { who: "রহিম", color: "#ffd27f", text: "চল মা। সব জায়গায় সবাইকে সমান চোখে দেখা হয় না।", a: 62, b: 67, sp: "rahim" }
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

  var CAM_KEYS = [
    { t: 0,  p: [8.6, 3.2, 9.6],   l: [3.6, 1.2, 2.0] },    // road, family coming
    { t: 10, p: [6.4, 2.7, 4.6],   l: [2.6, 1.15, -1.6] },  // through the gate
    { t: 16, p: [5.6, 2.6, 0.6],   l: [1.2, 1.15, -3.6] },  // uthan feast revealed
    { t: 20, p: [4.6, 2.4, -1.6],  l: [0.6, 1.15, -3.8] },  // Kader greeting
    { t: 27, p: [5.4, 2.5, -2.6],  l: [2.2, 1.1, -4.8] },   // guests / Rafik
    { t: 38, p: [2.6, 2.4, -1.9],  l: [-1.5, 1.05, -3.4] },  // family aside, unnoticed
    { t: 46, p: [0.35, 1.8, -1.35], l: [-1.55, 0.9, -3.0] },// Mitu asks
    { t: 54, p: [1.8, 2.1, -1.9],  l: [-1.1, 1.0, -3.8] }, // woman dismisses
    { t: 62, p: [0.2, 1.9, -1.2],  l: [-1.6, 1.05, -3.2] },  // Rahim's line
    { t: 70, p: [4.6, 2.6, 2.6],   l: [2.4, 1.05, -0.8] },   // family out the gate
    { t: 80, p: [7.4, 3.4, 8.8],   l: [4.6, 1.1, 2.6] }     // road silhouette, fade
  ];
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  function updateCamera(t, amb) {
    var i = 1;
    while (i < CAM_KEYS.length - 1 && t > CAM_KEYS[i].t) i++;
    var a = CAM_KEYS[i - 1], b = CAM_KEYS[i];
    var u = easeIO(clamp((t - a.t) / (b.t - a.t), 0, 1));
    camPos.set(lerp(a.p[0], b.p[0], u), lerp(a.p[1], b.p[1], u), lerp(a.p[2], b.p[2], u));
    camLook.set(lerp(a.l[0], b.l[0], u), lerp(a.l[1], b.l[1], u), lerp(a.l[2], b.l[2], u));
    if (!reduced) {
      camPos.x += Math.sin(amb * 0.45) * 0.035;
      camPos.y += Math.sin(amb * 0.62 + 1.3) * 0.025;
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
  function update(t, amb) {
    var speakerNow = null;
    for (var si = 0; si < SUBS.length; si++) {
      if (t >= SUBS[si].a && t <= SUBS[si].b) { speakerNow = SUBS[si].sp; break; }
    }

    /* family: walk in 2-16, stand aside, walk out 66-78 */
    fam.forEach(function (f) {
      var c = f.c;
      Pose.idle(c, amb, f.ph);
      var bob = 0;
      if (t < 66) {
        var inU = seg(t, 2, 16);
        var pos = f.curve.getPointAt(inU);
        var walkAmt = seg(t, 2, 2.5) * (1 - seg(t, 15.2, 16));
        if (walkAmt > 0.01) bob = Pose.walk(c, Pose.gait(c, f.curve.getLength() * inU), walkAmt);
        c.group.position.set(pos.x, bob, pos.z);
        c.group.rotation.y = Utils.blendAngle(Utils.curveYaw(f.curve, inU), f.face, seg(t, 14.5, 16.5));
        if (walkAmt <= 0.01 && t >= 16) {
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
        var ow = seg(t, 66, 66.6);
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
    Pose.face(mitu, amb, 6.1, 0.5, -0.1, t < 38 ? 0.85 : (t < 54 ? -0.3 : -0.8));
    Pose.face(amena, amb, 5.2, 0.4, -0.15, t < 38 ? 0.35 : -0.55);
    Pose.face(rahim, amb, 4.0, 0.45, -0.1, t < 38 ? 0.25 : (t < 62 ? -0.5 : -0.35));

    /* Kader: brief greeting, then back to his guests — pride, not villainy */
    Pose.idle(kader, amb, 1.2);
    var greet = seg(t, 18.5, 20) * (1 - seg(t, 23.5, 25));
    kader.group.position.set(lerp(2.9, 0.4, greet) + seg(t, 25, 38) * 2.2, 0,
                             lerp(-4.9, -3.6, greet) - seg(t, 25, 38) * 1.1);
    kader.group.rotation.y = track(t, [[0, 2.6], [18, 2.6], [20, -1.9], [23, -1.9], [27, 0.9], [80, 0.9]]);
    Pose.breathe(kader, amb, 1, 0.94, 1.3);
    kader.torso.rotation.x = -0.03;
    kader.torso.rotation.z = Math.sin(amb * 0.8 + 1) * 0.012;
    if (speakerNow === "kader") Pose.gesture(kader, amb);
    else if (greet > 0.4) Pose.raiseArm(kader, "R", greet, amb, false);
    else {
      kader.armL.sh.rotation.set(0.34, 0, -0.30); kader.armL.el.rotation.x = -0.35;
      kader.armR.sh.rotation.set(0.34, 0, 0.30); kader.armR.el.rotation.x = -0.35;
    }
    kader.head.rotation.x = -0.05 + (speakerNow === "kader" ? Math.sin(amb * 2.4) * 0.03 : 0);
    kader.head.rotation.y = Math.sin(amb * 0.7) * 0.22;
    Pose.talk(kader, speakerNow === "kader", amb, 1.3);
    Pose.face(kader, amb, 1.3, 0.2, 0.05, speakerNow === "kader" ? 0.45 : 0.2);

    /* Rafik: phone, dismissive aside to guests */
    Pose.idle(rafik, amb, 2.6);
    rafik.group.position.set(3.9, 0, -3.7);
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

    SUBS.forEach(function (sub) {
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
           SUBS: SUBS, DURATION: DURATION, update: update };
})();
