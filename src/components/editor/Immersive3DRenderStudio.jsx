import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Calendar, Compass, Eye, MapPin, Video } from "lucide-react";
import {
  CAMERA_PRESETS,
  LIGHTING_PRESETS,
  MASTERPLAN_ZONES_3D,
  MATERIAL_FINISHES,
  RENDER3D_SCENES,
} from "./render3dPresets";

export { RENDER3D_SCENES, LIGHTING_PRESETS, MATERIAL_FINISHES, CAMERA_PRESETS, MASTERPLAN_ZONES_3D };

function disposeObjectTree(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === "function") {
      obj.geometry.dispose();
    }
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (const mat of mats) {
      if (!mat) continue;
      for (const key of Object.keys(mat)) {
        const val = mat[key];
        if (val && val.isTexture && typeof val.dispose === "function") {
          val.dispose();
        }
      }
      if (typeof mat.dispose === "function") mat.dispose();
    }
  });
}

function sunVectorFromAngles(elevDeg, azimDeg, dist = 120) {
  const phi = THREE.MathUtils.degToRad(Math.max(1, Math.min(89, 90 - elevDeg)));
  const theta = THREE.MathUtils.degToRad(azimDeg);
  return new THREE.Vector3(
    dist * Math.sin(phi) * Math.sin(theta),
    dist * Math.cos(phi),
    dist * Math.sin(phi) * Math.cos(theta),
  );
}

function masterplanHeight(x, z) {
  const radial = Math.hypot(x * 0.82, z * 0.9);
  const valley = Math.pow(Math.max(0, radial - 16) * 0.145, 1.28);
  const undulate = 0.72 * Math.sin(x * 0.08) * Math.cos(z * 0.08);
  return valley + undulate - 0.5;
}

function createSkyDome() {
  const geo = new THREE.SphereGeometry(260, 40, 24);
  const uniforms = {
    uTopColor: { value: new THREE.Color("#4E5F7E") },
    uHorizonColor: { value: new THREE.Color("#F2C08D") },
    uGroundColor: { value: new THREE.Color("#473A30") },
    uSunColor: { value: new THREE.Color("#FFB86C") },
    uSunDir: { value: new THREE.Vector3(0.4, 0.25, -0.8).normalize() },
  };
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uGroundColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, -1.0, 1.0);
        vec3 sky = h >= 0.0
          ? mix(uHorizonColor, uTopColor, pow(h, 0.52))
          : mix(uHorizonColor, uGroundColor, pow(-h, 0.45));
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        float halo = pow(sunDot, 12.0) * 0.45 + pow(sunDot, 160.0) * 0.9;
        gl_FragColor = vec4(sky + uSunColor * halo, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = "dynamic-sky";
  return { mesh, uniforms };
}

function createKhaoYaiTree(x, z, scale = 1, hueShift = 0) {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#4A3628", roughness: 0.92 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.26 * scale, 2.2 * scale, 7), trunkMat);
  trunk.position.y = 1.1 * scale;
  trunk.castShadow = true;
  tree.add(trunk);

  const canopyColor = new THREE.Color("#3D5636").offsetHSL(hueShift, 0.03, (hueShift - 0.01) * 0.15);
  const foliageMat = new THREE.MeshStandardMaterial({ color: canopyColor, roughness: 0.85 });

  const spheres = [
    { x: 0, y: 2.8 * scale, z: 0, r: 1.45 * scale },
    { x: 0.65 * scale, y: 2.35 * scale, z: 0.4 * scale, r: 1.05 * scale },
    { x: -0.6 * scale, y: 2.45 * scale, z: -0.35 * scale, r: 1.1 * scale },
  ];
  for (const s of spheres) {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(s.r, 1), foliageMat);
    crown.position.set(s.x, s.y, s.z);
    crown.castShadow = true;
    crown.receiveShadow = true;
    tree.add(crown);
  }
  tree.position.set(x, 0, z);
  return tree;
}

