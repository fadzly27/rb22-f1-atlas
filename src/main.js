import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PARTS, CATEGORIES, TEAM_STATUS } from './data/parts.js';
import { loadRealF1Car } from './scene/loadRealF1Car.js';

const partMap = Object.fromEntries(PARTS.map(p => [p.id, p]));

const state = {
  explode: 0,
  targetExplode: 0,
  selectedId: null,
  hoveredId: null,
  xMode: false,
  showPins: false,
  showLabels: false,
  mobileSidebarHidden: false,
  autoSpin: false,
  catFilter: 'all',
  searchQuery: '',
  layers: { aero: true, power: true, chassis: true, mech: true, elec: true }
};

function easePartT(globalT, stagger = [0, 1]) {
  const [s0, s1] = stagger;
  const raw = Math.max(0, Math.min(1, (globalT - s0) / Math.max(0.001, s1 - s0)));
  return raw * raw * (3 - 2 * raw);
}

// ========================
// 4K HD STUDIO THREE.JS SCENE
// ========================
const wrap = document.getElementById('canvasWrap');
const overlaySvg = document.getElementById('overlaySvg');

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance'
});
// Crisp HD pixel ratio capped at 1.75 so it stays razor-sharp AND silky 60 FPS during 36-part explosion!
const crispPixelRatio = Math.min(Math.max(window.devicePixelRatio || 1, 1.35), 1.75);
renderer.setPixelRatio(crispPixelRatio);
renderer.setSize(wrap.clientWidth, wrap.clientHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.32;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
wrap.insertBefore(renderer.domElement, overlaySvg);

const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 16);

const scene = new THREE.Scene();

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
scene.environmentIntensity = 1.18;

const camera = new THREE.PerspectiveCamera(36, wrap.clientWidth / wrap.clientHeight, 0.08, 90);
camera.position.set(-7.1, 2.85, 6.3);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.minDistance = 1.25;
controls.maxDistance = 24.0;
controls.maxPolarAngle = Math.PI * 0.56;
controls.target.set(0, 0.42, 0);

// 4-Point Automotive HD Studio Lighting Rig (1024 shadow map = 16x faster GPU shadow pass while staying crisp!)
const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.6);
keyLight.position.set(-5.5, 9.5, 6.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 26;
keyLight.shadow.camera.left = -8.5;
keyLight.shadow.camera.right = 8.5;
keyLight.shadow.camera.top = 8.5;
keyLight.shadow.camera.bottom = -8.5;
keyLight.shadow.bias = -0.0008;
scene.add(keyLight);

// Crisp cool-blue studio rim light to separate dark carbon silhouettes from the dark backdrop
const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.85);
rimLight.position.set(7.0, 5.5, -6.5);
scene.add(rimLight);

// Low front-side fill light so wheel hubs, brake ducts, wishbones & internal gears stay crystal-clear
const fillLight = new THREE.DirectionalLight(0xe2e8f0, 1.05);
fillLight.position.set(-4.5, 1.8, -6.5);
scene.add(fillLight);

// Subtle upward studio bounce light so underfloor, plank & titanium skid blocks gleam cleanly!
const underBounce = new THREE.HemisphereLight(0x1e293b, 0x334155, 0.65);
scene.add(underBounce);

// Seamless Radial Obsidian Studio Floor (no harsh flat grey horizon edge!)
function createStudioFloorTex() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 256, 12, 256, 256, 256);
  g.addColorStop(0.0, 'rgba(34, 42, 58, 0.78)');
  g.addColorStop(0.45, 'rgba(18, 23, 34, 0.52)');
  g.addColorStop(0.82, 'rgba(9, 12, 18, 0.14)');
  g.addColorStop(1.0, 'rgba(7, 9, 13, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const studioFloor = new THREE.Mesh(
  new THREE.CircleGeometry(18, 72),
  new THREE.MeshStandardMaterial({
    map: createStudioFloorTex(),
    color: 0xffffff,
    roughness: 0.32,
    metalness: 0.35,
    transparent: true,
    depthWrite: false
  })
);
studioFloor.rotation.x = -Math.PI / 2;
studioFloor.receiveShadow = true;
scene.add(studioFloor);

// Load Oracle Red Bull Racing RB22 (.GLB) with 16x Anisotropy
let car = { root: new THREE.Group(), assemblies: [], activeFlaps: { front: [], rear: [] }, pinAnchors: {} };
const loadingOverlay = document.getElementById('loadingOverlay');

let needsRender = true;
function requestRender() { needsRender = true; }

async function loadCar() {
  loadingOverlay.classList.remove('hidden');
  loadingOverlay.style.opacity = '1';
  try {
    car = await loadRealF1Car('./models/rb22.glb', maxAnisotropy);
    scene.add(car.root);
    applyVisibilityAndGhosting();
    requestRender();
  } catch (err) {
    console.error('Failed loading RB22 GLB model:', err);
  } finally {
    loadingOverlay.style.opacity = '0';
    setTimeout(() => loadingOverlay.classList.add('hidden'), 280);
  }
}
loadCar();

// ========================
// CAMERA ANIMATION TARGETS
// ========================
let camAnim = null;
const CAM_PRESETS = {
  perspective: { pos: [-7.4, 2.95, 6.6],   target: [0, 0.42, 0] },
  front:       { pos: [-7.8, 1.25, 0.01],  target: [0, 0.42, 0] },
  side:        { pos: [0.0, 1.35, 8.8],    target: [0, 0.45, 0] },
  top:         { pos: [0.0, 10.8, 0.08],   target: [0, 0.35, 0] },
  rear:        { pos: [7.8, 1.55, 0.01],   target: [0, 0.48, 0] }
};

