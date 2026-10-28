// Real-time 3D concept scene for the Experiences page, ported from the v7.1 reference package.
// It is a generic illustrative interior built from simple shapes. It is NOT modelled from any
// residence's drawings, so every caller must show it behind the concept disclosure.
// three.js is bundled (pinned in package.json) and loaded only when a visitor opens the scene.

export const VIEWS = {
  living: { p: [0, 1.65, 2.4], yaw: 0, pitch: -0.03 },
  dining: { p: [-4.6, 1.65, -1.2], yaw: 1.1, pitch: -0.03 },
  kitchen: { p: [-6.45, 1.65, -4.6], yaw: 0.72, pitch: -0.02 },
  bedroom: { p: [6.3, 1.65, -5.0], yaw: -2.2, pitch: -0.02 },
  bathroom: { p: [5.95, 1.58, -5.55], yaw: 2.7, pitch: -0.035 },
  terrace: { p: [0, 1.7, 8.1], yaw: Math.PI, pitch: -0.02 },
  pool: { p: [-4.15, 1.55, 11.0], yaw: 0.12, pitch: -0.03 },
  garden: { p: [4.8, 1.6, 11.5], yaw: -0.28, pitch: -0.035 },
};

const FOV = 63;

export async function mountConceptScene(canvas, stage, { onView } = {}) {
  const THREE = await import("three");
  let yaw = 0;
  let pitch = -0.03;
  let fov = FOV;
  let drag = null;
  let pinch = 0;
  let frame = 0;
  let disposed = false;
  const hotspots = [];
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xcfd7d0);
  scene.fog = new THREE.Fog(0xcfd7d0, 22, 55);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.08, 100);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const mat = (c, r = 0.75, m = 0.05) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const add = (o, pos, rot = [0, 0, 0]) => {
    o.position.set(...pos);
    o.rotation.set(...rot);
    o.castShadow = o.receiveShadow = true;
    scene.add(o);
    return o;
  };
  const box = (size, pos, material, rot) => add(new THREE.Mesh(new THREE.BoxGeometry(...size), material), pos, rot);
  const cylinder = (r, h, pos, material) => add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32), material), pos);
  const point = (pos, color, intensity, dist) => {
    const l = new THREE.PointLight(color, intensity, dist, 2);
    l.position.set(...pos);
    scene.add(l);
  };

  // Lighting
  scene.add(new THREE.HemisphereLight(0xf5ecd9, 0x51614d, 2.2));
  const sun = new THREE.DirectionalLight(0xfff1ce, 4.2);
  sun.position.set(-7, 11, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 18, bottom: -18 });
  scene.add(sun);

  const ivory = mat(0xeee6d8, 0.92);
  const plaster = mat(0xf5efe5, 0.96);
  const stone = mat(0x8f8575, 1);
  const walnut = mat(0x6b4c34, 0.72);
  const dark = mat(0x282725, 0.48, 0.35);
  const olive = mat(0x59614a, 0.9);
  const linen = mat(0xe6ded0, 0.96);
  const taupe = mat(0xa89b89, 0.95);
  const brass = mat(0xb89a67, 0.35, 0.72);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xc8d8db, roughness: 0.06, transmission: 0.7, transparent: true, opacity: 0.34 });

  // Room shell
  box([18, 0.22, 14], [0, -0.12, 0], mat(0xb9a78f, 0.88));
  box([7, 0.03, 4.8], [0.3, 0.02, 1.1], mat(0x9e927e, 1));
  box([18, 6.5, 0.28], [0, 3.15, -6.6], plaster);
  box([0.28, 6.5, 13], [-9, 3.15, 0], plaster);
  box([0.28, 6.5, 13], [9, 3.15, 0], plaster);
  box([18, 0.22, 14], [0, 6.42, 0], ivory);
  for (let z = -5.6; z <= 5.6; z += 2.7) box([18, 0.34, 0.34], [0, 6.12, z], walnut);

  // Fireplace
  box([4.1, 4.8, 0.75], [0, 2.4, -6.05], stone);
  box([2.2, 1.45, 0.82], [0, 1.35, -5.64], dark);
  box([4.7, 0.28, 1.05], [0, 3.25, -5.85], walnut);
  point([0, 1.35, -5.1], 0xff9b52, 3.2, 7);
  const flameMat = new THREE.MeshStandardMaterial({ color: 0xff8b35, emissive: 0xff5218, emissiveIntensity: 2 });
  for (let i = -2; i <= 2; i++) add(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.65, 10), flameMat), [i * 0.34, 1.02, -5.12]);

  // Window wall
  for (const x of [-6, -3, 0, 3, 6]) box([0.13, 5.4, 0.13], [x, 3.05, 6.35], dark);
  box([17.5, 0.13, 0.13], [0, 5.72, 6.35], dark);
  box([17.5, 0.13, 0.13], [0, 0.36, 6.35], dark);
  add(new THREE.Mesh(new THREE.PlaneGeometry(17.4, 5.25), glass), [0, 3.05, 6.42]).castShadow = false;

  // Terrace, water, ground and hills
  box([18, 0.18, 5], [0, -0.03, 8.8], mat(0xcfc5b6, 0.9));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(34, 20), new THREE.MeshStandardMaterial({ color: 0x688d91, roughness: 0.22, metalness: 0.1, transparent: true, opacity: 0.92 }));
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.3, 20);
  scene.add(water);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), mat(0x53634a, 1));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.36, 25);
  scene.add(ground);
  const hills = (points, z, color) => {
    const sh = new THREE.Shape();
    sh.moveTo(-28, 0);
    points.forEach(([x, y]) => sh.lineTo(x, y));
    sh.lineTo(28, 0);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(color, 1));
    m.position.set(0, 0, z);
    scene.add(m);
  };
  hills([[-22, 4], [-16, 1.8], [-9, 6.5], [-2, 2.2], [5, 5.4], [11, 2], [18, 6]], 35, 0x516557);
  hills([[-20, 2.6], [-12, 4.1], [-5, 1.2], [3, 3.8], [12, 1.4], [20, 3.6]], 29, 0x6f8069);

  // Pool court and garden walk
  box([10.2, 0.16, 6.4], [-4.0, -0.03, 11.45], mat(0xd7cbb9, 0.9));
  box([7.7, 0.34, 3.55], [-4.0, -0.18, 11.55], mat(0x557a7f, 0.34, 0.18));
  box([7.45, 0.08, 3.3], [-4.0, 0.02, 11.55], new THREE.MeshPhysicalMaterial({ color: 0x6f9aa0, roughness: 0.08, metalness: 0.05, transmission: 0.38, transparent: true, opacity: 0.82 }));
  box([3.2, 0.11, 9.2], [4.8, -0.02, 11.2], mat(0xb9ac96, 0.96));
  for (const z of [9.4, 12.0]) {
    box([1.9, 0.18, 0.76], [-8.0, 0.18, z], linen, [0, 0.08, 0]);
    box([1.65, 0.12, 0.56], [-8.0, 0.04, z], dark, [0, 0.08, 0]);
  }

  // Living group
  box([5.4, 0.55, 2.1], [1.3, 0.52, 1.45], linen);
  box([5.4, 0.85, 0.48], [1.3, 1.0, 0.65], linen);
  box([0.48, 1.05, 2.1], [-1.62, 0.85, 1.45], linen);
  box([0.48, 1.05, 2.1], [4.22, 0.85, 1.45], linen);
  for (const x of [-0.6, 1.1, 2.8]) box([1.15, 0.6, 0.3], [x, 1.1, 0.95], x === 1.1 ? olive : taupe);
  box([3.4, 0.22, 1.8], [0.6, 0.56, -0.9], walnut);
  for (const x of [-0.85, 2.05]) for (const z of [-1.55, -0.25]) box([0.16, 0.52, 0.16], [x, 0.29, z], dark);
  for (const [x, z, rot] of [[-2.7, -0.5, -0.35], [-3.9, 1.1, 0.55]]) {
    box([1.35, 0.42, 1.35], [x, 0.52, z], olive, [0, rot, 0]);
    box([1.35, 1.1, 0.3], [x, 0.98, z - 0.52 * Math.cos(rot)], olive, [0, rot, 0]);
  }

  // Dining
  box([4.4, 0.18, 2.25], [-4.5, 0.86, -3.35], walnut);
  for (const x of [-6, -3]) for (const z of [-4.1, -2.6]) box([0.16, 1.6, 0.16], [x, 0.42, z], dark);
  for (const x of [-6.2, -4.7, -3.2]) {
    box([0.78, 0.34, 0.78], [x, 0.47, -2.05], taupe);
    box([0.78, 0.95, 0.22], [x, 0.96, -1.72], taupe);
    box([0.78, 0.34, 0.78], [x, 0.47, -4.65], taupe);
    box([0.78, 0.95, 0.22], [x, 0.96, -4.98], taupe);
  }

  // Kitchen
  box([4.8, 0.9, 1.8], [-6.2, 0.58, -5.0], mat(0xd9cbb8, 0.78));
  box([5.0, 0.12, 2.0], [-6.2, 1.08, -5.0], mat(0xb9ae9d, 0.62, 0.08));
  for (const x of [-8.0, -6.2, -4.4]) {
    box([0.72, 0.22, 0.72], [x, 0.63, -3.82], taupe);
    box([0.12, 0.9, 0.12], [x, 0.31, -3.82], dark);
  }
  box([6.2, 2.5, 0.55], [-5.9, 1.25, -6.12], walnut);
  box([5.8, 1.35, 0.08], [-5.9, 3.18, -6.43], mat(0xd6cfc3, 0.8));
  box([2.2, 1.45, 0.5], [-7.6, 4.35, -6.12], walnut);
  box([2.2, 1.45, 0.5], [-4.2, 4.35, -6.12], walnut);
  box([1.5, 1.25, 0.72], [-5.9, 4.2, -6.0], dark);
  point([-6.2, 4.8, -4.8], 0xffd29a, 1.8, 8);

  // Bedroom
  box([4.8, 0.38, 4.1], [6.0, 0.32, -1.5], walnut);
  box([4.6, 0.58, 3.9], [6.0, 0.78, -1.5], linen);
  box([4.8, 2.0, 0.35], [6.0, 1.78, -3.35], taupe);
  for (const x of [4.8, 7.2]) box([1.25, 0.42, 0.72], [x, 1.15, -2.85], linen, [0, 0, 0.08 * (x < 6 ? -1 : 1)]);
  box([3.0, 0.48, 1.0], [6.0, 0.52, 0.9], olive);
  box([0.85, 0.72, 0.85], [3.35, 0.42, -2.75], walnut);
  box([0.85, 0.72, 0.85], [8.65, 0.42, -2.75], walnut);
  point([6.0, 4.7, -1.6], 0xffd29a, 1.35, 7);

  // Bathroom
  box([0.12, 2.8, 4.0], [3.45, 1.55, -4.95], glass);
  box([5.15, 0.08, 3.0], [6.15, 0.03, -5.15], mat(0xcfc4b5, 0.72));
  const tub = add(new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.22, 0.78, 48), mat(0xe9e2d8, 0.48, 0.03)), [4.75, 0.42, -5.2]);
  tub.scale.set(1.45, 1, 0.78);
  box([2.65, 0.82, 0.68], [7.35, 0.5, -5.9], walnut);
  box([2.82, 0.11, 0.78], [7.35, 0.96, -5.9], mat(0xded4c7, 0.52, 0.06));
  box([2.5, 1.55, 0.08], [7.35, 2.05, -6.38], glass);
  cylinder(0.38, 0.13, [6.75, 1.08, -5.88], linen);
  cylinder(0.38, 0.13, [7.95, 1.08, -5.88], linen);
  box([1.65, 2.65, 0.08], [4.45, 1.45, -6.18], glass);
  box([0.08, 2.65, 1.4], [3.65, 1.45, -5.55], glass);
  point([6.35, 4.25, -5.15], 0xffd7a2, 1.2, 6);

  // Chandelier
  const ring = add(new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.055, 14, 64), dark), [0.3, 4.95, -0.5], [Math.PI / 2, 0, 0]);
  ring.castShadow = false;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    cylinder(0.055, 0.42, [0.3 + Math.cos(a) * 1.75, 4.75, -0.5 + Math.sin(a) * 1.75], brass);
  }
  point([0.3, 5.2, -0.5], 0xffd49a, 2.6, 11);

  // Planting (fixed offsets, so the scene is the same on every visit)
  const leafGeo = new THREE.SphereGeometry(0.33, 12, 8);
  const plant = (x, z, s = 1) => {
    cylinder(0.38 * s, 0.55 * s, [x, 0.27 * s, z], mat(0x6f6555, 1));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const leaf = add(new THREE.Mesh(leafGeo, olive), [x + Math.cos(a) * 0.22 * s, 0.85 * s + (i % 3) * 0.28 * s, z + Math.sin(a) * 0.22 * s]);
      leaf.scale.set(0.5 * s, 1.4 * s, 0.55 * s);
    }
  };
  [[-7.4, -5.3, 1.2], [7.2, -5.2, 1.1], [-7.3, 4.9, 0.9], [7.4, 4.9, 0.9], [-8.3, 8.9, 1.05], [-8.35, 14.2, 1.15], [1.15, 14.25, 1.05], [3.55, 8.8, 0.95], [6.1, 9.4, 1.15], [6.4, 13.4, 1.2]].forEach((p) => plant(...p));
  for (const x of [2.4, 4.8, 7.1]) box([1.45, 0.9, 1.0], [x, 0.4, 14.8], olive);

  // Hotspots: click to move to a viewpoint
  const hotMat = new THREE.MeshStandardMaterial({ color: 0xc4ad8a, emissive: 0x6f5429, emissiveIntensity: 1.8, metalness: 0.65, roughness: 0.28 });
  const hotGeo = new THREE.SphereGeometry(0.24, 28, 20);
  for (const [target, pos] of [
    ["dining", [-3.7, 1.35, -2.25]],
    ["kitchen", [-5.7, 1.35, -4.2]],
    ["bedroom", [5.8, 1.35, -2.2]],
    ["bathroom", [5.1, 1.35, -5.2]],
    ["terrace", [0, 1.35, 5.45]],
    ["pool", [-4.0, 1.25, 9.1]],
    ["garden", [4.8, 1.25, 9.3]],
    ["living", [1.7, 1.35, 0.6]],
  ]) {
    const h = new THREE.Mesh(hotGeo, hotMat);
    h.position.set(...pos);
    h.userData.target = target;
    scene.add(h);
    hotspots.push(h);
  }

  // Camera control
  const look = () => {
    pitch = Math.max(-1.32, Math.min(1.32, pitch));
    camera.fov = fov;
    camera.updateProjectionMatrix();
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    camera.lookAt(camera.position.clone().add(dir));
  };
  const resize = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const goto = (id, instant = false) => {
    const v = VIEWS[id] || VIEWS.living;
    onView?.(id);
    if (instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      camera.position.set(...v.p);
      yaw = v.yaw;
      pitch = v.pitch;
      look();
      return;
    }
    const from = camera.position.clone();
    const to = new THREE.Vector3(...v.p);
    const sy = yaw;
    const sp = pitch;
    const dy = Math.atan2(Math.sin(v.yaw - sy), Math.cos(v.yaw - sy));
    const start = performance.now();
    const step = (t) => {
      if (disposed) return;
      let k = Math.min(1, (t - start) / 850);
      k = 1 - Math.pow(1 - k, 3);
      camera.position.lerpVectors(from, to, k);
      yaw = sy + dy * k;
      pitch = sp + (v.pitch - sp) * k;
      look();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const reset = () => {
    fov = FOV;
    goto("living");
  };
  const hit = (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(hotspots.filter((h) => h.visible), false)[0]?.object;
  };
  const onDown = (e) => {
    drag = { x: e.clientX, y: e.clientY, yaw, pitch };
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (drag) {
      yaw = drag.yaw - (e.clientX - drag.x) * 0.0047;
      pitch = drag.pitch + (e.clientY - drag.y) * 0.0038;
      look();
    } else {
      canvas.style.cursor = hit(e) ? "pointer" : "grab";
    }
  };
  const onUp = (e) => {
    const moved = drag ? Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) : 99;
    drag = null;
    if (moved < 8) {
      const h = hit(e);
      if (h) goto(h.userData.target);
    }
  };
  const zoom = (d) => {
    fov = Math.max(38, Math.min(82, fov + d));
    look();
  };
  // Wheel zoom only with Ctrl/⌘ held, so the page keeps scrolling normally.
  const onWheel = (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    zoom(e.deltaY * 0.025);
  };
  const onTouchStart = (e) => {
    if (e.touches.length === 2) pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  };
  const onTouchMove = (e) => {
    if (e.touches.length !== 2 || !pinch) return;
    e.preventDefault();
    const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    zoom((pinch - d) * 0.05);
    pinch = d;
  };
  const onKey = (e) => {
    const keys = { ArrowLeft: () => (yaw -= 0.12), ArrowRight: () => (yaw += 0.12), ArrowUp: () => (pitch += 0.08), ArrowDown: () => (pitch -= 0.08) };
    if (keys[e.key]) {
      e.preventDefault();
      keys[e.key]();
      look();
    } else if (e.key === "+" || e.key === "=") zoom(-4);
    else if (e.key === "-") zoom(4);
    else if (e.key === "0") reset();
  };

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("touchstart", onTouchStart, { passive: true });
  canvas.addEventListener("touchmove", onTouchMove, { passive: false });
  stage.addEventListener("keydown", onKey);
  const observer = new ResizeObserver(resize);
  observer.observe(stage);

  resize();
  goto("living", true);
  // Render only while the scene is on screen and the tab is visible.
  let visible = true;
  const loop = () => {
    frame = 0;
    if (!visible || document.hidden || disposed) return;
    frame = requestAnimationFrame(loop);
    const t = performance.now() * 0.001;
    hotspots.forEach((h, i) => {
      h.position.y = 1.3 + Math.sin(t * 2 + i) * 0.05;
      // A marker right beside the camera would fill the view; hide it there.
      h.visible = h.position.distanceTo(camera.position) > 2.2;
    });
    renderer.render(scene, camera);
  };
  const resume = () => {
    if (!frame) loop();
  };
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  });
  seen.observe(stage);
  document.addEventListener("visibilitychange", resume);
  loop();

  return {
    goto,
    reset,
    zoom,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", resume);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      stage.removeEventListener("keydown", onKey);
      scene.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) [].concat(o.material).forEach((m) => m.dispose());
      });
      renderer.dispose();
    },
  };
}