function createTerrainMesh(width, depth, segs, heightFn, baseHex, ridgeHex) {
  const geo = new THREE.PlaneGeometry(width, depth, segs, segs);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cLow = new THREE.Color(baseHex);
  const cHigh = new THREE.Color(ridgeHex);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = heightFn(x, z);
    pos.setY(i, y);
    const blend = THREE.MathUtils.clamp((y + 1.5) / 14, 0, 1);
    tmp.copy(cLow).lerp(cHigh, blend);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.02,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

function buildEstateVillaScene(finish) {
  const group = new THREE.Group();
  const glowMeshes = [];
  const waterMeshes = [];

  const stoneMat = new THREE.MeshStandardMaterial({ color: finish.stone, roughness: 0.85 });
  const timberMat = new THREE.MeshStandardMaterial({ color: finish.timber, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: finish.roof, roughness: 0.78 });
  const accentMat = new THREE.MeshStandardMaterial({ color: finish.accent, roughness: 0.45, metalness: 0.3 });
  const terraceMat = new THREE.MeshStandardMaterial({ color: finish.terrace, roughness: 0.88 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#2E3B42",
    roughness: 0.12,
    metalness: 0.15,
    clearcoat: 1,
    transparent: true,
    opacity: 0.78,
  });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: "#FFE3B5",
    emissive: new THREE.Color("#FFB55E"),
    emissiveIntensity: 0.9,
    roughness: 0.4,
  });
  glowMeshes.push(warmGlowMat);

  const terrain = createTerrainMesh(
    220,
    220,
    72,
    (x, z) => {
      const r = Math.hypot(x * 0.78, z + 10);
      const ridge = r > 22 ? Math.pow((r - 22) * 0.11, 1.35) * (0.75 + 0.35 * Math.sin(x * 0.08 + z * 0.05)) : 0;
      const backPeak = z < -32 ? Math.sin(x * 0.045) * 4.5 + Math.abs(z + 32) * 0.28 : 0;
      const basin = z > 18 ? -Math.min(1.6, (z - 18) * 0.08) : 0;
      return ridge + backPeak + basin - 0.15;
    },
    "#4B5B3B",
    "#2F422D",
  );
  group.add(terrain);

  const lakeGeo = new THREE.PlaneGeometry(180, 62, 36, 18);
  lakeGeo.rotateX(-Math.PI / 2);
  const lake = new THREE.Mesh(
    lakeGeo,
    new THREE.MeshPhysicalMaterial({ color: "#2D4249", roughness: 0.12, metalness: 0.35, clearcoat: 1 }),
  );
  lake.position.set(0, -1.05, 42);
  lake.receiveShadow = true;
  waterMeshes.push(lake);
  group.add(lake);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(28, 0.9, 19), terraceMat);
  plinth.position.set(0, 0.35, 1);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  const poolFrame = new THREE.Mesh(new THREE.BoxGeometry(14, 0.45, 5.4), stoneMat);
  poolFrame.position.set(2, 0.72, 7.2);
  poolFrame.receiveShadow = true;
  group.add(poolFrame);

  const poolWaterGeo = new THREE.PlaneGeometry(13.2, 4.7, 24, 10);
  poolWaterGeo.rotateX(-Math.PI / 2);
  const poolWater = new THREE.Mesh(
    poolWaterGeo,
    new THREE.MeshPhysicalMaterial({ color: "#3A6470", roughness: 0.08, metalness: 0.25, clearcoat: 1 }),
  );
  poolWater.position.set(2, 0.97, 7.2);
  waterMeshes.push(poolWater);
  group.add(poolWater);

  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(15.5, 4.2, 8.2), stoneMat);
  mainWing.position.set(-1.5, 2.9, -2.5);
  mainWing.castShadow = true;
  mainWing.receiveShadow = true;
  group.add(mainWing);

  const upperWing = new THREE.Mesh(new THREE.BoxGeometry(10.8, 3.3, 7.2), stoneMat);
  upperWing.position.set(-2.4, 6.4, -2.8);
  upperWing.castShadow = true;
  upperWing.receiveShadow = true;
  group.add(upperWing);

  const timberPavilion = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.8, 7.8), timberMat);
  timberPavilion.position.set(8.6, 2.7, -1.4);
  timberPavilion.castShadow = true;
  timberPavilion.receiveShadow = true;
  group.add(timberPavilion);

  const upperRoof = new THREE.Mesh(new THREE.ConeGeometry(8.6, 2.6, 4), roofMat);
  upperRoof.rotation.y = Math.PI / 4;
  upperRoof.scale.set(1.18, 1, 0.92);
  upperRoof.position.set(-2.4, 9.3, -2.8);
  upperRoof.castShadow = true;
  group.add(upperRoof);

  const sideRoof = new THREE.Mesh(new THREE.ConeGeometry(6.4, 2.1, 4), roofMat);
  sideRoof.rotation.y = Math.PI / 4;
  sideRoof.scale.set(1, 1, 1.05);
  sideRoof.position.set(8.6, 5.65, -1.4);
  sideRoof.castShadow = true;
  group.add(sideRoof);

  const eavesTrim = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.25, 9.4), timberMat);
  eavesTrim.position.set(-1.5, 4.95, -2.1);
  eavesTrim.castShadow = true;
  group.add(eavesTrim);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.4, 10.6, 1.4), stoneMat);
  chimney.position.set(-6.9, 5.3, -3.5);
  chimney.castShadow = true;
  group.add(chimney);

  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.1, 0.2), glassMat);
  frontGlass.position.set(-1.5, 2.7, 1.66);
  group.add(frontGlass);

  const interiorLight1 = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.6), warmGlowMat);
  interiorLight1.position.set(-1.5, 2.6, 1.54);
  group.add(interiorLight1);

  const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.3, 0.2), glassMat);
  upperGlass.position.set(-2.4, 6.2, 0.86);
  group.add(upperGlass);

  const interiorLight2 = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.0), warmGlowMat);
  interiorLight2.position.set(-2.4, 6.2, 0.74);
  group.add(interiorLight2);

  for (let i = 0; i < 5; i += 1) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.9, 0.28), timberMat);
    col.position.set(-6.8 + i * 3.1, 2.7, 3.1);
    col.castShadow = true;
    group.add(col);
  }
  const pergolaBeam = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.24, 1.8), timberMat);
  pergolaBeam.position.set(-0.6, 4.68, 2.45);
  pergolaBeam.castShadow = true;
  group.add(pergolaBeam);

  for (let i = 0; i < 6; i += 1) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.55, 8), accentMat);
    bollard.position.set(-4.5 + i * 2.5, 1.05, 10.2);
    group.add(bollard);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), warmGlowMat);
    tip.position.set(-4.5 + i * 2.5, 1.32, 10.2);
    group.add(tip);
  }

  for (const [tx, tz, sc, hs] of [
    [-16, -6, 1.4, -0.02],
    [-19, 3, 1.15, 0.01],
    [-14, 11, 1.25, 0.02],
    [16, -5, 1.5, -0.01],
    [19, 4, 1.2, 0.03],
    [14, 11, 1.1, 0],
    [-8, -16, 1.65, -0.02],
    [6, -15, 1.45, 0.02],
    [24, -14, 1.75, -0.01],
    [-25, -13, 1.6, 0.01],
  ]) {
    group.add(createKhaoYaiTree(tx, tz, sc, hs));
  }

  return { group, glowMeshes, waterMeshes, defaultPos: [28, 15, 32], defaultTarget: [0, 3.5, 0] };
}

