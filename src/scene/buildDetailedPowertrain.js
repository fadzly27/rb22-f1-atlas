import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// =========================================================
// HIGH-DETAIL PROCEDURAL PBR CANVAS TEXTURES
// =========================================================
function makeTex(size, drawFn, repeatX = 4, repeatY = 4) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  drawFn(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createCarbonTex() {
  return makeTex(128, (ctx, s) => {
    ctx.fillStyle = '#12151c';
    ctx.fillRect(0, 0, s, s);
    const step = 16;
    for (let y = 0; y < s; y += step) {
      for (let x = 0; x < s; x += step) {
        const alt = ((x / step) + (y / step)) % 2 === 0;
        const g = ctx.createLinearGradient(x, y, x + step, y + step);
        g.addColorStop(0, alt ? '#2e3545' : '#141821');
        g.addColorStop(0.5, alt ? '#1b202b' : '#262d3b');
        g.addColorStop(1, alt ? '#0e1117' : '#11151d');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, step - 1, step - 1);
      }
    }
  }, 6, 6);
}

function createKevlarTex() {
  return makeTex(128, (ctx, s) => {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 0, s, s);
    const step = 12;
    for (let y = 0; y < s; y += step) {
      for (let x = 0; x < s; x += step) {
        const alt = ((x / step) + (y / step)) % 2 === 0;
        ctx.fillStyle = alt ? '#d97706' : '#92400e';
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        ctx.fillStyle = alt ? '#f59e0b' : '#451a03';
        ctx.fillRect(x + 2, y + 2, 3, step - 4);
      }
    }
  }, 5, 5);
}

function createRadiatorFinTex() {
  return makeTex(128, (ctx, s) => {
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 6) {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, y, s, 2);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, y + 2, s, 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, y + 4, s, 2);
    }
    for (let x = 0; x < s; x += 24) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x, 0, 2, s);
    }
  }, 3, 6);
}

function createGoldFoilTex() {
  return makeTex(128, (ctx, s) => {
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 0, s, s);
    const shades = ['#fef08a', '#facc15', '#eab308', '#ca8a04', '#a16207', '#fde047'];
    for (let i = 0; i < 140; i++) {
      const px = (i * 37) % s;
      const py = (i * 53) % s;
      ctx.fillStyle = shades[i % shades.length];
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + ((i * 13) % 24) - 10, py + ((i * 17) % 22) - 8);
      ctx.lineTo(px + ((i * 23) % 26) - 12, py + ((i * 11) % 24) - 10);
      ctx.closePath();
      ctx.fill();
    }
  }, 3, 3);
}

function createPlankTex() {
  return makeTex(256, (ctx, s) => {
    ctx.fillStyle = '#9a6b3e';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(65,38,16,0.35)' : 'rgba(218,176,120,0.25)';
      ctx.fillRect(0, y, s, 2);
    }
    // Longitudinal scrape marks from kerbs
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = 'rgba(255,245,220,0.22)';
      ctx.fillRect(0, (i * 11) % s, s, 1);
    }
  }, 6, 2);
}

// =========================================================
// GEOMETRY HELPERS (INCLUDING REAL 3D TOOTHED GEARS!)
// =========================================================
function cylinderBetween(p1, p2, rTop, rBot, segs = 14) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length() || 0.001;
  const g = new THREE.CylinderGeometry(rTop, rBot, len, segs);
  const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  g.applyQuaternion(q);
  g.translate(mid.x, mid.y, mid.z);
  return g;
}

function tubeThrough(pts, radius, tubular = 24, radial = 10) {
  const vecs = pts.map(p => (p.isVector3 ? p : new THREE.Vector3(p[0], p[1], p[2])));
  const curve = new THREE.CatmullRomCurve3(vecs);
  return new THREE.TubeGeometry(curve, tubular, radius, radial, false);
}

function bandX(x, y, z, r, tube = 0.004) {
  const g = new THREE.TorusGeometry(r, tube, 8, 28);
  g.rotateY(Math.PI / 2);
  g.translate(x, y, z);
  return g;
}

function rbox(w, h, d, r, x, y, z) {
  const g = new RoundedBoxGeometry(w, h, d, 3, r);
  g.translate(x, y, z);
  return g;
}

/**
 * Builds an actual 3D spur gear wheel (extruded toothed profile) oriented along the X-axis!
 */
function toothedGearX(x, y, z, outerR, thickness, teeth = 18) {
  const innerR = outerR * 0.84;
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.45;
    const a3 = a0 + step * 0.72;
    if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, outerR * 0.34, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const g = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 8 });
  g.translate(0, 0, -thickness * 0.5);
  g.rotateY(Math.PI / 2);
  g.translate(x, y, z);
  return g;
}

/**
 * Builds a multi-blade radial impeller wheel (for Split Turbo turbine & compressor openings).
 */
function impellerWheel(cx, cy, cz, r, blades = 10, alongZ = false) {
  const geos = [];
  const hub = new THREE.CylinderGeometry(r * 0.28, r * 0.32, 0.024, 12);
  if (alongZ) hub.rotateX(Math.PI / 2);
  else hub.rotateZ(Math.PI / 2);
  hub.translate(cx, cy, cz);
  geos.push(hub);

  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2;
    const fin = new THREE.BoxGeometry(0.022, r * 0.85, 0.004);
    fin.rotateX(0.38);
    fin.translate(0, r * 0.45, 0);
    fin.rotateX(a);
    if (alongZ) fin.rotateY(Math.PI / 2);
    fin.translate(cx, cy, cz);
    geos.push(fin);
  }
  return geos;
}

function createCollector() {
  const byMat = new Map();
  return {
    add(geo, mat) {
      if (!byMat.has(mat)) byMat.set(mat, []);
      byMat.get(mat).push(geo);
    },
    bolt(p, axis, r = 0.0055, h = 0.007, mat) {
      this.add(cylinderBetween(p, p.clone().addScaledVector(axis, h), r, r, 6), mat);
    },
    boltRing(c, axis, R, n, r, mat) {
      const u = Math.abs(axis.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0);
      u.addScaledVector(axis, -u.dot(axis)).normalize();
      const w = axis.clone().cross(u);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        this.bolt(c.clone().addScaledVector(u, Math.cos(a) * R).addScaledVector(w, Math.sin(a) * R), axis, r, 0.007, mat);
      }
    },
    anFitting(p, axis, matRed, matBlue) {
      const mid = p.clone().addScaledVector(axis, 0.012);
      const end = p.clone().addScaledVector(axis, 0.024);
      this.add(cylinderBetween(p, mid, 0.011, 0.011, 6), matBlue);
      this.add(cylinderBetween(mid, end, 0.010, 0.010, 6), matRed);
    },
    flushTo(group) {
      for (const [mat, geos] of byMat.entries()) {
        const flat = geos.map(g => {
          const ni = g.index ? g.toNonIndexed() : g.clone();
          if (!ni.attributes.uv) {
            const cnt = ni.attributes.position.count;
            const uvs = new Float32Array(cnt * 2);
            const pos = ni.attributes.position;
            for (let i = 0; i < cnt; i++) {
              uvs[i * 2] = pos.getX(i) * 4.0 + pos.getZ(i) * 2.0;
              uvs[i * 2 + 1] = pos.getY(i) * 4.0;
            }
            ni.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
          }
          for (const k of Object.keys(ni.attributes)) {
            if (k !== 'position' && k !== 'normal' && k !== 'uv') ni.deleteAttribute(k);
          }
          ni.clearGroups();
          return ni;
        });
        const merged = mergeGeometries(flat, false);
        if (merged) group.add(new THREE.Mesh(merged, mat));
      }
    }
  };
}

/**
 * Builds all hyper-detailed 3D internal & auxiliary 2026 F1 subsystems with
 * PBR woven/finned/foil textures, anodized AN fittings, and a TRUE 3D TOOTHED CUTAWAY GEARBOX!
 */
