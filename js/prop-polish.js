"use strict";
/* Prop pass to match the characters: rounded edges, smoother curves, leafy rice clumps */
var PropPolish = (function () {
  function rounded(q) {
    var half = [q.width / 2, q.height / 2, q.depth / 2];
    var r = Math.min(0.06, Math.min(q.width, q.height, q.depth) * 0.3);
    var g = new THREE.BoxGeometry(q.width, q.height, q.depth, 4, 4, 4);
    var p = g.attributes.position, n = g.attributes.normal;
    for (var i = 0; i < p.count; i++) {
      var v = [p.getX(i), p.getY(i), p.getZ(i)], d = [], c = [];
      for (var a = 0; a < 3; a++) {
        var k = Math.round((v[a] / half[a] + 1) * 2), inner = half[a] - r;
        v[a] = [-half[a], -inner, 0, inner, half[a]][k];
        c[a] = Math.max(-inner, Math.min(inner, v[a]));
        d[a] = v[a] - c[a];
      }
      var len = Math.hypot(d[0], d[1], d[2]) || 1;
      p.setXYZ(i, c[0] + d[0] / len * r, c[1] + d[1] / len * r, c[2] + d[2] / len * r);
      n.setXYZ(i, d[0] / len, d[1] / len, d[2] / len);
    }
    g.type = "Rounded";
    return g;
  }
  function smoother(g) {
    var q = g.parameters;
    if (!q) return null;
    if (g.type === "BoxGeometry") return rounded(q);
    if (g.type === "CylinderGeometry" && q.radialSegments > 6 && q.radialSegments < 24) // 4-6 sides are deliberate shapes
      return new THREE.CylinderGeometry(q.radiusTop, q.radiusBottom, q.height, 28, q.heightSegments, q.openEnded, q.thetaStart, q.thetaLength);
    if (g.type === "SphereGeometry" && q.widthSegments > 6 && q.widthSegments < 24)
      return new THREE.SphereGeometry(q.radius, 28, 20, q.phiStart, q.phiLength, q.thetaStart, q.thetaLength);
    if (g.type === "TorusGeometry" && q.tubularSegments < 40)
      return new THREE.TorusGeometry(q.radius, q.tube, 12, 48, q.arc);
    return null;
  }
  function sameShape(a, b) { // skip geometry that was moved or deformed after it was built
    a.computeBoundingBox(); b.computeBoundingBox();
    var tol = 0.03;
    return a.boundingBox.min.distanceTo(b.boundingBox.min) < tol && a.boundingBox.max.distanceTo(b.boundingBox.max) < tol;
  }
  function riceClump() {
    var pos = [], nor = [];
    for (var i = 0; i < 6; i++) {
      var h = i ? 0.46 + (i % 3) * 0.08 : 0.64;
      var b = new THREE.ConeGeometry(0.035, h, 5, 3).toNonIndexed(), p = b.attributes.position;
      for (var j = 0; j < p.count; j++) {
        var u = p.getY(j) / h + 0.5;
        p.setXYZ(j, p.getX(j) + u * u * (i ? 0.2 : 0.04), u * h, p.getZ(j) * 0.5);
      }
      b.computeVertexNormals();
      b.rotateY(i * 1.26);
      pos.push.apply(pos, b.attributes.position.array);
      nor.push.apply(nor, b.attributes.normal.array);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    return g;
  }
  function apply(scene, cast) {
    var skip = Object.keys(cast).map(function (k) { return cast[k].group; }), cache = new Map(), clump = riceClump();
    (function walk(o) {
      if (skip.indexOf(o) >= 0) return;
      if (o.isInstancedMesh && o.geometry.type === "ConeGeometry") o.geometry = clump;
      else if (o.isMesh) {
        if (!cache.has(o.geometry)) {
          var g = smoother(o.geometry);
          cache.set(o.geometry, g && sameShape(o.geometry, g) ? g : o.geometry);
        }
        o.geometry = cache.get(o.geometry);
      }
      o.children.forEach(walk);
    })(scene);
  }
  return { apply: apply };
})();
