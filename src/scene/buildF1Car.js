import * as THREE from 'three';
import { LIVERIES } from '../data/parts.js';

function createCarbonTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#14171d';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 8) {
    for (let x = 0; x < 64; x += 8) {
      const alt = ((x + y) / 8) % 2 === 0;
      ctx.fillStyle = alt ? '#232833' : '#101318';
      ctx.fillRect(x, y, 7, 7);
      ctx.fillStyle = alt ? '#2f3645' : '#181c24';
      ctx.fillRect(x + 1, y + 1, 3, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Smooth lofted aerodynamic shell from an array of cross-section stations:
 * station = { x, yc, w, h, topFlat?, botFlat? }
 */
function createLoftedGeometry(stations, radialSegs = 28) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i < stations.length; i++) {
    const s = stations[i];
    const u = i / (stations.length - 1);
    for (let j = 0; j <= radialSegs; j++) {
      const v = j / radialSegs;
      const theta = v * Math.PI * 2;
      let cosT = Math.cos(theta);
      let sinT = Math.sin(theta);

      // Super-ellipse shaping for sleek automotive cross-section
      const exp = s.exp || 0.78;
      const sy = Math.sign(sinT) * Math.pow(Math.abs(sinT), exp);
      const sz = Math.sign(cosT) * Math.pow(Math.abs(cosT), exp);

      let y = s.yc + sy * s.h;
      if (s.flatBottom !== undefined && y < s.flatBottom) y = s.flatBottom;
      const z = (s.zc || 0) + sz * s.w;

      positions.push(s.x, y, z);
      uvs.push(u * 4, v * 2);
    }
  }

  const ring = radialSegs + 1;
  for (let i = 0; i < stations.length - 1; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * ring + j;
      const b = (i + 1) * ring + j;
      const c = (i + 1) * ring + j + 1;
      const d = i * ring + j + 1;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createAirfoilBlade(chord, thickness, span, sweep = 0) {
  const shape = new THREE.Shape();
  shape.moveTo(-chord * 0.5, 0);
  shape.quadraticCurveTo(-chord * 0.15, thickness * 1.15, chord * 0.5, -thickness * 0.35);
  shape.quadraticCurveTo(0, -thickness * 0.45, -chord * 0.5, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: span,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 14
  });
  geo.translate(0, 0, -span / 2);

  if (sweep !== 0) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      const frac = Math.abs(z) / (span / 2);
      pos.setX(i, pos.getX(i) + frac * sweep);
    }
    geo.computeVertexNormals();
  }
  return geo;
}

