import fs from 'fs';
import path from 'path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// Polyfill FileReader for Node.js so GLTFExporter binary mode works cleanly
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        if (typeof this.onloadend === 'function') this.onloadend();
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        const b64 = Buffer.from(buf).toString('base64');
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
        if (typeof this.onloadend === 'function') this.onloadend();
      });
    }
  };
}

/**
 * Generates TCH_EGRET_01.glb — Sculptural 3D Great Egret (Ardea alba)
 * Materials: Natural Ivory White matte PBR feathers (9 CI Neutrals)
 * Animation Clips: Idle, Takeoff, Flight, Glide, Landing
 */
function buildWhiteEgretScene() {
  const root = new THREE.Group();
  root.name = 'TCH_EGRET_01';

  // Matte PBR Materials (Strictly 9 Corporate Architectural Neutrals)
  const featherPrimaryMat = new THREE.MeshStandardMaterial({
    name: 'Mat_Egret_Ivory_Primary',
    color: new THREE.Color('#F7F2EA'),
    roughness: 0.78,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const featherSecondaryMat = new THREE.MeshStandardMaterial({
    name: 'Mat_Egret_Warm_Ivory',
    color: new THREE.Color('#EFE7DC'),
    roughness: 0.84,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const featherTipMat = new THREE.MeshStandardMaterial({
    name: 'Mat_Egret_Limestone_Tip',
    color: new THREE.Color('#D8D0C5'),
    roughness: 0.86,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const beakMat = new THREE.MeshStandardMaterial({
    name: 'Mat_Egret_Beak_Champagne',
    color: new THREE.Color('#C4AD8A'),
    roughness: 0.45,
    metalness: 0.08,
  });

  const legMat = new THREE.MeshStandardMaterial({
    name: 'Mat_Egret_Legs_Walnut',
    color: new THREE.Color('#4A3B34'),
    roughness: 0.65,
    metalness: 0.05,
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    name: 'Mat_Egret_Eye_DarkWalnut',
    color: new THREE.Color('#4A3B34'),
    roughness: 0.2,
    metalness: 0.1,
  });

  // Body Core (Sleek sculpted fuselage along -Z forward)
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'BodyRoot';
  root.add(bodyGroup);

  const torsoGeo = new THREE.SphereGeometry(0.22, 28, 20);
  torsoGeo.scale(0.88, 0.72, 2.35);
  const torso = new THREE.Mesh(torsoGeo, featherPrimaryMat);
  torso.name = 'Torso';
  bodyGroup.add(torso);

  // Subtle sculpted breast keel
  const chestGeo = new THREE.SphereGeometry(0.17, 22, 16);
  chestGeo.scale(0.85, 0.78, 1.55);
  const chest = new THREE.Mesh(chestGeo, featherPrimaryMat);
  chest.position.set(0, -0.03, -0.22);
  bodyGroup.add(chest);

  // Graceful S-Curved Egret Neck (Tube along CatmullRomCurve3)
  const neckGroup = new THREE.Group();
  neckGroup.name = 'NeckGroup';
  neckGroup.position.set(0, 0.04, -0.44);
  bodyGroup.add(neckGroup);

  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.0, 0.0),
    new THREE.Vector3(0, 0.08, -0.18),
    new THREE.Vector3(0, 0.16, -0.34),
    new THREE.Vector3(0, 0.14, -0.52),
  ]);
  const neckGeo = new THREE.TubeGeometry(neckCurve, 24, 0.058, 14, false);
  const neckMesh = new THREE.Mesh(neckGeo, featherPrimaryMat);
  neckMesh.name = 'Neck';
  neckGroup.add(neckMesh);

  // Head + Slender Tapered Beak + Eyes
  const headGroup = new THREE.Group();
  headGroup.name = 'HeadGroup';
  headGroup.position.set(0, 0.14, -0.54);
  neckGroup.add(headGroup);

  const headGeo = new THREE.SphereGeometry(0.085, 20, 16);
  headGeo.scale(0.85, 0.82, 1.38);
  const headMesh = new THREE.Mesh(headGeo, featherPrimaryMat);
  headGroup.add(headMesh);

  // Subtle trailing head plume (nuptial crest)
  const crestGeo = new THREE.ConeGeometry(0.022, 0.24, 10);
  crestGeo.rotateX(Math.PI * 0.56);
  const crest = new THREE.Mesh(crestGeo, featherSecondaryMat);
  crest.position.set(0, 0.045, 0.12);
  headGroup.add(crest);

  const beakGeo = new THREE.ConeGeometry(0.028, 0.34, 12);
  beakGeo.rotateX(-Math.PI / 2);
  const beak = new THREE.Mesh(beakGeo, beakMat);
  beak.position.set(0, -0.005, -0.25);
  headGroup.add(beak);

  const eyeGeo = new THREE.SphereGeometry(0.015, 10, 10);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.062, 0.015, -0.05);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.062, 0.015, -0.05);
  headGroup.add(leftEye, rightEye);

  // Sculpted Tail Fan (Layered ivory plumes)
  const tailGroup = new THREE.Group();
  tailGroup.name = 'TailGroup';
  tailGroup.position.set(0, 0.01, 0.46);
  bodyGroup.add(tailGroup);

  for (let i = -3; i <= 3; i++) {
    const fGeo = new THREE.BoxGeometry(0.055, 0.012, 0.42 - Math.abs(i) * 0.035);
    const fMesh = new THREE.Mesh(fGeo, i % 2 === 0 ? featherPrimaryMat : featherSecondaryMat);
    fMesh.position.set(i * 0.032, -Math.abs(i) * 0.004, 0.18);
    fMesh.rotation.y = i * 0.085;
    tailGroup.add(fMesh);
  }

  // Slender Trailing Legs (Signature Great Egret flight silhouette)
  const legsGroup = new THREE.Group();
  legsGroup.name = 'LegsGroup';
  legsGroup.position.set(0, -0.08, 0.36);
  bodyGroup.add(legsGroup);

  for (const side of [-1, 1]) {
    const legGeo = new THREE.CylinderGeometry(0.011, 0.008, 0.92, 8);
    legGeo.rotateX(Math.PI / 2);
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(side * 0.055, -0.01, 0.46);
    leg.rotation.y = side * 0.03;
    legsGroup.add(leg);

    // Delicate trailing toes
    for (let t = -1; t <= 1; t++) {
      const toeGeo = new THREE.CylinderGeometry(0.006, 0.003, 0.14, 6);
      toeGeo.rotateX(Math.PI / 2);
      const toe = new THREE.Mesh(toeGeo, legMat);
      toe.position.set(side * 0.072 + t * 0.016, -0.012, 0.96);
      toe.rotation.y = t * 0.18;
      legsGroup.add(toe);
    }
  }

  // Helper to build an articulated broad sculpted Egret Wing (Inner + Outer + Layered Primary Feathers)
  function buildWing(side) {
    const sign = side === 'Left' ? -1 : 1;
    const innerWing = new THREE.Group();
    innerWing.name = `${side}WingInner`;
    innerWing.position.set(sign * 0.15, 0.05, -0.06);

    // Cambered inner wing airfoil shape
    const innerShape = new THREE.Shape();
    innerShape.moveTo(0, 0.22);
    innerShape.bezierCurveTo(sign * 0.32, 0.25, sign * 0.65, 0.20, sign * 0.92, 0.08);
    innerShape.bezierCurveTo(sign * 0.78, -0.18, sign * 0.42, -0.26, 0, -0.24);
    innerShape.closePath();

    const innerExtrude = new THREE.ExtrudeGeometry(innerShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.012,
    });
    innerExtrude.rotateX(-Math.PI / 2);
    const innerMesh = new THREE.Mesh(innerExtrude, featherPrimaryMat);
    innerMesh.position.y = -0.018;
    innerWing.add(innerMesh);

    // Secondary feather layer on inner wing
    for (let i = 0; i < 6; i++) {
      const sGeo = new THREE.BoxGeometry(0.14, 0.012, 0.34);
      const sMesh = new THREE.Mesh(sGeo, featherSecondaryMat);
      sMesh.position.set(sign * (0.18 + i * 0.125), -0.012, 0.12 + i * 0.012);
      sMesh.rotation.y = -sign * 0.08;
      innerWing.add(sMesh);
    }

    // Outer Wing Pivot (Articulated wrist joint for realistic fluid wingbeat!)
    const outerWing = new THREE.Group();
    outerWing.name = `${side}WingOuter`;
    outerWing.position.set(sign * 0.90, 0.0, 0.02);
    innerWing.add(outerWing);

    const outerShape = new THREE.Shape();
    outerShape.moveTo(0, 0.14);
    outerShape.bezierCurveTo(sign * 0.35, 0.14, sign * 0.72, 0.06, sign * 1.02, -0.08);
    outerShape.bezierCurveTo(sign * 0.74, -0.22, sign * 0.34, -0.24, 0, -0.18);
    outerShape.closePath();

    const outerExtrude = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.01,
      bevelThickness: 0.008,
    });
    outerExtrude.rotateX(-Math.PI / 2);
    const outerMesh = new THREE.Mesh(outerExtrude, featherPrimaryMat);
    outerMesh.position.y = -0.012;
    outerWing.add(outerMesh);

    // Sculpted Splayed Primary Wingtip Feathers (Signature Great Egret silhouette!)
    for (let i = 0; i < 6; i++) {
      const len = 0.44 - i * 0.04;
      const pGeo = new THREE.BoxGeometry(len, 0.009, 0.055);
      const pMesh = new THREE.Mesh(pGeo, i < 3 ? featherTipMat : featherSecondaryMat);
      pMesh.position.set(sign * (0.76 + i * 0.05), 0.004 * i, -0.02 + i * 0.055);
      pMesh.rotation.y = -sign * (0.06 + i * 0.085);
      pMesh.rotation.z = sign * (0.04 + i * 0.025);
      outerWing.add(pMesh);
    }

    return innerWing;
  }

  bodyGroup.add(buildWing('Left'));
  bodyGroup.add(buildWing('Right'));

  function quatTrack(nodeName, axis, angles) {
    const q = new THREE.Quaternion();
    const ax = axis === 'x' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
    const values = [];
    for (const ang of angles) {
      q.setFromAxisAngle(ax, ang);
      values.push(q.x, q.y, q.z, q.w);
    }
    return { nodeName, values };
  }

  // Build the 5 Required Animation Clips: Idle, Takeoff, Flight, Glide, Landing
  function makeClip(name, duration, opts) {
    const times = [0, duration * 0.25, duration * 0.5, duration * 0.75, duration];
    const tracks = [];

    tracks.push(
      new THREE.VectorKeyframeTrack(
        'BodyRoot.position',
        times,
        [
          0, opts.bob[0], 0,
          0, opts.bob[1], 0,
          0, opts.bob[2], 0,
          0, opts.bob[3], 0,
          0, opts.bob[0], 0,
        ],
      ),
    );

    const rotSpecs = [
      quatTrack('BodyRoot', 'x', [opts.pitch[0], opts.pitch[1], opts.pitch[2], opts.pitch[3], opts.pitch[0]]),
      quatTrack('LeftWingInner', 'z', [-opts.innerFlap[0], -opts.innerFlap[1], -opts.innerFlap[2], -opts.innerFlap[3], -opts.innerFlap[0]]),
      quatTrack('RightWingInner', 'z', [opts.innerFlap[0], opts.innerFlap[1], opts.innerFlap[2], opts.innerFlap[3], opts.innerFlap[0]]),
      quatTrack('LeftWingOuter', 'z', [-opts.outerFlap[0], -opts.outerFlap[1], -opts.outerFlap[2], -opts.outerFlap[3], -opts.outerFlap[0]]),
      quatTrack('RightWingOuter', 'z', [opts.outerFlap[0], opts.outerFlap[1], opts.outerFlap[2], opts.outerFlap[3], opts.outerFlap[0]]),
      quatTrack('NeckGroup', 'x', [opts.neck[0], opts.neck[1], opts.neck[2], opts.neck[3], opts.neck[0]]),
    ];

    for (const spec of rotSpecs) {
      tracks.push(new THREE.QuaternionKeyframeTrack(`${spec.nodeName}.quaternion`, times, spec.values));
    }

    return new THREE.AnimationClip(name, duration, tracks);
  }

  const animations = [
    makeClip('Idle', 3.2, {
      bob: [0.0, 0.03, 0.0, -0.02],
      pitch: [0.04, 0.06, 0.04, 0.02],
      innerFlap: [-0.22, -0.14, -0.22, -0.26],
      outerFlap: [-0.26, -0.18, -0.26, -0.30],
      neck: [0.05, 0.08, 0.05, 0.03],
    }),
    makeClip('Takeoff', 1.6, {
      bob: [-0.06, 0.08, 0.14, 0.04],
      pitch: [0.16, 0.22, 0.18, 0.12],
      innerFlap: [0.46, -0.44, -0.28, 0.34],
      outerFlap: [0.32, 0.18, -0.42, 0.22],
      neck: [-0.06, -0.10, -0.08, -0.04],
    }),
    makeClip('Flight', 2.0, {
      bob: [-0.04, 0.06, 0.04, -0.05],
      pitch: [0.02, 0.06, 0.02, -0.02],
      innerFlap: [0.36, -0.34, -0.18, 0.28],
      outerFlap: [0.24, 0.14, -0.36, 0.18],
      neck: [0.0, -0.03, 0.0, 0.02],
    }),
    makeClip('Glide', 3.6, {
      bob: [0.0, 0.04, 0.01, -0.03],
      pitch: [-0.04, -0.02, -0.05, -0.06],
      innerFlap: [0.12, 0.16, 0.10, 0.08],
      outerFlap: [0.06, 0.10, 0.04, 0.03],
      neck: [0.02, 0.0, 0.02, 0.04],
    }),
    makeClip('Landing', 2.4, {
      bob: [0.04, 0.02, -0.03, -0.05],
      pitch: [0.18, 0.26, 0.22, 0.14],
      innerFlap: [0.32, -0.22, 0.26, -0.14],
      outerFlap: [0.24, 0.08, 0.20, -0.12],
      neck: [0.10, 0.14, 0.12, 0.08],
    }),
  ];

  return { root, animations };
}

const { root, animations } = buildWhiteEgretScene();
const exporter = new GLTFExporter();
const outPath = path.resolve('public/assets/3d/TCH_EGRET_01.glb');
fs.mkdirSync(path.dirname(outPath), { recursive: true });

exporter.parse(
  root,
  (result) => {
    if (!(result instanceof ArrayBuffer)) {
      throw new Error('Expected binary ArrayBuffer from GLTFExporter');
    }
    fs.writeFileSync(outPath, Buffer.from(result));
    const stats = fs.statSync(outPath);
    console.log(`Generated ${outPath} (${(stats.size / 1024).toFixed(1)} KB, ${animations.length} clips: ${animations.map((a) => a.name).join(', ')})`);
  },
  (err) => {
    console.error('GLTFExporter failed:', err);
    process.exit(1);
  },
  { binary: true, animations },
);
