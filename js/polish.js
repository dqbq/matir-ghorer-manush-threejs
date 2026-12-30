"use strict";
/* Second pass: pleated garments, one smooth hair shape, curled fingers */
var Polish = (function () {
  function pleat(c) {
    var sk = c.skirt; if (!sk) return;
    var cfg = c.cfg, waves = cfg.outfit === "sari" || cfg.outfit === "dress" ? 14 : 9;
    var amp = cfg.outfit === "sari" || cfg.outfit === "dress" ? 0.085 : 0.04, low = -0.9;
    sk.children.forEach(function (o) {
      if (!o.isMesh) return;
      var g = o.geometry, q = g.parameters, v = new THREE.Vector3();
      if (g.type === "CylinderGeometry") g = new THREE.CylinderGeometry(q.radiusTop, q.radiusBottom, q.height, 112, 1, q.openEnded);
      else if (g.type === "TorusGeometry") g = new THREE.TorusGeometry(q.radius, q.tube, 8, 112);
      else g = g.clone();
      o.updateMatrix(); g.applyMatrix4(o.matrix);
      o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1);
      var p = g.attributes.position;
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        var a = Math.atan2(v.z, v.x), f = 1 + amp * Math.min(1, v.y / low) * Math.sin(a * waves);
        p.setXYZ(i, v.x * f, v.y, v.z * f);
      }
      g.computeVertexNormals(); o.geometry = g;
    });
  }
  function hair(c) {
    var cfg = c.cfg, head = c.headInner;
    var bald = cfg.hair === "balding";
    var color = cfg.hair === "grey" ? 0xb8b4ac : (cfg.hairColor || 0x241610), mat = null;
    head.children.slice().forEach(function (o) {
      if (o.isMesh && o.material.isMeshStandardMaterial && o.material.color.getHex() === color) { mat = o.material; head.remove(o); }
    });
    if (!mat) return;
    var female = cfg.outfit === "sari" || cfg.outfit === "dress";
    // hairline as [degrees from the face, how far down as a fraction of PI]: temple, sideburn, over the ear, nape
    var line = female ? [[0, .29], [35, .36], [60, .55], [92, .56], [125, .70], [180, .76]]
      : [[0, .27], [35, .30], [58, .48], [74, .55], [90, .43], [108, .47], [130, .68], [180, .73]];
    function at(table, d) {
      for (var k = 1; k < table.length; k++) if (d <= table[k][0]) {
        var a = table[k - 1], b = table[k], u = (d - a[0]) / (b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * u * u * (3 - 2 * u);
      }
      return table[table.length - 1][1];
    }
    var geo = new THREE.PlaneGeometry(1, 1, 96, 20), p = geo.attributes.position, n = geo.attributes.normal;
    for (var i = 0; i < p.count; i++) {
      var phi = (p.getX(i) + 0.5) * Math.PI * 2, v = 0.5 - p.getY(i);
      var deg = Math.abs(Math.atan2(Math.sin(phi), Math.cos(phi))) * 180 / Math.PI;
      var start = bald ? Math.PI * at([[0, .72], [50, .60], [75, .40], [180, .36]], deg) : 0;
      var end = Math.PI * at(bald ? [[0, .72], [50, .61], [80, .52], [105, .50], [130, .68], [180, .72]] : line, deg);
      var t = start + v * Math.max(0, end - start), r = (bald ? 0.181 : 0.187) + 0.003 * Math.sin(phi * 22) * v;
      var x = Math.sin(t) * Math.sin(phi), y = Math.cos(t), z = Math.sin(t) * Math.cos(phi);
      p.setXYZ(i, x * r * 0.96, 0.142 + y * r * 1.08, -0.006 + z * r);
      n.setXYZ(i, x, y, z);
    }
    var m = mat.clone(); m.side = THREE.DoubleSide;
    var shell = new THREE.Mesh(geo, m); shell.castShadow = true; head.add(shell);
    if (cfg.hair === "styled") {
      var quiff = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 16), m);
      quiff.position.set(0.02, 0.318, 0.06); quiff.scale.set(1.45, 0.6, 1.15); quiff.rotation.set(-0.3, 0, -0.18);
      head.add(quiff);
    }
  }
  function hands(c) {
    [[c.armL, -1], [c.armR, 1]].forEach(function (a) {
      var hand = a[0].hand, side = a[1], skin = null;
      hand.children.slice().forEach(function (o) { if (o.isMesh) { skin = skin || o.material; hand.remove(o); } });
      function part(parent, geo, y) {
        var m = new THREE.Mesh(geo, skin); m.position.y = y; m.castShadow = true; parent.add(m); return m;
      }
      function joint(parent, x, y, z, rx, rz) {
        var g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, 0, rz || 0); parent.add(g); return g;
      }
      part(hand, new THREE.SphereGeometry(0.04, 18, 14), -0.024).scale.set(1, 1.2, 0.55);
      for (var i = 0; i < 4; i++) {
        var k = joint(hand, -0.027 + i * 0.018, -0.056, 0.002, -0.22 - (side < 0 ? 3 - i : i) * 0.06);
        part(k, new THREE.CapsuleGeometry(0.0095, 0.022, 4, 8), -0.015);
        part(joint(k, 0, -0.03, 0, -0.5), new THREE.CapsuleGeometry(0.0085, 0.017, 4, 8), -0.012);
      }
      var th = joint(hand, side * -0.033, -0.018, 0.012, -0.45, side * -0.55);
      part(th, new THREE.CapsuleGeometry(0.012, 0.03, 4, 8), -0.022);
    });
  }
  return { apply: function (c) { pleat(c); hair(c); hands(c); } };
})();
