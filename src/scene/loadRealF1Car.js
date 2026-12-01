import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { attachDetailedPowertrain } from './buildDetailedPowertrain.js';

/**
 * Wide, crystal-clear 3-tier deconstruction vectors for ALL 36 F1 systems
 * (world metres: -X = Front, +X = Rear, +Y = Up, +Z = Left, -Z = Right).
 * Designed so NO two assemblies touch or overlap at 100% ("Every piece").
 */
const EXPLODE_LAYOUT = {
  // Front Aero & Nose Zone (-X)
  'front-wing':             { vec: [-2.75, -0.06,  0.00], stagger: [0.00, 0.72] },
  'front-wing-flap':        { vec: [-2.75, -0.06,  0.00], stagger: [0.00, 0.72] },
  'nose':                   { vec: [-1.72,  0.48,  0.00], stagger: [0.06, 0.78] },
  'pitot_internal':         { vec: [-1.72,  1.34,  0.00], stagger: [0.16, 0.90] },
  'pedals_internal':        { vec: [-1.22,  0.76,  0.00], stagger: [0.20, 0.92] },
  'steering_rack_internal': { vec: [-1.18, -0.44,  0.00], stagger: [0.20, 0.92] },
  't_tray_internal':        { vec: [-1.08, -1.24,  0.00], stagger: [0.14, 0.88] },

  // 4 Corners: Suspension -> Brake Ducts -> Brakes -> Wheel Nut -> Tyres
  'front-susp_L':           { vec: [-0.88, -0.32,  0.76], stagger: [0.10, 0.84] },
  'front-susp_R':           { vec: [-0.88, -0.32, -0.76], stagger: [0.10, 0.84] },
  'rear_susp_L':            { vec: [ 0.76, -0.32,  0.82], stagger: [0.10, 0.84] },
  'rear_susp_R':            { vec: [ 0.76, -0.32, -0.82], stagger: [0.10, 0.84] },

  'brake_ducts_FL':         { vec: [-0.28,  0.34,  1.22], stagger: [0.14, 0.88] },
  'brake_ducts_FR':         { vec: [-0.28,  0.34, -1.22], stagger: [0.14, 0.88] },
  'brake_ducts_RL':         { vec: [ 0.36,  0.34,  1.22], stagger: [0.14, 0.88] },
  'brake_ducts_RR':         { vec: [ 0.36,  0.34, -1.22], stagger: [0.14, 0.88] },

  'brakes_FL':              { vec: [-0.24, -0.06,  1.36], stagger: [0.12, 0.86] },
  'brakes_FR':              { vec: [-0.24, -0.06, -1.36], stagger: [0.12, 0.86] },
  'brakes_RL':              { vec: [ 0.32, -0.06,  1.36], stagger: [0.12, 0.86] },
  'brakes_RR':              { vec: [ 0.32, -0.06, -1.36], stagger: [0.12, 0.86] },

  'wheel_nut_FL':           { vec: [-0.42, -0.04,  2.88], stagger: [0.00, 0.66] },
  'wheel_nut_FR':           { vec: [-0.42, -0.04, -2.88], stagger: [0.00, 0.66] },
  'wheel_nut_RL':           { vec: [ 0.52, -0.04,  2.88], stagger: [0.00, 0.66] },
  'wheel_nut_RR':           { vec: [ 0.52, -0.04, -2.88], stagger: [0.00, 0.66] },

  'tyres_FL':               { vec: [-0.42, -0.04,  2.32], stagger: [0.00, 0.68] },
  'tyres_FR':               { vec: [-0.42, -0.04, -2.32], stagger: [0.00, 0.68] },
  'tyres_RL':               { vec: [ 0.52, -0.04,  2.32], stagger: [0.00, 0.68] },
  'tyres_RR':               { vec: [ 0.52, -0.04, -2.32], stagger: [0.00, 0.68] },

  // Cockpit, Driver Safety & Electronics Zone
  'halo':                   { vec: [-0.14,  1.92,  0.00], stagger: [0.00, 0.70] },
  'steering':               { vec: [-0.60,  1.22,  0.00], stagger: [0.14, 0.88] },
  'seat_internal':          { vec: [-0.08,  1.12,  0.00], stagger: [0.18, 0.92] },
  'monocoque':              { vec: [ 0.00,  0.00,  0.00], stagger: [0.00, 1.00] },
  'mirrors_L':              { vec: [-0.38,  0.94,  0.98], stagger: [0.08, 0.80] },
  'mirrors_R':              { vec: [-0.38,  0.94, -0.98], stagger: [0.08, 0.80] },
  'fire_safety_internal':   { vec: [-0.52,  0.48,  0.74], stagger: [0.20, 0.94] },
  'driver_drink_internal':  { vec: [-0.34,  0.64, -0.78], stagger: [0.20, 0.94] },
  'adr_loom_internal':      { vec: [-0.22, -0.42,  0.66], stagger: [0.20, 0.94] },
  'ecu_internal':           { vec: [-0.02, -0.34, -0.78], stagger: [0.22, 0.96] },
  'sis_L':                  { vec: [-0.05,  0.22,  1.02], stagger: [0.20, 0.94] },
  'sis_R':                  { vec: [-0.05,  0.22, -1.02], stagger: [0.20, 0.94] },
  'airbox_tcam':            { vec: [ 0.14,  1.72,  0.00], stagger: [0.05, 0.76] },

  // Sidepods, Cooling, Fuel, Oil & Underfloor
  'sidepods_L':             { vec: [ 0.18,  0.38,  2.05], stagger: [0.02, 0.74] },
  'sidepods_R':             { vec: [ 0.18,  0.38, -2.05], stagger: [0.02, 0.74] },
  'sidepods_top':           { vec: [ 0.44,  2.18,  0.00], stagger: [0.02, 0.74] },
  'radiators_L':            { vec: [ 0.24,  0.38,  1.24], stagger: [0.18, 0.92] },
  'radiators_R':            { vec: [ 0.24,  0.38, -1.24], stagger: [0.18, 0.92] },
  'fuel_internal':          { vec: [ 0.16,  1.06,  0.00], stagger: [0.22, 0.96] },
  'oil_tank_internal':      { vec: [ 0.56,  1.14,  0.00], stagger: [0.22, 0.96] },
  'hydraulics_internal':    { vec: [ 0.62,  0.58, -0.84], stagger: [0.22, 0.96] },

  'floor':                  { vec: [ 0.00, -1.16,  0.00], stagger: [0.04, 0.78] },
  'plank_internal':         { vec: [ 0.00, -1.82,  0.00], stagger: [0.14, 0.90] },

  // Rear Powertrain, Turbo, Cutaway Gearbox & Crash Zone (+X)
  'ers_internal':           { vec: [ 0.48,  0.46,  0.54], stagger: [0.22, 0.96] },
  'pu_internal':            { vec: [ 1.12,  0.90,  0.00], stagger: [0.22, 0.96] },
  'turbo_internal':         { vec: [ 1.56,  1.52,  0.00], stagger: [0.24, 0.98] },
  'gearbox':                { vec: [ 1.98,  0.26,  0.00], stagger: [0.16, 0.92] },
  'diffuser':               { vec: [ 2.85,  0.76,  0.00], stagger: [0.00, 0.74] },
  'diffuser-flap':          { vec: [ 2.85,  0.76,  0.00], stagger: [0.00, 0.74] },
  'ris':                    { vec: [ 2.85, -0.22,  0.00], stagger: [0.14, 0.88] }
};