function buildInterior360Scene(finish) {
  const group = new THREE.Group();
  const glowMeshes = [];
  const waterMeshes = [];

  const stoneMat = new THREE.MeshStandardMaterial({ color: finish.stone, roughness: 0.85, side: THREE.DoubleSide });
  const timberMat = new THREE.MeshStandardMaterial({ color: finish.timber, roughness: 0.62 });
  const plasterMat = new THREE.MeshStandardMaterial({ color: finish.terrace, roughness: 0.9, side: THREE.DoubleSide });
  const sofaMat = new THREE.MeshStandardMaterial({ color: "#E9E1D4", roughness: 0.92 });
  const rugMat = new THREE.MeshStandardMaterial({ color: "#BCAE9C", roughness: 0.96 });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: "#FFE3B5",
    emissive: new THREE.Color("#FFB55E"),
    emissiveIntensity: 1.35,
  });
  glowMeshes.push(warmGlowMat);

  // Exterior Khao Yai mountains visible through floor-to-ceiling pavilion glazing
  const outdoorValley = createTerrainMesh(
    220,
    220,
    60,
    (x, z) => {
      const dist = Math.hypot(x, z);
      if (dist < 18) return -0.8;
      return Math.pow((dist - 18) * 0.14, 1.3) * (0.8 + 0.3 * Math.sin(x * 0.08 + z * 0.07)) - 0.8;
    },
    "#47593C",
    "#2A3B28",
  );
  group.add(outdoorValley);

  const lake = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 80),
    new THREE.MeshPhysicalMaterial({ color: "#2D4750", roughness: 0.12, metalness: 0.35 }),
  );
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(0, -0.45, -38);
  group.add(lake);

  // Interior Wide-Plank Walnut Flooring
  const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.3, 14), timberMat);
  floor.position.set(0, 0, 0);
  floor.receiveShadow = true;
  group.add(floor);

  // Ceiling + Double-Height Exposed Walnut Trusses
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.3, 14.4), plasterMat);
  ceiling.position.set(0, 7.6, 0);
  group.add(ceiling);
  for (let i = -6; i <= 6; i += 3) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.55, 14.2), timberMat);
    beam.position.set(i, 7.25, 0);
    beam.castShadow = true;
    group.add(beam);
  }

  // Left & Back Limestone Walls + Hearth Fireplace
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 14.2), plasterMat);
  leftWall.position.set(-9, 3.8, 0);
  group.add(leftWall);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(18.2, 7.6, 0.4), stoneMat);
  backWall.position.set(0, 3.8, 7);
  group.add(backWall);

  const hearth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 7.5, 1.2), stoneMat);
  hearth.position.set(-4.2, 3.75, 6.2);
  hearth.castShadow = true;
  group.add(hearth);

  const fireGlow = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.1, 0.5), warmGlowMat);
  fireGlow.position.set(-4.2, 1.0, 5.75);
  group.add(fireGlow);

  // Panoramic Mullion Window Columns (North & East walls open to valley vistas)
  for (let x = -8.8; x <= 8.8; x += 4.4) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.22, 7.6, 0.22), timberMat);
    mullion.position.set(x, 3.8, -7);
    group.add(mullion);
  }
  for (let z = -6.8; z <= 6.8; z += 4.5) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.22, 7.6, 0.22), timberMat);
    mullion.position.set(9, 3.8, z);
    group.add(mullion);
  }

  // Living Room Ensemble (Rug, 2 Sofas, Travertine Coffee Table, Pendant Chandelier)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.06, 6.4), rugMat);
  rug.position.set(0, 0.17, 0);
  rug.receiveShadow = true;
  group.add(rug);

  for (const [sx, sy, sz, rotY] of [
    [0, 0.55, 2.3, 0],
    [-3.1, 0.55, -0.2, Math.PI / 2],
  ]) {
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.65, 1.4), sofaMat);
    sofaBase.position.set(sx, sy, sz);
    sofaBase.rotation.y = rotY;
    sofaBase.castShadow = true;
    sofaBase.receiveShadow = true;
    group.add(sofaBase);
  }

  const table = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 1.5), stoneMat);
  table.position.set(0.2, 0.42, -0.2);
  table.castShadow = true;
  group.add(table);

  // Architectural Ring Chandelier
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.06, 10, 48), timberMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, 5.2, 0);
  group.add(ring);
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), warmGlowMat);
    bulb.position.set(Math.cos(ang) * 1.75, 5.1, Math.sin(ang) * 1.75);
    group.add(bulb);
  }

  return { group, glowMeshes, waterMeshes, defaultPos: [0, 2.6, 3.6], defaultTarget: [0, 2.4, -3.5] };
}