function animateCameraTo(posArr, targetArr) {
  const scale = 1 + state.targetExplode * 0.72;
  const tgt = new THREE.Vector3(...targetArr);
  const offset = new THREE.Vector3(...posArr).sub(tgt).multiplyScalar(scale);
  camAnim = { pos: tgt.clone().add(offset), target: tgt };
  requestRender();
}

controls.addEventListener('start', () => {
  camAnim = null;
  state.autoSpin = false;
  updateSpinBtn();
  requestRender();
});
controls.addEventListener('change', requestRender);

// ========================
// 3D RAYCASTING (CLICK & HOVER)
// ========================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

function getHitPartId(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const visibleMeshes = [];
  car.assemblies.forEach(a => {
    if (a.group.visible) {
      a.group.traverse(o => { if (o.isMesh && o.visible) visibleMeshes.push(o); });
    }
  });
  const hits = raycaster.intersectObjects(visibleMeshes, false);
  return hits.length ? hits[0].object.userData.partId : null;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

let lastRaycastTime = 0;
renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.buttons || Math.abs(state.targetExplode - state.explode) > 0.015) return;
  const now = performance.now();
  if (now - lastRaycastTime < 55) return;
  lastRaycastTime = now;
  const hitId = getHitPartId(e.clientX, e.clientY);
  if (hitId !== state.hoveredId) {
    state.hoveredId = hitId;
    renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
    requestRender();
  }
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (moved < 6) {
    const hitId = getHitPartId(e.clientX, e.clientY);
    if (hitId) selectPart(hitId);
  }
});

// ========================
// GHOSTED ISOLATION & LAYERS
// ========================
function applyVisibilityAndGhosting() {
  car.assemblies.forEach(a => {
    const p = partMap[a.partId];
    if (!p) return;
    const isSelected = state.selectedId === a.partId;
    const isGhosted = state.selectedId && !isSelected;
    if (a.internalOnly) {
      a.group.visible = !!(state.layers[p.category] && (state.explode > 0.03 || !state.layers.aero || isSelected));
    } else {
      a.group.visible = !!state.layers[p.category];
    }

    a.clonedMats.forEach(m => {
      if (isGhosted) {
        m.transparent = true;
        m.opacity = 0.06;
        m.depthWrite = false;
      } else {
        m.transparent = m.userData.origTransparent;
        m.opacity = m.userData.origOpacity;
        m.depthWrite = true;
      }
    });
  });
  updateVisibleCount();
  requestRender();
}

// ========================
// ZERO-GC PRE-ALLOCATED SVG OVERLAY (PINS + 3D EXPLODED LABELS + LEADER-LINE)
// ========================
const NS = 'http://www.w3.org/2000/svg';
const svgPinNodes = {};
let calloutGroup = null, calloutLine = null, calloutRect = null, calloutText = null;

function shortPartName(name) {
  return name.split(' (')[0]
    .replace('Active Front Wing', 'Front Wing')
    .replace('Active Rear Wing & Diffuser', 'Rear Wing & Diffuser')
    .replace('Rear Impact Structure & Rain/ERS Light', 'RIS & Rain Light')
    .replace('Center-Lock Wheel Nut & Zylon Tethers', 'Wheel Nut & Tethers')
    .replace('Brake Ducts & Aero Wheel Covers', 'Brake Ducts')
    .replace('Steering Rack & Power Steering', 'Steering Rack')
    .replace('Driver Drink, Radio & Biometric Gloves', 'Drink & Biometrics')
    .replace('FIA Fire Extinguisher & HV Safety', 'Fire & HV Safety')
    .replace('FIA Black Box (ADR) & Wiring Loom', 'ADR Black Box')
    .replace('Side Impact Structures', 'Side Impact (SIS)')
    .replace('Split Turbocharger & Inconel Exhaust', 'Split Turbo')
    .replace('Rear Suspension & Titanium Driveshafts', 'Rear Susp & Shafts')
    .replace('Plank & Titanium Skid Blocks', 'Plank & Skids')
    .replace('Standard FIA ECU & 300+ Sensors', 'FIA ECU')
    .replace('Hydraulics & Pneumatic Valves', 'Hydraulics');
}