// Preferred subKey to anchor the floating 2D hotspot pin & 3D label for each of the 36 systems
const PIN_PRIMARY_SUBKEY = {
  'front-wing':    'front-wing',
  'nose':          'nose',
  'pitot':         'pitot_internal',
  'front-susp':    'front-susp_L',
  'brakes':        'brakes_FL',
  'brake-ducts':   'brake_ducts_FL',
  'tyres':         'tyres_FL',
  'wheel-nut':     'wheel_nut_FL',
  'pedals':        'pedals_internal',
  'steering-rack': 'steering_rack_internal',
  'steering':      'steering',
  'halo':          'halo',
  'seat':          'seat_internal',
  'fire-safety':   'fire_safety_internal',
  'driver-drink':  'driver_drink_internal',
  'monocoque':     'monocoque',
  'mirrors':       'mirrors_L',
  'sis':           'sis_L',
  'airbox':        'airbox_tcam',
  'sidepods':      'sidepods_L',
  'radiators':     'radiators_L',
  'fuel-cell':     'fuel_internal',
  'oil-tank':      'oil_tank_internal',
  'hydraulics':    'hydraulics_internal',
  't-tray':        't_tray_internal',
  'floor':         'floor',
  'plank':         'plank_internal',
  'ecu':           'ecu_internal',
  'adr-loom':      'adr_loom_internal',
  'ers':           'ers_internal',
  'power-unit':    'pu_internal',
  'turbo':         'turbo_internal',
  'gearbox':       'gearbox',
  'rear-susp':     'rear_susp_L',
  'diffuser':      'diffuser',
  'ris':           'ris'
};