function buildValleyLakeScene(finish) {
  const group = new THREE.Group();
  const glowMeshes = [];
  const waterMeshes = [];

  const stoneMat = new THREE.MeshStandardMaterial({ color: finish.stone, roughness: 0.84 });
  const timberMat = new THREE.MeshStandardMaterial({ color: finish.timber, roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: finish.roof, roughness: 0.78 });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: "#FFE3B5",
    emissive: new THREE.Color("#FFA94D"),
    emissiveIntensity: 1.0,
  });
  glowMeshes.push(warmGlowMat);

  const terrain = createTerrainMesh(
    240,
    240,
    76,
    (x, z) => {
      const dist = Math.hypot(x * 0.7, z + 6);
      const ridge = dist > 28 ? Math.pow((dist - 28) * 0.12, 1.38) : -1.4 + dist * 0.04;
      const modulation = 1 + 0.35 * Math.sin(x * 0.06) * Math.cos(z * 0.05);
      return ridge * modulation;
    },
    "#47593C",
    "#2A3A28",
  );
  group.add(terrain);

  const lakeGeo = new THREE.PlaneGeometry(180, 180, 48, 48);
  lakeGeo.rotateX(-Math.PI / 2);
  const lake = new THREE.Mesh(
    lakeGeo,
    new THREE.MeshPhysicalMaterial({ color: "#2D4750", roughness: 0.09, metalness: 0.38, clearcoat: 1 }),
  );
  lake.position.y = -0.55;
  lake.receiveShadow = true;
  waterMeshes.push(lake);
  group.add(lake);

  const jetty = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.7, 20), stoneMat);
  jetty.position.set(0, 0.15, 2);
  jetty.castShadow = true;
  jetty.receiveShadow = true;
  group.add(jetty);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.45, 9.5), timberMat);
  deck.position.set(0, 0.52, -7.5);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  for (const [cx, cz] of [[-4.4, -11.4], [4.4, -11.4], [-4.4, -3.6], [4.4, -3.6]]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.8, 0.32), timberMat);
    col.position.set(cx, 2.6, cz);
    col.castShadow = true;
    group.add(col);
  }
  const pavRoof = new THREE.Mesh(new THREE.ConeGeometry(7.8, 2.4, 4), roofMat);
  pavRoof.rotation.y = Math.PI / 4;
  pavRoof.position.set(0, 5.7, -7.5);
  pavRoof.castShadow = true;
  group.add(pavRoof);

  for (const [lx, ly, lz] of [[-2.5, 3.9, -7.5], [2.5, 3.9, -7.5], [-2.8, 0.9, 1], [2.8, 0.9, 1], [-2.8, 0.9, 7], [2.8, 0.9, 7]]) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), warmGlowMat);
    orb.position.set(lx, ly, lz);
    group.add(orb);
  }

  for (const [tx, tz, sc] of [[-18, -14, 1.6], [19, -12, 1.5], [-24, 6, 1.3], [22, 8, 1.4], [0, -24, 1.8]]) {
    const tree = createKhaoYaiTree(tx, tz, sc, 0.01);
    tree.position.y = 0.4;
    group.add(tree);
  }

  return { group, glowMeshes, waterMeshes, defaultPos: [-22, 8, 26], defaultTarget: [0, 2.5, -4] };
}

function buildMasterplanScene(finish, selectedZoneKey = "a") {
  const group = new THREE.Group();
  const glowMeshes = [];
  const waterMeshes = [];
  const interactiveMeshes = [];

  const terrain = createTerrainMesh(
    200,
    200,
    84,
    masterplanHeight,
    "#606D52",
    "#33442F",
  );
  group.add(terrain);

  // Central Reflective Water Sanctuary
  const lakeGeo = new THREE.CircleGeometry(14.5, 48);
  lakeGeo.rotateX(-Math.PI / 2);
  const lake = new THREE.Mesh(
    lakeGeo,
    new THREE.MeshPhysicalMaterial({ color: "#32535D", roughness: 0.1, metalness: 0.35, clearcoat: 1 }),
  );
  lake.position.y = 0.06;
  waterMeshes.push(lake);
  group.add(lake);

  // Subtle Topographic Contour Rings
  const contourMat = new THREE.MeshBasicMaterial({ color: "#C4AD8A", transparent: true, opacity: 0.25, side: THREE.DoubleSide });
  for (const r of [20, 26, 32, 38, 44]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.16, 64), contourMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = Math.max(0.25, masterplanHeight(r, 0) * 0.85 + 0.15);
    group.add(ring);
  }

  // Clickable 8 Estate Zones (matching ZONES a..g from estate.js)
  const padMat = new THREE.MeshStandardMaterial({ color: finish.stone, roughness: 0.72 });
  const padSelectedMat = new THREE.MeshStandardMaterial({
    color: "#FFF3DC",
    emissive: new THREE.Color("#C4AD8A"),
    emissiveIntensity: 0.45,
    roughness: 0.5,
  });

  for (const zone of MASTERPLAN_ZONES_3D) {
    const isSel = zone.key === selectedZoneKey;
    const beaconMat = new THREE.MeshStandardMaterial({
      color: isSel ? "#FFFFFF" : "#E8D5B0",
      emissive: new THREE.Color(isSel ? "#FFE0A3" : zone.color),
      emissiveIntensity: isSel ? 1.5 : 0.7,
      roughness: 0.3,
    });
    glowMeshes.push(beaconMat);

    for (let sub = -1; sub <= 1; sub += 1) {
      const a = zone.angle + sub * 0.15;
      const rad = zone.radius + Math.abs(sub) * 2.8;
      const px = Math.cos(a) * rad;
      const pz = Math.sin(a) * rad;
      const py = masterplanHeight(px, pz);

      const pad = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.35, 3.1), isSel ? padSelectedMat : padMat);
      pad.position.set(px, py + 0.35, pz);
      pad.rotation.y = -a;
      pad.castShadow = true;
      pad.receiveShadow = true;
      pad.userData.zoneKey = zone.key;
      interactiveMeshes.push(pad);
      group.add(pad);

      // Architectural clickable beacon sphere above each cluster center
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(sub === 0 ? (isSel ? 0.85 : 0.62) : 0.38, 12, 12),
        beaconMat,
      );
      beacon.position.set(px, py + (sub === 0 ? 2.1 : 1.5), pz);
      beacon.userData.zoneKey = zone.key;
      interactiveMeshes.push(beacon);
      group.add(beacon);
    }
  }

  for (let t = 0; t < 20; t += 1) {
    const ang = (t / 20) * Math.PI * 2;
    const rad = 47 + (t % 3) * 5;
    const tx = Math.cos(ang) * rad;
    const tz = Math.sin(ang) * rad;
    const tree = createKhaoYaiTree(tx, tz, 1.35, (t % 4) * 0.01);
    tree.position.y = masterplanHeight(tx, tz);
    group.add(tree);
  }

  return { group, glowMeshes, waterMeshes, interactiveMeshes, defaultPos: [0, 44, 34], defaultTarget: [0, 1.5, 0] };
}

