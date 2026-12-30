"use strict";
/* ================= Scene09 — সময় বদলায় =================
   Composition + timeline only, same pattern as Scene05. Montage: study, tutoring, result, job, first salary, gifts, repaired roof, Mitu egg callback. 100s. */
var Scene09 = (function () {
  var DURATION = 50.42;
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf3cf9f, 16, 62);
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
      new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.9 : rough }));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function cyl(rt, rb, h, color, x, y, z, rough) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 16),
      new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.85 : rough }));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function sph(r, color, x, y, z, rough) {
    var m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10),
      new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.9 : rough }));
    m.position.set(x, y, z); m.castShadow = true;
    return m;
  }
  function skyDome(top, low) {
    var sky = new THREE.Mesh(new THREE.SphereGeometry(95, 24, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: { top: { value: new THREE.Color(top) }, low: { value: new THREE.Color(low) } },
        vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "varying vec3 vDir; uniform vec3 top; uniform vec3 low;" +
          "void main(){ float h = clamp(vDir.y, 0.0, 1.0);" +
          " gl_FragColor = vec4(mix(low, top, smoothstep(0.0, 0.55, h)), 1.0); }"
      }));
    scene.add(sky);
    return sky;
  }
  /* mud-house room cutaway (Scene05 pattern), window glow colour varies */
  function roomSet(winColor) {
    var room = new THREE.Group(); scene.add(room);
    var mudMat = new THREE.MeshStandardMaterial({ color: 0xa37e58, roughness: 1 });
    var floor = box(11, 0.12, 9, 0x6e543c, 0, -0.06, 0, 1); room.add(floor);
    var back = box(11, 3.6, 0.25, 0x8a6a4a, 0, 1.8, -3.4, 1); back.material = mudMat; room.add(back);
    [-4.4, 4.4].forEach(function (x) {
      var side = box(0.25, 3.6, 7.4, 0x7d6044, x, 1.8, -0.1, 1); side.material = mudMat; room.add(side);
    });
    var winGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.35),
      new THREE.MeshBasicMaterial({ color: winColor }));
    winGlow.position.set(-2.9, 2.05, -3.26); room.add(winGlow);
    [[-2.9, 2.76], [-2.9, 1.34]].forEach(function (p) { room.add(box(1.45, 0.1, 0.08, 0x4a3826, p[0], p[1], -3.24)); });
    [-3.58, -2.22].forEach(function (x) { room.add(box(0.1, 1.5, 0.08, 0x4a3826, x, 2.05, -3.24)); });
    room.add(box(0.06, 1.35, 0.06, 0x4a3826, -2.9, 2.05, -3.24));
    var tinMat = new THREE.MeshStandardMaterial({ color: 0x5c6672, roughness: 0.55, metalness: 0.55, side: THREE.DoubleSide });
    [-1, 1].forEach(function (s) {
      var sheet = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.05, 5.2), tinMat);
      sheet.position.set(s * 2.45, 4.05, -1.1); sheet.rotation.z = -s * 0.42;
      sheet.castShadow = true; room.add(sheet);
    });
    room.add(box(0.18, 0.18, 5.4, 0x4a3826, 0, 4.62, -1.1));
    var mat = box(4.8, 0.045, 3.2, 0xa8834f, 0, 0.025, 0.15, 1); room.add(mat);
    [-1.6, -0.55, 0.55, 1.6].forEach(function (x) { room.add(box(0.16, 0.05, 3.2, 0x8f6f3e, x, 0.03, 0.15, 1)); });
    room.add(box(2.2, 0.07, 0.4, 0x5a4230, 2.6, 2.15, -3.15));
    [[1.85, 0.42], [2.45, 0.55], [3.1, 0.38]].forEach(function (p) { add(Props.ClayPot({ scale: p[1] }), p[0], 2.19, -3.15); });
    room.add(box(0.5, 1.05, 0.04, 0x3f7a4e, -0.9, 2.0, -3.24, 1));
    room.add(box(0.5, 0.16, 0.045, 0xd84a5c, -0.9, 1.55, -3.24, 1));
    return { group: room, winGlow: winGlow };
  }
  /* low table + kerosene lamp (Scene05 pattern) */
  function lampTable(x, z) {
    var table = new THREE.Group(); table.position.set(x, 0, z); scene.add(table);
    table.add(box(1.7, 0.07, 0.95, 0x6b4a30, 0, 0.42, 0));
    [[-0.75, -0.38], [0.75, -0.38], [-0.75, 0.38], [0.75, 0.38]].forEach(function (p) {
      table.add(box(0.09, 0.42, 0.09, 0x54381f, p[0], 0.21, p[1]));
    });
    var lampBase = cyl(0.09, 0.12, 0.16, 0x8a6a2a, 0.05, 0.54, 0, 0.4); table.add(lampBase);
    var flame = sph(0.045, 0xffd98a, 0.05, 0.70, 0, 0.2);
    flame.material = new THREE.MeshBasicMaterial({ color: 0xffd98a });
    flame.scale.set(0.8, 1.9, 0.8); table.add(flame);
    var glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: softTex, color: 0xffbe78, transparent: true, opacity: 0.72, depthWrite: false }));
    glow.scale.set(0.85, 0.85, 1); glow.position.copy(flame.position); table.add(glow);
    var light = new THREE.PointLight(0xffb45e, 3.4, 10, 1.6);
    light.position.set(x + 0.05, 1.05, z); light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024); light.shadow.bias = -0.004;
    scene.add(light);
    return { group: table, flame: flame, glow: glow, light: light };
  }
  function flickerLamp(L, amb, base) {
    var f = Math.sin(amb * 7.3) * 0.10 + Math.sin(amb * 13.1) * 0.06 + Math.sin(amb * 2.1) * 0.05;
    L.light.intensity = base + f * 1.7;
    L.flame.scale.set(0.8 + f * 0.25, 1.9 + f * 0.7, 0.8);
    L.glow.material.opacity = 0.70 + f * 0.5;
  }
  /* modern gate (Scene02/03 pattern), leaves returned for animation */
  function modernGate() {
    var g = new THREE.Group();
    var pillarMat = new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.9 });
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xb5533c, roughness: 0.85 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.4, metalness: 0.7 });
    [-1.55, 1.55].forEach(function (x) {
      var pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.5, 0.42), pillarMat);
      pillar.position.set(x, 1.25, 0); pillar.castShadow = true; pillar.receiveShadow = true; g.add(pillar);
      var cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.56), trimMat);
      cap.position.set(x, 2.58, 0); cap.castShadow = true; g.add(cap);
      var lamp = sph(0.13, 0xfff2cf, x, 2.82, 0, 0.35);
      lamp.material.emissive = new THREE.Color(0x554411); g.add(lamp);
      var wall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.15, 0.18), pillarMat);
      wall.position.set(x + (x < 0 ? -1.9 : 1.9), 0.58, 0);
      wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
      var wallTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.10, 0.28), trimMat);
      wallTop.position.set(x + (x < 0 ? -1.9 : 1.9), 1.20, 0); g.add(wallTop);
    });
    var leaves = [];
    [-1, 1].forEach(function (side) {
      var leaf = new THREE.Group(); leaf.position.set(side * 1.34, 0, 0);
      for (var i = 0; i < 6; i++) {
        var bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.85, 0.055), steelMat);
        bar.position.set(-side * (0.14 + i * 0.22), 1.08, 0); bar.castShadow = true; leaf.add(bar);
      }
      [0.32, 1.08, 1.92].forEach(function (y) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 0.06), steelMat);
        rail.position.set(-side * 0.67, y, 0); leaf.add(rail);
      });
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.035, 8, 24), steelMat);
      ring.position.set(-side * 0.67, 1.45, 0.02); leaf.add(ring);
      g.add(leaf); leaves.push(leaf);
    });
    return { group: g, leafL: leaves[0], leafR: leaves[1] };
  }
  /* small feast table with plates (compact Scene03 table) */
  function feastTable(len) {
    var g = new THREE.Group();
    g.add(box(len, 0.09, 1.05, 0x765033, 0, 0.70, 0));
    g.add(box(len + 0.12, 0.06, 1.14, 0xf1e7d2, 0, 0.78, 0, 0.98));
    [-1, 1].forEach(function (s) { g.add(box(len + 0.08, 0.32, 0.035, 0x9d3c3a, 0, 0.55, s * 0.56, 0.98)); });
    [-len / 2 + 0.25, len / 2 - 0.25].forEach(function (x) {
      [-0.4, 0.4].forEach(function (z) { g.add(box(0.1, 0.7, 0.1, 0x62432d, x, 0.35, z)); });
    });
    var cols = [0xc96a1e, 0x9c3d1a, 0x718b2c, 0xb5533c];
    for (var i = 0; i < 4; i++) {
      var x = -len / 2 + 0.45 + i * (len - 0.9) / 3;
      [-0.3, 0.3].forEach(function (z, zi) {
        g.add(cyl(0.17, 0.14, 0.035, 0xf7f1e4, x, 0.83, z, 0.32));
        var rice = sph(0.105, 0xfff7df, x - 0.02, 0.86, z, 0.98); rice.scale.set(1, 0.43, 0.78); g.add(rice);
        var curry = sph(0.05, cols[(i + zi) % 4], x + 0.08, 0.865, z + 0.04, 0.7); curry.scale.y = 0.5; g.add(curry);
      });
    }
    return { group: g };
  }
  function char(key, over) {
    var cfg = over ? Object.assign({}, CHARACTERS[key], over) : CHARACTERS[key];
    var c = CharacterTemplate.create(cfg);
    scene.add(c.group);
    return c;
  }
  function speakerAt(t) {
    for (var i = 0; i < SUBS_OLD.length; i++) if (t >= SUBS_OLD[i].a && t <= SUBS_OLD[i].b) return SUBS_OLD[i].sp;
    return null;
  }
  function poseCast(c, amb, ph, spk, sp, seatedFlag) {
    Pose.idle(c, amb, ph);
    if (seatedFlag) Pose.seated(c);
    Pose.breathe(c, amb, ph, seatedFlag ? 0.54 : 0.92, 1.35);
    Pose.talk(c, spk === sp, amb, ph);
  }
  /* move along [t,x,z,rotY] keys; walk cycle while a segment moves */
  function mover(c, t, keys, baseY) {
    var i = 0;
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    var k0 = keys[i], k1 = keys[i + 1];
    var u = clamp((t - k0[0]) / Math.max(0.001, k1[0] - k0[0]), 0, 1);
    var su = u * u * (3 - 2 * u);
    var x = lerp(k0[1], k1[1], su), z = lerp(k0[2], k1[2], su);
    var dist = Math.hypot(k1[1] - k0[1], k1[2] - k0[2]);
    var amt = dist > 0.05 ? Math.sin(Math.PI * clamp(u, 0.02, 0.98)) : 0;
    amt = clamp(amt * 1.6, 0, 1);
    var bob = 0;
    if (amt > 0.03) bob = Pose.walk(c, Pose.gait(c, dist * su + i * 2.7), amt);
    c.group.position.set(x, (baseY || 0) + bob, z);
    c.group.rotation.y = Utils.blendAngle(k0[3], k1[3], su);
    return amt;
  }
  function visemes(castMap, t) {
    SUBS_OLD.forEach(function (sub) {
      if (t >= sub.a && t <= sub.b && castMap[sub.sp]) Pose.viseme(castMap[sub.sp], sub, t);
    });
  }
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
      return (right[field][axis] - left[field][axis]) / Math.max(0.0001, tb - ta);
    }
    for (var axis = 0; axis < 3; axis++) {
      var m0 = i === 0 ? tangent(k0, k1, k0.t, k1.t, axis) : tangent(prev, k1, prev.t, k1.t, axis);
      var m1 = i + 1 === keys.length - 1 ? tangent(k0, k1, k0.t, k1.t, axis) : tangent(k0, next, k0.t, next.t, axis);
      var p0 = k0[field][axis], p1 = k1[field][axis];
      var u2 = u * u, u3 = u2 * u;
      out.setComponent(axis, (2*u3 - 3*u2 + 1) * p0 + (u3 - 2*u2 + u) * dt * m0
        + (-2*u3 + 3*u2) * p1 + (u3 - u2) * dt * m1);
    }
    return out;
  }
  function updateCamera(keys, t) {
    sampleCamera(keys, t, "p", camPos);
    sampleCamera(keys, t, "l", camLook);
    if (!reduced) {
      camPos.x += Math.sin(t * 0.43) * 0.012;
      camPos.y += Math.sin(t * 0.57 + 1.3) * 0.009;
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }


  add(Props.SkySun());
  var lighting = add(Props.Lighting());
  add(Props.Ground({ courtyard: true }));
  var house = add(Props.MudHouse(), -0.6, 0, -7.4, 0.05);
  add(Props.MangoTree({ scale: 1.1 }), -5.4, 0, -3.8);
  add(Props.PalmTree({ height: 7.6, lean: 0.45 }), 5.6, 0, -4.8, 0.6);
  add(Props.BambooFence([{ from: [-7.5, 3.2], to: [-3.4, 3.2] }, { from: [3.4, 3.2], to: [7.5, 3.2] }]));
  add(Props.PaddyField({ count: 900, area: { x: 44, z: 30, cz: -12 }, exclude: function (x, z) { return Math.abs(x) < 7.5 && z > -14; } }));
  var path = box(1.9, 0.03, 8.5, 0x9a7148, 0, 0.016, 1.6, 1); scene.add(path);
  /* study table + lamp in the uthan, mat for tutoring */
  var lamp = lampTable(-1.7, -1.1);
  lamp.group.add(box(0.36, 0.06, 0.48, 0x2e5a8a, -0.5, 0.49, -0.18, 0.8));
  lamp.group.add(box(0.34, 0.05, 0.44, 0xc93b4e, -0.46, 0.545, -0.16, 0.8));
  var mat = box(3.4, 0.045, 2.4, 0xa8834f, 1.5, 0.025, -0.9, 1); scene.add(mat);
  /* repaired roof sheets, appear in the salary phase */
  var newRoof = new THREE.Group(); newRoof.position.set(-0.6, 0, -7.4); newRoof.rotation.y = 0.05; scene.add(newRoof);
  var tinMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b2, roughness: 0.35, metalness: 0.7, side: THREE.DoubleSide, emissive: 0x2c333c });
  [-1, 1].forEach(function (s) {
    var sheet = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.05, 3.0), tinMat);
    sheet.position.set(s * 1.22, 3.38, 0); sheet.rotation.z = -s * 0.40;
    sheet.castShadow = true; newRoof.add(sheet);
  });
  newRoof.visible = false;
  /* result paper, salary envelope, gifts, egg basket, job bag */
  var paper = box(0.44, 0.015, 0.60, 0xf2efe2, 0, -5, 0, 0.9); scene.add(paper);
  var envelope = box(0.34, 0.02, 0.20, 0xf6e3ae, 0, -5, 0, 0.8); scene.add(envelope);
  var sariGift = box(0.42, 0.14, 0.34, 0x177e7a, 0, -5, 0, 0.95); scene.add(sariGift);
  var shirtGift = box(0.42, 0.12, 0.34, 0x6d8cae, 0, -5, 0, 0.95); scene.add(shirtGift);
  var bag = box(0.34, 0.44, 0.14, 0x4a3826, 0, -5, 0, 0.8); scene.add(bag);
  var basket = new THREE.Group(); scene.add(basket);
  basket.add(cyl(0.30, 0.22, 0.26, 0xa8834f, 0, 0.13, 0, 1));
  [[-0.13, 0], [0.13, 0], [0, -0.13], [0, 0.13], [0, 0]].forEach(function (p) {
    var egg = sph(0.085, 0xf7ead2, p[0], 0.30, p[1], 0.6); egg.scale.y = 1.25; basket.add(egg);
  });
  basket.position.set(0, -5, 0);

  var sojib = char("sojib"), rahim = char("rahim"), amena = char("amena"), mitu = char("mitu");
  var kid1 = char("mitu", { topColor: 0x3f7a4e, bottomColor: 0x2e5a8a });
  var kid2 = char("sojib", { topColor: 0xd84a5c, sleeveColor: 0xd84a5c });
  kid1.group.scale.setScalar(0.85); kid2.group.scale.setScalar(0.78);

  var SUBS = [
    { who: "ধারাভাষ্য", color: "#d8e6ff", text: "দিন গেল, মাস গেল, বছর গেল। সজীব থামেনি।", a: 3.5, b: 8.17, sp: "narrator" },
    { who: "সজীব", color: "#a8e6a1", text: "মা, আমি টিউশনি পেয়েছি। এখন থেকে সংসারেও সাহায্য হবে।", a: 9.97, b: 14.37, sp: "sojib" },
    { who: "ধারাভাষ্য", color: "#d8e6ff", text: "পরীক্ষায় ভালো ফল, তারপর চাকরি। প্রথম বেতন হাতে পেয়ে সজীব ছুটল বাড়ি।", a: 16.17, b: 22.17, sp: "narrator" },
    { who: "সজীব", color: "#a8e6a1", text: "বাবা, মা... আমার প্রথম বেতন। এটা তোমাদের জন্য।", a: 23.97, b: 28.65, sp: "sojib" },
    { who: "আমেনা", color: "#7fe3d0", text: "আমার ছেলে... আল্লাহ তোকে অনেক বড় করুক।", a: 30.21, b: 33.74, sp: "amena" },
    { who: "রহিম", color: "#ffd27f", text: "আজ আমার বুকটা গর্বে ভরে গেছে রে।", a: 35.3, b: 38.53, sp: "rahim" },
    { who: "মিতু", color: "#ffb3c1", text: "ভাইয়া, আমার জন্য ডিম এনেছ তো?", a: 40.21, b: 41.99, sp: "mitu" },
    { who: "সজীব", color: "#a8e6a1", text: "এনেছি মা, অনেক ডিম এনেছি।", a: 43.31, b: 45.92, sp: "sojib" }
  ];
  var CAM_KEYS = [
    { t: 0,   p: [-4.2, 2.4, 4.6],  l: [-1.6, 0.9, -1.1] },
    { t: 14,  p: [-3.6, 2.0, 3.6],  l: [-1.7, 0.85, -1.0] },
    { t: 24,  p: [3.6, 2.2, 4.4],   l: [1.2, 0.85, -0.9] },
    { t: 34,  p: [0.4, 2.1, 5.2],   l: [0, 1.0, -0.6] },
    { t: 44,  p: [-3.4, 2.2, 5.6],  l: [-0.4, 1.0, 0.4] },
    { t: 54,  p: [0.2, 2.3, 7.0],   l: [0, 1.05, -0.8] },
    { t: 64,  p: [-2.8, 2.0, 4.8],  l: [-0.4, 0.95, -0.5] },
    { t: 77,  p: [2.8, 2.0, 4.8],   l: [0.5, 0.95, -0.5] },
    { t: 87,  p: [-2.4, 1.9, 4.6],  l: [-0.5, 0.9, -0.3] },
    { t: 100, p: [0.2, 3.2, 9.4],   l: [-0.4, 1.3, -2.2] }
  ];
  var CAST = { sojib: sojib, rahim: rahim, amena: amena, mitu: mitu };

    var SUBS_OLD = [{a:10.0,b:16.0,sp:"narrator",text:"দিন গেল, মাস গেল, বছর গেল। সজীব থামেনি।"},{a:26.0,b:31.0,sp:"sojib",text:"মা, আমি টিউশনি পেয়েছি। এখন থেকে সংসারেও সাহায্য হবে।"},{a:42.0,b:48.0,sp:"narrator",text:"পরীক্ষায় ভালো ফল, তারপর চাকরি। প্রথম বেতন হাতে পেয়ে সজীব ছুটল বাড়ি।"},{a:56.0,b:62.0,sp:"sojib",text:"বাবা, মা... আমার প্রথম বেতন। এটা তোমাদের জন্য।"},{a:66.0,b:70.0,sp:"amena",text:"আমার ছেলে... আল্লাহ তোকে অনেক বড় করুক।"},{a:74.0,b:79.0,sp:"rahim",text:"আজ আমার বুকটা গর্বে ভরে গেছে রে।"},{a:84.0,b:88.0,sp:"mitu",text:"ভাইয়া, আমার জন্য ডিম এনেছ তো?"},{a:90.0,b:94.0,sp:"sojib",text:"এনেছি মা, অনেক ডিম এনেছি।"}];
  var MAP_OLD = [0.0, 10.0, 16.0, 26.0, 31.0, 42.0, 48.0, 56.0, 62.0, 66.0, 70.0, 74.0, 79.0, 84.0, 88.0, 90.0, 94.0, 100.0], MAP_NEW = [0.0, 3.5, 8.17, 9.97, 14.37, 16.17, 22.17, 23.97, 28.65, 30.21, 33.74, 35.3, 38.53, 40.21, 41.99, 43.31, 45.92, 50.42];
  function mapT(t) { // tight cut: no dead gaps, 100.0s story in 50.42s
    if (t <= 0) return 0;
    for (var i = 1; i < MAP_NEW.length; i++) if (t <= MAP_NEW[i]) {
      var u = (t - MAP_NEW[i-1]) / (MAP_NEW[i] - MAP_NEW[i-1]);
      return MAP_OLD[i-1] + u * (MAP_OLD[i] - MAP_OLD[i-1]);
    }
    return MAP_OLD[MAP_OLD.length - 1];
  }
  function update(tRaw, amb) {
    var t = mapT(Math.min(tRaw, DURATION));
    var spk = speakerAt(t);
    /* season light: lamp dawn -> day -> golden evening */
    var dayAmt = seg(t, 16, 30), goldAmt = seg(t, 72, 92);
    flickerLamp(lamp, amb, 3.4 * (1 - dayAmt * 0.85));
    scene.fog.color.setHex(0xf3cf9f).lerp(new THREE.Color(0xf7b978), goldAmt);

    /* Sojib journey: study -> tutor -> result -> job walk -> home */
    poseCast(sojib, amb, 2.6, spk, "sojib", false);
    var study = 1 - seg(t, 17, 19);
    var sAmt = mover(sojib, t, [
      [0, -2.55, -0.55, 2.25], [18, -2.55, -0.55, 2.25],
      [21, 0.4, -0.5, -1.9], [34, 0.4, -0.5, -1.9],
      [37, -0.3, 0.4, 0.3], [42, -0.3, 0.4, 0.3],
      [50, 0.2, 5.6, 0.05], [53, 0.2, 5.6, 3.1],
      [56, -0.35, 0.35, 3.0], [100, -0.35, 0.35, 3.0]
    ], 0);
    if (study <= 0.01) { sojib.legL.visible = true; sojib.legR.visible = true; }
    if (study > 0.01) {
      sojib.group.position.y = -0.30 * study;
      Pose.seated(sojib);
      Pose.breathe(sojib, amb, 2.6, lerp(0.92, 0.54, study), 1.3);
      sojib.head.rotation.x = 0.34 * study;
      sojib.armR.sh.rotation.x = -0.62 * study;
      sojib.armR.el.rotation.x = -0.55 * study + Math.sin(amb * 3.4) * 0.10 * study;
      sojib.armL.sh.rotation.x = -0.55 * study;
    }
    var teach = seg(t, 20, 22) * (1 - seg(t, 33, 35));
    if (teach > 0.01) {
      sojib.armR.sh.rotation.x = -0.85 * teach;
      sojib.armR.el.rotation.x = -0.3 * teach + Math.sin(amb * 2.6) * 0.14 * teach;
      sojib.head.rotation.x = 0.22 * teach;
    }
    var joy = seg(t, 38, 40) * (1 - seg(t, 45, 47));
    if (joy > 0.01) { /* result paper held high, small jump */
      sojib.group.position.y += Math.abs(Math.sin(amb * 5.2)) * 0.13 * joy;
      Pose.raiseArm(sojib, "R", joy, amb, true);
      sojib.head.rotation.x = -0.18 * joy;
    }
    paper.position.set(sojib.group.position.x + 0.42, t > 37 && t < 48 ? 1.72 + Math.abs(Math.sin(amb * 5.2)) * 0.13 : -5, sojib.group.position.z + 0.1);
    paper.rotation.set(-0.3, 0.4, 0.15);
    bag.position.set(sojib.group.position.x + 0.48, t > 44 && t < 55 ? 0.52 : -5, sojib.group.position.z);
    var offer = seg(t, 55, 56.5) * (1 - seg(t, 72, 74));
    if (offer > 0.01) { Pose.handsFront(sojib); sojib.torso.rotation.x = 0.14 * offer; }
    envelope.position.set(sojib.group.position.x + 0.1, offer > 0.01 ? 0.98 : -5, sojib.group.position.z - 0.42);
    envelope.rotation.x = -0.5;
    Pose.face(sojib, amb, 2.6, 0.2, 0, 0.15 + seg(t, 38, 60) * 0.75);

    /* tutoring kids, only in that phase */
    var kidsOn = t > 19 && t < 36;
    kid1.group.visible = kid2.group.visible = kidsOn;
    if (kidsOn) {
      poseCast(kid1, amb, 8.1, spk, "kid1", true);
      poseCast(kid2, amb, 9.2, spk, "kid2", true);
      kid1.group.position.set(1.15, -0.22, -1.15); kid1.group.rotation.y = -1.85;
      kid2.group.position.set(1.95, -0.24, -0.55); kid2.group.rotation.y = -2.2;
      kid1.head.rotation.x = 0.3; kid2.head.rotation.x = 0.26;
      kid2.armR.sh.rotation.x = -0.7 + Math.sin(amb * 4.4) * 0.08;
    }

    /* parents + Mitu: watch, receive, celebrate */
    poseCast(rahim, amb, 4.0, spk, "rahim", false);
    rahim.group.position.set(1.95, 0, -2.05); rahim.group.rotation.y = -0.55;
    var clap = seg(t, 39, 41) * (1 - seg(t, 45, 47));
    if (clap > 0.01) {
      rahim.armL.sh.rotation.x = -0.9 * clap; rahim.armR.sh.rotation.x = -0.9 * clap;
      rahim.armL.el.rotation.x = -0.5 + Math.sin(amb * 11) * 0.25 * clap;
      rahim.armR.el.rotation.x = -0.5 - Math.sin(amb * 11) * 0.25 * clap;
    }
    if (spk === "rahim") { rahim.armR.sh.rotation.x = -0.55; rahim.armR.el.rotation.x = -1.15; }
    rahim.head.rotation.x = -0.05 - seg(t, 74, 78) * 0.05;
    Pose.face(rahim, amb, 4.0, -0.3, 0.1, 0.1 + seg(t, 40, 80) * 0.85);

    poseCast(amena, amb, 5.2, spk, "amena", false);
    amena.group.position.set(-2.75, 0, -0.35); amena.group.rotation.y = 1.15;
    if (t > 24 && t < 34) { amena.head.rotation.x = 0.12; } /* listening to tutoring news */
    var bless = seg(t, 65, 66.5) * (1 - seg(t, 72, 74));
    if (bless > 0.01) {
      amena.armR.sh.rotation.x = -1.05 * bless;
      amena.armR.el.rotation.x = -0.25 * bless;
      amena.head.rotation.x = 0.16 * bless;
    }
    Pose.face(amena, amb, 5.2, 0.3, 0, 0.1 + seg(t, 40, 78) * 0.9);

    poseCast(mitu, amb, 6.1, spk, "mitu", false);
    var mAmt = mover(mitu, t, [
      [0, 2.5, -2.2, -0.8], [82, 2.5, -2.2, -0.8],
      [85, 0.15, 0.75, -2.2], [100, 0.15, 0.75, -2.2]
    ], 0);
    var eggJoy = seg(t, 90, 91.5);
    if (eggJoy > 0.01) {
      mitu.group.position.y += Math.abs(Math.sin(amb * 6.4)) * 0.10 * eggJoy;
      Pose.raiseArm(mitu, "L", eggJoy * 0.8, amb, true);
      Pose.raiseArm(mitu, "R", eggJoy * 0.8, amb, true);
    }
    Pose.face(mitu, amb, 6.1, -0.3, 0.1, 0.25 + eggJoy * 0.75);

    /* gifts appear with the salary; roof repaired; eggs at the end */
    var giftOn = t > 62;
    sariGift.position.set(giftOn ? -2.35 : 0, giftOn ? 0.86 : -5, -0.15);
    shirtGift.position.set(giftOn ? 1.55 : 0, giftOn ? 0.88 : -5, -1.65);
    newRoof.visible = t > 76;
    basket.position.set(t > 88 ? 0.15 : 0, t > 88 ? 0.02 : -5, 0.95);
    visemes(CAST, t);
    updateCamera(CAM_KEYS, t);
    animated.forEach(function (fn) { fn(amb); });
  }

  return { scene: scene, camera: camera, cast: CAST, SUBS: SUBS, DURATION: DURATION, update: update, mapT: mapT };
})();