function createTyreGeometry(radius, width) {
  const hw = width / 2;
  const rIn = radius * 0.58;
  const rShoulder = radius * 0.94;
  const pts = [
    new THREE.Vector2(rIn, -hw * 0.92),
    new THREE.Vector2(radius * 0.78, -hw),
    new THREE.Vector2(rShoulder, -hw * 0.97),
    new THREE.Vector2(radius, -hw * 0.72),
    new THREE.Vector2(radius, hw * 0.72),
    new THREE.Vector2(rShoulder, hw * 0.97),
    new THREE.Vector2(radius * 0.78, hw),
    new THREE.Vector2(rIn, hw * 0.92)
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.rotateX(Math.PI / 2);
  return geo;
}

function createTubeBetween(p1, p2, radius, mat) {
  const curve = new THREE.LineCurve3(new THREE.Vector3(...p1), new THREE.Vector3(...p2));
  const geo = new THREE.TubeGeometry(curve, 6, radius, 10, false);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

function tagPart(group, partId) {
  group.userData.partId = partId;
  group.traverse((obj) => {
    obj.userData.partId = partId;
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

export function buildF1Car(initialLivery = 'redbull') {
  const root = new THREE.Group();
  const carbonTex = createCarbonTexture();
  const liv = LIVERIES[initialLivery] || LIVERIES.redbull;

  // Shared PBR Materials
  const mats = {
    body: new THREE.MeshPhysicalMaterial({
      color: liv.primary, metalness: 0.38, roughness: 0.2,
      clearcoat: 1.0, clearcoatRoughness: 0.06
    }),
    accent: new THREE.MeshPhysicalMaterial({
      color: liv.accent, metalness: 0.25, roughness: 0.22,
      clearcoat: 0.9, clearcoatRoughness: 0.08
    }),
    highlight: new THREE.MeshPhysicalMaterial({
      color: liv.highlight, metalness: 0.2, roughness: 0.25,
      clearcoat: 0.8
    }),
    carbon: new THREE.MeshPhysicalMaterial({
      map: carbonTex, color: 0x3a404d, metalness: 0.25, roughness: 0.34,
      clearcoat: 0.65, clearcoatRoughness: 0.18
    }),
    carbonMatte: new THREE.MeshStandardMaterial({
      map: carbonTex, color: 0x262b35, metalness: 0.2, roughness: 0.55
    }),
    titanium: new THREE.MeshStandardMaterial({
      color: 0xd1d5db, metalness: 0.88, roughness: 0.24
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0, metalness: 0.95, roughness: 0.14
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: 0x171a20, metalness: 0.04, roughness: 0.72
    }),
    rim: new THREE.MeshStandardMaterial({
      color: 0x11141a, metalness: 0.82, roughness: 0.22
    }),
    pirelliRing: new THREE.MeshStandardMaterial({
      color: 0xe10600, roughness: 0.35, metalness: 0.1
    }),
    brakeGlow: new THREE.MeshStandardMaterial({
      color: 0x3b1708, emissive: 0xff4500, emissiveIntensity: 1.35,
      metalness: 0.4, roughness: 0.45
    }),
    caliper: new THREE.MeshStandardMaterial({
      color: 0xd97706, metalness: 0.75, roughness: 0.25
    }),
    ersOrange: new THREE.MeshStandardMaterial({
      color: 0xf97316, metalness: 0.35, roughness: 0.3,
      emissive: 0xea580c, emissiveIntensity: 0.15
    }),
    ersGreen: new THREE.MeshStandardMaterial({
      color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.25, roughness: 0.35
    }),
    engineMetal: new THREE.MeshStandardMaterial({
      color: 0x94a3b8, metalness: 0.88, roughness: 0.28
    }),
    visor: new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9, metalness: 0.9, roughness: 0.08, clearcoat: 1.0
    }),
    helmet: new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc, metalness: 0.2, roughness: 0.15, clearcoat: 1.0
    }),
    oled: new THREE.MeshStandardMaterial({
      color: 0x0ea5e9, emissive: 0x38bdf8, emissiveIntensity: 1.2
    })
  };

  // Store separable assemblies: each entry has { group, basePos, explodeVec }
  const assemblies = [];
  const activeFlaps = { front: null, rear: null };

  function registerAssembly(partId, group, explodeVec) {
    tagPart(group, partId);
    root.add(group);
    assemblies.push({
      partId,
      group,
      basePos: group.position.clone(),
      explodeVec: new THREE.Vector3(...explodeVec)
    });
  }

  // =====================================
  // 1. ACTIVE FRONT WING (2026)
  // =====================================
  const frontWing = new THREE.Group();
  const fwMain = new THREE.Mesh(createAirfoilBlade(0.34, 0.035, 1.76, 0.16), mats.carbon);
  fwMain.position.set(-2.46, 0.11, 0);
  frontWing.add(fwMain);

  const fwMid = new THREE.Mesh(createAirfoilBlade(0.24, 0.028, 1.72, 0.15), mats.carbon);
  fwMid.position.set(-2.30, 0.155, 0);
  fwMid.rotation.z = -0.14;
  frontWing.add(fwMid);

  // Active Aero Front Flap (pivots in X-Mode!)
  const fwActivePivot = new THREE.Group();
  fwActivePivot.position.set(-2.18, 0.20, 0);
  const fwFlap = new THREE.Mesh(createAirfoilBlade(0.18, 0.024, 1.66, 0.12), mats.accent);
  fwFlap.position.set(0.05, 0.01, 0);
  fwFlap.rotation.z = -0.26;
  fwActivePivot.add(fwFlap);
  frontWing.add(fwActivePivot);
  activeFlaps.front = fwActivePivot;

  // Sculpted Front Wing Endplates
  [-1, 1].forEach(s => {
    const epShape = new THREE.Shape();
    epShape.moveTo(-0.34, 0);
    epShape.quadraticCurveTo(-0.18, 0.27, 0.18, 0.30);
    epShape.lineTo(0.26, 0.02);
    epShape.closePath();
    const epGeo = new THREE.ExtrudeGeometry(epShape, { depth: 0.024, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006 });
    epGeo.translate(0, 0, -0.012);
    const ep = new THREE.Mesh(epGeo, mats.carbon);
    ep.position.set(-2.32, 0.09, s * 0.89);
    frontWing.add(ep);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.018, 0.032), mats.accent);
    trim.position.set(-2.35, 0.10, s * 0.89);
    frontWing.add(trim);
  });
  registerAssembly('front-wing', frontWing, [-1.45, 0.08, 0]);

  // =====================================
  // 2. NOSE CONE (Sculpted Loft)
  // =====================================
  const nose = new THREE.Group();
  const noseGeo = createLoftedGeometry([
    { x: -2.42, yc: 0.16, w: 0.075, h: 0.032, exp: 0.7 },
    { x: -2.18, yc: 0.22, w: 0.125, h: 0.068, exp: 0.75 },
    { x: -1.78, yc: 0.31, w: 0.175, h: 0.115, exp: 0.78 },
    { x: -1.25, yc: 0.39, w: 0.235, h: 0.155, exp: 0.80 },
    { x: -0.92, yc: 0.43, w: 0.265, h: 0.185, exp: 0.82 }
  ]);
  nose.add(new THREE.Mesh(noseGeo, mats.body));

  // Nose Tip Highlight Accent
  const noseTip = new THREE.Mesh(
    createLoftedGeometry([
      { x: -2.43, yc: 0.165, w: 0.078, h: 0.034 },
      { x: -2.26, yc: 0.205, w: 0.11, h: 0.056 }
    ], 20),
    mats.highlight
  );
  nose.add(noseTip);
  registerAssembly('nose', nose, [-0.85, 0.34, 0]);

  // =====================================
  // 3. FRONT SUSPENSION (Double Wishbones + Pull-Rod)
  // =====================================
  const frontSusp = new THREE.Group();
  [-1, 1].forEach(s => {
    const zIn = s * 0.21, zOut = s * 0.76;
    frontSusp.add(createTubeBetween([-1.68, 0.42, zIn], [-1.52, 0.41, zOut], 0.017, mats.carbon));
    frontSusp.add(createTubeBetween([-1.34, 0.43, zIn], [-1.52, 0.41, zOut], 0.017, mats.carbon));
    frontSusp.add(createTubeBetween([-1.66, 0.24, zIn], [-1.52, 0.24, zOut], 0.017, mats.carbon));
    frontSusp.add(createTubeBetween([-1.34, 0.25, zIn], [-1.52, 0.24, zOut], 0.017, mats.carbon));
    // Diagonal Pull-Rod
    frontSusp.add(createTubeBetween([-1.46, 0.23, zIn], [-1.52, 0.40, zOut], 0.013, mats.titanium));
  });
  registerAssembly('front-susp', frontSusp, [-0.45, -0.32, 0]);

  // =====================================
  // 4. CARBON-CARBON BRAKES (4 Glowing Rotors + Calipers)
  // =====================================
  [
    { x: -1.52, y: 0.33, z: 0.79, exp: [0, 0, 0.44] },
    { x: -1.52, y: 0.33, z: -0.79, exp: [0, 0, -0.44] },
    { x: 1.56,  y: 0.34, z: 0.79, exp: [0, 0, 0.44] },
    { x: 1.56,  y: 0.34, z: -0.79, exp: [0, 0, -0.44] }
  ].forEach(b => {
    const g = new THREE.Group();
    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.036, 32), mats.brakeGlow);
    rotor.rotation.x = Math.PI / 2;
    rotor.position.set(b.x, b.y, b.z);
    g.add(rotor);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 24), mats.titanium);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(b.x, b.y, b.z);
    g.add(hub);

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.075, 0.07), mats.caliper);
    caliper.position.set(b.x, b.y - 0.16, b.z);
    g.add(caliper);

    registerAssembly('brakes', g, b.exp);
  });

  // =====================================
  // 5. FOUR 18-INCH PIRELLI SLICK TYRES
  // =====================================
  [
    { x: -1.52, y: 0.33, z: 0.96, r: 0.33, w: 0.32, s: 1 },
    { x: -1.52, y: 0.33, z: -0.96, r: 0.33, w: 0.32, s: -1 },
    { x: 1.56,  y: 0.34, z: 0.98, r: 0.34, w: 0.39, s: 1 },
    { x: 1.56,  y: 0.34, z: -0.98, r: 0.34, w: 0.39, s: -1 }
  ].forEach(w => {
    const g = new THREE.Group();
    const tyre = new THREE.Mesh(createTyreGeometry(w.r, w.w), mats.rubber);
    tyre.position.set(w.x, w.y, w.z);
    g.add(tyre);

    // Outer Pirelli Red Sidewall Ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(w.r * 0.74, 0.011, 10, 40), mats.pirelliRing);
    ring.position.set(w.x, w.y, w.z + w.s * (w.w * 0.495));
    g.add(ring);

    // Concave Alloy Rim + 10 Spokes + Center Lock Nut
    const rimDrum = new THREE.Mesh(new THREE.CylinderGeometry(w.r * 0.58, w.r * 0.58, w.w * 0.82, 28), mats.rim);
    rimDrum.rotation.x = Math.PI / 2;
    rimDrum.position.set(w.x, w.y, w.z);
    g.add(rimDrum);

    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(w.r * 0.54, 0.018, 0.022), mats.titanium);
      spoke.position.set(w.x + Math.cos(ang) * w.r * 0.27, w.y + Math.sin(ang) * w.r * 0.27, w.z + w.s * (w.w * 0.41));
      spoke.rotation.z = ang;
      g.add(spoke);
    }

    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.05, 16), mats.accent);
    nut.rotation.x = Math.PI / 2;
    nut.position.set(w.x, w.y, w.z + w.s * (w.w * 0.44));
    g.add(nut);

    registerAssembly('tyres', g, [0, 0, w.s * 0.92]);
  });

  // =====================================
  // 6. STEERING WHEEL
  // =====================================
  const steering = new THREE.Group();
  const swBody = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.26), mats.carbon);
  swBody.position.set(-0.62, 0.61, 0);
  swBody.rotation.z = -0.25;
  steering.add(swBody);

  const swScreen = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.065, 0.11), mats.oled);
  swScreen.position.set(-0.62, 0.62, 0);
  swScreen.rotation.z = -0.25;
  steering.add(swScreen);
  registerAssembly('steering', steering, [-0.20, 0.95, 0]);

  // =====================================
  // 7. TITANIUM HALO (Smooth 3D Spline Tubes)
  // =====================================
  const halo = new THREE.Group();
  const haloFront = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, 0.56, 0),
    new THREE.Vector3(-0.66, 0.74, 0),
    new THREE.Vector3(-0.52, 0.85, 0)
  ]);
  halo.add(new THREE.Mesh(new THREE.TubeGeometry(haloFront, 16, 0.024, 12, false), mats.titanium));

  [-1, 1].forEach(s => {
    const hoop = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.52, 0.85, 0),
      new THREE.Vector3(-0.34, 0.85, s * 0.20),
      new THREE.Vector3(-0.08, 0.81, s * 0.27),
      new THREE.Vector3(0.08, 0.72, s * 0.25)
    ]);
    halo.add(new THREE.Mesh(new THREE.TubeGeometry(hoop, 22, 0.028, 12, false), mats.titanium));
  });
  registerAssembly('halo', halo, [-0.05, 1.38, 0]);

  // =====================================
  // 8. MONOCOQUE (SURVIVAL CELL + AIRBOX + HELMET)
  // =====================================
  const monocoque = new THREE.Group();
  const tubGeo = createLoftedGeometry([
    { x: -0.95, yc: 0.42, w: 0.265, h: 0.185, flatBottom: 0.15 },
    { x: -0.42, yc: 0.44, w: 0.30,  h: 0.22,  flatBottom: 0.14 },
    { x: 0.05,  yc: 0.52, w: 0.29,  h: 0.28,  flatBottom: 0.14 },
    { x: 0.42,  yc: 0.64, w: 0.22,  h: 0.34,  flatBottom: 0.15 },
    { x: 1.05,  yc: 0.54, w: 0.15,  h: 0.26,  flatBottom: 0.18 },
    { x: 1.65,  yc: 0.40, w: 0.09,  h: 0.14,  flatBottom: 0.22 }
  ]);
  monocoque.add(new THREE.Mesh(tubGeo, mats.body));

  // Overhead Roll Hoop Airbox Intake
  const airbox = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.028, 12, 24), mats.accent);
  airbox.rotation.y = Math.PI / 2;
  airbox.position.set(0.14, 0.90, 0);
  monocoque.add(airbox);

  // Shark Fin Spine
  const finShape = new THREE.Shape();
  finShape.moveTo(0.25, 0.95);
  finShape.lineTo(1.55, 0.78);
  finShape.lineTo(1.55, 0.48);
  finShape.lineTo(0.25, 0.72);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.018, bevelEnabled: false });
  finGeo.translate(0, 0, -0.009);
  monocoque.add(new THREE.Mesh(finGeo, mats.body));

  // Driver Helmet + Tinted Visor
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.135, 24, 20), mats.helmet);
  helmet.position.set(-0.22, 0.69, 0);
  monocoque.add(helmet);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.138, 20, 14, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.34, Math.PI * 0.24), mats.visor);
  visor.rotation.y = -Math.PI / 2;
  visor.position.set(-0.22, 0.69, 0);
  monocoque.add(visor);

  registerAssembly('monocoque', monocoque, [0, 0, 0]);

  // =====================================
  // 9. SCULPTED SIDEPODS (Left & Right peel outward!)
  // =====================================
  [-1, 1].forEach(s => {
    const sp = new THREE.Group();
    const spGeo = createLoftedGeometry([
      { x: -0.22, yc: 0.44, zc: s * 0.50, w: 0.24, h: 0.16, exp: 0.75 },
      { x: 0.22,  yc: 0.42, zc: s * 0.58, w: 0.27, h: 0.20, exp: 0.72 },
      { x: 0.78,  yc: 0.35, zc: s * 0.52, w: 0.22, h: 0.16, exp: 0.78 },
      { x: 1.38,  yc: 0.27, zc: s * 0.34, w: 0.12, h: 0.10, exp: 0.85 }
    ]);
    sp.add(new THREE.Mesh(spGeo, mats.body));

    // Accent Racing Stripe along sidepod
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.032, 0.04), mats.accent);
    stripe.position.set(0.42, 0.45, s * 0.78);
    stripe.rotation.y = s * 0.12;
    sp.add(stripe);

    // Recessed Dark Radiator Inlet
    const inlet = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.28), mats.rim);
    inlet.position.set(-0.20, 0.44, s * 0.50);
    sp.add(inlet);

    registerAssembly('sidepods', sp, [0, 0.32, s * 1.05]);
  });

  // =====================================
  // 10. FLOOR & UNDERBODY (2026)
  // =====================================
  const floor = new THREE.Group();
  const flShape = new THREE.Shape();
  flShape.moveTo(-0.58, -0.74);
  flShape.lineTo(1.22, -0.78);
  flShape.quadraticCurveTo(1.52, -0.70, 1.85, -0.52);
  flShape.lineTo(1.85, 0.52);
  flShape.quadraticCurveTo(1.52, 0.70, 1.22, 0.78);
  flShape.lineTo(-0.58, 0.74);
  flShape.quadraticCurveTo(-0.72, 0.45, -0.68, 0);
  flShape.quadraticCurveTo(-0.72, -0.45, -0.58, -0.74);

  const flGeo = new THREE.ExtrudeGeometry(flShape, { depth: 0.045, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012 });
  flGeo.rotateX(Math.PI / 2);
  const flMesh = new THREE.Mesh(flGeo, mats.carbonMatte);
  flMesh.position.set(0, 0.11, 0);
  floor.add(flMesh);

  // Side Floor Edge Aero Strips
  [-1, 1].forEach(s => {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.025, 0.04), mats.accent);
    edge.position.set(0.32, 0.12, s * 0.78);
    floor.add(edge);
  });
  registerAssembly('floor', floor, [0, -0.82, 0]);

  // =====================================
  // 11. ERS & OVERTAKE MODE (350 kW MGU-K)
  // =====================================
  const ers = new THREE.Group();
  const battery = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.20, 0.24), mats.ersOrange);
  battery.position.set(0.38, 0.31, 0);
  ers.add(battery);

  const mguk = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.28, 20), mats.ersGreen);
  mguk.rotation.z = Math.PI / 2;
  mguk.position.set(0.58, 0.27, 0.10);
  ers.add(mguk);

  // High-voltage cables
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 0.40, 0.12),
    new THREE.Vector3(0.56, 0.42, 0.22),
    new THREE.Vector3(0.62, 0.30, 0.22)
  ]);
  ers.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 14, 0.016, 8, false), mats.ersOrange));
  registerAssembly('ers', ers, [0.18, 0.75, 0]);

  // =====================================
  // 12. 1.6L V6 TURBO POWER UNIT
  // =====================================
  const pu = new THREE.Group();
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.32, 0.30), mats.engineMetal);
  block.position.set(0.95, 0.36, 0);
  pu.add(block);

  // V6 Angled Cylinder Banks + Carbon Plenum
  [-1, 1].forEach(s => {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.14), mats.carbon);
    bank.position.set(0.95, 0.49, s * 0.14);
    bank.rotation.x = s * 0.42;
    pu.add(bank);

    // Sculpted Silver Exhaust Header Pipes
    for (let k = 0; k < 3; k++) {
      const exCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.76 + k * 0.16, 0.44, s * 0.18),
        new THREE.Vector3(0.84 + k * 0.15, 0.34, s * 0.28),
        new THREE.Vector3(1.26, 0.38, s * 0.14)
      ]);
      pu.add(new THREE.Mesh(new THREE.TubeGeometry(exCurve, 12, 0.018, 8, false), mats.chrome));
    }
  });

  // Rear Turbo Snail + Exhaust Tailpipe
  const turbo = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.036, 12, 24), mats.chrome);
  turbo.position.set(1.28, 0.40, 0);
  pu.add(turbo);
  registerAssembly('power-unit', pu, [0.58, 0.88, 0]);

  // =====================================
  // 13. 8-SPEED GEARBOX & REAR SUSPENSION
  // =====================================
  const gearbox = new THREE.Group();
  const gbGeo = createLoftedGeometry([
    { x: 1.26, yc: 0.34, w: 0.18, h: 0.17 },
    { x: 1.62, yc: 0.34, w: 0.14, h: 0.14 },
    { x: 2.02, yc: 0.34, w: 0.09, h: 0.09 }
  ], 20);
  gearbox.add(new THREE.Mesh(gbGeo, mats.carbon));

  // Rear Wishbones + Driveshafts
  [-1, 1].forEach(s => {
    gearbox.add(createTubeBetween([1.42, 0.43, s * 0.14], [1.56, 0.42, s * 0.78], 0.017, mats.carbon));
    gearbox.add(createTubeBetween([1.74, 0.41, s * 0.12], [1.56, 0.42, s * 0.78], 0.017, mats.carbon));
    gearbox.add(createTubeBetween([1.42, 0.25, s * 0.14], [1.56, 0.25, s * 0.78], 0.017, mats.carbon));
    gearbox.add(createTubeBetween([1.74, 0.26, s * 0.12], [1.56, 0.25, s * 0.78], 0.017, mats.carbon));
    gearbox.add(createTubeBetween([1.56, 0.34, s * 0.13], [1.56, 0.34, s * 0.80], 0.022, mats.chrome));
  });
  registerAssembly('gearbox', gearbox, [1.10, 0.28, 0]);

  // =====================================
  // 14. ACTIVE REAR WING & DIFFUSER (2026)
  // =====================================
  const diffuser = new THREE.Group();
  // Diffuser Ramp
  const diffGeo = createLoftedGeometry([
    { x: 1.68, yc: 0.12, w: 0.48, h: 0.04 },
    { x: 2.12, yc: 0.26, w: 0.46, h: 0.05 }
  ], 16);
  diffuser.add(new THREE.Mesh(diffGeo, mats.carbonMatte));

  // Swan-neck Rear Wing Pillars
  [-0.08, 0.08].forEach(z => {
    const pillar = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.94, 0.36, z),
      new THREE.Vector3(2.08, 0.64, z),
      new THREE.Vector3(2.14, 0.82, z)
    ]);
    diffuser.add(new THREE.Mesh(new THREE.TubeGeometry(pillar, 12, 0.016, 8, false), mats.carbon));
  });

  // Main Plane
  const rwMain = new THREE.Mesh(createAirfoilBlade(0.32, 0.04, 1.08, 0), mats.carbon);
  rwMain.position.set(2.22, 0.80, 0);
  rwMain.rotation.z = -0.18;
  diffuser.add(rwMain);

  // Active Aero Upper Flap (pivots flat in X-Mode!)
  const rwActivePivot = new THREE.Group();
  rwActivePivot.position.set(2.30, 0.94, 0);
  const rwFlap = new THREE.Mesh(createAirfoilBlade(0.22, 0.03, 1.06, 0), mats.accent);
  rwFlap.rotation.z = -0.45;
  rwActivePivot.add(rwFlap);
  diffuser.add(rwActivePivot);
  activeFlaps.rear = rwActivePivot;

  // Swept Rear Endplates
  [-1, 1].forEach(s => {
    const repShape = new THREE.Shape();
    repShape.moveTo(-0.24, 0);
    repShape.lineTo(0.26, 0.06);
    repShape.lineTo(0.22, 0.62);
    repShape.quadraticCurveTo(-0.08, 0.64, -0.26, 0.48);
    repShape.closePath();
    const repGeo = new THREE.ExtrudeGeometry(repShape, { depth: 0.024, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006 });
    repGeo.translate(0, 0, -0.012);
    const rep = new THREE.Mesh(repGeo, mats.carbon);
    rep.position.set(2.22, 0.44, s * 0.55);
    diffuser.add(rep);
  });
  registerAssembly('diffuser', diffuser, [1.55, 0.45, 0]);

  function setLivery(key) {
    const l = LIVERIES[key];
    if (!l) return;
    mats.body.color.setHex(l.primary);
    mats.accent.color.setHex(l.accent);
    mats.highlight.color.setHex(l.highlight);
  }

  // Clone material per assembly for independent Ghosted Isolation!
  assemblies.forEach(a => {
    a.clonedMats = [];
    a.group.traverse(obj => {
      if (obj.isMesh && obj.material) {
        const orig = obj.material;
        const cloned = orig.clone();
        cloned.userData.origOpacity = cloned.opacity;
        cloned.userData.origTransparent = cloned.transparent;
        cloned.userData.origEmissive = cloned.emissive ? cloned.emissive.getHex() : 0x000000;
        cloned.userData.origEmissiveIntensity = cloned.emissiveIntensity || 0;
        cloned.userData.sourceMatKey = Object.keys(mats).find(k => mats[k] === orig) || null;
        obj.material = cloned;
        a.clonedMats.push(cloned);
      }
    });
  });

  function applyLiveryToClones(key) {
    const l = LIVERIES[key];
    if (!l) return;
    assemblies.forEach(a => {
      a.clonedMats.forEach(m => {
        if (m.userData.sourceMatKey === 'body') m.color.setHex(l.primary);
        if (m.userData.sourceMatKey === 'accent') m.color.setHex(l.accent);
        if (m.userData.sourceMatKey === 'highlight') m.color.setHex(l.highlight);
      });
    });
  }

  return { root, assemblies, activeFlaps, setLivery: applyLiveryToClones };
}