function initSvgOverlay() {
  overlaySvg.innerHTML = '';
  for (const p of PARTS) {
    const col = CATEGORIES[p.category].color;
    const g = document.createElementNS(NS, 'g');
    g.style.cursor = 'pointer';
    g.style.pointerEvents = 'auto';

    const ring = document.createElementNS(NS, 'circle');
    ring.setAttribute('r', '15');
    ring.setAttribute('fill', 'none');
    ring.setAttribute('stroke', '#3b82f6');
    ring.setAttribute('stroke-width', '2');
    ring.setAttribute('opacity', '0.7');
    ring.style.display = 'none';

    const outer = document.createElementNS(NS, 'circle');
    outer.setAttribute('r', '6.8');
    outer.setAttribute('fill', 'rgba(8,12,20,0.92)');
    outer.setAttribute('stroke', col);
    outer.setAttribute('stroke-width', '2');

    const inner = document.createElementNS(NS, 'circle');
    inner.setAttribute('r', '2.4');
    inner.setAttribute('fill', col);

    // Compact 3D Floating Label Pill (shown when exploded & 3D Labels: ON so every part is instantly recognizable!)
    const tagG = document.createElementNS(NS, 'g');
    tagG.style.display = 'none';
    const shortTxt = `${String(p.num).padStart(2, '0')} ${shortPartName(p.name)}`;
    const tagW = Math.max(76, shortTxt.length * 5.7 + 14);

    const tagBg = document.createElementNS(NS, 'rect');
    tagBg.setAttribute('x', '10');
    tagBg.setAttribute('y', '-9');
    tagBg.setAttribute('width', tagW.toFixed(0));
    tagBg.setAttribute('height', '18');
    tagBg.setAttribute('rx', '5');
    tagBg.setAttribute('fill', 'rgba(9,13,21,0.86)');
    tagBg.setAttribute('stroke', col);
    tagBg.setAttribute('stroke-width', '1');
    tagBg.setAttribute('stroke-opacity', '0.72');

    const tagText = document.createElementNS(NS, 'text');
    tagText.setAttribute('x', '16');
    tagText.setAttribute('y', '3.5');
    tagText.setAttribute('font-size', '9.5');
    tagText.setAttribute('font-weight', '700');
    tagText.setAttribute('fill', '#f1f5f9');
    tagText.textContent = shortTxt;

    tagG.appendChild(tagBg);
    tagG.appendChild(tagText);

    g.appendChild(ring);
    g.appendChild(outer);
    g.appendChild(inner);
    g.appendChild(tagG);

    g.addEventListener('click', (e) => { e.stopPropagation(); selectPart(p.id); });
    g.addEventListener('mouseenter', () => { state.hoveredId = p.id; requestRender(); });
    g.addEventListener('mouseleave', () => { if (state.hoveredId === p.id) { state.hoveredId = null; requestRender(); } });

    overlaySvg.appendChild(g);
    svgPinNodes[p.id] = { g, ring, outer, inner, tagG, defaultCol: col };
  }

  calloutGroup = document.createElementNS(NS, 'g');
  calloutGroup.style.display = 'none';
  calloutLine = document.createElementNS(NS, 'line');
  calloutLine.setAttribute('stroke-width', '1.5');
  calloutLine.setAttribute('opacity', '0.95');

  calloutRect = document.createElementNS(NS, 'rect');
  calloutRect.setAttribute('height', '32');
  calloutRect.setAttribute('rx', '9');
  calloutRect.setAttribute('fill', 'rgba(10,14,22,0.94)');
  calloutRect.setAttribute('stroke-width', '1.4');

  calloutText = document.createElementNS(NS, 'text');
  calloutText.setAttribute('font-size', '12');
  calloutText.setAttribute('font-weight', '700');
  calloutText.setAttribute('fill', '#ffffff');

  calloutGroup.appendChild(calloutLine);
  calloutGroup.appendChild(calloutRect);
  calloutGroup.appendChild(calloutText);
  overlaySvg.appendChild(calloutGroup);
}
initSvgOverlay();

const tmpVec = new THREE.Vector3();

function getPartLiveWorldCenter(partId) {
  const anchorAsm = car.pinAnchors?.[partId];
  if (anchorAsm) {
    const et = easePartT(state.explode, anchorAsm.stagger);
    return tmpVec.copy(anchorAsm.baseCentroid).addScaledVector(anchorAsm.explodeVec, et);
  }
  const p = partMap[partId];
  return tmpVec.set(p.anchor[0], p.anchor[1], p.anchor[2]);
}