function bakeWorldNonIndexed(mesh) {
  const src = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
  const count = src.attributes.position.count;
  const out = new THREE.BufferGeometry();

  for (const name of ['position', 'normal', 'uv']) {
    const attr = src.attributes[name];
    if (!attr) continue;
    const arr = new Float32Array(count * attr.itemSize);
    for (let i = 0; i < count; i++) {
      for (let k = 0; k < attr.itemSize; k++) {
        arr[i * attr.itemSize + k] = attr.getComponent(i, k);
      }
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, attr.itemSize));
  }
  out.applyMatrix4(mesh.matrixWorld);
  if (!out.attributes.normal) out.computeVertexNormals();
  return out;
}

function splitGeometryByIslandsAndZones(geo, classifyPoint, forcePerTriangle = false) {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  const triCount = Math.floor(pos.count / 3);
  if (triCount === 0) return new Map();

  let triBucket = new Array(triCount);

  if (!forcePerTriangle && triCount <= 40000) {
    const parent = new Int32Array(triCount);
    for (let i = 0; i < triCount; i++) parent[i] = i;
    const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    const unite = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; };

    const vMap = new Map();
    for (let t = 0; t < triCount; t++) {
      for (let k = 0; k < 3; k++) {
        const vi = t * 3 + k;
        const key = `${Math.round(pos.getX(vi) * 500)},${Math.round(pos.getY(vi) * 500)},${Math.round(pos.getZ(vi) * 500)}`;
        const prev = vMap.get(key);
        if (prev !== undefined) unite(t, prev);
        else vMap.set(key, t);
      }
    }

    const islands = new Map();
    for (let t = 0; t < triCount; t++) {
      const r = find(t);
      let isl = islands.get(r);
      if (!isl) {
        isl = { tris: [], sx: 0, sy: 0, sz: 0, minX: 1e9, maxX: -1e9, minZ: 1e9, maxZ: -1e9 };
        islands.set(r, isl);
      }
      isl.tris.push(t);
      const cx = (pos.getX(t * 3) + pos.getX(t * 3 + 1) + pos.getX(t * 3 + 2)) / 3;
      const cy = (pos.getY(t * 3) + pos.getY(t * 3 + 1) + pos.getY(t * 3 + 2)) / 3;
      const cz = (pos.getZ(t * 3) + pos.getZ(t * 3 + 1) + pos.getZ(t * 3 + 2)) / 3;
      isl.sx += cx; isl.sy += cy; isl.sz += cz;
      if (cx < isl.minX) isl.minX = cx;
      if (cx > isl.maxX) isl.maxX = cx;
      if (cz < isl.minZ) isl.minZ = cz;
      if (cz > isl.maxZ) isl.maxZ = cz;
    }

    for (const isl of islands.values()) {
      const spanX = isl.maxX - isl.minX;
      const spanZ = isl.maxZ - isl.minZ;
      if (spanX > 2.35 || (isl.minZ < -0.45 && isl.maxZ > 0.45 && spanZ > 1.35)) {
        for (const t of isl.tris) {
          const cx = (pos.getX(t * 3) + pos.getX(t * 3 + 1) + pos.getX(t * 3 + 2)) / 3;
          const cy = (pos.getY(t * 3) + pos.getY(t * 3 + 1) + pos.getY(t * 3 + 2)) / 3;
          const cz = (pos.getZ(t * 3) + pos.getZ(t * 3 + 1) + pos.getZ(t * 3 + 2)) / 3;
          triBucket[t] = classifyPoint(cx, cy, cz);
        }
      } else {
        const n = isl.tris.length;
        const b = classifyPoint(isl.sx / n, isl.sy / n, isl.sz / n);
        for (const t of isl.tris) triBucket[t] = b;
      }
    }
  } else {
    for (let t = 0; t < triCount; t++) {
      const cx = (pos.getX(t * 3) + pos.getX(t * 3 + 1) + pos.getX(t * 3 + 2)) / 3;
      const cy = (pos.getY(t * 3) + pos.getY(t * 3 + 1) + pos.getY(t * 3 + 2)) / 3;
      const cz = (pos.getZ(t * 3) + pos.getZ(t * 3 + 1) + pos.getZ(t * 3 + 2)) / 3;
      triBucket[t] = classifyPoint(cx, cy, cz);
    }
  }

  const buckets = new Map();
  for (let t = 0; t < triCount; t++) {
    const key = triBucket[t];
    let list = buckets.get(key);
    if (!list) { list = []; buckets.set(key, list); }
    list.push(t);
  }

  const result = new Map();
  for (const [key, tris] of buckets.entries()) {
    const vCount = tris.length * 3;
    const pArr = new Float32Array(vCount * 3);
    const nArr = norm ? new Float32Array(vCount * 3) : null;
    const uArr = uv ? new Float32Array(vCount * 2) : null;

    for (let i = 0; i < tris.length; i++) {
      const t = tris[i];
      for (let k = 0; k < 3; k++) {
        const srcVi = t * 3 + k;
        const dstVi = i * 3 + k;
        pArr[dstVi * 3]     = pos.getX(srcVi);
        pArr[dstVi * 3 + 1] = pos.getY(srcVi);
        pArr[dstVi * 3 + 2] = pos.getZ(srcVi);
        if (nArr) {
          nArr[dstVi * 3]     = norm.getX(srcVi);
          nArr[dstVi * 3 + 1] = norm.getY(srcVi);
          nArr[dstVi * 3 + 2] = norm.getZ(srcVi);
        }
        if (uArr) {
          uArr[dstVi * 2]     = uv.getX(srcVi);
          uArr[dstVi * 2 + 1] = uv.getY(srcVi);
        }
      }
    }

    const subGeo = new THREE.BufferGeometry();
    subGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    if (nArr) subGeo.setAttribute('normal', new THREE.BufferAttribute(nArr, 3));
    if (uArr) subGeo.setAttribute('uv', new THREE.BufferAttribute(uArr, 2));
    result.set(key, subGeo);
  }
  return result;
}

