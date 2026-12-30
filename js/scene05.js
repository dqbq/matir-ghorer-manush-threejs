"use strict";
/* ================= Scene05 — বৃষ্টির রাত =================
   Composition + timeline only, same pattern as Scene04.
   Rainy night inside the mud house: leaking tin roof drips into a
   pot, warm lamp against blue-grey night, Sojib's exam form needs
   800 taka, Rahim counts 120, Amena offers her earrings. 90s. */
var Scene05 = (function () {
  var DURATION = 56.54;
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x1c2638, 14, 46);
  var camera = new THREE.PerspectiveCamera(46, 9 / 16, 0.1, 160);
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

  /* ---- blue-grey rainy night sky behind the window ---- */
  var sky = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(0x141c2e) }, low: { value: new THREE.Color(0x33415c) } },
      vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec3 vDir; uniform vec3 top; uniform vec3 low;" +
        "void main(){ float h = clamp(vDir.y, 0.0, 1.0);" +
        " gl_FragColor = vec4(mix(low, top, smoothstep(0.0, 0.55, h)), 1.0); }"
    }));
  scene.add(sky);

  /* ---- lighting: cold night fill + warm lamp key ---- */
  scene.add(new THREE.HemisphereLight(0x8fa5cc, 0x3a332a, 1.35));
  var moonFill = new THREE.DirectionalLight(0x93a9d4, 0.5);
  moonFill.position.set(-6, 9, -8); scene.add(moonFill);
  var lampLight = new THREE.PointLight(0xffb45e, 3.6, 10, 1.6);
  lampLight.position.set(0.15, 1.05, 0.55);
  lampLight.castShadow = true;
  lampLight.shadow.mapSize.set(1024, 1024);
  lampLight.shadow.bias = -0.004;
  scene.add(lampLight);

  /* ---- the room: mud walls (back + sides), floor, tin roof ---- */
  var room = new THREE.Group(); scene.add(room);
  var mudMat = new THREE.MeshStandardMaterial({ color: 0xa37e58, roughness: 1 });
  var mudDark = new THREE.MeshStandardMaterial({ color: 0x6e543c, roughness: 1 });
  var floor = box(11, 0.12, 9, 0x7a5f42, 0, -0.06, 0, 1); floor.material = mudDark; room.add(floor);
  var backWall = box(11, 3.6, 0.25, 0x8a6a4a, 0, 1.8, -3.4, 1); backWall.material = mudMat; room.add(backWall);
  [-4.4, 4.4].forEach(function (x) {
    var side = box(0.25, 3.6, 7.4, 0x7d6044, x, 1.8, -0.1, 1); side.material = mudMat; room.add(side);
  });
  // window opening glow on back wall (rainy blue outside)
  var winGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.35),
    new THREE.MeshBasicMaterial({ color: 0x46587a }));
  winGlow.position.set(-2.9, 2.05, -3.26); room.add(winGlow);
  [[-2.9, 2.76], [-2.9, 1.34]].forEach(function (p) { room.add(box(1.45, 0.1, 0.08, 0x4a3826, p[0], p[1], -3.24)); });
  [-3.58, -2.22].forEach(function (x) { room.add(box(0.1, 1.5, 0.08, 0x4a3826, x, 2.05, -3.24)); });
  room.add(box(0.06, 1.35, 0.06, 0x4a3826, -2.9, 2.05, -3.24));
  // tin roof: two sloped sheets, front edge cut away so camera sees in
  var tinMat = new THREE.MeshStandardMaterial({ color: 0x5c6672, roughness: 0.55, metalness: 0.55, side: THREE.DoubleSide });
  [-1, 1].forEach(function (s) {
    var sheet = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.05, 5.2), tinMat);
    sheet.position.set(s * 2.45, 4.05, -1.1);
    sheet.rotation.z = -s * 0.42;
    sheet.castShadow = true; room.add(sheet);
  });
  room.add(box(0.18, 0.18, 5.4, 0x4a3826, 0, 4.62, -1.1)); // ridge beam
  [-2.2, 2.2].forEach(function (x) { // bamboo rafters
    var rafter = box(0.09, 0.09, 5.0, 0x6b5236, x, 3.62, -1.1);
    rafter.rotation.z = x < 0 ? 0.42 : -0.42; room.add(rafter);
  });
  // woven mat under the family + bedding corner where Mitu sleeps
  var mat = box(4.6, 0.045, 3.1, 0xa8834f, 0, 0.025, 0.15, 1); room.add(mat);
  [-1.5, -0.5, 0.5, 1.5].forEach(function (x) { room.add(box(0.16, 0.05, 3.1, 0x8f6f3e, x, 0.03, 0.15, 1)); });
  room.add(box(2.3, 0.16, 1.15, 0x5d6e8a, 3.05, 0.1, -2.35, 1));       // bedding
  room.add(box(0.55, 0.14, 0.4, 0xd8cdb4, 2.25, 0.22, -2.35, 1));      // pillow
  room.add(box(1.7, 0.1, 1.05, 0xb02a3c, 3.3, 0.24, -2.35, 1));        // blanket
  // shelf with pots + hanging gamcha on back wall
  room.add(box(2.2, 0.07, 0.4, 0x5a4230, 2.6, 2.15, -3.15));
  [[1.85, 0.42], [2.45, 0.55], [3.1, 0.38]].forEach(function (p) {
    add(Props.ClayPot({ scale: p[1] }), p[0], 2.19, -3.15);
  });
  room.add(box(0.5, 1.05, 0.04, 0x3f7a4e, -0.9, 2.0, -3.24, 1));
  room.add(box(0.5, 0.16, 0.045, 0xd84a5c, -0.9, 1.55, -3.24, 1));

  /* ---- low table, lamp, form paper, counted money ---- */
  var table = new THREE.Group(); table.position.set(0.1, 0, 0.55); scene.add(table);
  table.add(box(1.7, 0.07, 0.95, 0x6b4a30, 0, 0.42, 0));
  [[-0.75, -0.38], [0.75, -0.38], [-0.75, 0.38], [0.75, 0.38]].forEach(function (p) {
    table.add(box(0.09, 0.42, 0.09, 0x54381f, p[0], 0.21, p[1]));
  });
  // kerosene lamp with flame
  var lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.16, 14),
    new THREE.MeshStandardMaterial({ color: 0x8a6a2a, roughness: 0.4, metalness: 0.7 }));
  lampBase.position.set(0.05, 0.54, 0); table.add(lampBase);
  var flame = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffd98a }));
  flame.scale.set(0.8, 1.9, 0.8); flame.position.set(0.05, 0.70, 0); table.add(flame);
  var flameGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: softTex, color: 0xffbe78, transparent: true, opacity: 0.75, depthWrite: false }));
  flameGlow.scale.set(0.85, 0.85, 1); flameGlow.position.copy(flame.position); table.add(flameGlow);
  var chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.24, 14, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xcfd8dc, transparent: true, opacity: 0.28, roughness: 0.1, side: THREE.DoubleSide }));
  chimney.position.set(0.05, 0.74, 0); table.add(chimney);
  // exam form paper + book on the table
  var form = box(0.42, 0.012, 0.58, 0xf2efe2, -0.52, 0.465, 0.08, 0.9);
  form.rotation.y = 0.18; table.add(form);
  for (var li = 0; li < 5; li++) {
    var line = box(0.32, 0.014, 0.022, 0x8a94a8, -0.52, 0.468, -0.08 + li * 0.09, 0.9);
    line.rotation.y = 0.18; table.add(line);
  }
  table.add(box(0.34, 0.055, 0.46, 0x2e5a8a, -0.62, 0.485, -0.28, 0.8)); // book
  // the counted money: two notes + a few coins — all they have
  var note1 = box(0.30, 0.008, 0.15, 0x9db98a, 0.48, 0.46, 0.14, 0.9); note1.rotation.y = -0.25; table.add(note1);
  var note2 = box(0.30, 0.008, 0.15, 0xc4b489, 0.55, 0.465, -0.05, 0.9); note2.rotation.y = 0.3; table.add(note2);
  [[0.38, 0.3], [0.46, 0.34], [0.66, 0.22], [0.6, 0.3]].forEach(function (p) {
    var coin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.01, 14),
      new THREE.MeshStandardMaterial({ color: 0xc9a24e, roughness: 0.3, metalness: 0.85 }));
    coin.position.set(p[0], 0.462, p[1]); table.add(coin);
  });

  /* ---- leaking roof: drip pot under the hole, drops all night ---- */
  var dripPot = add(Props.DripPot(), -1.7, 0, -0.95);
  var dripTimes = [];
  for (var dt2 = 1.2; dt2 < 90; dt2 += 2.3) dripTimes.push(dt2);
  // dark wet stain around the pot
  var stain = new THREE.Mesh(new THREE.CircleGeometry(0.62, 22),
    new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 0.25 }));
  stain.rotation.x = -Math.PI / 2; stain.position.set(-1.7, 0.012, -0.95); scene.add(stain);

  /* ---- rain streaks: outside the window + off the roof edge ---- */
  function Rain(count, area) {
    var pos = new Float32Array(count * 6), drops = [];
    for (var i = 0; i < count; i++) {
      drops.push({ x: area.x[0] + rand() * (area.x[1] - area.x[0]),
                   y: rand() * area.h,
                   z: area.z[0] + rand() * (area.z[1] - area.z[0]),
                   sp: 5.5 + rand() * 3 });
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
      color: 0xaec6e4, transparent: true, opacity: 0.5 }));
    scene.add(lines);
    return { update: function (amb) {
      for (var j = 0; j < count; j++) {
        var d = drops[j];
        var y = area.h - ((amb * d.sp + d.y) % area.h);
        pos[j * 6] = d.x; pos[j * 6 + 1] = y; pos[j * 6 + 2] = d.z;
        pos[j * 6 + 3] = d.x + 0.03; pos[j * 6 + 4] = y - 0.34; pos[j * 6 + 5] = d.z;
      }
      geo.attributes.position.needsUpdate = true;
    } };
  }
  var rainWindow = Rain(150, { x: [-3.9, -1.9], z: [-4.6, -3.55], h: 4.6 });
  animated.push(rainWindow.update);
  add(Props.PalmTree({ height: 7.2, lean: 0.5 }), -5.6, 0, -5.5, 0.7);
  add(Props.MangoTree({ scale: 1.05 }), 5.4, 0, -5.2);

  /* ---- characters: seated around the table, Mitu asleep ---- */
  var rahim = CharacterTemplate.create(CHARACTERS.rahim);
  var amena = CharacterTemplate.create(CHARACTERS.amena);
  var sojib = CharacterTemplate.create(CHARACTERS.sojib);
  var mitu = CharacterTemplate.create(CHARACTERS.mitu);
  [rahim, amena, sojib, mitu].forEach(function (c) { scene.add(c.group); });
  rahim.group.position.set(0.55, -0.30, -0.55); rahim.group.rotation.y = 0.5;
  amena.group.position.set(1.55, -0.30, 0.75); amena.group.rotation.y = -1.05;
  sojib.group.position.set(-1.05, -0.26, 0.75); sojib.group.rotation.y = 1.15;
  mitu.group.position.set(3.35, 0.30, -2.35);
  mitu.group.rotation.set(0, -0.25, Math.PI / 2 - 0.12); // lying on her side

  /* ---- dialogue / subtitles ---- */
  var SUBS = [
    { who: "সজীব", color: "#a8e6a1", text: "বাবা, পরীক্ষার ফরম ফিলাপের জন্য আটশো টাকা লাগবে। কালই শেষ দিন।", a: 3.5, b: 9.14, sp: "sojib" },
    { who: "রহিম", color: "#ffd27f", text: "আটশো টাকা... হাতে তো মাত্র একশো বিশ টাকা আছে।", a: 10.46, b: 14.32, sp: "rahim" },
    { who: "আমেনা", color: "#7fe3d0", text: "আমার কানের দুল দুটো বিক্রি করে দাও। ছেলের পড়া থামবে না।", a: 16.12, b: 20.57, sp: "amena" },
    { who: "রহিম", color: "#ffd27f", text: "তোমার শেষ সম্বলটুকুও যাবে?", a: 21.89, b: 24.69, sp: "rahim" },
    { who: "আমেনা", color: "#7fe3d0", text: "সম্বল গেলে আবার হবে। ছেলের ভবিষ্যৎ গেলে আর ফিরবে না।", a: 26.01, b: 30.55, sp: "amena" },
    { who: "সজীব", color: "#a8e6a1", text: "মা, তোমার দুল বিক্রি করতে হবে না। আমি টিউশনি করে...", a: 32.35, b: 37.04, sp: "sojib" },
    { who: "রহিম", color: "#ffd27f", text: "তুই শুধু পড়। টাকার চিন্তা আমার। বাবা থাকতে ছেলের স্বপ্ন থামবে না।", a: 38.36, b: 44.02, sp: "rahim" },
    { who: "ধারাভাষ্য", color: "#d8e6ff", text: "বৃষ্টি পড়ছিল ফুটো চাল দিয়ে। কিন্তু সেই রাতে ঘরটা ছিল আশায় ভরা।", a: 45.82, b: 52.04, sp: "narrator" }
  ];

  var CAM_KEYS = [
    { t: 0,  p: [0.4, 2.9, 7.6],   l: [-0.6, 1.15, -1.2] },
    { t: 10, p: [0.2, 2.35, 6.2],  l: [-0.2, 1.0, -0.2] },
    { t: 16, p: [-2.2, 1.95, 5.7], l: [-0.55, 0.85, 0.45] },
    { t: 24, p: [2.1, 1.9, 5.6],   l: [0.45, 0.82, 0.1] },
    { t: 36, p: [3.4, 1.9, 5.2],   l: [1.25, 0.88, 0.55] },
    { t: 50, p: [3.0, 1.85, 5.5],   l: [1.05, 0.85, 0.35] },
    { t: 62, p: [-2.5, 1.9, 5.6],  l: [-0.7, 0.85, 0.5] },
    { t: 70, p: [1.0, 1.9, 5.8],  l: [-0.1, 0.88, 0.2] },
    { t: 80, p: [0.3, 2.5, 6.6],   l: [-0.5, 1.1, -0.8] },
    { t: 90, p: [0.2, 3.1, 8.0],   l: [-0.7, 1.25, -1.4] }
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
    var SUBS_OLD = [{a:14.0,b:20.0,sp:"sojib",text:"বাবা, পরীক্ষার ফরম ফিলাপের জন্য আটশো টাকা লাগবে। কালই শেষ দিন।"},{a:22.0,b:26.0,sp:"rahim",text:"আটশো টাকা... হাতে তো মাত্র একশো বিশ টাকা আছে।"},{a:34.0,b:39.0,sp:"amena",text:"আমার কানের দুল দুটো বিক্রি করে দাও। ছেলের পড়া থামবে না।"},{a:41.0,b:46.0,sp:"rahim",text:"তোমার শেষ সম্বলটুকুও যাবে?"},{a:48.0,b:53.0,sp:"amena",text:"সম্বল গেলে আবার হবে। ছেলের ভবিষ্যৎ গেলে আর ফিরবে না।"},{a:60.0,b:65.0,sp:"sojib",text:"মা, তোমার দুল বিক্রি করতে হবে না। আমি টিউশনি করে..."},{a:67.0,b:73.0,sp:"rahim",text:"তুই শুধু পড়। টাকার চিন্তা আমার। বাবা থাকতে ছেলের স্বপ্ন থামবে না।"},{a:80.0,b:87.0,sp:"narrator",text:"বৃষ্টি পড়ছিল ফুটো চাল দিয়ে। কিন্তু সেই রাতে ঘরটা ছিল আশায় ভরা।"}];
  var MAP_OLD = [0.0, 14.0, 20.0, 22.0, 26.0, 34.0, 39.0, 41.0, 46.0, 48.0, 53.0, 60.0, 65.0, 67.0, 73.0, 80.0, 87.0, 90.0], MAP_NEW = [0.0, 3.5, 9.14, 10.46, 14.32, 16.12, 20.57, 21.89, 24.69, 26.01, 30.55, 32.35, 37.04, 38.36, 44.02, 45.82, 52.04, 56.54];
  function mapT(t) { // tight cut: no dead gaps, 90.0s story in 56.54s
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
    var cast = [
      { c: rahim, ph: 4.0, sp: "rahim" },
      { c: amena, ph: 5.2, sp: "amena" },
      { c: sojib, ph: 2.6, sp: "sojib" }
    ];
    cast.forEach(function (f) {
      Pose.idle(f.c, amb, f.ph);
      Pose.seated(f.c);
      Pose.breathe(f.c, amb, f.ph, 0.54, 1.15);
      Pose.talk(f.c, speakerNow === f.sp, amb, f.ph);
      f.c.torso.rotation.x = 0.06;
      f.c.head.rotation.x = 0.14;
    });
    // Mitu asleep: slow breathing only
    Pose.idle(mitu, amb * 0.4, 6.1);
    Pose.breathe(mitu, amb, 6.1, 0.54, 0.7);
    Pose.face(mitu, amb, 6.1, 0, -0.4, 0.1);

    /* Sojib holds the form out, then lowers it as the silence grows */
    var holdForm = seg(t, 12.5, 14) * (1 - seg(t, 27, 30));
    sojib.armR.sh.rotation.x = -0.85 * holdForm - 0.15;
    sojib.armR.el.rotation.x = -0.35 * holdForm - 0.3;
    sojib.head.rotation.x = 0.14 - 0.18 * holdForm + seg(t, 27, 31) * 0.22; // bows after
    if (t > 58 && t < 67) { // protest: leans toward mother, hand raised a little
      var protest = seg(t, 59, 60.5) * (1 - seg(t, 65.5, 67));
      sojib.torso.rotation.x = 0.06 + 0.14 * protest;
      sojib.armL.sh.rotation.x = -0.65 * protest;
      sojib.armL.el.rotation.x = -0.5 * protest;
      sojib.head.rotation.x = 0.05;
    }
    /* Rahim counts the notes/coins slowly, twice over, then stops */
    var counting = seg(t, 20, 21.5) * (1 - seg(t, 31, 33));
    if (counting > 0.01) {
      rahim.torso.rotation.x = 0.06 + 0.20 * counting;
      rahim.head.rotation.x = 0.14 + 0.30 * counting;
      rahim.armR.sh.rotation.x = -0.72 * counting;
      rahim.armR.el.rotation.x = -0.55 * counting + Math.sin(amb * 2.6) * 0.16 * counting;
      rahim.armL.sh.rotation.x = -0.6 * counting;
      rahim.armL.el.rotation.x = -0.7 * counting;
    }
    /* Amena touches her earring as she offers it */
    var offer = seg(t, 32.5, 34) * (1 - seg(t, 54, 56));
    if (offer > 0.01) {
      amena.armR.sh.rotation.x = -0.35 * offer;
      amena.armR.sh.rotation.z = 0.85 * offer;
      amena.armR.el.rotation.x = -2.05 * offer;
      amena.head.rotation.z = 0.10 * offer;
      amena.head.rotation.x = 0.14 - 0.08 * offer;
    }
    /* Rahim turns to Amena for his question, then back to Sojib */
    rahim.group.rotation.y = 0.5 + seg(t, 39, 41) * 0.55 * (1 - seg(t, 55, 58));
    rahim.head.rotation.x = counting > 0.01 ? rahim.head.rotation.x
      : 0.14 - seg(t, 65, 67) * 0.12;
    /* final reassurance: hand toward Sojib's shoulder, hopeful faces */
    var reassure = seg(t, 66, 67.5);
    if (reassure > 0.01) {
      rahim.armL.sh.rotation.x = -0.78 * reassure;
      rahim.armL.sh.rotation.z = -0.55 * reassure;
      rahim.armL.el.rotation.x = -0.35 * reassure;
      rahim.torso.rotation.x = 0.06 + 0.08 * reassure;
      sojib.head.rotation.x = 0.14 - 0.16 * reassure;
    }
    var hope = seg(t, 66, 76);
    Pose.face(sojib, amb, 2.6, 0.3, -0.1, -0.65 + hope * 1.15);
    Pose.face(amena, amb, 5.2, -0.3, -0.1, -0.5 + hope * 0.95);
    Pose.face(rahim, amb, 4.0, -0.25, -0.1, -0.6 + hope * 1.1);

    SUBS_OLD.forEach(function (sub) {
      if (t >= sub.a && t <= sub.b && sub.sp !== "narrator") {
        Pose.viseme({ sojib: sojib, rahim: rahim, amena: amena }[sub.sp], sub, t);
      }
    });

    /* lamp flicker + drip + rain */
    var flick = Math.sin(amb * 7.3) * 0.10 + Math.sin(amb * 13.1) * 0.06 + Math.sin(amb * 2.1) * 0.05;
    lampLight.intensity = 3.6 + flick * 1.8;
    flame.scale.set(0.8 + flick * 0.25, 1.9 + flick * 0.7, 0.8);
    flameGlow.material.opacity = 0.72 + flick * 0.5;
    dripPot.updateDrops(t, dripTimes, 3.55, -0.1);
    updateCamera(t);
    animated.forEach(function (fn) { fn(amb); });
  }

  return { scene: scene, camera: camera,
           cast: { rahim: rahim, amena: amena, sojib: sojib, mitu: mitu },
           SUBS: SUBS, DURATION: DURATION, update: update, mapT: mapT };
})();