function updateProjectedOverlay() {
  const w = wrap.clientWidth;
  const h = wrap.clientHeight;
  let activeCalloutPart = null;
  let activeSx = 0, activeSy = 0;

  const showFloatingTags = state.showLabels && state.explode > 0.20 && !state.selectedId;
  // Simple screen-space de-overlap grid so floating 3D labels never stack on top of each other!
  const placedTags = [];

  for (const p of PARTS) {
    const node = svgPinNodes[p.id];
    const isSelected = state.selectedId === p.id;
    const isHovered = state.hoveredId === p.id;

    const hiddenInside = !!p.internal && state.explode < 0.05 && state.layers.aero && !isSelected;

    if (!state.layers[p.category] || hiddenInside || (!state.showPins && !showFloatingTags && !isSelected)) {
      if (node.visible !== false) { node.g.style.display = 'none'; node.visible = false; }
      continue;
    }

    getPartLiveWorldCenter(p.id);
    tmpVec.project(camera);
    if (tmpVec.z > 1) {
      if (node.visible !== false) { node.g.style.display = 'none'; node.visible = false; }
      continue;
    }

    const sx = (tmpVec.x * 0.5 + 0.5) * w;
    const sy = (-tmpVec.y * 0.5 + 0.5) * h;
    if (!Number.isFinite(sx) || !Number.isFinite(sy)) {
      if (node.visible !== false) { node.g.style.display = 'none'; node.visible = false; }
      continue;
    }
    const dimmed = state.selectedId && !isSelected;

    if (dimmed) {
      if (node.visible !== false) { node.g.style.display = 'none'; node.visible = false; }
    } else {
      if (node.visible !== true) { node.g.style.display = 'block'; node.visible = true; }
      const rx = Math.round(sx * 2) * 0.5;
      const ry = Math.round(sy * 2) * 0.5;
      if (node.lx !== rx || node.ly !== ry) {
        node.g.setAttribute('transform', `translate(${rx},${ry})`);
        node.lx = rx; node.ly = ry;
      }
      if (node.lastSel !== isSelected) {
        const col = isSelected ? '#3b82f6' : node.defaultCol;
        node.outer.setAttribute('stroke', col);
        node.outer.setAttribute('r', isSelected ? '8.5' : '6.4');
        node.inner.setAttribute('fill', col);
        node.ring.style.display = isSelected ? 'block' : 'none';
        node.lastSel = isSelected;
      }

      // Show crisp pill label when exploded without overlapping neighboring labels
      let wantTag = false;
      if (showFloatingTags && !isHovered && sx > 20 && sx < w - 110 && sy > 76 && sy < h - 125) {
        const collides = placedTags.some(pt => Math.abs(pt.x - sx) < 92 && Math.abs(pt.y - sy) < 20);
        if (!collides) {
          wantTag = true;
          placedTags.push({ x: sx, y: sy });
        }
      }
      if (node.lastTag !== wantTag) {
        node.tagG.style.display = wantTag ? 'block' : 'none';
        node.lastTag = wantTag;
      }
    }

    if (isSelected || (!state.selectedId && isHovered)) {
      activeCalloutPart = p;
      activeSx = sx;
      activeSy = sy;
    }
  }

  if (activeCalloutPart) {
    const p = activeCalloutPart;
    const isSel = state.selectedId === p.id;
    const labelText = `${String(p.num).padStart(2, '0')}. ${p.name.split(' (')[0]}`;
    const boxW = Math.max(176, labelText.length * 7.6 + 24);
    const goLeft = activeSx > w * 0.56;
    const bx = goLeft ? Math.max(16, activeSx - boxW - 36) : Math.min(w - boxW - 16, activeSx + 38);
    const by = Math.max(84, Math.min(h - 140, activeSy - 42));
    const lineEndX = goLeft ? bx + boxW : bx;

    calloutGroup.style.display = 'block';
    calloutLine.setAttribute('x1', activeSx.toFixed(1));
    calloutLine.setAttribute('y1', activeSy.toFixed(1));
    calloutLine.setAttribute('x2', lineEndX.toFixed(1));
    calloutLine.setAttribute('y2', (by + 16).toFixed(1));
    calloutLine.setAttribute('stroke', isSel ? '#60a5fa' : '#ffffff');

    calloutRect.setAttribute('x', bx.toFixed(1));
    calloutRect.setAttribute('y', by.toFixed(1));
    calloutRect.setAttribute('width', boxW.toFixed(1));
    calloutRect.setAttribute('stroke', isSel ? '#3b82f6' : 'rgba(255,255,255,0.32)');

    calloutText.setAttribute('x', (bx + 11).toFixed(1));
    calloutText.setAttribute('y', (by + 20).toFixed(1));
    calloutText.textContent = labelText;
  } else {
    calloutGroup.style.display = 'none';
  }
}

// ========================
// SILKY 60FPS RENDER-ON-DEMAND LOOP (0% IDLE GPU WHILE SCROLLING SIDEBAR!)
// ========================
const camDirTmp = new THREE.Vector3();
const prevCamPos = new THREE.Vector3();
let lastFrameTime = performance.now();

function animate(now = performance.now()) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
  lastFrameTime = now;

  let animating = false;

  // 1. Spread-apart interpolation
  const prevExplode = state.explode;
  if (Math.abs(state.targetExplode - state.explode) > 0.0005) {
    const lerpAlpha = 1 - Math.exp(-8.5 * dt);
    state.explode += (state.targetExplode - state.explode) * lerpAlpha;
    if (Math.abs(state.targetExplode - state.explode) < 0.0005) state.explode = state.targetExplode;
    animating = true;
  }

  const deltaExp = state.explode - prevExplode;
  if (Math.abs(deltaExp) > 0.00005) {
    if (!camAnim && !state.selectedId) {
      const prevScale = 1 + prevExplode * 0.72;
      const nextScale = 1 + state.explode * 0.72;
      camDirTmp.copy(camera.position).sub(controls.target).multiplyScalar(nextScale / prevScale);
      camera.position.copy(controls.target).add(camDirTmp);
    }
    for (const a of car.assemblies) {
      const et = easePartT(state.explode, a.stagger);
      a.group.position.copy(a.basePos).addScaledVector(a.explodeVec, et);
      if (a.internalOnly) {
        const p = partMap[a.partId];
        a.group.visible = !!(p && state.layers[p.category] &&
          (state.explode > 0.03 || !state.layers.aero || state.selectedId === a.partId));
      }
    }
    studioFloor.position.y = -state.explode * 1.95;
  }

  // 2. Active Aero 2026 Flap Animation (Front + Rear wings)
  const flapAlpha = 1 - Math.exp(-10 * dt);
  const targetRearOffset = state.xMode ? 0.045 : 0;
  const targetFrontOffset = state.xMode ? -0.022 : 0;
  if (Array.isArray(car.activeFlaps?.rear)) {
    for (const m of car.activeFlaps.rear) {
      m.userData.baseY ??= m.position.y;
      const diff = (m.userData.baseY + targetRearOffset) - m.position.y;
      if (Math.abs(diff) > 0.0003) { m.position.y += diff * flapAlpha; animating = true; }
    }
  }
  if (Array.isArray(car.activeFlaps?.front)) {
    for (const m of car.activeFlaps.front) {
      m.userData.baseY ??= m.position.y;
      const diff = (m.userData.baseY + targetFrontOffset) - m.position.y;
      if (Math.abs(diff) > 0.0003) { m.position.y += diff * flapAlpha; animating = true; }
    }
  }

  // 3. Camera Focus / Preset Transition
  if (camAnim) {
    const camAlpha = 1 - Math.exp(-7.5 * dt);
    camera.position.lerp(camAnim.pos, camAlpha);
    controls.target.lerp(camAnim.target, camAlpha);
    if (camera.position.distanceTo(camAnim.pos) < 0.025) camAnim = null;
    animating = true;
  }

  // 4. OrbitControls Damping & Auto-Spin (never fight an active camera transition!)
  controls.autoRotate = state.autoSpin && !camAnim;
  controls.autoRotateSpeed = 1.4;
  prevCamPos.copy(camera.position);
  controls.update();
  if (state.autoSpin || prevCamPos.distanceToSquared(camera.position) > 1e-7) {
    animating = true;
  }

  // Only invoke WebGL render + SVG projection when something actually changed!
  if (needsRender || animating) {
    needsRender = false;
    renderer.render(scene, camera);
    updateProjectedOverlay();
  }
}

