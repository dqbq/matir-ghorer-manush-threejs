"use strict";
/* ================= Scene04 — অপমান =================
   Composition + timeline only, same pattern as Scene03.
   Evening road home from Kader's gate: the family walks in silence,
   Mitu asks her question, Rahim kneels to her level, and they walk
   on toward the mud house's warm window. 75s. */
var Scene04 = (function () {
  var DURATION = 48;
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x2c3350, 20, 62);
  var camera = new THREE.PerspectiveCamera(46, 9 / 16, 0.1, 240);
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

  /* ---- dusk sky: indigo dome, last orange at the horizon, moon, stars ---- */
  function DuskSky() {
    var g = new THREE.Group();
    var sky = new THREE.Mesh(
      new THREE.SphereGeometry(115, 24, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: {
          top: { value: new THREE.Color(0x1d2447) },
          mid: { value: new THREE.Color(0x4a4470) },
          low: { value: new THREE.Color(0xb96a44) },
          sunDir: { value: new THREE.Vector3(0.55, 0.06, 0.8).normalize() }
        },
        vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: [
          "varying vec3 vDir; uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform vec3 sunDir;",
          "void main(){ float h = clamp(vDir.y, -0.08, 1.0);",
          " vec3 col = mix(low, mid, smoothstep(0.0, 0.20, h));",
          " col = mix(col, top, smoothstep(0.16, 0.62, h));",
          " float s = max(dot(normalize(vDir), sunDir), 0.0);",
          " col += vec3(1.0, 0.55, 0.25) * pow(s, 6.0) * 0.35;",
          " gl_FragColor = vec4(col, 1.0); }"
        ].join("\n")
      }));
    g.add(sky);
    var moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: softTex, color: 0xdfe8ff, transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
    moonGlow.position.set(-26, 30, -52); moonGlow.scale.set(15, 15, 1); g.add(moonGlow);
    var moon = new THREE.Mesh(new THREE.CircleGeometry(2.1, 28),
      new THREE.MeshBasicMaterial({ color: 0xf4f0dc, fog: false }));
    moon.position.copy(moonGlow.position); moon.lookAt(0, 2, 0); g.add(moon);
    var starPos = [];
    for (var i = 0; i < 260; i++) {
      var a = rand() * Math.PI * 2, e = 0.25 + rand() * 1.15, r = 105;
      starPos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
    }
    var starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
    g.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
      color: 0xe8eeff, size: 0.55, sizeAttenuation: true, transparent: true, opacity: 0.8, fog: false })));
    return { group: g };
  }
  function DuskLighting() {
    var g = new THREE.Group();
    g.add(new THREE.HemisphereLight(0x9db0e0, 0x44402e, 1.05));
    var dusk = new THREE.DirectionalLight(0xff9a55, 1.15); // last light, from the gate side
    dusk.position.set(10, 5, 14);
    dusk.castShadow = true;
    dusk.shadow.mapSize.set(2048, 2048);
    dusk.shadow.camera.left = -18; dusk.shadow.camera.right = 18;
    dusk.shadow.camera.top = 18; dusk.shadow.camera.bottom = -18;
    dusk.shadow.camera.near = 2; dusk.shadow.camera.far = 50;
    dusk.shadow.bias = -0.0006;
    g.add(dusk);
    var moonFill = new THREE.DirectionalLight(0xaec4ee, 0.55);
    moonFill.position.set(-9, 12, -10);
    g.add(moonFill);
    return { group: g };
  }
  /* fireflies drifting over the fields and pond edge */
  function Fireflies() {
    var g = new THREE.Group(), n = 42, pos = new Float32Array(n * 3), base = [];
    for (var i = 0; i < n; i++) {
      base.push([-9 + rand() * 18, 0.4 + rand() * 1.6, -11 + rand() * 20, rand() * 9]);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var pts = new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0xffe28a, size: 0.09, transparent: true, opacity: 0.9, depthWrite: false }));
    g.add(pts);
    return { group: g, update: function (amb) {
      for (var j = 0; j < n; j++) {
        var b = base[j];
        pos[j * 3] = b[0] + Math.sin(amb * 0.4 + b[3]) * 0.7;
        pos[j * 3 + 1] = b[1] + Math.sin(amb * 0.9 + b[3] * 2) * 0.25;
        pos[j * 3 + 2] = b[2] + Math.cos(amb * 0.33 + b[3]) * 0.7;
      }
      geo.attributes.position.needsUpdate = true;
      pts.material.opacity = 0.55 + 0.4 * Math.sin(amb * 2.2);
    } };
  }

  /* ---- modern gate behind them (same as Scene02/03, leaves closing) ---- */
  function ModernGate() {
    var g = new THREE.Group();
    var pillarMat = new THREE.MeshStandardMaterial({ color: 0xd9cbae, roughness: 0.9 });
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xa04a36, roughness: 0.85 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0x32373e, roughness: 0.4, metalness: 0.7 });
    [-1.55, 1.55].forEach(function (x) {
      var pillar = box(0.42, 2.5, 0.42, 0xd9cbae, x, 1.25, 0, 0.9);
      pillar.material = pillarMat; g.add(pillar);
      var cap = box(0.56, 0.16, 0.56, 0xa04a36, x, 2.58, 0, 0.85);
      cap.material = trimMat; g.add(cap);
      var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10),
        new THREE.MeshStandardMaterial({ color: 0xffe9b8, roughness: 0.35,
          emissive: 0xffc266, emissiveIntensity: 0.9 }));
      lamp.position.set(x, 2.82, 0); g.add(lamp);
      var glow = new THREE.PointLight(0xffbe78, 0.7, 5.5, 2);
      glow.position.set(x, 2.8, -0.3); g.add(glow);
      var wall = box(3.4, 1.15, 0.18, 0xd9cbae, x + (x < 0 ? -1.9 : 1.9), 0.58, 0, 0.9);
      wall.material = pillarMat; g.add(wall);
      var wallTop = box(3.4, 0.10, 0.28, 0xa04a36, x + (x < 0 ? -1.9 : 1.9), 1.20, 0, 0.85);
      wallTop.material = trimMat; g.add(wallTop);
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
      leaf.rotation.y = side < 0 ? 0.18 : -0.18; // nearly shut behind them
      g.add(leaf);
    });
    return { group: g };
  }

  /* ---- environment: gate -> road -> pond/fields -> mud house ---- */
  add(DuskSky());
  add(DuskLighting());
  add(Props.Ground());
  var roadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(3.4, 0, 11.0), new THREE.Vector3(2.6, 0, 7.5),
    new THREE.Vector3(1.6, 0, 4.5), new THREE.Vector3(0.7, 0, 1.8),
    new THREE.Vector3(0.0, 0, -1.5), new THREE.Vector3(-0.5, 0, -5.0),
    new THREE.Vector3(-0.8, 0, -8.5)
  ]);
  add(Props.MudPath(roadCurve, 0.8));
  add(Props.PaddyField({
    count: 1100,
    sheen: [[-11, 4, 7, 4.5], [11, 2, 8, 5], [10, -7, 7, 5], [-12, -8, 8, 5], [2, -16, 16, 6]],
    exclude: function (x, z) {
      if (x > -4.5 && x < 2.5 && z > -14.5 && z < -8) return true; // mud house yard
      if (Math.hypot(x + 6.2, z + 1.5) < 4.2) return true;          // pond
      for (var k = 0; k <= 14; k++) {
        var pp = roadCurve.getPoint(k / 14);
        if (Math.hypot(x - pp.x, z - pp.z) < 2.3) return true;
      }
      return false;
    }
  }));
  add(Props.RichHouse(), 5.2, 0, 15.5, Math.PI - 0.05);
  add(ModernGate(), 3.6, 0, 11.6, 0.22);
  add(Props.Pond({ radius: 3.0, ducks: 1 }), -6.2, 0, -1.5);
  add(Props.MudHouse(), -1.2, 0, -11.6, 0.06);
  // warm window light spilling from the mud house — home
  var winGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.95),
    new THREE.MeshBasicMaterial({ color: 0xffc978, transparent: true, opacity: 0.92 }));
  winGlow.position.set(-2.35, 1.45, -9.78); winGlow.rotation.y = 0.06;
  scene.add(winGlow);
  var winLight = new THREE.PointLight(0xffb45e, 1.5, 8, 2);
  winLight.position.set(-2.2, 1.5, -9.2); scene.add(winLight);
  add(Props.BambooFence([
    { from: [-4.6, -8.2], to: [-4.6, -13.5] },
    { from: [2.2, -8.4], to: [2.2, -13.2] },
    { from: [5.6, 6.5], to: [6.4, 1.0] }
  ]));
  [[-5.2, 6.8, 6.8, 0.6, 0.4], [7.6, 4.2, 7.2, -0.5, 2.0], [-8.6, -6.5, 7.4, 0.4, 2.8],
   [8.8, -4.5, 6.6, -0.6, 0.3], [-4.4, -9.6, 6.0, 0.5, 1.1], [5.4, -9.8, 6.8, -0.4, 1.7]
  ].forEach(function (p) {
    add(Props.PalmTree({ height: p[2], lean: p[3] }), p[0], 0, p[1], p[4]);
  });
  add(Props.MangoTree({ scale: 1.15 }), 4.9, 0, -1.8);
  add(Props.MangoTree({ scale: 0.95 }), -5.8, 0, 3.8);
  add(Props.MangoTree({ scale: 1.05 }), 3.6, 0, -7.6);
  add(Props.FarScenery());
  [[-3.4, -8.9, 0.7], [-3.75, -8.45, 0.5], [1.5, -8.8, 0.55]].forEach(function (p) {
    add(Props.ClayPot({ scale: p[2] }), p[0], 0, p[1]);
  });
  add(Fireflies());

  /* ---- characters ---- */
  var rahim = CharacterTemplate.create(CHARACTERS.rahim);
  var amena = CharacterTemplate.create(CHARACTERS.amena);
  var mitu = CharacterTemplate.create(CHARACTERS.mitu);
  [rahim, amena, mitu].forEach(function (c) { scene.add(c.group); });

  /* ---- dialogue / subtitles ---- */
  var SUBS = [
    { who: "মিতু", color: "#ffb3c1", text: "বাবা, আমরা কি গরিব বলে আমাদের খেতে দিল না?", a: 3.85, b: 6.65, sp: "mitu" },
    { who: "রহিম", color: "#ffd27f", text: "মা, টাকা কম থাকলেও মানুষের সম্মান কম হয় না।", a: 8.06, b: 12.26, sp: "rahim" },
    { who: "আমেনা", color: "#7fe3d0", text: "ও শুধু খেতে চেয়েছিল...", a: 15.07, b: 17.87, sp: "amena" },
    { who: "রহিম", color: "#ffd27f", text: "আমি জানি। কিন্তু অপমানের খাবারের চেয়ে না খেয়ে ফেরা ভালো।", a: 20.68, b: 25.58, sp: "rahim" },
    { who: "মিতু", color: "#ffb3c1", text: "বাবা, আমি বড় হয়ে তোমাকে অনেক খাবার কিনে দেব।", a: 29.09, b: 31.89, sp: "mitu" },
    { who: "রহিম", color: "#ffd27f", text: "তুই মানুষ হ মা, সেটাই আমার সবচেয়ে বড় পাওয়া।", a: 33.29, b: 36.09, sp: "rahim" },
    { who: "ধারাভাষ্য", color: "#d8e6ff", text: "সেদিন মিতু বুঝেছিল, গরিব হওয়া অপরাধ নয়।", a: 42.13, b: 45.33, sp: "narrator" }
  ];

  /* ---- movement: out of the gate, stop on the road, walk home ---- */
  // offsets from the road centre: Rahim holds Mitu's hand, Amena a step behind
  var fam = [
    { c: rahim, off: [0.0, 0.0], ph: 4.0 },
    { c: mitu, off: [0.58, 0.12], ph: 6.1 },
    { c: amena, off: [-0.95, 0.75], ph: 5.2 }
  ];
  function roadU(t) { // walk 1-11.5, stand 11.5-60, walk home 60-73
    return track(t, [[0, 0.03], [1, 0.03], [11.5, 0.47], [60, 0.47], [73, 0.94], [75, 0.94]]);
  }

  var CAM_KEYS = [
    { t: 0,    p: [6.4, 3.4, 1.5],    l: [3.2, 1.25, 9.5] },
    { t: 7,    p: [4.6, 2.6, -0.6],   l: [2.0, 1.1, 5.2] },
    { t: 12,   p: [3.9, 2.3, -2.6],  l: [0.85, 1.0, 2.1] },
    { t: 17,   p: [3.2, 1.85, -1.9], l: [0.95, 0.92, 1.9] },
    { t: 25,   p: [2.8, 1.75, -1.8],  l: [0.9, 0.9, 1.9] },
    { t: 34,   p: [-2.5, 1.9, -1.9], l: [0.45, 0.95, 2.0] },
    { t: 44,   p: [3.0, 1.8, -1.85], l: [0.95, 0.9, 1.9] },
    { t: 53,   p: [2.65, 1.7, -1.7],l: [0.95, 0.88, 1.9] },
    { t: 60,   p: [3.5, 2.25, -2.4],   l: [0.6, 1.05, 1.6] },
    { t: 66,   p: [3.4, 2.7, 1.8],    l: [-0.4, 1.15, -4.6] },
    { t: 75,   p: [4.2, 3.3, 0.6],    l: [-1.0, 1.3, -9.6] }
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
  function updateCamera(t) {
    sampleCamera(CAM_KEYS, t, "p", camPos);
    sampleCamera(CAM_KEYS, t, "l", camLook);
    if (!reduced) {
      camPos.x += Math.sin(t * 0.43) * 0.012;
      camPos.y += Math.sin(t * 0.57 + 1.3) * 0.009;
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  }

  /* ---- timeline ---- */
  var SUBS_OLD = [[12,16,"mitu"],[18,24,"rahim"],[28,32,"amena"],[36,43,"rahim"],[48,52,"mitu"],[54,58,"rahim"],[64,70,"narrator"]];
  function mapT(t) { // tight cut: no dead gaps, 75s story in 48s
    if (t < 3.5) return t * (11.5 / 3.5);
    if (t < 37.5) return 11.5 + (t - 3.5) * (48.5 / 34);
    return 60 + (t - 37.5) * (15 / 10.5);
  }
  function update(tRaw, amb) {
    var t = mapT(Math.min(tRaw, DURATION));
    var speakerNow = null;
    for (var si = 0; si < SUBS_OLD.length; si++) {
      if (t >= SUBS_OLD[si][0] && t <= SUBS_OLD[si][1]) { speakerNow = SUBS_OLD[si][2]; break; }
    }
    var u = roadU(t);
    var centre = roadCurve.getPointAt(u);
    var walkAmt = (seg(t, 1, 2) * (1 - seg(t, 10.6, 11.5))) +
                  (seg(t, 60, 60.8) * (1 - seg(t, 72.2, 73)));
    var kneel = seg(t, 16.4, 18) * (1 - seg(t, 58.4, 60)); // down to Mitu's level
    var faceEach = seg(t, 11.5, 12.4) * (1 - seg(t, 59.6, 60.6)); // stopped, turned to each other

    fam.forEach(function (f) {
      var c = f.c;
      Pose.idle(c, amb, f.ph);
      var bob = 0;
      if (walkAmt > 0.01) bob = Pose.walk(c, Pose.gait(c, roadCurve.getLength() * u), walkAmt);
      c.group.position.set(centre.x + f.off[0], bob, centre.z + f.off[1]);
      var yaw = Utils.curveYaw(roadCurve, u);
      // stopped: Rahim turns to Mitu, Mitu up to him, Amena toward them both
      var stopYaw = c === rahim ? 1.85 : c === mitu ? -1.35 : 1.25;
      c.group.rotation.y = Utils.blendAngle(yaw, stopYaw, faceEach);
      if (walkAmt <= 0.01) {
        var sink = t < 48 ? 0.75 : 0.35; // grief first, then the promise lifts it
        Pose.moodSad(c, sink * (c === mitu ? 0.6 : 0.75) * (1 - kneel * 0.35));
      }
      Pose.breathe(c, amb, f.ph, 0.92, 1.3);
      Pose.talk(c, (c === mitu && speakerNow === "mitu") ||
                   (c === rahim && speakerNow === "rahim") ||
                   (c === amena && speakerNow === "amena"), amb, f.ph);
    });

    /* hand-holding on the road: his right hand down, her left hand up */
    var hold = 1 - kneel;
    if (hold > 0.01) {
      rahim.armR.sh.rotation.x = -0.42 * hold; rahim.armR.sh.rotation.z = 0.38 * hold;
      rahim.armR.el.rotation.x = -0.18 * hold;
      mitu.armL.sh.rotation.x = -0.55 * hold; mitu.armL.sh.rotation.z = -0.55 * hold;
      mitu.armL.el.rotation.x = -0.25 * hold;
    }
    /* Mitu's question: tugs his hand, looks up */
    var ask = seg(t, 11.8, 12.6) * (1 - seg(t, 15.8, 16.6));
    if (ask > 0.01) {
      mitu.armL.sh.rotation.x += Math.sin(amb * 3.4) * 0.09 * ask;
      mitu.head.rotation.x = -0.34 * ask;
      rahim.head.rotation.x = 0.30 * ask; // he looks down at her, stops
    }
    /* Rahim kneels, both her hands in his, honour line at her eye level */
    if (kneel > 0.01) {
      rahim.group.position.y -= 0.17 * kneel * rahim.group.scale.y;
      Pose.legIK(rahim.legL, -0.885 + 0.17 * kneel, 0.1 * kneel);
      Pose.legIK(rahim.legR, -0.885 + 0.17 * kneel, -0.1 * kneel);
      rahim.torso.rotation.x = 0.36 * kneel;
      rahim.armL.sh.rotation.x = -0.72 * kneel; rahim.armL.el.rotation.x = -0.55 * kneel;
      rahim.armR.sh.rotation.x = -0.72 * kneel; rahim.armR.el.rotation.x = -0.55 * kneel;
      mitu.armL.sh.rotation.x = -0.5 * kneel; mitu.armR.sh.rotation.x = -0.5 * kneel;
      mitu.head.rotation.x = -0.10 * kneel;
    }
    /* Amena aside: hand to her chest, quiet grief, no excess */
    var aside = seg(t, 27.6, 28.6) * (1 - seg(t, 34, 35.2));
    if (aside > 0.01) {
      amena.armR.sh.rotation.x = -0.62 * aside; amena.armR.el.rotation.x = -1.25 * aside;
      amena.head.rotation.x = 0.30 * aside;
      amena.torso.rotation.x = 0.07 * aside;
    }
    /* the promise: Mitu straightens, small determined nod */
    var promise = seg(t, 47.6, 48.6) * (1 - seg(t, 52.4, 53.4));
    if (promise > 0.01) {
      mitu.torso.rotation.x = -0.05 * promise;
      mitu.head.rotation.x = -0.16 * promise + Math.sin(amb * 2.8) * 0.035 * promise;
    }
    /* gentle smile + head pat for the last line */
    var pat = seg(t, 54.4, 55.4) * (1 - seg(t, 57.8, 58.8));
    if (pat > 0.01) {
      rahim.armR.sh.rotation.x = -0.72 - 0.55 * pat;
      rahim.armR.sh.rotation.z = 0.30 * pat;
      rahim.armR.el.rotation.x = -0.55 + 0.30 * pat + Math.sin(amb * 3.6) * 0.07 * pat;
      mitu.head.rotation.x = 0.14 * pat;
    }
    /* heads and faces: silence first, warmth at the end */
    if (ask <= 0.01 && kneel <= 0.01) {
      rahim.head.rotation.x = track(t, [[0, 0.24], [11, 0.26], [60, 0.12], [75, 0.08]]);
      mitu.head.rotation.x = track(t, [[0, 0.28], [11, 0.30], [60, 0.10], [75, 0.05]]);
      amena.head.rotation.x = track(t, [[0, 0.22], [27, 0.24], [60, 0.12], [75, 0.08]]);
    }
    var warm = seg(t, 47.6, 54);
    Pose.face(mitu, amb, 6.1, 0.4, -0.15, -0.75 + warm * 1.25);
    Pose.face(amena, amb, 5.2, 0.35, -0.15, -0.6 + warm * 0.8);
    Pose.face(rahim, amb, 4.0, 0.4, -0.1, -0.55 + warm * 1.05);

    SUBS_OLD.forEach(function (sub) {
      if (t >= sub[0] && t <= sub[1] && sub[2] !== "narrator") {
        Pose.viseme({ mitu: mitu, rahim: rahim, amena: amena }[sub[2]], { a: sub[0], b: sub[1] }, t);
      }
    });

    winLight.intensity = 1.45 + Math.sin(amb * 7.3) * 0.10 + Math.sin(amb * 13.1) * 0.06; // lamp flicker
    updateCamera(t);
    animated.forEach(function (fn) { fn(amb); });
  }

  return { scene: scene, camera: camera,
           cast: { rahim: rahim, amena: amena, mitu: mitu },
           SUBS: SUBS, DURATION: DURATION, update: update, mapT: mapT };
})();
