/* Bites & Gains: 3D stand-up pouch + gummy squares (three.js). Shared by the hero and the image renderer. */
(function (root) {
  "use strict";

  function createWorld(canvas, opts) {
    opts = opts || {};
    var THREE = root.THREE;
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.keep });
    renderer.setPixelRatio(opts.dpr || Math.min(root.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

    (function () { // soft studio light, same as the expo display
      var env = new THREE.Scene();
      env.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x5a4248, side: THREE.BackSide })));
      function box(w, h, color, k, p) {
        var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
        m.position.set(p[0], p[1], p[2]); m.lookAt(0, 1, 0); env.add(m);
      }
      box(14, 12, 0xffffff, 1.6, [-7, 4, 8]);
      box(10, 12, 0xfff3f6, 1.2, [8, 3, 5]);
      box(14, 6, 0xffffff, 1.0, [0, 12, 2]);
      box(10, 8, 0xffc2d6, 0.9, [0, 2, -11]);
      var pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(env, 0.03).texture;
      pmrem.dispose();
    })();
    var key = new THREE.DirectionalLight(0xffffff, 0.8); key.position.set(-4, 6, 7); scene.add(key);
    var rim = new THREE.DirectionalLight(0xffb3cd, 0.45); rim.position.set(5, 4, -6); scene.add(rim);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xf3c0cf, 0.5));

    var aniso = renderer.capabilities.getMaxAnisotropy();
    var pending = 0, onReady = null;
    function loadTex(src, srgb) {
      var t = new THREE.Texture(), img = new Image();
      pending++;
      img.onload = function () { t.image = img; t.needsUpdate = true; if (--pending === 0 && onReady) onReady(); };
      img.src = src;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = aniso;
      return t;
    }
    var base = opts.base || "assets/img/";
    var texFront = loadTex(base + "pouch-front-tex.jpg", true), texAlpha = loadTex(base + "pouch-alpha.png", false);

    // ---- pouch geometry (doypack) ----
    var W = 1.42, Ht = 2.05, D0 = 0.27, SIDE = 0.028, TOP = 0.93, ZIP = 0.895, NU = 48, NV = 76;
    function sm(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
    function bodyU(u) { return Math.min(1, Math.max(0, (u - SIDE) / (1 - 2 * SIDE))); }
    function depthAt(v) { return D0 * Math.pow(1 - sm(0.1, TOP, v), 0.72); }
    function crossAt(u, v) { var b = bodyU(u); if (b <= 0 || b >= 1) return 0; return Math.pow(Math.sin(Math.PI * b), 0.42 + 0.5 * v); }
    function lift(u) { var s = Math.sin(Math.PI * u); return 0.1 * Math.pow(1 - s, 3); }
    function zAt(u, v) {
      if (v >= TOP) return 0.004;
      var z = depthAt(v) * crossAt(u, v), b = bodyU(u);
      if (b > 0 && b < 1) z += 0.014 * Math.exp(-Math.pow((v - ZIP) / 0.008, 2)) * Math.pow(Math.sin(Math.PI * b), 0.2);
      return Math.max(z, 0.004);
    }
    function xAt(u, v) { return (u - 0.5) * W * (1 - 0.05 * depthAt(v) / D0 * Math.pow(Math.abs(u - 0.5) * 2, 3)); }
    function yAt(u, v) { return v * Ht + lift(u) * Math.pow(1 - v, 5); }
    function faceGeometry() {
      var pos = [], uv = [], idx = [];
      for (var j = 0; j <= NV; j++) for (var i = 0; i <= NU; i++) { var u = i / NU, v = j / NV; pos.push(xAt(u, v), yAt(u, v), zAt(u, v)); uv.push(u, v); }
      for (var j2 = 0; j2 < NV; j2++) for (var i2 = 0; i2 < NU; i2++) { var a = j2 * (NU + 1) + i2, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
      var g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals(); return g;
    }
    function baseGeometry() {
      var pos = [], idx = [], NT = 16;
      for (var t = 0; t <= NT; t++) { var s = t / NT; for (var i = 0; i <= NU; i++) { var u = i / NU, zf = zAt(u, 0); pos.push(xAt(u, 0), yAt(u, 0) + 0.035 * Math.sin(Math.PI * s) * Math.sin(Math.PI * bodyU(u)), zf * Math.cos(Math.PI * s)); } }
      for (var t2 = 0; t2 < NT; t2++) for (var i2 = 0; i2 < NU; i2++) { var a = t2 * (NU + 1) + i2, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
      var g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx); g.computeVertexNormals(); return g;
    }
    var faceGeo = faceGeometry(), baseGeo = baseGeometry();
    function sharpen(m) {
      m.onBeforeCompile = function (sh) {
        sh.fragmentShader = sh.fragmentShader
          .replace("texture2D( map, vMapUv )", "texture2D( map, vMapUv, -0.7 )")
          .replace("texture2D( emissiveMap, vEmissiveMapUv )", "texture2D( emissiveMap, vEmissiveMapUv, -0.7 )");
      };
      m.customProgramCacheKey = function () { return "sharp"; };
      return m;
    }
    var matFront = sharpen(new THREE.MeshStandardMaterial({
      map: texFront, alphaMap: texAlpha, alphaTest: 0.5,
      emissiveMap: texFront, emissive: 0xffffff, emissiveIntensity: 0.42,
      roughness: 0.55, metalness: 0, envMapIntensity: 0.38
    }));
    // plain pink back (the real back label is not final, so it is never shown)
    var matBack = new THREE.MeshStandardMaterial({ color: 0xf2789f, emissive: 0xf2789f, emissiveIntensity: 0.35, alphaMap: texAlpha, alphaTest: 0.5, roughness: 0.55, envMapIntensity: 0.38 });
    var matBase = new THREE.MeshStandardMaterial({ color: 0xe2648f, emissive: 0xe2648f, emissiveIntensity: 0.3, roughness: 0.55, envMapIntensity: 0.38 });

    function makePouch() {
      var g = new THREE.Group(), body = new THREE.Group();
      var f = new THREE.Mesh(faceGeo, matFront), b = new THREE.Mesh(faceGeo, matBack);
      b.rotation.y = Math.PI;
      body.add(f, b, new THREE.Mesh(baseGeo, matBase));
      body.position.y = -Ht / 2;              // pivot in the middle of the pouch
      g.add(body);
      scene.add(g);
      return g;
    }

    // ---- gummy square: a soft rounded cube ----
    function roundedCube(size, r, seg) {
      var g = new THREE.BoxGeometry(size, size, size, seg, seg, seg), p = g.attributes.position, v = new THREE.Vector3(), inner = size / 2 - r;
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        var c = new THREE.Vector3(Math.max(-inner, Math.min(inner, v.x)), Math.max(-inner, Math.min(inner, v.y)), Math.max(-inner, Math.min(inner, v.z)));
        var n = v.clone().sub(c); if (n.lengthSq() < 1e-9) continue;
        n.normalize().multiplyScalar(r); c.add(n);
        // a little bulge on each face: soft, not machined
        p.setXYZ(i, c.x, c.y, c.z);
      }
      g.computeVertexNormals();
      return g;
    }
    var cubeGeo = roundedCube(0.3, 0.085, 18);
    var cubeMats = [
      new THREE.MeshPhysicalMaterial({ color: 0xd9234f, emissive: 0x7a0020, emissiveIntensity: 0.25, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.25, envMapIntensity: 0.9, sheen: 0.4, sheenColor: new THREE.Color(0xff8fb0) }),
      new THREE.MeshPhysicalMaterial({ color: 0xe8456f, emissive: 0x8a0a30, emissiveIntensity: 0.2, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.25, envMapIntensity: 0.9, sheen: 0.4, sheenColor: new THREE.Color(0xffa3bf) })
    ];
    function makeCube(k) {
      var m = new THREE.Mesh(cubeGeo, cubeMats[(k || 0) % cubeMats.length]);
      scene.add(m); return m;
    }

    function size(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    // half size of the visible area at distance d from the camera
    function viewAt(d) { var hh = d * Math.tan(camera.fov * Math.PI / 360); return { h: hh, w: hh * camera.aspect }; }

    return {
      THREE: THREE, renderer: renderer, scene: scene, camera: camera,
      makePouch: makePouch, makeCube: makeCube, size: size, viewAt: viewAt,
      POUCH_H: Ht, POUCH_W: W,
      ready: function (cb) { if (pending === 0) cb(); else onReady = cb; },
      render: function () { renderer.render(scene, camera); }
    };
  }

  root.BGPouch = { createWorld: createWorld };
})(window);