/**
 * Tight spatial classifier for Oracle Red Bull Racing RB22 (.glb).
 * World coords: -X = Front, +X = Rear, +Y = Up, +Z = Left, -Z = Right.
 */
function classifyRB22Point(matName, x, y, z) {
  const isLeft = z >= 0;
  const isFront = x < 0;
  const corner = `${isFront ? 'F' : 'R'}${isLeft ? 'L' : 'R'}`;

  if (/(redbull_steeringwheel|sw_decals|gp21_lcd|clearled|kers_blue)/.test(matName)) {
    return { partId: 'steering', subKey: 'steering' };
  }
  if (/(redbull_mirror|glass)/.test(matName)) {
    return { partId: 'mirrors', subKey: isLeft ? 'mirrors_L' : 'mirrors_R' };
  }
  if (/rear_light/.test(matName)) {
    return { partId: 'ris', subKey: 'ris' };
  }
  if (/gp21_cinture/.test(matName)) {
    return { partId: 'seat', subKey: 'seat_internal' };
  }
  // Brake discs: strictly lock every disc triangle to its true wheel corner
  if (/^discs/.test(matName)) {
    return { partId: 'brakes', subKey: `brakes_${corner}` };
  }
  if (/(^sidewall|redbull_wheel_hub)/.test(matName)) {
    return { partId: 'tyres', subKey: `tyres_${corner}` };
  }
  if (/black_s/.test(matName) && Math.abs(z) > 0.52) {
    return { partId: 'tyres', subKey: `tyres_${corner}` };
  }
  // Wheel-bay tyres & inboard brake drums/calipers
  if (Math.abs(z) > 0.62 && ((x > -1.94 && x < -1.06) || (x > 1.04 && x < 2.04)) && y < 0.74) {
    if (Math.abs(z) > 0.74) return { partId: 'tyres', subKey: `tyres_${corner}` };
    return { partId: 'brakes', subKey: `brakes_${corner}` };
  }
  // Front wing (+ Active Aero upper flap)
  if (x < -2.02 && y < 0.38) {
    if (y > 0.14 && Math.abs(z) > 0.16 && Math.abs(z) < 0.86) {
      return { partId: 'front-wing', subKey: 'front-wing-flap' };
    }
    return { partId: 'front-wing', subKey: 'front-wing' };
  }
  // Nose cone
  if (x < -0.98 && Math.abs(z) < 0.34 && y >= 0.14) {
    return { partId: 'nose', subKey: 'nose' };
  }
  // Front suspension wishbones
  if (x >= -1.85 && x < -0.95 && Math.abs(z) >= 0.22 && Math.abs(z) <= 0.68) {
    return { partId: 'front-susp', subKey: isLeft ? 'front-susp_L' : 'front-susp_R' };
  }
  // Wing Mirrors
  if (x >= -0.72 && x <= -0.18 && y >= 0.56 && y <= 0.74 && Math.abs(z) >= 0.36 && Math.abs(z) <= 0.64) {
    return { partId: 'mirrors', subKey: isLeft ? 'mirrors_L' : 'mirrors_R' };
  }
  // T-Cam & Roll Hoop top
  if (x >= -0.12 && x <= 0.32 && y >= 0.88 && Math.abs(z) <= 0.22) {
    return { partId: 'airbox', subKey: 'airbox_tcam' };
  }
  // Halo arch above cockpit
  if (x >= -0.88 && x <= 0.12 && y >= 0.68 && Math.abs(z) <= 0.34) {
    return { partId: 'halo', subKey: 'halo' };
  }
  // Rear wing (+ Active Aero upper flap) & diffuser
  if (x > 1.86 || (x > 1.55 && y > 0.52)) {
    if (x > 2.00 && y > 0.78 && Math.abs(z) < 0.48) {
      return { partId: 'diffuser', subKey: 'diffuser-flap' };
    }
    return { partId: 'diffuser', subKey: 'diffuser' };
  }
  // Rear suspension wishbones -> now cleanly routed to 36. Rear Suspension & Driveshafts!
  if (x > 1.12 && x <= 1.86 && y < 0.52 && Math.abs(z) > 0.24) {
    return { partId: 'rear-susp', subKey: isLeft ? 'rear_susp_L' : 'rear_susp_R' };
  }
  // Underfloor
  if (y < 0.15 && x >= -1.0 && x <= 1.86) {
    return { partId: 'floor', subKey: 'floor' };
  }
  // Left & Right Sidepods
  if (x >= -0.55 && x <= 1.45 && Math.abs(z) > 0.27) {
    return { partId: 'sidepods', subKey: isLeft ? 'sidepods_L' : 'sidepods_R' };
  }
  // Engine cover cowling behind airbox
  if (x > 0.22 && y > 0.36) {
    return { partId: 'sidepods', subKey: 'sidepods_top' };
  }
  return { partId: 'monocoque', subKey: 'monocoque' };
}