function buildPhotoDioramaScene(finish, imageUrl) {
  const group = new THREE.Group();
  const glowMeshes = [];
  const waterMeshes = [];

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(70, 48),
    new THREE.MeshStandardMaterial({ color: "#1B1714", roughness: 0.35, metalness: 0.2 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.1;
  floor.receiveShadow = true;
  group.add(floor);

  const screenGeo = new THREE.CylinderGeometry(28, 28, 16, 48, 1, true, Math.PI * 0.66, Math.PI * 0.68);
  screenGeo.scale(-1, 1, 1);
  const screenMat = new THREE.MeshBasicMaterial({ color: "#FFFFFF", side: THREE.FrontSide });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.position.set(0, 8.2, 6);
  group.add(screen);

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");
  loader.load(
    imageUrl || "/assets/creston-iv-exterior.jpg",
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      screenMat.map = tex;
      screenMat.needsUpdate = true;
    },
    undefined,
    () => {
      screenMat.color.set("#4A3B34");
    },
  );

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(28, 0.22, 12, 64, Math.PI * 0.68),
    new THREE.MeshStandardMaterial({ color: finish.accent, roughness: 0.35, metalness: 0.5 }),
  );
  rim.rotation.x = Math.PI / 2;
  rim.rotation.z = -Math.PI * 0.84;
  rim.position.set(0, 0.25, 6);
  group.add(rim);

  const pCount = 260;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i += 1) {
    pPos[i * 3] = (Math.random() - 0.5) * 34;
    pPos[i * 3 + 1] = 0.8 + Math.random() * 14;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 26 - 4;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: "#EBD6B2", size: 0.16, transparent: true, opacity: 0.72 });
  const points = new THREE.Points(pGeo, pMat);
  group.add(points);

  return { group, glowMeshes, waterMeshes, particles: points, defaultPos: [0, 8.5, 22], defaultTarget: [0, 7.5, -14] };
}

/**
 * Stage 1 (Corona / Lumion 360° & Flythrough) + Stage 2 (PlayCanvas / UE5 Interactive Masterplan).
 */