function updateCameraProjection() {
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (!w || !h) return;
  const aspect = w / h;
  const baseFov = 36;
  const minAspectForBase = 0.82;
  if (aspect < minAspectForBase) {
    const baseTan = Math.tan(THREE.MathUtils.degToRad(baseFov * 0.5));
    const adaptedFov = THREE.MathUtils.radToDeg(2 * Math.atan(baseTan * (minAspectForBase / aspect)));
    camera.fov = Math.min(60, Math.max(baseFov, adaptedFov));
  } else {
    camera.fov = baseFov;
  }
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  requestRender();
}

window.addEventListener('resize', updateCameraProjection);
new ResizeObserver(updateCameraProjection).observe(wrap);
updateCameraProjection();

// ========================
// SIDEBAR & INSPECTOR UI
// ========================
const sidebarPanel = document.getElementById('sidebarPanel');
const sidebarBrowse = document.getElementById('sidebarBrowse');
const sidebarInspector = document.getElementById('sidebarInspector');
const btnBackWhole = document.getElementById('btnBackWhole');
const visibleCountEl = document.getElementById('visibleCount');
const explodeSlider = document.getElementById('explodeSlider');
const explodePct = document.getElementById('explodePct');
const mobileBarTitle = document.getElementById('mobileBarTitle');
const mobileBarBadge = document.getElementById('mobileBarBadge');
const mobileBarAction = document.getElementById('mobileBarAction');

function updateMobileCollapsedBar() {
  if (!mobileBarTitle) return;
  const p = state.selectedId ? partMap[state.selectedId] : null;
  if (p) {
    mobileBarTitle.textContent = `${String(p.num).padStart(2, '0')}. ${shortPartName(p.name)}`;
    mobileBarBadge.textContent = '';
    mobileBarAction.textContent = 'Details';
  } else {
    mobileBarTitle.textContent = 'Systems in 3D';
    mobileBarBadge.textContent = `${PARTS.length}`;
    mobileBarAction.textContent = 'Show';
  }
}

function setMobileSidebarHidden(hidden) {
  state.mobileSidebarHidden = !!hidden;
  sidebarPanel?.classList.toggle('mobile-collapsed', state.mobileSidebarHidden);
  updateMobileCollapsedBar();
  // Re-sync canvas size immediately and after CSS height transition finishes
  updateCameraProjection();
  setTimeout(updateCameraProjection, 260);
}

function setExplodeTarget(pct) {
  const clamped = Math.max(0, Math.min(100, pct));
  explodeSlider.value = clamped;
  state.targetExplode = clamped / 100;
  explodePct.textContent = `${Math.round(clamped)}%`;
  requestRender();
}

function updateVisibleCount() {
  const count = PARTS.filter(p => state.layers[p.category]).length;
  visibleCountEl.textContent = state.selectedId ? `1 / ${count}` : count;
}

function updateSpinBtn() {
  document.getElementById('btnAutoSpin').textContent = state.autoSpin ? 'Auto-Orbit: ON' : 'Auto-Orbit: OFF';
}

let showPhotoLabels = true;
let highlightSubIdx = -1;

const CAT_SHORT = { all: 'All', aero: 'Aero', power: 'Power', chassis: 'Chassis', mech: 'Mech', elec: 'Elec' };

function renderCatFilters() {
  const bar = document.getElementById('catFilterBar');
  if (!bar) return;
  const keys = ['all', ...Object.keys(CATEGORIES)];
  bar.innerHTML = keys.map(k => {
    const active = state.catFilter === k;
    const count = k === 'all' ? PARTS.length : PARTS.filter(p => p.category === k).length;
    const dot = k === 'all' ? '' : `<span class="w-1.5 h-1.5 rounded-full" style="background:${CATEGORIES[k].color}"></span>`;
    return `
      <button data-catfilter="${k}" class="px-2 py-1 rounded-md text-[10px] font-mono font-bold transition-colors flex items-center gap-1 border ${
        active ? 'bg-[#e10600] border-[#e10600] text-white' : 'bg-white/[0.04] border-white/10 text-slate-300 hover:border-white/30'
      }">
        ${dot}${CAT_SHORT[k] || k} (${count})
      </button>
    `;
  }).join('');

  bar.querySelectorAll('[data-catfilter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.catFilter = btn.dataset.catfilter;
      renderCatFilters();
      renderBrowseLists();
    });
  });
}