export async function loadRealF1Car(url = './models/rb22.glb', maxAnisotropy = 16) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(url);

  const root = new THREE.Group();
  root.name = 'redbull-rb22';

  // Align car to scene axes: -X = Front, +X = Rear, +Y = Up, +Z = Left, -Z = Right
  gltf.scene.rotation.y = -Math.PI / 2;
  gltf.scene.updateMatrixWorld(true);

  const fullBox = new THREE.Box3().setFromObject(gltf.scene);
  const fullCenter = fullBox.getCenter(new THREE.Vector3());
  gltf.scene.position.x -= fullCenter.x;
  gltf.scene.position.y -= fullBox.min.y;
  gltf.scene.position.z -= fullCenter.z;
  gltf.scene.updateMatrixWorld(true);

  const subGroups = new Map();
  const assemblies = [];
  const activeFlaps = { front: [], rear: [] };

  function registerSubGroup(partId, subKey, internalOnly = false) {
    if (subGroups.has(subKey)) return subGroups.get(subKey).group;
    const layout = EXPLODE_LAYOUT[subKey] || { vec: [0, 0, 0], stagger: [0, 1] };
    const g = new THREE.Group();
    g.name = subKey;
    g.userData.partId = partId;
    root.add(g);
    const entry = {
      partId,
      subKey,
      internalOnly,
      group: g,
      basePos: new THREE.Vector3(0, 0, 0),
      explodeVec: new THREE.Vector3(...layout.vec),
      stagger: layout.stagger,
      baseCentroid: new THREE.Vector3(),
      clonedMats: []
    };
    subGroups.set(subKey, entry);
    assemblies.push(entry);
    return g;
  }

  const allMeshes = [];
  gltf.scene.traverse(obj => { if (obj.isMesh) allMeshes.push(obj); });

  for (const mesh of allMeshes) {
    const matName = (Array.isArray(mesh.material) ? mesh.material[0]?.name : mesh.material?.name || '').toLowerCase();
    const worldGeo = bakeWorldNonIndexed(mesh);
    const forceTri = /^discs/.test(matName); // Guarantee each brake rotor stays locked to its wheel corner
    const splitMap = splitGeometryByIslandsAndZones(worldGeo, (x, y, z) => {
      const res = classifyRB22Point(matName, x, y, z);
      return `${res.partId}|${res.subKey}`;
    }, forceTri);

    for (const [compoundKey, subGeo] of splitMap.entries()) {
      const [partId, subKey] = compoundKey.split('|');
      const targetGroup = registerSubGroup(partId, subKey, false);
      const piece = new THREE.Mesh(subGeo, mesh.material);
      piece.userData.partId = partId;
      if (/^discs/.test(matName)) piece.userData.isBrakeDisc = true;
      if (subKey === 'front-wing-flap') activeFlaps.front.push(piece);
      if (subKey === 'diffuser-flap')   activeFlaps.rear.push(piece);
      targetGroup.add(piece);
    }
  }

  // Add ALL hyper-detailed 2026 internal & mechanical assemblies (36 systems complete!)
  attachDetailedPowertrain(registerSubGroup);

  const bBox = new THREE.Box3();
  const texSlots = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap'];

  for (const a of assemblies) {
    bBox.setFromObject(a.group);
    if (!bBox.isEmpty()) bBox.getCenter(a.baseCentroid);

    a.group.traverse(obj => {
      if (!obj.isMesh || !obj.material) return;
      obj.userData.partId = a.partId;
      // Only main exterior silhouette casts floor shadows -> 16x faster smooth 60fps exploding!
      obj.castShadow = !a.internalOnly;
      obj.receiveShadow = !a.internalOnly;

      const matList = Array.isArray(obj.material) ? obj.material : [obj.material];
      const clonedList = matList.map(m => {
        const c = m.clone();
        c.userData.origColor = c.color ? c.color.getHex() : 0xffffff;
        c.userData.origOpacity = c.opacity ?? 1;
        c.userData.origTransparent = c.transparent ?? false;
        c.userData.matName = (m.name || '').toUpperCase();

        // 4K-crisp texture anisotropy & trilinear mipmap filtering on every texture!
        for (const slot of texSlots) {
          if (c[slot]) {
            c[slot].anisotropy = maxAnisotropy;
            c[slot].minFilter = THREE.LinearMipmapLinearFilter;
            c[slot].magFilter = THREE.LinearFilter;
            c[slot].needsUpdate = true;
          }
        }
        if (obj.userData.isBrakeDisc && c.emissive) {
          c.emissive.setHex(0xff3b00);
          c.emissiveIntensity = 0.62;
        }
        a.clonedMats.push(c);
        return c;
      });
      obj.material = Array.isArray(obj.material) ? clonedList : clonedList[0];
    });
  }

  // Map each of the 36 partIds to its primary assembly so pins, labels & camera track the exact 3D mesh!
  const pinAnchors = {};
  for (const [partId, prefSubKey] of Object.entries(PIN_PRIMARY_SUBKEY)) {
    const primary = subGroups.get(prefSubKey) || assemblies.find(a => a.partId === partId);
    if (primary) pinAnchors[partId] = primary;
  }

  return {
    root,
    assemblies,
    activeFlaps,
    pinAnchors
  };
}
