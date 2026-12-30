"use strict";
/* ================= Scene02 — দুই ভাই, দুই জীবন =================
   Composition + timeline only, same pattern as Scene01.
   Mud house (left) vs Kader's rich house (right), modern gate,
   motorcycle, confrontation at the gate. 70s, 9:16.            */
var Scene02 = (function () {
  var DURATION = 46.01;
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

  /* ---- modern gate prop (Props has none yet) ---- */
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
      cap.position.set(x, 2.58, 0); cap.castShadow = true;
      g.add(cap);
      var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10),
        new THREE.MeshStandardMaterial({ color: 0xfff2cf, roughness: 0.35, emissive: 0x554411 }));
      lamp.position.set(x, 2.82, 0);
      g.add(lamp);
      // boundary wall running away from each pillar
      var wall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.15, 0.18), pillarMat);
      wall.position.set(x + (x < 0 ? -1.9 : 1.9), 0.58, 0);
      wall.castShadow = true; wall.receiveShadow = true;
      g.add(wall);
      var wallTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.10, 0.28), trimMat);
      wallTop.position.set(x + (x < 0 ? -1.9 : 1.9), 1.20, 0);
      g.add(wallTop);
    });
    // two steel leaves, one slightly ajar
    [-1, 1].forEach(function (side) {
      var leaf = new THREE.Group();
      leaf.position.set(side * 1.34, 0, 0);
      for (var i = 0; i < 6; i++) {
        var bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.85, 0.055), steelMat);
        bar.position.set(-side * (0.14 + i * 0.22), 1.08, 0);
        bar.castShadow = true;
        leaf.add(bar);
      }
      [0.32, 1.08, 1.92].forEach(function (y) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 0.06), steelMat);
        rail.position.set(-side * 0.67, y, 0);
        leaf.add(rail);
      });
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.035, 8, 24), steelMat);
      ring.position.set(-side * 0.67, 1.45, 0.02);
      leaf.add(ring);
      leaf.rotation.y = side < 0 ? 0.5 : 0.06; // left leaf ajar — Rahim enters the gap
      g.add(leaf);
    });
    return { group: g };
  }

  /* ---- environment ---- */
  add(Props.SkySun());
  add(Props.Lighting());
  add(Props.Ground({ courtyard: true }));
  var roadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(9.5, 0, 13.5), new THREE.Vector3(6.4, 0, 8.0),
    new THREE.Vector3(4.2, 0, 3.6), new THREE.Vector3(2.6, 0, 0.8),
    new THREE.Vector3(1.9, 0, -0.7)
  ]);
  add(Props.MudPath(roadCurve, 0.85));
  add(Props.PaddyField({
    count: 1300,
    sheen: [[-11, -2, 7, 4.5], [11.5, -4, 8, 5], [10, 6, 7, 5], [-12, 7, 8, 5], [0, -15, 16, 6]],
    exclude: function (x, z) {
      if (x > -4.5 && x < 7.5 && z > -11 && z < 0.5) return true;   // Kader compound
      if (Math.abs(x + 7.5) < 4.2 && z > -10 && z < -2) return true; // mud house plot
      for (var k = 0; k <= 10; k++) {
        var pp = roadCurve.getPoint(k / 10);
        if (Math.hypot(x - pp.x, z - pp.z) < 1.3) return true;
      }
      return false;
    }
  }));
  // two lives: broken mud house left, concrete house right
  add(Props.MudHouse(), -7.6, 0, -7.0, 0.18, 0.92);
  add(Props.RichHouse(), 2.4, 0, -7.4, -0.04);
  add(ModernGate(), 2.2, 0, -1.5);
  add(Props.Motorcycle({ color: 0xb02a30, scale: 1.05 }), 4.1, 0, -3.1, -0.55);
  add(Props.BambooFence([
    { from: [-10.6, -3.4], to: [-4.8, -3.0] },
    { from: [-10.6, -3.4], to: [-10.9, -8.5] }
  ]));
  [[-11.5, -5.5, 6.6, 0.6, 0.4], [8.6, -7.5, 7.2, -0.5, 2.0], [-5.5, -12.5, 7.4, 0.4, 2.8],
   [12, 0.5, 6.6, -0.6, 0.3], [-13, 1.5, 6.0, 0.5, 1.1]].forEach(function (p) {
    add(Props.PalmTree({ height: p[2], lean: p[3] }), p[0], 0, p[1], p[4]);
  });
  add(Props.MangoTree({ scale: 1.15 }), 6.6, 0, -6.2);
  add(Props.MangoTree({ scale: 0.95 }), -3.4, 0, -10.6);
  add(Props.FarScenery());
  [[-5.9, -4.6, 0.7], [-6.4, -4.3, 0.5], [5.6, -2.2, 0.45]].forEach(function (p) {
    add(Props.ClayPot({ scale: p[2] }), p[0], 0, p[1]);
  });
  add(Props.Birds());
  add(Props.DustMotes());

  /* ---- characters ---- */
  var kader = CharacterTemplate.create(CHARACTERS.kader);
  var rafik = CharacterTemplate.create(CHARACTERS.rafik);
  var rahim = CharacterTemplate.create(CHARACTERS.rahim);
  scene.add(kader.group); scene.add(rafik.group); scene.add(rahim.group);

  /* ---- dialogue / subtitles ---- */
  var SUBS = [
    { who: "রফিক", color: "#9fd8ff", text: "আব্বা, এবার বাড়ির সামনে গেটটা একটু আধুনিক করতে হবে। পুরোনো ডিজাইন ভালো লাগে না।", a: 3.5, b: 8.27, sp: "rafik" },
    { who: "কাদের", color: "#ffb27f", text: "ঠিক আছে। আগামী সপ্তাহে মিস্ত্রি ডাকব।", a: 8.77, b: 11.2, sp: "kader" },
    { who: "কাদের", color: "#ffb27f", text: "ও রহিম! এদিকে আয়।", a: 13.0, b: 14.95, sp: "kader" },
    { who: "রহিম", color: "#ffd27f", text: "জি ভাই, বলেন।", a: 15.45, b: 16.95, sp: "rahim" },
    { who: "কাদের", color: "#ffb27f", text: "কী খবর? কাজকর্ম কেমন চলছে?", a: 17.95, b: 20.42, sp: "kader" },
    { who: "রহিম", color: "#ffd27f", text: "এই তো ভাই, দিন চলে যাচ্ছে।", a: 20.92, b: 23.2, sp: "rahim" },
    { who: "কাদের", color: "#ffb27f", text: "তোর জমিজমার কী হলো? এখনো কিছু করতে পারলি না?", a: 24.2, b: 27.59, sp: "kader" },
    { who: "রহিম", color: "#ffd27f", text: "বাবার রেখে যাওয়া জমির ওই অংশটা নিয়ে তো ভাই, অনেক ঝামেলা।", a: 28.09, b: 32.45, sp: "rahim" },
    { who: "কাদের", color: "#ffb27f", text: "আরে, এত বছর হয়ে গেল! নিজেরা কিছু করতে পারিস না?", a: 33.45, b: 37.22, sp: "kader" },
    { who: "রফিক", color: "#9fd8ff", text: "চাচা, আপনাদের তো সবসময় সমস্যাই লেগে থাকে!", a: 38.54, b: 41.51, sp: "rafik" }
  ];

  /* ---- movement curves + camera track ---- */
  var rahimInCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(7.6, 0, 10.5), new THREE.Vector3(5.6, 0, 6.4),
    new THREE.Vector3(3.9, 0, 2.9), new THREE.Vector3(2.55, 0, 0.55),
    new THREE.Vector3(1.95, 0, -2.05)
  ]);
  var rahimOutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.95, 0, -2.05), new THREE.Vector3(2.6, 0, -0.4),
    new THREE.Vector3(4.4, 0, 3.4), new THREE.Vector3(6.2, 0, 6.8),
    new THREE.Vector3(8.2, 0, 10.8)
  ]);
  var CAM_KEYS = [
    { t: 0,    p: [-9.5, 3.6, 9.5],  l: [-6.4, 1.6, -6.4] },   // mud house
    { t: 4,    p: [-1.5, 3.4, 10.5], l: [-1.0, 1.6, -6.2] },   // pan across
    { t: 8,    p: [6.8, 3.0, 6.4],   l: [2.4, 1.7, -5.6] },    // rich house + gate
    { t: 12,   p: [6.0, 2.6, -2.1],  l: [1.9, 1.1, -3.2] },   // uthan two-shot
    { t: 20,   p: [5.7, 2.5, -2.15],   l: [1.95, 1.1, -3.1] },
    { t: 24,   p: [7.6, 2.7, 8.6],   l: [4.6, 1.1, 3.4] },     // Rahim on road
    { t: 28,   p: [5.2, 2.4, 4.4],   l: [2.4, 1.15, -1.4] },   // Kader calls
    { t: 33,   p: [5.6, 2.4, -2.25], l: [1.75, 1.12, -2.5] },   // confrontation
    { t: 44,   p: [5.7, 2.45, -2.3], l: [1.72, 1.12, -2.55] },
    { t: 54,   p: [5.0, 2.25, -2.35],  l: [1.68, 1.15, -2.6] },  // laugh
    { t: 60,   p: [3.75, 1.9, -2.05], l: [1.92, 1.42, -2.1] }, // Rahim close-up
    { t: 65,   p: [4.4, 2.2, 0.6],   l: [2.4, 1.2, -1.2] },
    { t: 70,   p: [5.2, 2.8, 5.6],   l: [4.2, 1.1, 2.8] }      // walks out, fade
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

  /* ---- timeline ---- */
    var SUBS_OLD = [{a:12.0,b:17.0,sp:"rafik",text:"আব্বা, এবার বাড়ির সামনে গেটটা একটু আধুনিক করতে হবে। পুরোনো ডিজাইন ভালো লাগে না।"},{a:17.5,b:20.0,sp:"kader",text:"ঠিক আছে। আগামী সপ্তাহে মিস্ত্রি ডাকব।"},{a:28.0,b:30.0,sp:"kader",text:"ও রহিম! এদিকে আয়।"},{a:30.5,b:32.0,sp:"rahim",text:"জি ভাই, বলেন।"},{a:33.0,b:36.0,sp:"kader",text:"কী খবর? কাজকর্ম কেমন চলছে?"},{a:36.5,b:39.0,sp:"rahim",text:"এই তো ভাই, দিন চলে যাচ্ছে।"},{a:40.0,b:44.0,sp:"kader",text:"তোর জমিজমার কী হলো? এখনো কিছু করতে পারলি না?"},{a:44.5,b:49.0,sp:"rahim",text:"বাবার রেখে যাওয়া জমির ওই অংশটা নিয়ে তো ভাই, অনেক ঝামেলা।"},{a:50.0,b:54.0,sp:"kader",text:"আরে, এত বছর হয়ে গেল! নিজেরা কিছু করতে পারিস না?"},{a:56.0,b:59.0,sp:"rafik",text:"চাচা, আপনাদের তো সবসময় সমস্যাই লেগে থাকে!"}];
  var MAP_OLD = [0.0, 12.0, 17.0, 17.5, 20.0, 28.0, 30.0, 30.5, 32.0, 33.0, 36.0, 36.5, 39.0, 40.0, 44.0, 44.5, 49.0, 50.0, 54.0, 56.0, 59.0, 70.0], MAP_NEW = [0.0, 3.5, 8.27, 8.77, 11.2, 13.0, 14.95, 15.45, 16.95, 17.95, 20.42, 20.92, 23.2, 24.2, 27.59, 28.09, 32.45, 33.45, 37.22, 38.54, 41.51, 46.01];
  function mapT(t) { // tight cut: no dead gaps, 70.0s story in 46.01s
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
    var laugh = seg(t, 54.2, 54.8) * (1 - seg(t, 59.5, 60.5)); // Kader laughs at Rafik's line

    /* Kader — uthan, then gate; arrogant, hands behind / gesturing */
    Pose.idle(kader, amb, 1.2);
    var kaderU = seg(t, 24, 28); // walks from uthan to gate as Rahim approaches
    kader.group.position.set(lerp(1.15, 1.05, kaderU), 0, lerp(-3.55, -3.15, kaderU));
    kader.group.rotation.y = track(t, [[0, 0.85], [20, 0.85], [24, 0.5], [28, 0.72], [70, 0.72]]);
    Pose.breathe(kader, amb, 1, 0.94, 1.3);
    kader.torso.rotation.x = -0.03 - laugh * 0.10 + (laugh > 0.05 ? Math.sin(amb * 9) * 0.035 * laugh : 0);
    kader.torso.rotation.z = Math.sin(amb * 0.8 + 1) * 0.012 + laugh * 0.05;
    if (speakerNow === "kader") Pose.gesture(kader, amb);
    else { // hands clasped behind-ish, chest out
      kader.armL.sh.rotation.set(0.34, 0, -0.30); kader.armL.el.rotation.x = -0.35;
      kader.armR.sh.rotation.set(0.34, 0, 0.30); kader.armR.el.rotation.x = -0.35;
    }
    if (t >= 27.6 && t < 30.2) Pose.raiseArm(kader, "R", seg(t, 27.6, 28.2) * (1 - seg(t, 29.6, 30.2)), amb, true);
    kader.head.rotation.x = -0.06 - laugh * 0.34 + (laugh > 0.05 ? Math.sin(amb * 9 + 0.6) * 0.05 * laugh : 0)
      + (speakerNow === "kader" ? Math.sin(amb * 2.4) * 0.03 : 0);
    kader.head.rotation.z = laugh * 0.14;
    kader.head.rotation.y = track(t, [[0, 0.35], [12, 0.55], [20, 0.3], [28, 0.1], [56, 0.45], [59, 0.2], [70, 0.1]]);
    Pose.talk(kader, speakerNow === "kader", amb, 1.3);
    Pose.face(kader, amb, 1.3, speakerNow === "rafik" ? 0.6 : 0.15, 0.05,
      laugh > 0.3 ? 0.95 : (speakerNow === "kader" ? 0.3 : -0.15));

    /* Rafik — phone/photo pose by the motorcycle, smug */
    Pose.idle(rafik, amb, 2.6);
    rafik.group.position.set(3.45, 0, -3.45);
    rafik.group.rotation.y = track(t, [[0, -0.5], [11, -0.5], [12.5, -0.95], [20, -0.8],
                                       [28, -0.35], [55, -0.35], [56.5, -0.75], [70, -0.6]]);
    Pose.breathe(rafik, amb, 2, 0.95, 1.6);
    rafik.torso.rotation.x = 0.02 + laugh * 0.05;
    rafik.torso.rotation.z = Math.sin(amb * 1.0 + 2) * 0.014;
    var phoneAmt = 1 - seg(t, 55.4, 56.2); // lowers phone to deliver the line
    if (phoneAmt > 0.05) {
      Pose.phonePose(rafik, amb);
      if (t < 11.5) { // selfie angle: arm stretched up
        rafik.armR.sh.rotation.x = -1.15; rafik.armR.el.rotation.x = -0.25;
        rafik.head.rotation.x = -0.12; rafik.head.rotation.z = 0.10;
      }
    }
    if (speakerNow === "rafik" && t >= 55.4) Pose.gesture(rafik, amb);
    rafik.head.rotation.y += speakerNow === "kader" ? -0.25 : 0;
    Pose.talk(rafik, speakerNow === "rafik", amb, 2.7);
    Pose.face(rafik, amb, 2.7, 0.3, 0.1, speakerNow === "rafik" ? 0.65 : 0.25);

    /* Rahim — road, gate, humiliation, forced smile, walks out */
    rahim.group.visible = t >= 20;
    Pose.idle(rahim, amb, 4.0);
    var rahimBob = 0;
    if (t < 60) {
      var inU = seg(t, 20, 30.2);
      var inPos = rahimInCurve.getPointAt(inU);
      // Rahim traverses this entire long road approach; keep his gait active
      // for the travel, fading only as he reaches the gate and comes to rest.
      var inWalk = seg(t, 20, 20.35) * (1 - seg(t, 29.55, 30.2));
      if (inWalk > 0.01) rahimBob = Pose.walk(rahim, Pose.gait(rahim, rahimInCurve.getLength() * inU), inWalk);
      rahim.group.position.set(inPos.x, rahimBob, inPos.z);
      rahim.group.rotation.y = Utils.blendAngle(Utils.curveYaw(rahimInCurve, inU), Math.PI + 0.22, seg(t, 29.2, 30.2));
      rahim.group.rotation.y = Utils.blendAngle(rahim.group.rotation.y, 2.35, seg(t, 59.3, 60.3)); // turns for close-up
      if (inWalk <= 0.01 && t >= 30.2) {
        var bow = seg(t, 50, 54) * 0.5 + seg(t, 56, 59.5) * 0.5; // sinks under the mockery
        Pose.moodSad(rahim, bow * 0.75);
        rahim.torso.rotation.z = Math.sin(amb * 0.85 + 3) * 0.011;
        Pose.handsFront(rahim); // respectful folded hands before elder brother
        if (speakerNow === "rahim") {
          rahim.armR.sh.rotation.x = -0.62 + Math.sin(amb * 2.0) * 0.08;
          rahim.armR.el.rotation.x = -0.7;
        }
      }
    } else {
      var outU = seg(t, 63.5, 70);
      var outPos = rahimOutCurve.getPointAt(outU);
      var outWalk = seg(t, 63.5, 64.2) * (1 - seg(t, 69.2, 70));
      if (outWalk > 0.01) rahimBob = Pose.walk(rahim, Pose.gait(rahim, rahimOutCurve.getLength() * outU), outWalk);
      rahim.group.position.set(outPos.x, rahimBob, outPos.z);
      rahim.group.rotation.y = Utils.blendAngle(2.35, Utils.curveYaw(rahimOutCurve, outU), seg(t, 63.2, 64.2));
      if (outWalk <= 0.01) Pose.moodSad(rahim, 0.55);
    }
    Pose.breathe(rahim, amb, 3, 0.92, 1.45);
    // forced smile close-up 60-63.5: mouth tries, eyes don't
    var forced = seg(t, 60, 61.2) * (1 - seg(t, 63, 64));
    rahim.head.rotation.x = track(t, [[0, 0.05], [30.5, 0.16], [40, 0.10], [50, 0.30], [59, 0.42],
                                      [60.5, 0.18], [63, 0.30], [70, 0.24]])
      + (speakerNow === "rahim" ? Math.sin(amb * 2.5) * 0.024 : 0);
    rahim.head.rotation.y = Math.sin(amb * 0.6 + 4) * 0.04 * (1 - forced);
    Pose.talk(rahim, speakerNow === "rahim", amb, 4.1);
    Pose.face(rahim, amb, 4.1, speakerNow === "kader" ? -0.35 : -0.1,
      t >= 54 && t < 60 ? -0.65 : -0.05,
      forced > 0.3 ? 0.45 : (t >= 50 ? -0.75 : (speakerNow === "rahim" ? 0.1 : -0.2)));

    SUBS_OLD.forEach(function (sub) {
      if (t >= sub.a && t <= sub.b) Pose.viseme({ kader: kader, rafik: rafik, rahim: rahim }[sub.sp], sub, t);
    });

    updateCamera(t, amb);
    animated.forEach(function (fn) { fn(amb); });
  }

  return { scene: scene, camera: camera, cast: { kader: kader, rafik: rafik, rahim: rahim }, SUBS: SUBS, DURATION: DURATION, update: update, mapT: mapT };
})();