function renderBrowseLists() {
  const q = state.searchQuery.trim().toLowerCase();
  const filtered = PARTS.filter(p => {
    if (state.catFilter !== 'all' && p.category !== state.catFilter) return false;
    if (q && !`${p.num} ${p.name} ${p.tagline} ${CATEGORIES[p.category].label}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const lbl = document.getElementById('exploreCountLabel');
  if (lbl) lbl.textContent = filtered.length === PARTS.length ? `All ${PARTS.length} Complete Systems` : `Showing ${filtered.length} / ${PARTS.length} Systems`;

  document.getElementById('spotlightGrid').innerHTML = filtered.length ? filtered.map(p => {
    const col = CATEGORIES[p.category].color;
    // Use ultra-light 320x200 2x-Retina thumbnail in 36-card scroll grid (full HD stays in Inspector & Lightbox!)
    const thumbSrc = p.photo.replace('./photos/', './photos/thumbs/');
    return `
      <button data-sel="${p.id}" class="explore-card text-left rounded-xl overflow-hidden bg-white/[0.04] border border-white/10 hover:border-[#e10600] transition-colors group flex flex-col">
        <div class="relative aspect-[16/10] bg-black overflow-hidden w-full">
          <img src="${thumbSrc}" alt="${p.name}" loading="lazy" decoding="async" width="320" height="200" class="w-full h-full object-cover"/>
          <span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/80 border border-white/15 text-[10px] font-mono font-bold text-white flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full" style="background:${col}"></span>
            ${String(p.num).padStart(2,'0')}
          </span>
          ${p.internal ? '<span class="absolute top-1.5 right-1.5 px-1 py-0.5 rounded bg-black/75 text-[9px] font-mono text-amber-300 border border-amber-400/30">INTERNAL</span>' : ''}
        </div>
        <div class="p-2 flex-1 flex flex-col justify-between">
          <div class="text-xs font-bold text-white leading-snug line-clamp-1">${p.name.split(' (')[0]}</div>
          <div class="text-[10px] font-mono text-slate-400 mt-0.5 truncate">${CATEGORIES[p.category].label}</div>
        </div>
      </button>
    `;
  }).join('') : `<div class="col-span-2 text-center py-8 text-xs text-slate-400">No components match "${state.searchQuery}".</div>`;

  document.querySelectorAll('[data-sel]').forEach(btn => {
    btn.addEventListener('click', () => selectPart(btn.dataset.sel));
  });
}

document.getElementById('searchParts')?.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderBrowseLists();
});

function renderLayers() {
  document.getElementById('layerToggles').innerHTML = Object.entries(CATEGORIES).map(([key, meta]) => {
    const on = state.layers[key];
    const count = PARTS.filter(p => p.category === key).length;
    return `
      <button data-layer="${key}" class="w-full p-3 rounded-xl border transition-colors flex items-center justify-between ${
        on ? 'bg-white/[0.06] border-white/15 text-white' : 'bg-black/20 border-white/5 text-slate-500'
      }">
        <div class="flex items-center gap-2.5">
          <span class="w-2.5 h-2.5 rounded-full" style="background:${on ? meta.color : '#475569'}"></span>
          <div class="text-left">
            <div class="text-xs font-bold">${meta.label}</div>
            <div class="text-[11px] font-mono text-slate-400">${count} components</div>
          </div>
        </div>
        <span class="text-xs font-mono font-bold px-2 py-0.5 rounded ${on ? 'bg-[#e10600] text-white' : 'bg-white/5 text-slate-500'}">
          ${on ? 'ON' : 'OFF'}
        </span>
      </button>
    `;
  }).join('');

  document.querySelectorAll('[data-layer]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.layer;
      state.layers[k] = !state.layers[k];
      renderLayers();
      applyVisibilityAndGhosting();
    });
  });
}

function selectPart(id) {
  state.selectedId = id;
  const p = partMap[id];
  if (!p) return;

  state.autoSpin = false;
  updateSpinBtn();
  state.layers[p.category] = true;
  renderLayers();
  applyVisibilityAndGhosting();

  // Focus camera tightly on the live 3D centroid of the selected part for 4K close-up inspection!
  const anchorAsm = car.pinAnchors?.[id];
  let cx = p.anchor[0], cy = p.anchor[1], cz = p.anchor[2];
  if (anchorAsm) {
    const et = easePartT(state.targetExplode, anchorAsm.stagger);
    cx = anchorAsm.baseCentroid.x + anchorAsm.explodeVec.x * et;
    cy = anchorAsm.baseCentroid.y + anchorAsm.explodeVec.y * et;
    cz = anchorAsm.baseCentroid.z + anchorAsm.explodeVec.z * et;
  }
  const distScale = p.internal ? 0.72 : 1.0;
  camAnim = {
    pos: new THREE.Vector3(cx - 2.35 * distScale, cy + 1.15 * distScale, cz + (cz >= 0 ? 2.55 : -2.55) * distScale),
    target: new THREE.Vector3(cx, cy, cz)
  };

  sidebarBrowse.classList.add('hidden');
  sidebarInspector.classList.remove('hidden');
  btnBackWhole.classList.remove('hidden');
  updateMobileCollapsedBar();

  const idx = PARTS.findIndex(x => x.id === id);
  const cat = CATEGORIES[p.category];
  const team = TEAM_STATUS[p.teamStatus];

  document.getElementById('inspIndex').textContent = `${String(idx + 1).padStart(2,'0')}/${PARTS.length}`;
  const catBadge = document.getElementById('inspCatBadge');
  catBadge.textContent = cat.label;
  catBadge.style.color = cat.color;
  catBadge.style.borderColor = cat.color;

  const teamBadge = document.getElementById('inspTeamBadge');
  teamBadge.textContent = team.short;
  teamBadge.style.color = team.color;
  teamBadge.style.borderColor = team.color;

  document.getElementById('inspTitle').textContent = `${String(p.num).padStart(2,'0')}. ${p.name}`;
  document.getElementById('inspTagline').textContent = p.tagline;
  document.getElementById('inspPhotoImg').src = p.photo;
  document.getElementById('inspPhotoCaption').textContent = p.photoTitle;
  highlightSubIdx = -1;
  renderPhotoGuide(p);

  document.getElementById('inspSpecs').innerHTML = p.specs.map(s => `
    <div class="rounded-lg bg-white/[0.04] border border-white/10 p-2">
      <div class="text-[10px] font-mono uppercase text-slate-400 leading-tight">${s.label}</div>
      <div class="text-[11px] font-bold text-white mt-0.5 leading-snug">${s.value}</div>
    </div>
  `).join('');

  document.getElementById('inspHow').textContent = p.how;
  document.getElementById('inspSteps').innerHTML = p.steps.map((s, i) => `
    <li class="flex items-start gap-2">
      <span class="w-4 h-4 rounded bg-[#e10600]/20 border border-[#e10600] text-[#ff4d47] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span>
      <span class="leading-relaxed">${s}</span>
    </li>
  `).join('');

  document.getElementById('inspTeamShort').textContent = team.label;
  document.getElementById('inspTeamDiff').textContent = p.teamDiff;

  document.getElementById('inspRelated').innerHTML = p.related.filter(rid => partMap[rid]).map(rid => {
    const rp = partMap[rid];
    return `<button data-rel="${rid}" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/5 border border-white/10 text-slate-200 hover:border-[#e10600] transition-colors">${String(rp.num).padStart(2,'0')}. ${rp.name.split(' (')[0]}</button>`;
  }).join('');
  document.querySelectorAll('[data-rel]').forEach(b => b.addEventListener('click', () => selectPart(b.dataset.rel)));
}

function backToWholeCar() {
  state.selectedId = null;
  sidebarInspector.classList.add('hidden');
  sidebarBrowse.classList.remove('hidden');
  btnBackWhole.classList.add('hidden');
  updateMobileCollapsedBar();
  applyVisibilityAndGhosting();
  const c = CAM_PRESETS.perspective;
  animateCameraTo(c.pos, c.target);
}

// ========================
// UI CONTROLS
// ========================
document.querySelectorAll('.cam-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const c = CAM_PRESETS[btn.dataset.cam];
    animateCameraTo(c.pos, c.target);
    state.autoSpin = false;
    updateSpinBtn();
    document.querySelectorAll('.cam-btn').forEach(b => {
      b.className = 'cam-btn px-2 md:px-2.5 py-1 rounded-md text-[11px] md:text-xs font-semibold text-slate-300 hover:text-white transition-colors';
    });
    btn.className = 'cam-btn px-2 md:px-2.5 py-1 rounded-md text-[11px] md:text-xs font-semibold bg-[#e10600] text-white transition-colors';
  });
});