const Immersive3DRenderStudio = forwardRef(function Immersive3DRenderStudio(
  {
    config,
    onConfigChange,
    onSelectZone,
    onBookZone,
    activeSlotImage,
    recordingProgress = 0,
    busyLabel = "",
  },
  ref,
) {
  const containerRef = useRef(null);
  const engineRef = useRef(null);
  const configRef = useRef(config);
  configRef.current = config;

  const [webglError, setWebglError] = useState("");
  const [hoverZoneKey, setHoverZoneKey] = useState("");
  const currentSceneMeta = useMemo(
    () => RENDER3D_SCENES.find((s) => s.id === config.scene) || RENDER3D_SCENES[0],
    [config.scene],
  );
  const activeZoneMeta = useMemo(
    () => MASTERPLAN_ZONES_3D.find((z) => z.key === (config.selectedZoneKey || "a")) || MASTERPLAN_ZONES_3D[0],
    [config.selectedZoneKey],
  );

  // Initialize Three.js WebGLRenderer, Camera, Controls, Sky, Lights & Raycaster
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError("WebGL could not be initialized on this device.");
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 960, container.clientHeight || 540);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2("#F2C08D", configRef.current.fogDensity || 0.008);

    const camera = new THREE.PerspectiveCamera(
      44,
      (container.clientWidth || 960) / (container.clientHeight || 540),
      0.2,
      500,
    );
    const startPreset = CAMERA_PRESETS.find((c) => c.id === configRef.current.cameraPreset) || CAMERA_PRESETS[0];
    camera.position.set(...startPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 0.5;
    controls.maxDistance = 105;
    controls.target.set(...startPreset.target);
    controls.update();

    const sky = createSkyDome();
    scene.add(sky.mesh);

    const hemiLight = new THREE.HemisphereLight("#FFF5E6", "#4A3B34", 0.75);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight("#FFE6C7", 2.4);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 220;
    sunLight.shadow.camera.left = -45;
    sunLight.shadow.camera.right = 45;
    sunLight.shadow.camera.top = 45;
    sunLight.shadow.camera.bottom = -45;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const engine = {
      renderer,
      scene,
      camera,
      controls,
      sky,
      hemiLight,
      sunLight,
      worldGroup: null,
      worldExtras: null,
      camGoalPos: null,
      camGoalTarget: null,
      recordingActive: false,
      recordPath: "orbit",
      recordStartMs: 0,
      recordDurationMs: 6000,
      recordStartPos: new THREE.Vector3(),
      recordStartTarget: new THREE.Vector3(),
      recordOrbitSpeed: 2.1,
    };
    engineRef.current = engine;

    // Interactive PlayCanvas-style Raycaster for 3D Masterplan zones
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const pickZoneFromEvent = (ev) => {
      const interactives = engine.worldExtras?.interactiveMeshes;
      if (!interactives || !interactives.length) return "";
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return "";
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactives, false);
      return hits[0]?.object?.userData?.zoneKey || "";
    };

    const onPointerMove = (ev) => {
      const key = pickZoneFromEvent(ev);
      setHoverZoneKey(key);
    };
    const onPointerDown = (ev) => {
      downPos = { x: ev.clientX, y: ev.clientY };
    };
    const onPointerUp = (ev) => {
      const dist = Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y);
      if (dist > 6) return;
      const key = pickZoneFromEvent(ev);
      if (key) {
        onSelectZone?.(key);
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const ro = new ResizeObserver(() => {
      if (!container || engine.recordingActive) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const cfg = configRef.current;

      const extras = engine.worldExtras;
      if (extras?.waterMeshes) {
        for (const wMesh of extras.waterMeshes) {
          const pos = wMesh.geometry?.attributes?.position;
          if (!pos) continue;
          for (let i = 0; i < pos.count; i += 1) {
            const x = pos.getX(i);
            const z = pos.getZ(i);
            pos.setY(i, Math.sin(x * 0.45 + elapsed * 1.4) * 0.035 + Math.cos(z * 0.55 + elapsed * 1.1) * 0.025);
          }
          pos.needsUpdate = true;
        }
      }
      if (extras?.particles) {
        extras.particles.rotation.y = elapsed * 0.03;
      }

      if (engine.recordingActive) {
        const t = THREE.MathUtils.clamp(
          (Date.now() - engine.recordStartMs) / engine.recordDurationMs,
          0,
          1,
        );
        if (engine.recordPath === "dolly-in") {
          const closerPos = engine.recordStartPos.clone().lerp(engine.recordStartTarget, 0.42);
          camera.position.lerpVectors(engine.recordStartPos, closerPos, t);
          controls.autoRotate = false;
        } else if (engine.recordPath === "horizon-sweep") {
          const offsetAngle = (t - 0.5) * 0.85;
          const rel = engine.recordStartPos.clone().sub(engine.recordStartTarget);
          rel.applyAxisAngle(new THREE.Vector3(0, 1, 0), offsetAngle);
          camera.position.copy(engine.recordStartTarget).add(rel);
          controls.autoRotate = false;
        } else if (engine.recordPath === "interior-pan") {
          const yaw = t * Math.PI * 2;
          controls.target.set(
            camera.position.x + Math.sin(yaw) * 4,
            camera.position.y - 0.1,
            camera.position.z - Math.cos(yaw) * 4,
          );
          controls.autoRotate = false;
        } else {
          controls.autoRotate = true;
          controls.autoRotateSpeed = engine.recordOrbitSpeed;
        }
      } else {
        if (engine.camGoalPos && engine.camGoalTarget) {
          camera.position.lerp(engine.camGoalPos, 0.08);
          controls.target.lerp(engine.camGoalTarget, 0.08);
          if (camera.position.distanceTo(engine.camGoalPos) < 0.08) {
            engine.camGoalPos = null;
            engine.camGoalTarget = null;
          }
        }
        controls.autoRotate = Boolean(cfg.autoOrbit);
        controls.autoRotateSpeed = (cfg.orbitSpeed ?? 0.45) * 1.6;
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      disposeObjectTree(engine.worldGroup);
      disposeObjectTree(sky.mesh);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      engineRef.current = null;
    };
  }, []);

  // Rebuild architectural scene on scene ID, finish, diorama image, or masterplan active zone change
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.worldGroup) {
      engine.scene.remove(engine.worldGroup);
      disposeObjectTree(engine.worldGroup);
    }

    const finish = MATERIAL_FINISHES.find((f) => f.id === config.materialFinish) || MATERIAL_FINISHES[0];
    let built;
    if (config.scene === "interior-360") {
      built = buildInterior360Scene(finish);
    } else if (config.scene === "valley-lake") {
      built = buildValleyLakeScene(finish);
    } else if (config.scene === "masterplan-terrain") {
      built = buildMasterplanScene(finish, config.selectedZoneKey || "a");
    } else if (config.scene === "photo-depth-3d") {
      built = buildPhotoDioramaScene(finish, activeSlotImage);
    } else {
      built = buildEstateVillaScene(finish);
    }

    engine.worldGroup = built.group;
    engine.worldExtras = built;
    engine.scene.add(built.group);
    if (built.defaultPos && built.defaultTarget) {
      engine.camGoalPos = new THREE.Vector3(...built.defaultPos);
      engine.camGoalTarget = new THREE.Vector3(...built.defaultTarget);
    }
  }, [
    config.scene,
    config.materialFinish,
    config.scene === "masterplan-terrain" ? config.selectedZoneKey : "",
    config.scene === "photo-depth-3d" ? activeSlotImage : "",
  ]);

  // Live Lighting, Sky Shader, Fog & Exposure update
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const mood = LIGHTING_PRESETS.find((m) => m.id === config.mood) || LIGHTING_PRESETS[2];
    const sunPos = sunVectorFromAngles(config.sunElevation, config.sunAzimuth, 120);

    engine.sunLight.position.copy(sunPos);
    engine.sunLight.color.set(mood.sunColor);
    engine.sunLight.intensity = mood.sunIntensity * THREE.MathUtils.clamp(0.45 + config.sunElevation / 55, 0.35, 1.3);

    engine.hemiLight.color.set(mood.horizonColor);
    engine.hemiLight.groundColor.set(mood.groundColor);
    engine.hemiLight.intensity = mood.ambientIntensity;

    engine.sky.uniforms.uTopColor.value.set(mood.zenithColor);
    engine.sky.uniforms.uHorizonColor.value.set(mood.horizonColor);
    engine.sky.uniforms.uGroundColor.value.set(mood.groundColor);
    engine.sky.uniforms.uSunColor.value.set(mood.sunColor);
    engine.sky.uniforms.uSunDir.value.copy(sunPos).normalize();

    engine.scene.fog.color.set(mood.horizonColor);
    engine.scene.fog.density = config.fogDensity;
    engine.renderer.toneMappingExposure = config.exposure;

    const duskBoost = config.sunElevation < 28 ? 1.5 - (config.sunElevation / 28) * 1.0 : 0.45;
    if (engine.worldExtras?.glowMeshes) {
      for (const mat of engine.worldExtras.glowMeshes) {
        mat.emissiveIntensity = duskBoost;
      }
    }
  }, [config.mood, config.sunElevation, config.sunAzimuth, config.fogDensity, config.exposure]);

  // Smoothly lerp camera when camera preset changes
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const preset = CAMERA_PRESETS.find((p) => p.id === config.cameraPreset);
    if (!preset) return;
    engine.camGoalPos = new THREE.Vector3(...preset.pos);
    engine.camGoalTarget = new THREE.Vector3(...preset.target);
  }, [config.cameraPreset]);

  useImperativeHandle(ref, () => ({
    flyToZone(zoneKey, lakeSightline = false) {
      const engine = engineRef.current;
      const zone = MASTERPLAN_ZONES_3D.find((z) => z.key === zoneKey);
      if (!engine || !zone) return;
      const px = Math.cos(zone.angle) * zone.radius;
      const pz = Math.sin(zone.angle) * zone.radius;
      const py = masterplanHeight(px, pz);

      if (lakeSightline) {
        // Stand at hillside plot elevation looking inward across the central valley lake
        engine.camGoalPos = new THREE.Vector3(px, py + 3.2, pz);
        engine.camGoalTarget = new THREE.Vector3(0, 1.0, 0);
      } else {
        // Elevated architectural overview of the plot cluster
        engine.camGoalPos = new THREE.Vector3(px * 1.55, py + 15, pz * 1.55);
        engine.camGoalTarget = new THREE.Vector3(px * 0.75, py + 1.2, pz * 0.75);
      }
    },

    async captureStill(width = 2560, height = 1440, mime = "image/jpeg", quality = 0.94) {
      const engine = engineRef.current;
      const container = containerRef.current;
      if (!engine || !container) throw new Error("3D render viewport is not ready yet.");

      const prevW = container.clientWidth || 960;
      const prevH = container.clientHeight || 540;
      const prevDpr = engine.renderer.getPixelRatio();

      engine.renderer.setPixelRatio(1);
      engine.renderer.setSize(width, height, false);
      engine.camera.aspect = width / height;
      engine.camera.updateProjectionMatrix();
      engine.renderer.render(engine.scene, engine.camera);

      const blob = await new Promise((resolve) =>
        engine.renderer.domElement.toBlob((b) => resolve(b), mime, quality),
      );

      engine.renderer.setPixelRatio(prevDpr);
      engine.renderer.setSize(prevW, prevH, false);
      engine.camera.aspect = prevW / prevH;
      engine.camera.updateProjectionMatrix();
      engine.renderer.render(engine.scene, engine.camera);

      if (!blob) throw new Error("Could not encode 3D render frame.");
      const ext = mime === "image/png" ? "png" : "jpg";
      return new File([blob], `creston-3d-${configRef.current.scene}-${Date.now()}.${ext}`, { type: mime });
    },

    async capturePanorama360(width = 4096, height = 2048) {
      const engine = engineRef.current;
      const container = containerRef.current;
      if (!engine || !container) throw new Error("3D render viewport is not ready yet.");

      const cubeRenderTarget = new THREE.WebGLCubeRenderTarget(1024, {
        type: THREE.UnsignedByteType,
        colorSpace: THREE.SRGBColorSpace,
      });
      const cubeCam = new THREE.CubeCamera(0.1, 400, cubeRenderTarget);
      if (configRef.current.scene === "interior-360") {
        cubeCam.position.set(0, 2.5, 0);
      } else {
        cubeCam.position.copy(engine.camera.position);
      }
      cubeCam.update(engine.renderer, engine.scene);

      const eqScene = new THREE.Scene();
      const eqCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const eqGeo = new THREE.PlaneGeometry(2, 2);
      const eqMat = new THREE.ShaderMaterial({
        uniforms: { tCube: { value: cubeRenderTarget.texture } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform samplerCube tCube;
          varying vec2 vUv;
          const float PI = 3.141592653589793;
          void main() {
            float theta = (vUv.x - 0.5) * 2.0 * PI;
            float phi = (vUv.y - 0.5) * PI;
            vec3 dir = vec3(cos(phi) * sin(theta), sin(phi), cos(phi) * cos(theta));
            gl_FragColor = textureCube(tCube, dir);
          }
        `,
      });
      const quad = new THREE.Mesh(eqGeo, eqMat);
      eqScene.add(quad);

      const prevW = container.clientWidth || 960;
      const prevH = container.clientHeight || 540;
      const prevDpr = engine.renderer.getPixelRatio();

      engine.renderer.setPixelRatio(1);
      engine.renderer.setSize(width, height, false);
      engine.renderer.render(eqScene, eqCam);

      const blob = await new Promise((resolve) =>
        engine.renderer.domElement.toBlob((b) => resolve(b), "image/jpeg", 0.94),
      );

      engine.renderer.setPixelRatio(prevDpr);
      engine.renderer.setSize(prevW, prevH, false);
      engine.renderer.render(engine.scene, engine.camera);

      eqGeo.dispose();
      eqMat.dispose();
      cubeRenderTarget.dispose();

      if (!blob) throw new Error("Could not encode 360° panorama.");
      return new File([blob], `creston-360-panorama-${configRef.current.scene}-${Date.now()}.jpg`, {
        type: "image/jpeg",
      });
    },

    async recordFlythrough(durationSeconds = 6, pathType = "orbit", onProgress) {
      const engine = engineRef.current;
      const container = containerRef.current;
      if (!engine || !container) throw new Error("3D render viewport is not ready yet.");
      if (typeof MediaRecorder === "undefined" || !engine.renderer.domElement.captureStream) {
        throw new Error("Video recording is not supported in this browser (try Chrome or Safari 17+).");
      }

      const candidates = [
        "video/webm;codecs=vp9",
        "video/webm;codecs=vp8",
        "video/webm",
        "video/mp4",
      ];
      const supportedMime = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
      const cleanMime = supportedMime.startsWith("video/mp4") ? "video/mp4" : "video/webm";
      const ext = cleanMime === "video/mp4" ? "mp4" : "webm";

      const prevW = container.clientWidth || 960;
      const prevH = container.clientHeight || 540;
      const prevDpr = engine.renderer.getPixelRatio();

      engine.recordPath = pathType || "orbit";
      engine.recordStartMs = Date.now();
      engine.recordDurationMs = durationSeconds * 1000;
      engine.recordStartPos.copy(engine.camera.position);
      engine.recordStartTarget.copy(engine.controls.target);
      engine.recordOrbitSpeed = 2.1;
      engine.recordingActive = true;

      engine.renderer.setPixelRatio(1);
      engine.renderer.setSize(1280, 720, false);
      engine.camera.aspect = 16 / 9;
      engine.camera.updateProjectionMatrix();

      const stream = engine.renderer.domElement.captureStream(30);
      const recorder = new MediaRecorder(
        stream,
        supportedMime ? { mimeType: supportedMime, videoBitsPerSecond: 6_000_000 } : { videoBitsPerSecond: 6_000_000 },
      );

      const chunks = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const startMs = Date.now();
      const totalMs = durationSeconds * 1000;
      const timer = window.setInterval(() => {
        const pct = Math.min(100, Math.round(((Date.now() - startMs) / totalMs) * 100));
        onProgress?.(pct);
      }, 150);

      const filePromise = new Promise((resolve, reject) => {
        recorder.onstop = () => {
          window.clearInterval(timer);
          onProgress?.(0);
          engine.recordingActive = false;
          engine.renderer.setPixelRatio(prevDpr);
          engine.renderer.setSize(prevW, prevH, false);
          engine.camera.aspect = prevW / prevH;
          engine.camera.updateProjectionMatrix();
          stream.getTracks().forEach((t) => t.stop());

          const blob = new Blob(chunks, { type: cleanMime });
          if (!blob.size) {
            reject(new Error("Recorded 3D video was empty."));
            return;
          }
          resolve(new File([blob], `creston-3d-${pathType}-${configRef.current.scene}-${Date.now()}.${ext}`, { type: cleanMime }));
        };
        recorder.onerror = () => {
          window.clearInterval(timer);
          onProgress?.(0);
          engine.recordingActive = false;
          reject(new Error("3D flythrough recording failed."));
        };
      });

      recorder.start(250);
      window.setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, totalMs);

      return filePromise;
    },
  }));

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#141214] p-6 text-center text-[#F7F2EA]">
        <p className="font-editorial-sans text-[13px]">{webglError}</p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#141214]" data-testid="render3d-viewport">
      <div
        ref={containerRef}
        className={`h-full w-full ${hoverZoneKey ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`}
      />

      {/* Top-Left HUD Badge */}
      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded bg-[#161518]/80 px-3 py-1.5 text-[#F7F2EA] backdrop-blur">
        <Compass className="h-3.5 w-3.5 text-[#C4AD8A]" />
        <div>
          <p className="font-editorial-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C4AD8A]">
            3D Render Studio · {currentSceneMeta.label}
          </p>
          <p className="text-[10px] text-[#A49386]">
            {config.scene === "masterplan-terrain"
              ? "Click any illuminated hillside plot · Drag to orbit · Scroll to zoom"
              : "Drag to orbit 360° · Scroll to zoom · Right-drag to pan"}
          </p>
        </div>
      </div>

      {/* Stage 2 Floating PlayCanvas-style Interactive Zone Card (visible on masterplan-terrain) */}
      {config.scene === "masterplan-terrain" && (
        <div
          className="absolute right-3 top-3 z-10 w-[248px] rounded border border-[#C4AD8A]/45 bg-[#161518]/90 p-3 text-[#F7F2EA] shadow-2xl backdrop-blur"
          data-testid="render3d-zone-hud"
        >
          <div className="flex items-center justify-between text-[9.5px] uppercase tracking-[0.14em] text-[#C4AD8A]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              Interactive Hillside Map
            </span>
            <span>{activeZoneMeta.range}</span>
          </div>
          <p className="mt-1 font-display text-[20px] leading-tight text-white">{activeZoneMeta.label}</p>
          <p className="mt-0.5 text-[10.5px] text-[#E5DDD2]">{activeZoneMeta.sightline}</p>

          {/* Contour Tier Progress Bar */}
          <div className="mt-2">
            <div className="flex justify-between text-[9.5px] text-[#A49386]">
              <span>Elevation Tier</span>
              <span className="text-[#F7F2EA]">{activeZoneMeta.contourTier}</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-[#C4AD8A] transition-all duration-300"
                style={{ width: `${activeZoneMeta.elevationPct}%` }}
              />
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onBookZone?.(activeZoneMeta, true)}
              className="inline-flex items-center justify-center gap-1 border border-[#C4AD8A]/60 bg-[#2B2521] px-2 py-1 text-[9.5px] uppercase tracking-[0.08em] text-[#F7F2EA] hover:bg-[#3B322C]"
            >
              <Eye className="h-3 w-3 text-[#C4AD8A]" />
              <span>Lake View</span>
            </button>
            <button
              type="button"
              onClick={() => onBookZone?.(activeZoneMeta, false)}
              className="inline-flex items-center justify-center gap-1 bg-[#C4AD8A] px-2 py-1 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#161518] hover:bg-[#D5C2A3]"
            >
              <Calendar className="h-3 w-3" />
              <span>Book Zone →</span>
            </button>
          </div>
        </div>
      )}

      {/* Top-Right Recording / Busy Pill */}
      {(recordingProgress > 0 || busyLabel) && (
        <div className="pointer-events-none absolute right-3 top-3 z-20 flex items-center gap-2 rounded border border-[#C4AD8A]/60 bg-[#161518]/95 px-3 py-1.5 font-mono text-[11px] text-[#F7F2EA] backdrop-blur">
          <Video className="h-3.5 w-3.5 animate-pulse text-red-400" />
          <span>{recordingProgress > 0 ? `Recording Flythrough ${recordingProgress}%` : busyLabel}</span>
        </div>
      )}

      {/* Bottom Camera Preset Bar */}
      <div className="absolute inset-x-0 bottom-3 flex justify-center px-3">
        <div className="flex flex-wrap items-center justify-center gap-1 rounded border border-white/15 bg-[#161518]/85 p-1 backdrop-blur">
          {CAMERA_PRESETS.map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => onConfigChange((prev) => ({ ...prev, cameraPreset: cam.id }))}
              className={`rounded px-2.5 py-1 font-editorial-sans text-[10px] uppercase tracking-[0.08em] transition-colors ${
                config.cameraPreset === cam.id
                  ? "bg-[#C4AD8A] font-semibold text-[#161518]"
                  : "text-[#E5DDD2] hover:bg-white/10"
              }`}
            >
              {cam.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

export default Immersive3DRenderStudio;