export function attachDetailedPowertrain(registerSubGroup) {
  const carbonTex   = createCarbonTex();
  const kevlarTex   = createKevlarTex();
  const radFinTex   = createRadiatorFinTex();
  const goldFoilTex = createGoldFoilTex();
  const plankTex    = createPlankTex();

  const M = {
    engineBlack: new THREE.MeshStandardMaterial({ color: 0x1e232c, metalness: 0.62, roughness: 0.36 }),
    magnesium:   new THREE.MeshStandardMaterial({ color: 0x717987, metalness: 0.82, roughness: 0.28 }),
    aluminium:   new THREE.MeshStandardMaterial({ color: 0xdbe4ef, metalness: 0.92, roughness: 0.18 }),
    steel:       new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.96, roughness: 0.14 }),
    gearSteel:   new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.97, roughness: 0.16 }),
    titanium:    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.86, roughness: 0.24 }),
    inconel:     new THREE.MeshPhysicalMaterial({ color: 0xc9ab8c, metalness: 0.94, roughness: 0.18, iridescence: 0.7, iridescenceIOR: 1.45 }),
    goldFoil:    new THREE.MeshPhysicalMaterial({ map: goldFoilTex, color: 0xfbbf24, metalness: 0.92, roughness: 0.24, clearcoat: 0.55 }),
    camRed:      new THREE.MeshPhysicalMaterial({ color: 0xc81e1e, metalness: 0.45, roughness: 0.24, clearcoat: 0.85 }),
    cutawayRed:  new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.22, roughness: 0.35 }),
    anRed:       new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.88, roughness: 0.20 }),
    anBlue:      new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.88, roughness: 0.20 }),
    copper:      new THREE.MeshStandardMaterial({ color: 0xd97742, metalness: 0.92, roughness: 0.22 }),
    pcbGreen:    new THREE.MeshStandardMaterial({ color: 0x14532d, metalness: 0.25, roughness: 0.42 }),
    carbon:      new THREE.MeshPhysicalMaterial({ map: carbonTex, color: 0x3b4252, metalness: 0.28, roughness: 0.30, clearcoat: 0.72 }),
    satinBlack:  new THREE.MeshStandardMaterial({ color: 0x11141a, metalness: 0.28, roughness: 0.52 }),
    hvOrange:    new THREE.MeshStandardMaterial({ color: 0xff5a00, emissive: 0xea580c, emissiveIntensity: 0.22, roughness: 0.30 }),
    ersAccent:   new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.24, metalness: 0.55, roughness: 0.26 }),
    kevlarAmber: new THREE.MeshPhysicalMaterial({ map: kevlarTex, color: 0xeab308, metalness: 0.12, roughness: 0.46, clearcoat: 0.35 }),
    plankWood:   new THREE.MeshStandardMaterial({ map: plankTex, color: 0xb08050, metalness: 0.08, roughness: 0.68 }),
    radiatorFin: new THREE.MeshStandardMaterial({ map: radFinTex, color: 0xdbe4ef, metalness: 0.86, roughness: 0.28 }),
    rainRed:     new THREE.MeshStandardMaterial({ color: 0xff1111, emissive: 0xff0000, emissiveIntensity: 2.3, roughness: 0.2 }),
    tcamYellow:  new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.25, roughness: 0.25 })
  };

  // =========================================================
  // 03. PITOT TUBE & AERO SENSORS (Forward bulkhead mast)
  // =========================================================
  const pitotGroup = registerSubGroup('pitot', 'pitot_internal', true);
  const pt = createCollector();
  pt.add(cylinderBetween(V(-1.12, 0.52, 0), V(-1.12, 0.68, 0), 0.008, 0.011, 10), M.carbon);
  pt.add(cylinderBetween(V(-1.12, 0.67, 0), V(-1.26, 0.67, 0), 0.005, 0.005, 10), M.steel);
  pt.add(cylinderBetween(V(-1.12, 0.64, -0.045), V(-1.12, 0.64, 0.045), 0.004, 0.004, 8), M.steel);
  pt.add(cylinderBetween(V(-1.12, 0.64, 0.045), V(-1.21, 0.64, 0.045), 0.004, 0.004, 8), M.steel);
  pt.add(cylinderBetween(V(-1.12, 0.64, -0.045), V(-1.21, 0.64, -0.045), 0.004, 0.004, 8), M.steel);
  pt.add(rbox(0.08, 0.025, 0.06, 0.005, -1.12, 0.51, 0), M.satinBlack);
  pt.add(tubeThrough([[-1.12, 0.64, 0.01], [-1.10, 0.58, 0.02], [-1.10, 0.52, 0.015]], 0.0035, 12, 8), M.steel);
  pt.flushTo(pitotGroup);

  // =========================================================
  // 09. PEDAL BOX (CNC Skeletonized Titanium Brake + Carbon Throttle + Heel Tray)
  // =========================================================
  const pedalGroup = registerSubGroup('pedals', 'pedals_internal', true);
  const pd = createCollector();
  // Machined carbon baseplate with recessed lightening pockets
  pd.add(rbox(0.28, 0.022, 0.25, 0.006, -1.10, 0.22, 0), M.carbon);
  // Machined aluminum heel-rest tray (left foot brake heel)
  pd.add(rbox(0.11, 0.026, 0.11, 0.005, -0.99, 0.245, 0.055), M.aluminium);
  pd.add(rbox(0.09, 0.012, 0.09, 0.003, -0.99, 0.260, 0.055), M.satinBlack);
  // CNC Skeletonized Titanium Brake Pedal (twin side struts + drilled footpad + pivot clevis)
  pd.add(cylinderBetween(V(-1.04, 0.24, 0.082), V(-1.07, 0.40, 0.082), 0.008, 0.011, 10), M.titanium);
  pd.add(cylinderBetween(V(-1.04, 0.24, 0.028), V(-1.07, 0.40, 0.028), 0.008, 0.011, 10), M.titanium);
  pd.add(cylinderBetween(V(-1.04, 0.24, 0.082), V(-1.06, 0.34, 0.028), 0.005, 0.005, 8), M.titanium);
  pd.add(cylinderBetween(V(-1.04, 0.24, 0.028), V(-1.06, 0.34, 0.082), 0.005, 0.005, 8), M.titanium);
  const brkPad = new RoundedBoxGeometry(0.016, 0.11, 0.078, 3, 0.005);
  brkPad.rotateZ(0.18);
  brkPad.translate(-1.07, 0.38, 0.055);
  pd.add(brkPad, M.aluminium);
  // Twin horizontal brake master cylinders + pushrods + braided AN hoses
  for (const dz of [0.075, 0.035]) {
    pd.add(cylinderBetween(V(-1.05, 0.27, dz), V(-1.21, 0.27, dz), 0.015, 0.015, 14), M.steel);
    pd.anFitting(V(-1.19, 0.285, dz), V(0, 1, 0), M.anRed, M.anBlue);
    pd.add(tubeThrough([[-1.19, 0.31, dz], [-1.14, 0.35, dz], [-1.07, 0.31, dz]], 0.005, 14, 8), M.steel);
  }
  // Curved Carbon-Fiber Throttle Pedal + CNC pivot arm + Rotary Drive-by-Wire Potentiometer Drum
  pd.add(cylinderBetween(V(-1.03, 0.24, -0.055), V(-1.06, 0.39, -0.055), 0.010, 0.014, 10), M.aluminium);
  const thrPad = new RoundedBoxGeometry(0.014, 0.145, 0.062, 3, 0.006);
  thrPad.rotateZ(0.22);
  thrPad.translate(-1.055, 0.37, -0.055);
  pd.add(thrPad, M.carbon);
  pd.add(cylinderBetween(V(-1.02, 0.26, -0.095), V(-1.02, 0.26, -0.015), 0.026, 0.026, 18), M.aluminium);
  pd.flushTo(pedalGroup);

  // =========================================================
  // 13. CUSTOM SCULPTED CARBON F1 BUCKET SEAT & HANS COLLAR
  // =========================================================
  const seatGroup = registerSubGroup('seat', 'seat_internal', true);
  const st = createCollector();

  // Ergonomic reclined F1 bucket-seat spine profile in XY (-X = Front legs, +X = Rear headrest)
  const seatCurve = new THREE.CatmullRomCurve3([
    V(-0.62, 0.26, 0),  // Front under-thigh lip
    V(-0.46, 0.20, 0),  // Mid-thigh scoop
    V(-0.28, 0.16, 0),  // Deep hip bucket
    V(-0.14, 0.22, 0),  // Lower lumbar curve
    V(-0.02, 0.37, 0),  // Mid-back reclined ~42°
    V( 0.09, 0.53, 0),  // Upper shoulders
    V( 0.16, 0.64, 0)   // Headrest support top
  ]);
  const spinePts = seatCurve.getPoints(24);

  // Build thick curved carbon shell extruded along Z (seat width = 0.34m)
  const shellShape = new THREE.Shape();
  const thickness = 0.024;
  for (let i = 0; i < spinePts.length; i++) {
    const p = spinePts[i];
    if (i === 0) shellShape.moveTo(p.x, p.y);
    else shellShape.lineTo(p.x, p.y);
  }
  for (let i = spinePts.length - 1; i >= 0; i--) {
    const p = spinePts[i];
    const t = seatCurve.getTangent(i / (spinePts.length - 1));
    // Outward normal (down/back)
    const nx = t.y, ny = -t.x;
    shellShape.lineTo(p.x + nx * thickness, p.y + ny * thickness);
  }
  shellShape.closePath();

  const shellGeo = new THREE.ExtrudeGeometry(shellShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.010,
    bevelSegments: 3
  });
  shellGeo.translate(0, 0, -0.17);
  st.add(shellGeo, M.carbon);

  // Sculpted Left & Right Contoured Side Bolsters (thigh + hip + rib wrap-around wings!)
  const bolsterShape = new THREE.Shape();
  bolsterShape.moveTo(-0.56, 0.24);
  bolsterShape.quadraticCurveTo(-0.34, 0.15, -0.14, 0.21);
  bolsterShape.quadraticCurveTo( 0.02, 0.34,  0.11, 0.56);
  bolsterShape.lineTo(0.03, 0.57);
  bolsterShape.quadraticCurveTo(-0.08, 0.43, -0.22, 0.33);
  bolsterShape.quadraticCurveTo(-0.38, 0.32, -0.54, 0.33);
  bolsterShape.closePath();

  for (const s of [1, -1]) {
    const bolGeo = new THREE.ExtrudeGeometry(bolsterShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2
    });
    bolGeo.translate(0, 0, s > 0 ? 0.155 : -0.179);
    st.add(bolGeo, M.carbon);

    // Matte Alcantara side-rib comfort bolster pad
    const ribPad = new RoundedBoxGeometry(0.22, 0.09, 0.018, 3, 0.008);
    ribPad.rotateZ(0.75);
    ribPad.translate(-0.06, 0.34, s * 0.148);
    st.add(ribPad, M.satinBlack);
  }

  // Soft Matte Alcantara FIA Foam Cushions (Headrest, Backrest & Thigh pads inside the carbon shell)
  const backPad = new RoundedBoxGeometry(0.022, 0.26, 0.27, 3, 0.009);
  backPad.rotateZ(-0.62); // Reclined BACKWARD parallel to backrest!
  backPad.translate(-0.02, 0.39, 0);
  st.add(backPad, M.satinBlack);

  const headPad = new RoundedBoxGeometry(0.026, 0.11, 0.19, 3, 0.010);
  headPad.rotateZ(-0.52);
  headPad.translate(0.11, 0.58, 0);
  st.add(headPad, M.satinBlack);

  const thighPad = new RoundedBoxGeometry(0.24, 0.022, 0.26, 3, 0.009);
  thighPad.rotateZ(-0.22);
  thighPad.translate(-0.42, 0.21, 0);
  st.add(thighPad, M.satinBlack);

  // Sculpted 3D Carbon HANS Device (Neck Yoke + Twin Shoulder Wings + Yellow Tethers!)
  const hansArch = new THREE.TorusGeometry(0.088, 0.016, 10, 24, Math.PI * 1.1);
  hansArch.rotateX(Math.PI / 2);
  hansArch.rotateY(-Math.PI / 2);
  hansArch.rotateZ(-0.45);
  hansArch.translate(0.06, 0.55, 0);
  st.add(hansArch, M.carbon);
  for (const s of [1, -1]) {
    const yokeArm = new RoundedBoxGeometry(0.14, 0.018, 0.042, 3, 0.007);
    yokeArm.rotateZ(0.55);
    yokeArm.translate(0.00, 0.49, s * 0.085);
    st.add(yokeArm, M.satinBlack);
    // Yellow FIA HANS helmet tether cord
    st.add(tubeThrough([
      [0.06, 0.56, s * 0.07],
      [0.00, 0.58, s * 0.10],
      [-0.07, 0.55, s * 0.08]
    ], 0.0055, 14, 8), M.tcamYellow);
  }
  st.flushTo(seatGroup);

  // =========================================================
  // 18. SIDE IMPACT STRUCTURES (Hollow Oval Carbon-Kevlar Spars + 4-Bolt Titanium Flanges)
  // =========================================================
  function hollowOvalSpar(len, rx, ry, wall) {
    const outer = new THREE.Shape();
    outer.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
    const inner = new THREE.Path();
    inner.absellipse(0, 0, rx - wall, ry - wall, 0, Math.PI * 2, true, 0);
    outer.holes.push(inner);
    return new THREE.ExtrudeGeometry(outer, { depth: len, bevelEnabled: false, curveSegments: 20 });
  }
  for (const s of [1, -1]) {
    const sisGroup = registerSubGroup('sis', s > 0 ? 'sis_L' : 'sis_R', true);
    const si = createCollector();
    const zStart = s > 0 ? 0.24 : -0.62;
    const zLow   = s > 0 ? 0.24 : -0.52;
    const sp1 = hollowOvalSpar(0.38, 0.044, 0.032, 0.008);
    sp1.translate(-0.08, 0.42, zStart);
    si.add(sp1, M.carbon);
    const sp2 = hollowOvalSpar(0.28, 0.040, 0.030, 0.008);
    sp2.translate(0.05, 0.20, zLow);
    si.add(sp2, M.carbon);
    // Visible Kevlar-ply yellow cutaway end-rings (matches sis.jpg!)
    const kev1 = hollowOvalSpar(0.010, 0.043, 0.031, 0.007);
    kev1.translate(-0.08, 0.42, s > 0 ? 0.618 : -0.628);
    si.add(kev1, M.kevlarAmber);
    // Machined 4-bolt oval Titanium mounting flanges at monocoque root
    const fl1 = hollowOvalSpar(0.018, 0.060, 0.046, 0.022);
    fl1.translate(-0.08, 0.42, s > 0 ? 0.23 : -0.248);
    si.add(fl1, M.aluminium);
    const fl2 = hollowOvalSpar(0.018, 0.054, 0.042, 0.020);
    fl2.translate(0.05, 0.20, s > 0 ? 0.23 : -0.248);
    si.add(fl2, M.aluminium);
    si.boltRing(V(-0.08, 0.42, s * 0.25), V(0, 0, s), 0.046, 4, 0.005, M.steel);
    si.flushTo(sisGroup);
  }

  // =========================================================
  // 14. AIRBOX, ROLL HOOP & T-CAM (Added only if CAD didn't provide T-Cam)
  // =========================================================
  const airboxGroup = registerSubGroup('airbox', 'airbox_tcam', false);
  if (airboxGroup.children.length === 0) {
    const ab = createCollector();
    ab.add(rbox(0.08, 0.07, 0.025, 0.006, 0.04, 0.99, 0), M.satinBlack);
    ab.add(rbox(0.09, 0.024, 0.22, 0.008, 0.04, 1.035, 0), M.tcamYellow);
    ab.flushTo(airboxGroup);
  }

  // =========================================================
  // 16. RADIATORS & INTERCOOLER (Textured Aluminum Fins + Carbon Shroud + AN Lines)
  // =========================================================
  for (const s of [1, -1]) {
    const radGroup = registerSubGroup('radiators', s > 0 ? 'radiators_L' : 'radiators_R', true);
    const rd = createCollector();
    const core = new THREE.BoxGeometry(0.50, 0.24, 0.055);
    core.rotateX(-s * 0.34);
    core.rotateY(s * 0.14);
    core.translate(0.32, 0.33, s * 0.46);
    rd.add(core, M.radiatorFin);

    // Carbon air-guide shroud frame on leading edge
    const shroud = new THREE.BoxGeometry(0.04, 0.26, 0.085);
    shroud.rotateX(-s * 0.34);
    shroud.rotateY(s * 0.14);
    shroud.translate(0.07, 0.33, s * 0.49);
    rd.add(shroud, M.carbon);

    for (const dy of [0.13, -0.13]) {
      const tank = new THREE.BoxGeometry(0.52, 0.036, 0.068);
      tank.rotateX(-s * 0.34);
      tank.rotateY(s * 0.14);
      tank.translate(0.32, 0.33 + dy, s * 0.46);
      rd.add(tank, M.aluminium);
    }
    rd.anFitting(V(0.55, 0.38, s * 0.42), V(1, 0, -s * 0.5).normalize(), M.anRed, M.anBlue);
    rd.anFitting(V(0.55, 0.26, s * 0.42), V(1, 0, -s * 0.5).normalize(), M.anRed, M.anBlue);
    rd.add(tubeThrough([[0.57, 0.38, s * 0.41], [0.65, 0.35, s * 0.28], [0.72, 0.32, s * 0.16]], 0.015, 16, 10), M.steel);
    rd.add(tubeThrough([[0.57, 0.26, s * 0.41], [0.65, 0.25, s * 0.28], [0.72, 0.24, s * 0.16]], 0.014, 16, 10), M.steel);
    rd.flushTo(radGroup);
  }

  // =========================================================
  // 22. SCULPTED KEVLAR FUEL CELL (Sloped F1 Bladder + Seam Straps + 12-Bolt Hatch)
  // =========================================================
  const fuelGroup = registerSubGroup('fuel-cell', 'fuel_internal', true);
  const fc = createCollector();
  // Authentic sculpted F1 fuel bladder profile in XY (sloped front hugs behind driver's seat!)
  const fuelShape = new THREE.Shape();
  fuelShape.moveTo(0.00, 0.20);
  fuelShape.lineTo(0.36, 0.20);
  fuelShape.lineTo(0.36, 0.56);
  fuelShape.lineTo(0.24, 0.60);
  fuelShape.lineTo(0.14, 0.52);
  fuelShape.lineTo(0.02, 0.34);
  fuelShape.closePath();
  const bladderGeo = new THREE.ExtrudeGeometry(fuelShape, {
    depth: 0.40,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.022,
    bevelSegments: 3
  });
  bladderGeo.translate(0, 0, -0.20);
  fc.add(bladderGeo, M.kevlarAmber);

  // Dark rubberized Kevlar reinforcement corner seams & waist strap
  fc.add(rbox(0.39, 0.028, 0.45, 0.008, 0.18, 0.34, 0), M.satinBlack);
  fc.add(rbox(0.028, 0.36, 0.45, 0.008, 0.26, 0.39, 0), M.satinBlack);
  // Bolted 12-stud billet aluminum fuel-pump access flange on top deck
  fc.add(cylinderBetween(V(0.24, 0.60, 0), V(0.24, 0.625, 0), 0.092, 0.096, 24), M.aluminium);
  fc.boltRing(V(0.24, 0.625, 0), V(0, 1, 0), 0.076, 12, 0.005, M.steel);
  // Dry-break quick-fill aluminum valve + top collector pump + coiled braided AN lines
  fc.add(cylinderBetween(V(0.22, 0.60, 0.14), V(0.22, 0.665, 0.14), 0.032, 0.034, 20), M.aluminium);
  fc.add(cylinderBetween(V(0.15, 0.56, -0.09), V(0.26, 0.56, -0.09), 0.026, 0.026, 16), M.titanium);
  fc.anFitting(V(0.26, 0.57, -0.09), V(1, 0, 0), M.anRed, M.anBlue);
  fc.anFitting(V(0.24, 0.62, 0.09), V(0, 0, 1), M.anRed, M.anBlue);
  fc.add(tubeThrough([[0.28, 0.57, -0.09], [0.34, 0.61, 0.0], [0.24, 0.63, 0.12]], 0.010, 18, 8), M.steel);
  fc.flushTo(fuelGroup);

  // =========================================================
  // 19. PLANK & TITANIUM SKID BLOCKS (Jabroc Wood Grain + FIA Wear Holes + Skid Plates)
  // =========================================================
  const plankGroup = registerSubGroup('plank', 'plank_internal', true);
  const pl = createCollector();
  pl.add(rbox(2.25, 0.018, 0.28, 0.004, 0.28, 0.03, 0), M.plankWood);
  // Flush brushed Titanium Skid Blocks with countersunk bolts + dark FIA thickness inspection holes
  for (const sx of [-0.62, -0.05, 0.55, 1.12]) {
    pl.add(rbox(0.22, 0.022, 0.24, 0.003, sx, 0.029, 0), M.aluminium);
    for (const dz of [-0.075, 0.075]) {
      pl.bolt(V(sx + 0.06, 0.018, dz), V(0, -1, 0), 0.007, 0.003, M.steel);
      pl.bolt(V(sx - 0.06, 0.018, dz), V(0, -1, 0), 0.007, 0.003, M.steel);
    }
    pl.add(cylinderBetween(V(sx + 0.24, 0.019, 0.06), V(sx + 0.24, 0.041, 0.06), 0.024, 0.024, 16), M.satinBlack);
    pl.add(cylinderBetween(V(sx + 0.24, 0.019, -0.06), V(sx + 0.24, 0.041, -0.06), 0.024, 0.024, 16), M.satinBlack);
  }
  pl.flushTo(plankGroup);

  // =========================================================
  // 28. STANDARD FIA ECU CUTAWAY (Stepped CNC Billet + Copper Bus + Toroid + Sealed Plug)
  // =========================================================
  const ecuGroup = registerSubGroup('ecu', 'ecu_internal', true);
  const ec = createCollector();
  // Stepped CNC billet aluminum outer frame with mounting ears
  ec.add(rbox(0.24, 0.075, 0.17, 0.008, -0.05, 0.22, -0.26), M.aluminium);
  ec.add(rbox(0.27, 0.016, 0.19, 0.004, -0.05, 0.19, -0.26), M.titanium);
  // Dark cutaway cavity revealing copper power busbar, green PCB divider & ferrite toroid ring
  ec.add(rbox(0.17, 0.025, 0.125, 0.003, -0.05, 0.252, -0.26), M.satinBlack);
  ec.add(rbox(0.12, 0.018, 0.055, 0.002, -0.07, 0.264, -0.24), M.copper);
  ec.add(rbox(0.010, 0.048, 0.11, 0.002, 0.00, 0.256, -0.26), M.pcbGreen);
  ec.add(bandX(0.025, 0.262, -0.27, 0.018, 0.007), M.satinBlack); // Ferrite choke ring
  // Bottom orange-gasket sealed waterproof multi-pin connector (matches ecu.jpg!)
  ec.add(rbox(0.055, 0.028, 0.075, 0.006, -0.09, 0.168, -0.26), M.satinBlack);
  ec.add(rbox(0.058, 0.010, 0.078, 0.003, -0.09, 0.180, -0.26), M.hvOrange);
  for (let i = 0; i < 4; i++) {
    ec.add(cylinderBetween(V(0.07, 0.22, -0.31 + i * 0.033), V(0.105, 0.22, -0.31 + i * 0.033), 0.013, 0.013, 12), M.steel);
  }
  ec.flushTo(ecuGroup);

  // =========================================================
  // 21. 350 kW ERS (Crinkled Gold-Foil Battery + Finned Inverter + MGU-K)
  // =========================================================
  const ersGroup = registerSubGroup('ers', 'ers_internal', true);
  const ers = createCollector();
  ers.add(rbox(0.36, 0.085, 0.26, 0.014, 0.22, 0.14, 0), M.carbon);
  ers.add(rbox(0.34, 0.055, 0.24, 0.010, 0.22, 0.20, 0), M.goldFoil);
  for (let i = 0; i < 5; i++) {
    const rib = new THREE.BoxGeometry(0.34, 0.006, 0.012);
    rib.translate(0.22, 0.232, -0.09 + i * 0.045);
    ers.add(rib, M.aluminium);
  }
  ers.add(rbox(0.16, 0.075, 0.14, 0.010, 0.18, 0.268, -0.05), M.aluminium);
  for (let i = 0; i < 7; i++) {
    const fin = new THREE.BoxGeometry(0.145, 0.005, 0.125);
    fin.translate(0.18, 0.308 + i * 0.006, -0.05);
    ers.add(fin, M.steel);
  }
  ers.add(cylinderBetween(V(0.42, 0.18, 0.135), V(0.64, 0.18, 0.135), 0.056, 0.056, 28), M.aluminium);
  ers.add(cylinderBetween(V(0.44, 0.18, 0.135), V(0.60, 0.18, 0.135), 0.058, 0.058, 24), M.ersAccent);
  for (let i = 0; i < 8; i++) ers.add(bandX(0.45 + i * 0.02, 0.18, 0.135, 0.060, 0.0035), M.magnesium);
  ers.add(cylinderBetween(V(0.415, 0.18, 0.135), V(0.425, 0.18, 0.135), 0.070, 0.070, 24), M.magnesium);
  ers.boltRing(V(0.414, 0.18, 0.135), V(-1, 0, 0), 0.062, 8, 0.004, M.steel);
  ers.anFitting(V(0.58, 0.24, 0.135), V(0, 1, 0), M.anRed, M.anBlue);
  ers.add(rbox(0.04, 0.032, 0.07, 0.005, 0.41, 0.20, 0.06), M.hvOrange);
  ers.add(tubeThrough([[0.26, 0.26, 0.02], [0.36, 0.25, 0.09], [0.46, 0.23, 0.135]], 0.012, 18, 10), M.hvOrange);
  ers.add(tubeThrough([[0.26, 0.24, -0.02], [0.38, 0.22, 0.05], [0.54, 0.23, 0.135]], 0.011, 18, 10), M.hvOrange);
  ers.flushTo(ersGroup);

  // =========================================================
  // 22. 1.6L V6 ICE POWER UNIT (CNC Block + Carbon Plenum + Gold Heatshield + AN Lines)
  // =========================================================
  const puGroup = registerSubGroup('power-unit', 'pu_internal', true);
  const pu = createCollector();

  const ICE_X0 = 0.47;
  const ICE_X1 = 1.02;
  const ICE_CX = (ICE_X0 + ICE_X1) * 0.5;
  const LEN = ICE_X1 - ICE_X0;
  const CRANK_Y = 0.21;
  const BANK = Math.PI / 4;

  pu.add(rbox(LEN, 0.19, 0.24, 0.025, ICE_CX, CRANK_Y - 0.01, 0), M.aluminium);
  pu.add(rbox(LEN * 0.9, 0.055, 0.19, 0.018, ICE_CX, CRANK_Y - 0.12, 0), M.magnesium);
  pu.add(rbox(0.055, 0.26, 0.24, 0.018, ICE_X0 - 0.03, 0.28, 0), M.aluminium);
  // Gold heat-shield inside V-valley
  pu.add(rbox(LEN * 0.72, 0.06, 0.11, 0.01, ICE_CX, 0.34, 0), M.goldFoil);

  const CYL_X = [0, 1, 2].map(i => ICE_X0 + 0.09 + i * 0.175);
  for (const s of [1, -1]) {
    const dir = V(0, Math.cos(BANK), s * Math.sin(BANK));
    const out = V(0, -Math.sin(BANK), s * Math.cos(BANK));
    const at = (x, up, side) => V(x, CRANK_Y, 0).addScaledVector(dir, up).addScaledVector(out, side);

    const bank = new RoundedBoxGeometry(LEN * 0.92, 0.19, 0.115, 3, 0.018);
    bank.rotateX(-s * BANK);
    const bc = V(ICE_CX, CRANK_Y, 0).addScaledVector(dir, 0.12);
    bank.translate(bc.x, bc.y, bc.z);
    pu.add(bank, M.engineBlack);

    const cam = new RoundedBoxGeometry(LEN * 0.88, 0.042, 0.10, 3, 0.015);
    cam.rotateX(-s * BANK);
    const cc = V(ICE_CX, CRANK_Y, 0).addScaledVector(dir, 0.228);
    cam.translate(cc.x, cc.y, cc.z);
    pu.add(cam, M.camRed);

    pu.anFitting(V(ICE_X0 + 0.06, 0.36, s * 0.15), V(-0.6, 0.6, s * 0.5).normalize(), M.anRed, M.anBlue);

    for (let i = 0; i < 7; i++) {
      const rx = ICE_X0 + 0.04 + (i / 6) * (LEN - 0.08);
      const rib = new THREE.BoxGeometry(0.008, 0.14, 0.012);
      rib.rotateX(-s * BANK);
      const rc = at(rx, 0.125, 0.06);
      rib.translate(rc.x, rc.y, rc.z);
      pu.add(rib, M.magnesium);
      for (const side of [0.042, -0.042]) pu.bolt(at(rx, 0.248, side), dir, 0.005, 0.007, M.steel);
    }

    CYL_X.forEach((cx, idx) => {
      const coil = new THREE.CylinderGeometry(0.014, 0.014, 0.032, 10);
      coil.rotateX(-s * BANK);
      const cp = V(cx, CRANK_Y, 0).addScaledVector(dir, 0.258);
      coil.translate(cp.x, cp.y, cp.z);
      pu.add(coil, M.satinBlack);
      pu.add(tubeThrough([at(cx, 0.20, -0.048), V(cx, 0.41, s * 0.078), V(cx, 0.39, s * 0.025)], 0.013, 14, 10), M.magnesium);
      const hdrPts = [
        V(cx, 0.29, s * 0.18), V(cx + 0.03, 0.25, s * 0.235), V(cx + 0.11, 0.19, s * 0.235),
        V(0.95, 0.19, s * (0.20 - idx * 0.012)), V(1.06, 0.28, s * 0.13)
      ];
      pu.add(tubeThrough(hdrPts, 0.016, 26, 10), M.inconel);
    });

    pu.add(tubeThrough(CYL_X.map(cx => at(cx, 0.22, -0.058)), 0.006, 16, 8), M.aluminium);
  }

  pu.add(rbox(0.50, 0.11, 0.16, 0.045, ICE_CX, 0.42, 0), M.carbon);
  pu.add(tubeThrough([[0.34, 0.58, 0], [0.42, 0.50, 0], [0.52, 0.44, 0]], 0.048, 20, 14), M.carbon);
  pu.add(bandX(ICE_X1, 0.24, 0, 0.118, 0.011), M.magnesium);
  pu.boltRing(V(ICE_X1 + 0.006, 0.24, 0), V(1, 0, 0), 0.118, 12, 0.0055, M.steel);
  pu.flushTo(puGroup);

  // =========================================================
  // 23. SPLIT TURBOCHARGER (With 3D Multi-Blade Impellers + Inconel Exhaust)
  // =========================================================
  const turboGroup = registerSubGroup('turbo', 'turbo_internal', true);
  const tb = createCollector();
  const TY = 0.41;
  const compSnail = new THREE.TorusGeometry(0.058, 0.028, 14, 32);
  compSnail.rotateY(Math.PI / 2);
  compSnail.translate(1.05, TY, 0);
  tb.add(compSnail, M.aluminium);

  // Visible 3D multi-blade compressor impeller wheel at front inlet
  for (const g of impellerWheel(1.02, TY, 0, 0.046, 10, false)) tb.add(g, M.gearSteel);

  const turbSnail = new THREE.TorusGeometry(0.064, 0.036, 14, 32);
  turbSnail.rotateY(Math.PI / 2);
  turbSnail.translate(1.18, TY, 0);
  tb.add(turbSnail, M.goldFoil);

  // Visible 3D turbine impeller wheel on hot side
  for (const g of impellerWheel(1.21, TY, 0, 0.048, 11, false)) tb.add(g, M.inconel);

  tb.add(cylinderBetween(V(1.00, TY, 0), V(1.22, TY, 0), 0.042, 0.042, 24), M.steel);
  tb.add(tubeThrough([[1.05, TY + 0.05, 0.03], [1.00, 0.48, 0.05], [0.96, 0.44, 0.03]], 0.024, 16, 10), M.aluminium);
  tb.add(cylinderBetween(V(1.19, TY + 0.05, -0.05), V(1.19, TY + 0.12, -0.07), 0.022, 0.018, 14), M.goldFoil);
  tb.add(tubeThrough([[1.21, TY, 0], [1.46, 0.42, 0], [1.86, 0.40, 0]], 0.042, 28, 16), M.inconel);
  tb.flushTo(turboGroup);

  // =========================================================
  // 24. TRUE 3D CUTAWAY 8-SPEED SEAMLESS GEARBOX (Exposed Toothed Steel Gears!)
  // =========================================================
  const gbGroup = registerSubGroup('gearbox', 'gearbox', false);
  const gb = createCollector();

  // Open-sided & open-top carbon casing (Right wall + Bottom wall -> LEFT & TOP fully open museum cutaway!)
  gb.add(rbox(0.62, 0.24, 0.032, 0.008, 1.36, 0.29, -0.115), M.carbon); // Right wall
  gb.add(rbox(0.62, 0.030, 0.24, 0.008, 1.36, 0.165, 0), M.carbon);    // Bottom wall

  // Vivid Crimson-Red Cutaway Cross-Section Frame (matches real F1 cutaway photo!)
  gb.add(rbox(0.60, 0.018, 0.022, 0.003, 1.36, 0.405, -0.105), M.cutawayRed);
  gb.add(rbox(0.60, 0.018, 0.018, 0.003, 1.36, 0.180,  0.112), M.cutawayRed);
  gb.add(rbox(0.022, 0.23, 0.22,  0.004, 1.06, 0.29,  -0.005), M.cutawayRed);
  gb.add(rbox(0.022, 0.23, 0.22,  0.004, 1.66, 0.29,  -0.005), M.cutawayRed);

  // Front Carbon Multi-Plate Clutch Drum + Input Bellhousing
  gb.add(cylinderBetween(V(1.01, 0.29, 0), V(1.07, 0.29, 0), 0.078, 0.082, 24), M.titanium);
  gb.boltRing(V(1.01, 0.29, 0), V(-1, 0, 0), 0.092, 12, 0.006, M.steel);

  // Upper Main Input Shaft + Lower Layshaft Axles
  gb.add(cylinderBetween(V(1.06, 0.33, 0.015), V(1.65, 0.33, 0.015), 0.022, 0.022, 16), M.steel);
  gb.add(cylinderBetween(V(1.08, 0.225, 0.025), V(1.63, 0.225, 0.025), 0.018, 0.018, 16), M.steel);

  // 8 ACTUAL 3D TOOTHED STEEL SEAMLESS GEARS (Progressive ratio sizes 1st -> 8th!)
  for (let i = 0; i < 8; i++) {
    const gx = 1.12 + i * 0.064;
    const rMain = 0.056 + (i * 0.0028);
    const rLay  = 0.068 - (i * 0.0028);
    gb.add(toothedGearX(gx, 0.33, 0.015, rMain, 0.032, 18 + (i % 3) * 2), M.gearSteel);
    gb.add(toothedGearX(gx, 0.225, 0.025, rLay, 0.028, 16 + ((7 - i) % 3) * 2), M.aluminium);
    if (i % 2 === 0) {
      gb.add(bandX(gx + 0.032, 0.33, 0.015, rMain * 0.64, 0.008), M.magnesium);
    }
  }

  // Rear Crown Wheel & Bolted Differential Assembly
  gb.add(toothedGearX(1.69, 0.29, 0.01, 0.092, 0.038, 24), M.gearSteel);
  gb.add(rbox(0.24, 0.15, 0.16, 0.018, 1.80, 0.29, 0), M.titanium);
  for (const s of [1, -1]) {
    const diff = new THREE.CylinderGeometry(0.064, 0.064, 0.034, 20);
    diff.rotateX(Math.PI / 2);
    diff.translate(1.69, 0.29, s * 0.115);
    gb.add(diff, M.magnesium);
    gb.boltRing(V(1.69, 0.29, s * 0.135), V(0, 0, s), 0.052, 8, 0.005, M.steel);
  }

  // Top Hydraulic Shift-Actuator Manifold + AN Fittings
  gb.add(rbox(0.22, 0.042, 0.08, 0.007, 1.28, 0.43, -0.06), M.aluminium);
  gb.anFitting(V(1.16, 0.435, -0.04), V(-1, 0, 0), M.anRed, M.anBlue);
  for (let i = 0; i < 4; i++) {
    gb.add(cylinderBetween(V(1.20 + i * 0.045, 0.45, -0.06), V(1.20 + i * 0.045, 0.485, -0.06), 0.012, 0.012, 10), M.satinBlack);
  }
  gb.flushTo(gbGroup);

  // =========================================================
  // 26. REAR IMPACT STRUCTURE (RIS) & GLOWING RED RAIN / ERS LIGHT
  // =========================================================
  const risGroup = registerSubGroup('ris', 'ris', false);
  const ri = createCollector();
  ri.add(rbox(0.42, 0.11, 0.13, 0.022, 2.02, 0.29, 0), M.carbon);
  ri.add(rbox(0.028, 0.068, 0.092, 0.006, 2.24, 0.29, 0), M.satinBlack);
  ri.add(rbox(0.012, 0.052, 0.074, 0.003, 2.256, 0.29, 0), M.rainRed);
  ri.flushTo(risGroup);

  // =========================================================
  // 08. CENTER-LOCK WHEEL NUT & ZYLON WHEEL TETHERS (4 Corners — Matches wheel-nut.jpg!)
  // =========================================================
  const corners = [
    { key: 'FL', x: -1.52, z:  0.84, s:  1 },
    { key: 'FR', x: -1.52, z: -0.84, s: -1 },
    { key: 'RL', x:  1.56, z:  0.84, s:  1 },
    { key: 'RR', x:  1.56, z: -0.84, s: -1 }
  ];
  for (const c of corners) {
    const wnGroup = registerSubGroup('wheel-nut', `wheel_nut_${c.key}`, true);
    const wn = createCollector();
    // Stepped Anodized Gold Hexagonal Center-Lock Wheel Nut + recessed silver inner bore
    wn.add(cylinderBetween(V(c.x, 0.34, c.z), V(c.x, 0.34, c.z + c.s * 0.055), 0.052, 0.058, 6), M.goldFoil);
    wn.add(cylinderBetween(V(c.x, 0.34, c.z + c.s * 0.045), V(c.x, 0.34, c.z + c.s * 0.072), 0.036, 0.042, 18), M.steel);
    wn.add(cylinderBetween(V(c.x, 0.34, c.z + c.s * 0.068), V(c.x, 0.34, c.z + c.s * 0.076), 0.022, 0.022, 16), M.satinBlack);
    // Brushed Titanium Splined Wheel Spindle Hub behind nut
    wn.add(cylinderBetween(V(c.x, 0.34, c.z - c.s * 0.07), V(c.x, 0.34, c.z), 0.038, 0.044, 20), M.aluminium);
    // Braided White-Silver Zylon Tether Cable with twin forged titanium clevis U-shackles
    wn.add(tubeThrough([
      [c.x, 0.35, c.z - c.s * 0.08],
      [c.x * 0.92, 0.37, c.z * 0.62],
      [c.x * 0.85, 0.38, c.s * 0.22]
    ], 0.010, 18, 10), M.steel);
    wn.add(rbox(0.026, 0.024, 0.038, 0.004, c.x * 0.85, 0.38, c.s * 0.22), M.titanium);
    wn.flushTo(wnGroup);

    // =========================================================
    // 05. CARBON BRAKE DUCTS & 18-INCH AERO WHEEL COVERS (Matches brake-ducts.jpg!)
    // =========================================================
    const bdGroup = registerSubGroup('brake-ducts', `brake_ducts_${c.key}`, true);
    const bd = createCollector();
    // Sculpted Dual-Channel Carbon Cooling Scoop (upper & lower carbon intake hoods + dark duct openings)
    bd.add(rbox(0.18, 0.24, 0.078, 0.020, c.x - 0.03, 0.35, c.s * 0.67), M.carbon);
    bd.add(rbox(0.11, 0.055, 0.058, 0.008, c.x - 0.11, 0.43, c.s * 0.67), M.satinBlack); // Upper scoop mouth
    bd.add(rbox(0.11, 0.065, 0.064, 0.008, c.x - 0.11, 0.27, c.s * 0.67), M.satinBlack); // Lower scoop mouth
    // Brushed Titanium Upright Mounting Bracket
    bd.add(rbox(0.025, 0.22, 0.065, 0.006, c.x + 0.06, 0.35, c.s * 0.67), M.aluminium);
    // Sculpted Circular 18-Inch Matte Carbon Aero Wheel Cover Disc (sits outboard beside scoop)
    const coverDisc = new THREE.CylinderGeometry(0.19, 0.20, 0.018, 28);
    coverDisc.rotateX(Math.PI / 2);
    coverDisc.translate(c.x, 0.34, c.s * 0.77);
    bd.add(coverDisc, M.carbon);
    const coverHub = new THREE.CylinderGeometry(0.058, 0.068, 0.024, 20);
    coverHub.rotateX(Math.PI / 2);
    coverHub.translate(c.x, 0.34, c.s * 0.77);
    bd.add(coverHub, M.satinBlack);
    bd.flushTo(bdGroup);
  }

  // =========================================================
  // 10. STEERING RACK & HYDRAULIC POWER STEERING COLUMN (Matches steering-rack.jpg!)
  // =========================================================
  const srGroup = registerSubGroup('steering-rack', 'steering_rack_internal', true);
  const sr = createCollector();
  // Cutaway CNC Billet Titanium Rack Tube with visible toothed spiral rack inside!
  sr.add(cylinderBetween(V(-1.24, 0.31, -0.28), V(-1.24, 0.31, -0.04), 0.028, 0.028, 20), M.aluminium);
  sr.add(cylinderBetween(V(-1.24, 0.31,  0.14), V(-1.24, 0.31,  0.28), 0.028, 0.028, 20), M.aluminium);
  sr.add(cylinderBetween(V(-1.24, 0.31, -0.58), V(-1.24, 0.31,  0.58), 0.011, 0.011, 14), M.titanium);
  // Machined spiral rack teeth visible in cutaway window
  for (let i = 0; i < 9; i++) {
    sr.add(cylinderBetween(V(-1.24, 0.31, -0.04 + i * 0.020), V(-1.24, 0.31, -0.03 + i * 0.020), 0.024, 0.024, 14), M.gearSteel);
  }
  // Compact Billet Hydraulic Rotary Servo Valve Block + Red/Blue AN Braided Lines
  sr.add(rbox(0.075, 0.072, 0.13, 0.008, -1.24, 0.365, -0.10), M.aluminium);
  sr.anFitting(V(-1.24, 0.37, -0.03), V(0, 0, 1), M.anRed, M.anBlue);
  sr.anFitting(V(-1.24, 0.35, -0.03), V(0, 0, 1), M.anRed, M.anBlue);
  sr.add(tubeThrough([[-1.24, 0.37, -0.01], [-1.20, 0.38, 0.05], [-1.18, 0.34, 0.07]], 0.006, 14, 8), M.steel);
  // Carbon Telescopic Steering Column + Titanium Universal Joint + Anodized Gold Quick-Release Boss
  sr.add(cylinderBetween(V(-1.22, 0.33, 0), V(-0.76, 0.52, 0), 0.018, 0.018, 16), M.carbon);
  sr.add(rbox(0.048, 0.042, 0.042, 0.008, -0.75, 0.525, 0), M.aluminium); // U-Joint yoke
  sr.add(cylinderBetween(V(-0.72, 0.54, 0), V(-0.64, 0.58, 0), 0.032, 0.030, 20), M.goldFoil);
  sr.add(cylinderBetween(V(-0.64, 0.58, 0), V(-0.61, 0.595, 0), 0.024, 0.024, 18), M.satinBlack);
  sr.flushTo(srGroup);

  // =========================================================
  // 25. T-TRAY (FLOOR BIB) & TUNGSTEN BALLAST WEIGHTS (Matches t-tray.jpg!)
  // =========================================================
  const ttGroup = registerSubGroup('t-tray', 't_tray_internal', true);
  const tt = createCollector();
  // Curved Carbon T-Tray Bib Leading Edge + Raised Central Keel Spine
  tt.add(rbox(0.56, 0.022, 0.38, 0.010, -0.92, 0.055, 0), M.carbon);
  tt.add(rbox(0.28, 0.032, 0.16, 0.012, -1.08, 0.062, 0), M.carbon);
  tt.add(rbox(0.46, 0.036, 0.09, 0.014, -0.88, 0.074, 0), M.carbon);
  // Articulated Titanium Heim-Joint Bib Stay Rod with Eyelet Ring on Top!
  tt.add(cylinderBetween(V(-1.02, 0.075, 0), V(-1.02, 0.27, 0), 0.011, 0.011, 14), M.aluminium);
  tt.add(bandX(-1.02, 0.285, 0, 0.022, 0.007), M.aluminium);
  // 4 Chamfered Heavy Tungsten Ballast Plates Bolted Flush in Pockets (4 Hex Bolts Each!)
  for (const bx of [-1.00, -0.80]) {
    for (const bz of [-0.11, 0.11]) {
      tt.add(rbox(0.15, 0.030, 0.115, 0.005, bx, 0.072, bz), M.magnesium);
      for (const dx of [-0.048, 0.048]) {
        for (const dz of [-0.034, 0.034]) {
          tt.bolt(V(bx + dx, 0.087, bz + dz), V(0, 1, 0), 0.005, 0.004, M.steel);
        }
      }
    }
  }
  tt.flushTo(ttGroup);

  // =========================================================
  // 31. HIGH-PRESSURE HYDRAULICS & PNEUMATIC VALVE BOTTLE
  // =========================================================
  const hyGroup = registerSubGroup('hydraulics', 'hydraulics_internal', true);
  const hy = createCollector();
  // Multi-port CNC billet hydraulic valve manifold block
  hy.add(rbox(0.24, 0.085, 0.12, 0.010, 0.44, 0.34, -0.20), M.aluminium);
  for (let i = 0; i < 6; i++) {
    hy.add(cylinderBetween(V(0.35 + i * 0.036, 0.382, -0.20), V(0.35 + i * 0.036, 0.425, -0.20), 0.011, 0.011, 12), M.satinBlack);
  }
  hy.anFitting(V(0.56, 0.35, -0.17), V(1, 0, 0), M.anRed, M.anBlue);
  hy.anFitting(V(0.56, 0.35, -0.23), V(1, 0, 0), M.anRed, M.anBlue);
  // Carbon-wrapped cylindrical high-pressure pneumatic air bottle + titanium regulator
  hy.add(cylinderBetween(V(0.34, 0.25, -0.22), V(0.58, 0.25, -0.22), 0.042, 0.042, 24), M.carbon);
  hy.add(cylinderBetween(V(0.58, 0.25, -0.22), V(0.62, 0.25, -0.22), 0.022, 0.032, 18), M.titanium);
  hy.add(tubeThrough([[0.61, 0.26, -0.22], [0.64, 0.34, -0.20], [0.56, 0.35, -0.19]], 0.008, 16, 8), M.steel);
  hy.flushTo(hyGroup);

  // =========================================================
  // 23. DRY-SUMP OIL TANK (Sculpted Carbon + TIG Titanium Base + Sight Glass — Matches oil-tank.jpg!)
  // =========================================================
  const otGroup = registerSubGroup('oil-tank', 'oil_tank_internal', true);
  const ot = createCollector();
  // Sculpted cylindrical/bulged carbon upper body + TIG-welded titanium sump base!
  ot.add(cylinderBetween(V(0.40, 0.19, 0), V(0.40, 0.29, 0), 0.098, 0.082, 24), M.inconel); // Welded titanium lower sump
  ot.add(cylinderBetween(V(0.40, 0.29, 0), V(0.40, 0.52, 0), 0.082, 0.102, 24), M.carbon);  // Glossy carbon upper body
  const bulge = new THREE.SphereGeometry(0.086, 18, 14);
  bulge.scale(1.0, 1.35, 0.95);
  bulge.translate(0.36, 0.36, 0);
  ot.add(bulge, M.carbon);
  // Bolted billet aluminum swirl-pot top cap (10 bolts)
  ot.add(cylinderBetween(V(0.40, 0.52, 0), V(0.40, 0.555, 0), 0.072, 0.076, 24), M.aluminium);
  ot.boltRing(V(0.40, 0.555, 0), V(0, 1, 0), 0.062, 10, 0.005, M.steel);
  // Visible Amber Oil Sight-Glass Level Gauge Tube on Left Side (+Z)
  ot.add(rbox(0.036, 0.14, 0.022, 0.005, 0.42, 0.37, 0.098), M.aluminium);
  ot.add(cylinderBetween(V(0.42, 0.31, 0.106), V(0.42, 0.43, 0.106), 0.012, 0.012, 14), M.goldFoil);
  // Sweeping Braided Stainless Feed & Scavenge Hoses + Red/Blue AN Fittings
  ot.anFitting(V(0.48, 0.44, 0.06), V(1, 0, 0), M.anRed, M.anBlue);
  ot.anFitting(V(0.48, 0.32, 0.06), V(1, 0, 0), M.anRed, M.anBlue);
  ot.add(tubeThrough([[0.50, 0.44, 0.06], [0.58, 0.40, 0.12], [0.60, 0.28, 0.08]], 0.012, 18, 10), M.steel);
  ot.add(tubeThrough([[0.50, 0.32, 0.06], [0.57, 0.28, 0.11], [0.58, 0.22, 0.04]], 0.011, 18, 10), M.steel);
  ot.flushTo(otGroup);

  // =========================================================
  // 14. FIA FIRE EXTINGUISHER & 4-LED HV MARSHAL SAFETY (Matches fire-safety.jpg!)
  // =========================================================
  const fsGroup = registerSubGroup('fire-safety', 'fire_safety_internal', true);
  const fs = createCollector();
  // Glossy Red + Carbon-Banded FIA Fire Suppression Bottle with Billet Mounting Clamps
  fs.add(cylinderBetween(V(-0.68, 0.24, 0.14), V(-0.44, 0.24, 0.14), 0.052, 0.052, 24), M.camRed);
  fs.add(cylinderBetween(V(-0.62, 0.24, 0.14), V(-0.50, 0.24, 0.14), 0.054, 0.054, 24), M.carbon);
  fs.add(bandX(-0.62, 0.24, 0.14, 0.056, 0.008), M.aluminium);
  fs.add(bandX(-0.50, 0.24, 0.14, 0.056, 0.008), M.aluminium);
  // Top Valve + Brass Pressure Gauge + Coiled Stainless Suppression Hose & Nozzle
  fs.add(cylinderBetween(V(-0.44, 0.24, 0.14), V(-0.37, 0.24, 0.14), 0.018, 0.038, 18), M.aluminium);
  fs.add(cylinderBetween(V(-0.40, 0.24, 0.16), V(-0.40, 0.24, 0.19), 0.018, 0.018, 16), M.goldFoil);
  fs.add(tubeThrough([[-0.38, 0.25, 0.14], [-0.30, 0.31, 0.10], [-0.20, 0.34, 0.06]], 0.009, 16, 8), M.steel);
  // Carbon 4-LED HV Status Indicator Pod (2 Glowing Green + 2 Glowing Red LEDs!) + Red Marshal T-Handle!
  fs.add(rbox(0.11, 0.085, 0.045, 0.008, -0.40, 0.42, 0.14), M.carbon);
  for (const dy of [0.020, -0.020]) {
    fs.add(cylinderBetween(V(-0.425, 0.42 + dy, 0.16), V(-0.425, 0.42 + dy, 0.172), 0.013, 0.013, 14), M.ersAccent);
    fs.add(cylinderBetween(V(-0.380, 0.42 + dy, 0.16), V(-0.380, 0.42 + dy, 0.172), 0.013, 0.013, 14), M.rainRed);
  }
  // Red Anodized Emergency Pull T-Handle
  fs.add(rbox(0.065, 0.018, 0.018, 0.005, -0.32, 0.34, 0.16), M.camRed);
  fs.add(cylinderBetween(V(-0.32, 0.34, 0.16), V(-0.32, 0.30, 0.16), 0.008, 0.008, 10), M.camRed);
  fs.flushTo(fsGroup);

  // =========================================================
  // 15. DRIVER DRINK SYSTEM, RADIO ANTENNA & BIOMETRIC KIT (Matches driver-drink.jpg!)
  // =========================================================
  const ddGroup = registerSubGroup('driver-drink', 'driver_drink_internal', true);
  const dd = createCollector();
  // Sculpted Quilted Amber Kevlar Drink Pouch with Black Trim & Dual Quick-Disconnect Couplings
  dd.add(rbox(0.22, 0.16, 0.065, 0.024, -0.32, 0.29, -0.18), M.kevlarAmber);
  dd.add(rbox(0.23, 0.022, 0.072, 0.006, -0.32, 0.36, -0.18), M.satinBlack);
  dd.add(cylinderBetween(V(-0.21, 0.31, -0.18), V(-0.16, 0.31, -0.18), 0.014, 0.014, 14), M.satinBlack);
  dd.add(cylinderBetween(V(-0.21, 0.25, -0.18), V(-0.16, 0.25, -0.18), 0.014, 0.014, 14), M.satinBlack);
  // Finned Black Miniature Electric Peristaltic Pump + Translucent Silicone Bite-Valve Tube
  dd.add(rbox(0.055, 0.055, 0.036, 0.008, -0.13, 0.34, -0.18), M.satinBlack);
  dd.add(tubeThrough([[-0.16, 0.31, -0.18], [-0.13, 0.34, -0.18], [-0.16, 0.46, -0.14], [-0.22, 0.58, -0.06]], 0.007, 22, 8), M.aluminium);
  // Carbon Radio Antenna Mast with Gold SMA Base
  dd.add(cylinderBetween(V(-0.88, 0.54, 0.04), V(-0.88, 0.57, 0.04), 0.010, 0.010, 12), M.goldFoil);
  dd.add(cylinderBetween(V(-0.88, 0.57, 0.04), V(-0.88, 0.75, 0.04), 0.005, 0.008, 12), M.carbon);
  dd.flushTo(ddGroup);

  // =========================================================
  // 29. FIA ACCIDENT DATA RECORDER (ADR BLACK BOX) & WIRING LOOM (Matches adr-loom.jpg!)
  // =========================================================
  const adGroup = registerSubGroup('adr-loom', 'adr_loom_internal', true);
  const ad = createCollector();
  // Chamfered Armored Anodized Orange ADR Body + Bolted Titanium Endplates + Gold-Pin Deutsch Plug!
  ad.add(rbox(0.17, 0.082, 0.115, 0.014, -0.22, 0.21, 0.22), M.hvOrange);
  ad.add(rbox(0.022, 0.088, 0.122, 0.006, -0.135, 0.21, 0.22), M.aluminium);
  ad.add(rbox(0.022, 0.088, 0.122, 0.006, -0.305, 0.21, 0.22), M.aluminium);
  ad.boltRing(V(-0.124, 0.21, 0.22), V(1, 0, 0), 0.048, 4, 0.005, M.steel);
  // Circular Military-Spec Deutsch Connector + Gold Pins
  ad.add(cylinderBetween(V(-0.125, 0.21, 0.22), V(-0.085, 0.21, 0.22), 0.024, 0.024, 18), M.steel);
  ad.add(cylinderBetween(V(-0.088, 0.21, 0.22), V(-0.075, 0.21, 0.22), 0.018, 0.018, 16), M.goldFoil);
  // Hand-Laced Black DR-25 Wiring Loom Branching into 4 Colored Tefzel Sensor Pigtails + Plugs!
  ad.add(tubeThrough([[-0.98, 0.26, 0.18], [-0.45, 0.22, 0.21], [-0.075, 0.21, 0.22], [0.35, 0.24, 0.18], [0.75, 0.28, 0.14]], 0.013, 28, 10), M.satinBlack);
  const branchMats = [M.camRed, M.anBlue, M.tcamYellow, M.ersAccent];
  branchMats.forEach((bm, idx) => {
    const dz = 0.16 + idx * 0.036;
    ad.add(tubeThrough([[-0.08, 0.21, 0.22], [0.02, 0.20, dz], [0.09, 0.20, dz]], 0.0055, 14, 8), bm);
    ad.add(cylinderBetween(V(0.09, 0.20, dz), V(0.115, 0.20, dz), 0.009, 0.009, 12), M.steel);
  });
  ad.flushTo(adGroup);

  // =========================================================
  // 36. REAR SUSPENSION & TITANIUM DRIVESHAFTS (Separated from Gearbox!)
  // =========================================================
  for (const s of [1, -1]) {
    const rsGroup = registerSubGroup('rear-susp', s > 0 ? 'rear_susp_L' : 'rear_susp_R', false);
    const rs = createCollector();
    // Gleaming CNC Titanium Driveshaft + Tripod CV boots
    rs.add(cylinderBetween(V(1.62, 0.29, s * 0.14), V(1.58, 0.33, s * 0.72), 0.018, 0.018, 18), M.gearSteel);
    rs.add(cylinderBetween(V(1.61, 0.295, s * 0.16), V(1.60, 0.30, s * 0.24), 0.032, 0.026, 16), M.satinBlack);
    rs.add(cylinderBetween(V(1.59, 0.325, s * 0.62), V(1.58, 0.33, s * 0.70), 0.026, 0.032, 16), M.satinBlack);
    // Carbon airfoil double wishbones + diagonal pull-rod + inboard rocker
    rs.add(cylinderBetween(V(1.38, 0.40, s * 0.14), V(1.56, 0.44, s * 0.70), 0.011, 0.014, 12), M.carbon);
    rs.add(cylinderBetween(V(1.74, 0.40, s * 0.14), V(1.56, 0.44, s * 0.70), 0.011, 0.014, 12), M.carbon);
    rs.add(cylinderBetween(V(1.36, 0.20, s * 0.14), V(1.58, 0.22, s * 0.70), 0.012, 0.015, 12), M.carbon);
    rs.add(cylinderBetween(V(1.74, 0.20, s * 0.14), V(1.58, 0.22, s * 0.70), 0.012, 0.015, 12), M.carbon);
    rs.add(cylinderBetween(V(1.44, 0.22, s * 0.14), V(1.56, 0.43, s * 0.68), 0.010, 0.010, 12), M.titanium);
    rs.add(rbox(0.08, 0.045, 0.055, 0.008, 1.44, 0.23, s * 0.14), M.goldFoil); // Inboard torsion rocker
    rs.flushTo(rsGroup);
  }
}