document.getElementById('btnHideMobileSidebar')?.addEventListener('click', () => setMobileSidebarHidden(true));
document.getElementById('btnHideMobileInspector')?.addEventListener('click', () => setMobileSidebarHidden(true));
document.getElementById('mobileCollapsedBar')?.addEventListener('click', () => setMobileSidebarHidden(false));

explodeSlider.addEventListener('input', (e) => setExplodeTarget(Number(e.target.value)));
document.getElementById('btnSnapAssembled')?.addEventListener('click', () => setExplodeTarget(0));
document.getElementById('btnSnapEveryPiece')?.addEventListener('click', () => setExplodeTarget(100));

document.getElementById('btnReassemble').addEventListener('click', () => {
  setExplodeTarget(0);
  backToWholeCar();
});

document.getElementById('btnAutoSpin').addEventListener('click', () => {
  state.autoSpin = !state.autoSpin;
  updateSpinBtn();
  requestRender();
});

document.getElementById('btnActiveAero').addEventListener('click', () => {
  state.xMode = !state.xMode;
  document.getElementById('aeroLabel').textContent = state.xMode ? 'Active Aero: X-Mode' : 'Active Aero: Z-Mode';
  document.getElementById('aeroDot').style.background = state.xMode ? '#22c55e' : '#fbbf24';
  requestRender();
});

document.getElementById('btnToggleLabels').addEventListener('click', (e) => {
  state.showLabels = !state.showLabels;
  e.currentTarget.textContent = state.showLabels ? '3D Labels: ON' : '3D Labels: OFF';
  e.currentTarget.classList.toggle('text-sky-300', state.showLabels);
  e.currentTarget.classList.toggle('border-sky-400/40', state.showLabels);
  e.currentTarget.classList.toggle('text-slate-400', !state.showLabels);
  requestRender();
});

document.getElementById('btnTogglePins').addEventListener('click', (e) => {
  state.showPins = !state.showPins;
  e.currentTarget.textContent = state.showPins ? 'Pins: ON' : 'Pins: OFF';
  e.currentTarget.classList.toggle('text-slate-200', state.showPins);
  e.currentTarget.classList.toggle('text-slate-400', !state.showPins);
  requestRender();
});

