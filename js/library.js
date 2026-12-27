"use strict";
/* ================= 6. LibraryScene — every component on its own =================
   Same Props + CharacterTemplate + Pose components, laid out separately:
   7 characters in a row with name labels, props around them.            */
var LibraryScene = (function () {
  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf3cf9f, 26, 70);
  var camera = new THREE.PerspectiveCamera(48, 9 / 16, 0.1, 220);
  camera.position.set(0, 4.9, 18.2);
  camera.lookAt(0, 2.45, -0.8);
  var animated = [];
  var stage3d = new THREE.Group(); // gentle turntable sway
  scene.add(stage3d);
  function add(comp, x, y, z, rotY, scale) {
    if (x != null) comp.group.position.set(x, y || 0, z || 0);
    if (rotY) comp.group.rotation.y = rotY;
    if (scale) comp.group.scale.setScalar(scale);
    stage3d.add(comp.group);
    if (comp.update) animated.push(comp.update);
    return comp;
  }
  function addLabel(text, x, y, z, width) {
    var sp = Textures.label(text, width || 0.95);
    sp.position.set(x, y, z);
    stage3d.add(sp);
    return sp;
  }

  /* sky, light, ground, paddy, path */
  var sky = Props.SkySun({ radius: 90 });
  scene.add(sky.group);
  animated.push(sky.update);
  scene.add(Props.Lighting().group);
  add(Props.Ground({ radius: 34 }));
  var libPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.6, 0, 7.5), new THREE.Vector3(1.2, 0, 4.6),
    new THREE.Vector3(0.2, 0, 2.2), new THREE.Vector3(-0.4, 0, 0.2),
    new THREE.Vector3(-1.4, 0, -1.8)
  ]);
  add(Props.MudPath(libPath, 0.5));
  add(Props.PaddyField({
    count: 650,
    area: { x: 30, z: 22, cz: -3 },
    sheen: [[-8, -4, 5, 3.2], [8.5, -3, 5.5, 3.4], [0, -11, 11, 4], [-9, 4, 4.5, 3], [9.5, 5, 4.5, 3]],
    exclude: function (x, z) {
      if (Math.abs(x) < 7.5 && z > -7.5 && z < 9.5) return true;  // display area
      return false;
    }
  }));

  /* houses + trees + fence + clothesline (back row) */
  add(Props.MudHouse(), -2.45, 0, -4.6, 0.10, 0.76);
  addLabel("মাটির ঘর", -2.45, 3.35, -3.4, 1.75);
  add(Props.RichHouse(), 2.55, 0, -4.8, -0.08, 0.76);
  addLabel("পাকা বাড়ি", 2.55, 3.75, -3.5, 1.75);
  add(Props.PalmTree({ height: 6.6, lean: 0.65 }), -5.3, 0, -3.4, 0.5);
  add(Props.MangoTree({ scale: 0.85 }), 5.6, 0, -3.4);
  add(Props.PalmTree({ height: 7.4, lean: -0.5 }), -7.0, 0, -7.5, 2.0);
  add(Props.BambooFence([
    { from: [-4.6, -1.15], to: [-1.1, -1.15] },
    { from: [1.1, -1.15], to: [4.6, -1.15] }
  ]));
  var lineA = new THREE.Vector3(-4.4, 4.55, -2.6);
  var lineB = new THREE.Vector3(4.4, 4.55, -2.6);
  add(Props.Clothesline(lineA, lineB));
  addLabel("কাপড়ের দড়ি", 0, 5.35, -2.5, 1.95);
  add(Props.Birds({ count: 7, span: 44, height: 9.5, depth: -13 }));

  /* the 7 characters in a row — template values, Pose showcase */
  var order = ["rahim", "amena", "sojib", "mitu", "kader", "rafik", "kashem"];
  var cast = order.map(function (key, i) {
    var cfg = CHARACTERS[key];
    var ch = CharacterTemplate.create(cfg);
    var x = (i - 3) * 1.08;
    ch.group.position.set(x, 0, 1.65);
    ch.group.rotation.y = Math.sin(i * 1.7) * 0.10;
    stage3d.add(ch.group);
    addLabel(cfg.name, x, 2.02 * (cfg.height || 1) + 0.50 + (i % 2) * 0.46, 1.65, 1.22);
    return { key: key, ch: ch, ph: i * 1.35 };
  });

  /* foreground props row */
  add(Props.ClayStove(), -2.85, 0, 3.3, 0.35);
  addLabel("মাটির চুলা", -2.85, 2.05, 3.3, 1.8);
  add(Props.ClayPot({ scale: 0.92 }), -1.95, 0, 3.35);
  add(Props.ClayPot({ scale: 0.62, color: 0x9a5632 }), -1.42, 0, 3.55);
  add(Props.Bucket({ color: 0x2e7f86, scale: 1.15 }), -0.62, 0, 3.45);
  var plateStand = Props.ClayPot({ scale: 0.55, color: 0x8a5c36 });
  add(plateStand, 0.28, 0, 3.5);
  var libPlate = Props.RicePlate();
  libPlate.group.scale.setScalar(1.5);
  add(libPlate, 0.28, 0.56, 3.5);
  add(Props.Motorcycle({ color: 0xb02a30, scale: 1.05 }), 2.25, 0, 3.4, -0.42);
  addLabel("মোটরসাইকেল", 2.25, 1.95, 3.4, 1.95);
  add(Props.Pond({ radius: 1.45, ducks: 3 }), -2.95, 0, 5.6);
  addLabel("পুকুর ও হাঁস", -2.8, 1.0, 5.6, 1.85);
  add(Props.DustMotes());

  function update(amb) {
    stage3d.rotation.y = Math.sin(amb * 0.16) * 0.20;
    cast.forEach(function (entry) {
      var c = entry.ch;
      Pose.idle(c, amb, entry.ph);
      Pose.breathe(c, amb, entry.ph, 0.92, 1.55);
      c.torso.rotation.x = 0.02;
      c.torso.rotation.z = Math.sin(amb * 0.9 + entry.ph) * 0.012;
      c.head.rotation.y = Math.sin(amb * 0.55 + entry.ph) * 0.14;
      Pose.headTilt(c, 0.03 + Math.sin(amb * 0.8 + entry.ph) * 0.03, Math.sin(amb * 0.6 + entry.ph) * 0.04);
      Pose.talk(c, entry.key === "rahim", amb, entry.ph);
      Pose.face(c, amb, entry.ph, Math.sin(amb * 0.5 + entry.ph) * 0.7,
        entry.key === "rafik" ? -0.5 : 0.12, entry.key === "mitu" ? 0.8 : 0.3);
      if (entry.key === "mitu") Pose.raiseArm(c, "R", 1, amb, true);        // waving
      if (entry.key === "rafik") Pose.phonePose(c, amb);                    // phone to ear
      if (entry.key === "sojib") Pose.handsFront(c);                        // holding his book
      if (entry.key === "amena") Pose.handsFront(c);                        // hands folded
      if (entry.key === "kader") Pose.raiseArm(c, "L", 0.55, amb, false);   // pointing
      if (entry.key === "rahim") Pose.gesture(c, amb);                      // talking gesture
      if (entry.key === "kashem") Pose.headTilt(c, 0.10, 0.07);             // gentle tilt
    });
    animated.forEach(function (fn) { fn(amb); });
  }
  return { scene: scene, camera: camera, update: update };
})();