btnBackWhole.addEventListener('click', backToWholeCar);
document.getElementById('btnInspectorBack').addEventListener('click', backToWholeCar);

document.getElementById('btnPrevPart').addEventListener('click', () => {
  const idx = PARTS.findIndex(p => p.id === state.selectedId);
  selectPart(PARTS[(idx - 1 + PARTS.length) % PARTS.length].id);
});
document.getElementById('btnNextPart').addEventListener('click', () => {
  const idx = PARTS.findIndex(p => p.id === state.selectedId);
  selectPart(PARTS[(idx + 1) % PARTS.length].id);
});

document.getElementById('tabExplore').addEventListener('click', () => {
  document.getElementById('panelExplore').classList.remove('hidden');
  document.getElementById('panelLayers').classList.add('hidden');
  document.getElementById('tabExplore').className = 'py-1.5 rounded-md bg-white/15 text-white';
  document.getElementById('tabLayers').className = 'py-1.5 rounded-md text-slate-400 hover:text-white';
});
document.getElementById('tabLayers').addEventListener('click', () => {
  document.getElementById('panelLayers').classList.remove('hidden');
  document.getElementById('panelExplore').classList.add('hidden');
  document.getElementById('tabLayers').className = 'py-1.5 rounded-md bg-white/15 text-white';
  document.getElementById('tabExplore').className = 'py-1.5 rounded-md text-slate-400 hover:text-white';
});

function renderPhotoGuide(p) {
  const pinsEl = document.getElementById('inspPhotoPins');
  const listEl = document.getElementById('inspPhotoGuideList');
  const guide = p.photoGuide || [];

  if (!showPhotoLabels || !guide.length) {
    pinsEl.innerHTML = '';
  } else {
    pinsEl.innerHTML = guide.map((g, i) => {
      const active = highlightSubIdx === i;
      return `
        <span style="left:${g.x}%; top:${g.y}%; transform:translate(-50%,-50%) scale(${active ? 1.28 : 1});"
          class="absolute w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-black transition-transform shadow-lg border-2 ${
            active ? 'bg-[#3b82f6] border-white text-white' : 'bg-[#e10600] border-white text-white'
          }">
          ${i + 1}
        </span>
      `;
    }).join('');
  }

  listEl.innerHTML = `
    <div class="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold mb-1">Photo Breakdown</div>
    ${guide.map((g, i) => `
      <div data-guide-idx="${i}" class="flex items-start gap-2 p-1.5 rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer">
        <span class="w-4 h-4 rounded-full bg-[#e10600] text-white text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span>
        <div class="text-xs leading-snug">
          <span class="font-bold text-white">${g.title}:</span>
          <span class="text-slate-300"> ${g.desc}</span>
        </div>
      </div>
    `).join('')}
  `;

  listEl.querySelectorAll('[data-guide-idx]').forEach(row => {
    const idx = Number(row.dataset.guideIdx);
    row.addEventListener('mouseenter', () => { highlightSubIdx = idx; renderPhotoGuide(p); });
    row.addEventListener('mouseleave', () => { highlightSubIdx = -1; renderPhotoGuide(p); });
  });
}

document.getElementById('btnTogglePhotoGuide')?.addEventListener('click', (e) => {
  e.stopPropagation();
  showPhotoLabels = !showPhotoLabels;
  e.currentTarget.textContent = showPhotoLabels ? 'Labels: ON' : 'Labels: OFF';
  const p = partMap[state.selectedId];
  if (p) renderPhotoGuide(p);
});

const photoModal = document.getElementById('photoModal');
document.getElementById('inspPhotoCard').addEventListener('click', (e) => {
  if (e.target.closest('#btnTogglePhotoGuide')) return;
  const p = partMap[state.selectedId];
  if (!p) return;
  document.getElementById('modalTitle').textContent = `${String(p.num).padStart(2,'0')}. ${p.name}`;
  document.getElementById('modalSub').textContent = p.photoTitle;
  document.getElementById('modalImg').src = p.photo;

  const guide = p.photoGuide || [];
  document.getElementById('modalPhotoPins').innerHTML = showPhotoLabels ? guide.map((g, i) => `
    <span style="left:${g.x}%; top:${g.y}%; transform:translate(-50%,-50%);"
      class="absolute w-6 h-6 rounded-full bg-[#e10600] border-2 border-white text-white text-xs font-mono font-black flex items-center justify-center shadow-xl">
      ${i + 1}
    </span>
  `).join('') : '';

  document.getElementById('modalGuideBar').innerHTML = guide.map((g, i) => `
    <div class="flex items-start gap-2 rounded-lg bg-white/[0.05] border border-white/10 p-2">
      <span class="w-5 h-5 rounded-full bg-[#e10600] text-white text-xs font-mono font-bold flex items-center justify-center shrink-0">${i + 1}</span>
      <div class="text-xs leading-snug">
        <div class="font-bold text-white">${g.title}</div>
        <div class="text-slate-300 mt-0.5">${g.desc}</div>
      </div>
    </div>
  `).join('');

  photoModal.classList.remove('hidden');
});
document.getElementById('btnCloseModal').addEventListener('click', () => photoModal.classList.add('hidden'));
photoModal.addEventListener('click', (e) => { if (e.target === photoModal) photoModal.classList.add('hidden'); });

renderCatFilters();
renderBrowseLists();
renderLayers();
applyVisibilityAndGhosting();
animate();
