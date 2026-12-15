import * as THREE from 'three';

const canvas = document.getElementById('c3d');
if (!canvas) throw new Error('Missing #c3d canvas');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
} catch (err) {
  console.warn('WebGL unavailable, falling back to 2D:', err);
  if (typeof window.toggle3D === 'function' && window.is3D) window.toggle3D();
  throw err;
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x88c9d4);
scene.fog = new THREE.FogExp2(0x88c9d4, 0.011);

const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.2, 180);
Object.assign(window, { renderer, scene, camera3d: camera });

// Lighting rig
const hemi = new THREE.HemisphereLight(0xd9f2ff, 0x4c6b3a, 1.05);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfff4d6, 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.02;
const sCam = sun.shadow.camera;
sCam.near = 1;
sCam.far = 90;
sCam.left = -22;
sCam.right = 22;
sCam.top = 22;
sCam.bottom = -22;
scene.add(sun);
scene.add(sun.target);

const caveLantern = new THREE.PointLight(0xffb866, 0, 11, 1.6);
scene.add(caveLantern);

// Resize helper synced to #stage container
function syncSize() {
  const stage = canvas.parentElement || document.body;
  const w = Math.max(1, stage.clientWidth);
  const h = Math.max(1, stage.clientHeight);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
syncSize();
window.addEventListener('resize', syncSize);
if (window.ResizeObserver && canvas.parentElement) {
  new ResizeObserver(syncSize).observe(canvas.parentElement);
}

// Material cache & shared geometries to keep memory & draw calls low
const matCache = new Map();
function mat(hex, opts = {}) {
  const key = `${hex}|${opts.r ?? 0.78}|${opts.m ?? 0}|${opts.e ?? 0}|${opts.ei ?? 0}|${opts.tr ? 1 : 0}|${opts.op ?? 1}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color: hex,
      roughness: opts.r ?? 0.78,
      metalness: opts.m ?? 0.0,
      emissive: opts.e ?? 0x000000,
      emissiveIntensity: opts.ei ?? 0,
      transparent: !!opts.tr,
      opacity: opts.op ?? 1
    });
    matCache.set(key, m);
  }
  return m;
}

const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
  cone: new THREE.ConeGeometry(0.65, 1, 8),
  sphere: new THREE.SphereGeometry(0.5, 10, 8),
  plane: new THREE.PlaneGeometry(1, 1)
};

function makeBox(w, h, d, color, opts = {}) {
  const mesh = new THREE.Mesh(GEO.box, mat(color, opts));
  mesh.scale.set(w, h, d);
  mesh.castShadow = opts.cast !== false;
  mesh.receiveShadow = opts.recv !== false;
  return mesh;
}

// Scene root groups
const overworldGroup = new THREE.Group();
const indoorGroup = new THREE.Group();
const dynamicGroup = new THREE.Group();
const actorsGroup = new THREE.Group();
const fxGroup = new THREE.Group();
scene.add(overworldGroup, indoorGroup, dynamicGroup, actorsGroup, fxGroup);

// Hover cursor tile ring & route dots
const hoverRing = new THREE.Mesh(
  new THREE.RingGeometry(0.36, 0.48, 4),
  new THREE.MeshBasicMaterial({ color: 0xffe484, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
);
hoverRing.rotation.x = -Math.PI / 2;
hoverRing.rotation.z = Math.PI / 4;
hoverRing.position.y = 0.04;
hoverRing.visible = false;
scene.add(hoverRing);

const routeDotsGroup = new THREE.Group();
scene.add(routeDotsGroup);

// === Build 3D Character Rig (Player & NPCs) ===
function createCharacterMesh(shirtHex, hairHex, isPlayer = false) {
  const g = new THREE.Group();
  const shadowDisk = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 12),
    new THREE.MeshBasicMaterial({ color: 0x182520, transparent: true, opacity: 0.35 })
  );
  shadowDisk.rotation.x = -Math.PI / 2;
  shadowDisk.position.y = 0.015;
  g.add(shadowDisk);

  // Legs
  const legL = makeBox(0.16, 0.32, 0.18, 0x33557a);
  legL.position.set(-0.1, 0.16, 0);
  const legR = makeBox(0.16, 0.32, 0.18, 0x33557a);
  legR.position.set(0.1, 0.16, 0);
  g.add(legL, legR);

  // Body & Overalls
  const torso = makeBox(0.42, 0.42, 0.26, shirtHex);
  torso.position.y = 0.52;
  g.add(torso);
  const overalls = makeBox(0.38, 0.22, 0.28, 0x345a84);
  overalls.position.y = 0.41;
  g.add(overalls);

  // Arms
  const armL = new THREE.Group();
  armL.position.set(-0.28, 0.68, 0);
  const armLM = makeBox(0.13, 0.34, 0.14, shirtHex);
  armLM.position.y = -0.14;
  const handL = makeBox(0.12, 0.12, 0.12, 0xffc68c);
  handL.position.y = -0.32;
  armL.add(armLM, handL);

  const armR = new THREE.Group();
  armR.position.set(0.28, 0.68, 0);
  const armRM = makeBox(0.13, 0.34, 0.14, shirtHex);
  armRM.position.y = -0.14;
  const handR = makeBox(0.12, 0.12, 0.12, 0xffc68c);
  handR.position.y = -0.32;
  armR.add(armRM, handR);

  if (isPlayer) {
    const toolHandle = makeBox(0.06, 0.42, 0.06, 0xb8763e);
    toolHandle.position.set(0, -0.32, 0.18);
    toolHandle.rotation.x = Math.PI / 2.4;
    const toolHead = makeBox(0.16, 0.1, 0.12, 0xb8c8d4, { m: 0.4, r: 0.4 });
    toolHead.position.set(0, -0.36, 0.38);
    armR.add(toolHandle, toolHead);
    g.userData.toolHead = toolHead;
  }
  g.add(armL, armR);

  // Head + Face + Hat/Hair
  const head = makeBox(0.44, 0.42, 0.4, 0xffcfa0);
  head.position.y = 0.96;
  g.add(head);

  const eyeL = makeBox(0.06, 0.08, 0.04, 0x2a1f2d, { cast: false });
  eyeL.position.set(-0.1, 0.97, 0.2);
  const eyeR = makeBox(0.06, 0.08, 0.04, 0x2a1f2d, { cast: false });
  eyeR.position.set(0.1, 0.97, 0.2);
  g.add(eyeL, eyeR);

  if (isPlayer) {
    // Classic Stardew straw hat!
    const brim = new THREE.Mesh(GEO.cyl, mat(0xf6c953, { r: 0.8 }));
    brim.scale.set(0.72, 0.06, 0.72);
    brim.position.y = 1.18;
    brim.castShadow = true;
    const crown = new THREE.Mesh(GEO.cyl, mat(0xffdc6e, { r: 0.8 }));
    crown.scale.set(0.44, 0.16, 0.44);
    crown.position.y = 1.27;
    crown.castShadow = true;
    const band = new THREE.Mesh(GEO.cyl, mat(0xcc4b39, { r: 0.7 }));
    band.scale.set(0.46, 0.05, 0.46);
    band.position.y = 1.22;
    g.add(brim, crown, band);
  } else {
    const hairTop = makeBox(0.48, 0.18, 0.44, hairHex);
    hairTop.position.y = 1.16;
    const hairBack = makeBox(0.46, 0.32, 0.12, hairHex);
    hairBack.position.set(0, 0.98, -0.18);
    g.add(hairTop, hairBack);
  }

  g.userData = { ...g.userData, legL, legR, armL, armR };
  return g;
}

// === Prop Builders ===
function createTree3D(kind, se, stage = 3) {
  // stage: 0=stump, 1=sapling, 2=young, 3=mature
  const g = new THREE.Group();
  const stump = new THREE.Mesh(GEO.cyl, mat(0x744432));
  stump.scale.set(0.32, 0.36, 0.32);
  stump.position.y = 0.18;
  stump.castShadow = true;
  stump.receiveShadow = true;
  g.add(stump);
  if (stage === 0) return g;

  const oakPals = [
    [0x2f7d41, 0x5fb844, 0x99dc5c],
    [0x216b3f, 0x3b9e45, 0x76cc4b],
    [0x9e4226, 0xd86b2c, 0xf6a938],
    [0x466d7a, 0x82b3ba, 0xd7eeee],
    [0x9b3e62, 0xdf6a8e, 0xffb3c1] // pink cherry blossom
  ];
  if (stage === 1) {
    const stem = makeBox(0.08, 0.35, 0.08, 0x5c3c2c);
    stem.position.y = 0.42;
    const bud = new THREE.Mesh(GEO.sphere, mat(oakPals[se][1]));
    bud.scale.set(0.38, 0.38, 0.38);
    bud.position.y = 0.65;
    bud.castShadow = true;
    g.add(stem, bud);
    return g;
  }

  const sc = stage === 2 ? 0.62 : 1.0;
  const trunk = new THREE.Mesh(GEO.cyl, mat(0x6e3f2d));
  trunk.scale.set(0.28 * sc, 1.05 * sc, 0.28 * sc);
  trunk.position.y = 0.52 * sc;
  trunk.castShadow = true;
  g.add(trunk);

  if (kind === 'pine') {
    const pCol = se === 3 ? 0x8ab8be : 0x1f6b43;
    const pCol2 = se === 3 ? 0xc8e4e6 : 0x328f49;
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(GEO.cone, mat(i === 2 ? pCol2 : pCol));
      cone.scale.set((1.05 - i * 0.22) * sc, 0.85 * sc, (1.05 - i * 0.22) * sc);
      cone.position.y = (0.95 + i * 0.48) * sc;
      cone.castShadow = true;
      g.add(cone);
    }
  } else if (kind === 'palm') {
    trunk.scale.set(0.22, 1.35, 0.22);
    trunk.position.y = 0.68;
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const leaf = makeBox(0.75, 0.09, 0.26, 0x4ca64e);
      leaf.position.set(Math.cos(ang) * 0.42, 1.38, Math.sin(ang) * 0.42);
      leaf.rotation.y = -ang;
      leaf.rotation.z = -0.25;
      g.add(leaf);
    }
  } else {
    const pal = kind === 'cherry' ? oakPals[4] : kind === 'gold' ? oakPals[2] : oakPals[se];
    const c1 = new THREE.Mesh(GEO.sphere, mat(pal[0]));
    c1.scale.set(1.15 * sc, 0.9 * sc, 1.15 * sc);
    c1.position.y = 1.25 * sc;
    c1.castShadow = true;
    const c2 = new THREE.Mesh(GEO.sphere, mat(pal[1]));
    c2.scale.set(0.9 * sc, 0.78 * sc, 0.9 * sc);
    c2.position.set(0.15 * sc, 1.62 * sc, 0.1 * sc);
    c2.castShadow = true;
    const c3 = new THREE.Mesh(GEO.sphere, mat(pal[2]));
    c3.scale.set(0.6 * sc, 0.55 * sc, 0.6 * sc);
    c3.position.set(-0.18 * sc, 1.75 * sc, -0.1 * sc);
    c3.castShadow = true;
    g.add(c1, c2, c3);
  }
  return g;
}

function createHouse3D(w, h, d, roofColor, wallColor = 0xf4cc8d, labelText = '') {
  const g = new THREE.Group();
  const base = makeBox(w, 0.22, d, 0x6b4738);
  base.position.y = 0.11;
  const walls = makeBox(w - 0.12, h, d - 0.12, wallColor);
  walls.position.y = 0.22 + h / 2;
  const door = makeBox(0.65, 0.95, 0.08, 0x7c3e26);
  door.position.set(0, 0.22 + 0.475, d / 2 - 0.04);
  const winL = makeBox(0.45, 0.45, 0.08, 0xffd97d, { e: 0xffb347, ei: 0.35 });
  winL.position.set(-w * 0.28, 0.22 + h * 0.55, d / 2 - 0.04);
  const winR = winL.clone();
  winR.position.x = w * 0.28;
  g.add(base, walls, door, winL, winR);

  // Pitched roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.76, 1.15, 4), mat(roofColor, { r: 0.72 }));
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  roof.position.y = 0.22 + h + 0.52;
  roof.castShadow = true;
  g.add(roof);

  // Chimney
  const chim = makeBox(0.32, 0.7, 0.32, 0x8f4634);
  chim.position.set(-w * 0.28, 0.22 + h + 0.65, -d * 0.15);
  g.add(chim);
  g.userData.windows = [winL, winR];
  return g;
}

function createAnimal3D(typeIdx) {
  const g = new THREE.Group();
  if (typeIdx === 0) {
    // Hen
    const body = makeBox(0.36, 0.32, 0.42, 0xfff5db);
    body.position.y = 0.22;
    const comb = makeBox(0.1, 0.1, 0.14, 0xe84238);
    comb.position.set(0, 0.42, 0.12);
    const beak = makeBox(0.1, 0.07, 0.12, 0xffaa2b);
    beak.position.set(0, 0.28, 0.24);
    g.add(body, comb, beak);
  } else if (typeIdx === 1) {
    // Cow
    const body = makeBox(0.68, 0.5, 0.92, 0xf7efe0);
    body.position.y = 0.4;
    const spot = makeBox(0.7, 0.3, 0.35, 0x45322e);
    spot.position.set(0, 0.45, -0.05);
    const head = makeBox(0.4, 0.36, 0.34, 0xf7efe0);
    head.position.set(0, 0.56, 0.52);
    g.add(body, spot, head);
  } else if (typeIdx === 2) {
    // Sheep
    const body = new THREE.Mesh(GEO.sphere, mat(0xfff5e4));
    body.scale.set(0.68, 0.56, 0.78);
    body.position.y = 0.38;
    body.castShadow = true;
    const head = makeBox(0.28, 0.28, 0.28, 0x3b2c2a);
    head.position.set(0, 0.46, 0.42);
    g.add(body, head);
  } else {
    // Beehive
    const hive = makeBox(0.55, 0.62, 0.55, 0xe89f38);
    hive.position.y = 0.34;
    const roof = makeBox(0.64, 0.14, 0.64, 0x99532c);
    roof.position.y = 0.68;
    g.add(hive, roof);
  }
  return g;
}

// === Build Overworld Static Terrain & Landmarks ===
let builtSeason = -1;
let builtBridge = false;
let builtTram = false;
const eveningWindows = [];
const fountainDrops = [];
let bellObj = null;

function buildOverworld() {
  const api = window.hc();
  const se = api.season();
  builtSeason = se;
  builtBridge = !!api.s.built[0];
  builtTram = !!api.s.built[1];

  overworldGroup.clear();
  eveningWindows.length = 0;
  fountainDrops.length = 0;

  // 1. Ocean plane beneath entire peninsula
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 80),
    mat(0x1b7c9c, { r: 0.22, m: 0.15, tr: true, op: 0.94 })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(30, -0.22, 18);
  ocean.receiveShadow = true;
  overworldGroup.add(ocean);

  // 2. Organic Peninsula Terrain Mesh (subdivided with vertex biome colors + gentle coastal slope)
  const segX = 120, segZ = 72;
  const gGeo = new THREE.PlaneGeometry(66, 42, segX, segZ);
  gGeo.rotateX(-Math.PI / 2);
  gGeo.translate(30, 0, 18);
  const pos = gGeo.attributes.position;
  const cols = new Float32Array(pos.count * 3);
  const cTmp = new THREE.Color();

  const meadowPalette = [0x8bc24a, 0x7ab849, 0xd4a442, 0xc3dfd4][se];
  const forestPalette = [0x3d7d4c, 0x326e45, 0x9c6b32, 0x89afb0][se];

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    let y = 0;
    let hex = meadowPalette;

    // Gentle rolling hills at outer borders and Opal Ridge
    const ridgeBump = (x > 42 && z > 24) ? Math.sin((x - 42) * 0.2) * Math.sin((z - 24) * 0.25) * 0.22 : 0;
    const northHill = z < 0.8 ? (0.8 - z) * 0.35 : 0;
    const westRiverCarve = x < 0.4 ? Math.max(0, 1 - Math.abs(x + 1.2 + Math.sin(z * 0.35) * 0.4) / 1.4) * -0.45 : 0;
    // South coast drop into ocean
    const beachStart = 35.4 + Math.sin(x * 0.22) * 0.8;
    const southSlope = z > beachStart ? -Math.min(0.65, (z - beachStart) * 0.25) : 0;
    // Pearl Beach & Harbor cove indentation
    const isBeach = (z >= 19 && z <= 24 && x >= 20 && x <= 40) || (z >= 19 && z <= 24 && x >= 40 && x <= 55.5);
    const pondDepress = (x >= 12 && x <= 18.8 && z >= 7 && z <= 11.8) ? -0.35 : 0;

    y = northHill + ridgeBump + westRiverCarve + southSlope + pondDepress;

    if (isBeach || z > 33.8) hex = 0xe8c582;
    else if (x >= 40 && z < 12) hex = 0xb5b378; // Linden Town
    else if (x < 20 && z >= 12 && z < 24) hex = forestPalette; // Pine Woods
    else if (x < 20 && z >= 24) hex = [0xbac75a, 0xa8be55, 0xde9e44, 0xb8d4c5][se]; // Orchard
    else if (x >= 20 && x < 40 && z >= 24) hex = 0x629b70; // Reed Marsh
    else if (x >= 40 && z >= 24) hex = 0x8f8b82; // Opal Ridge
    else if (x >= 20 && x < 40 && z < 12) hex = 0x8dc255; // Clover Ranch

    // Subtle organic grass variation
    const n = (Math.sin(x * 1.9 + z * 1.3) + Math.cos(x * 0.7 - z * 2.1)) * 0.025;
    cTmp.setHex(hex).offsetHSL(n * 0.15, 0, n * 0.4);
    pos.setY(i, y);
    cols[i * 3] = cTmp.r;
    cols[i * 3 + 1] = cTmp.g;
    cols[i * 3 + 2] = cTmp.b;
  }
  gGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  gGeo.computeVertexNormals();

  const ground = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }));
  ground.receiveShadow = true;
  overworldGroup.add(ground);

  // 3. Roads & Town Cobble Plaza
  const roadMat = mat(0xe3b874, { r: 0.95 });
  const addRoad = (x, z, w, d) => {
    const m = new THREE.Mesh(GEO.box, roadMat);
    m.scale.set(w, 0.04, d);
    m.position.set(x, 0.015, z);
    m.receiveShadow = true;
    overworldGroup.add(m);
  };
  addRoad(9.5, 4.5, 13, 1.2);    // Farm top path
  addRoad(11.5, 17, 1.3, 27);    // Farm -> Woods -> Orchard vertical
  addRoad(29, 6.5, 36, 1.3);     // Farm -> Ranch -> Town horizontal
  addRoad(50, 11.5, 1.3, 12);    // Town -> Harbor vertical
  addRoad(29.5, 12, 1.3, 12);    // Ranch -> Beach vertical
  addRoad(35, 17.5, 48, 1.3);    // Woods -> Beach -> Harbor -> Ridge east
  addRoad(58.5, 24, 1.3, 14);    // Harbor -> Ridge vertical
  addRoad(35, 30.5, 48, 1.3);    // Orchard -> Marsh -> Ridge horizontal

  // Town cobblestone plaza
  const plaza = makeBox(12.5, 0.05, 6.2, 0xc3b49d, { cast: false });
  plaza.position.set(50, 0.02, 7.2);
  overworldGroup.add(plaza);

  // Linden Town Fountain
  const fBase = new THREE.Mesh(GEO.cyl, mat(0xd8cbb6));
  fBase.scale.set(1.8, 0.35, 1.8);
  fBase.position.set(50.5, 0.18, 6.5);
  fBase.castShadow = true;
  const fWater = new THREE.Mesh(GEO.cyl, mat(0x3ba8c4, { r: 0.2 }));
  fWater.scale.set(1.45, 0.38, 1.45);
  fWater.position.set(50.5, 0.2, 6.5);
  const fPillar = new THREE.Mesh(GEO.cyl, mat(0xe3d6c0));
  fPillar.scale.set(0.35, 0.9, 0.35);
  fPillar.position.set(50.5, 0.55, 6.5);
  overworldGroup.add(fBase, fWater, fPillar);
  for (let i = 0; i < 8; i++) {
    const drop = makeBox(0.08, 0.1, 0.08, 0xa8f2ff, { cast: false });
    drop.userData = { idx: i };
    fountainDrops.push(drop);
    overworldGroup.add(drop);
  }

  // Bell Farm Lily Pads
  for (const [lx, lz] of [[14.4, 8.8], [16.8, 10.2], [15.5, 9.6]]) {
    const pad = new THREE.Mesh(GEO.cyl, mat(0x52a846));
    pad.scale.set(0.45, 0.04, 0.45);
    pad.position.set(lx, -0.1, lz);
    overworldGroup.add(pad);
  }

  // Tidewalk Bridge (Pearl Beach <-> Reed Marsh)
  if (builtBridge) {
    const bridge = makeBox(1.4, 0.14, 12, 0xbf864a);
    bridge.position.set(29.5, 0.05, 22);
    overworldGroup.add(bridge);
  }

  // 4. Buildings across the Valley
  // Bell Farm Cottage & Market
  const farmCottage = createHouse3D(2.8, 1.5, 2.3, 0xb2412c, 0xf6cf8f);
  farmCottage.position.set(3.5, 0, 2.5);
  eveningWindows.push(...farmCottage.userData.windows);
  overworldGroup.add(farmCottage);

  const farmMarket = createHouse3D(2.6, 1.45, 2.1, 0x267171, 0xf5d69b);
  farmMarket.position.set(9.5, 0, 1.8);
  eveningWindows.push(...farmMarket.userData.windows);
  overworldGroup.add(farmMarket);

  // Bell Tower
  const towerG = new THREE.Group();
  const postL = makeBox(0.24, 2.5, 0.24, 0x874e32);
  postL.position.set(16.7, 1.25, 3.6);
  const postR = makeBox(0.24, 2.5, 0.24, 0x874e32);
  postR.position.set(18.3, 1.25, 3.6);
  const beam = makeBox(2.1, 0.28, 0.45, 0x3b6878);
  beam.position.set(17.5, 2.5, 3.6);
  bellObj = new THREE.Mesh(GEO.sphere, mat(api.s.level >= 3 ? 0xffd54a : 0xce9647, { m: 0.65, r: 0.35 }));
  bellObj.scale.set(0.55, 0.65, 0.55);
  bellObj.position.set(17.5, 1.95, 3.6);
  bellObj.castShadow = true;
  towerG.add(postL, postR, beam, bellObj);
  overworldGroup.add(towerG);

  // Shipping Chest & Workshop Bench
  const chest = makeBox(0.75, 0.55, 0.55, 0xc87537);
  chest.position.set(5.5, 0.28, 3.5);
  const bench = makeBox(0.85, 0.5, 0.5, 0xa8643a);
  bench.position.set(6.5, 0.25, 3.5);
  overworldGroup.add(chest, bench);

  // Hill Tram kiosks
  for (const [tx, tz] of [[12.5, 3.5], [59.5, 5.5], [58.5, 29.5]]) {
    const tramBox = makeBox(0.7, 0.9, 0.7, builtTram ? 0x2d9187 : 0x8c5f48);
    tramBox.position.set(tx, 0.45, tz);
    overworldGroup.add(tramBox);
  }

  // Cave Archway in Pine Woods
  const caveBase = makeBox(2.8, 1.9, 1.8, 0x5c576b);
  caveBase.position.set(17, 0.95, 14.5);
  const caveHole = makeBox(1.4, 1.2, 0.3, 0x17121e, { cast: false });
  caveHole.position.set(17, 0.6, 15.32);
  overworldGroup.add(caveBase, caveHole);

  // Town & Harbor Houses
  const roofPalette = [0x3b7a54, 0xb84c3e, 0x3b6380, 0x6f4a80, 0x9c4654, 0x436da6, 0x297f91, 0x8c6099, 0xb87e3b, 0x8f4638];
  for (const [hz, hx, hy, hid] of api.houses) {
    const hMesh = createHouse3D(2.6, 1.45, 2.2, roofPalette[hid] || 0xa64a32);
    hMesh.position.set(api.ox(hz) + hx + 0.5, 0, api.oy(hz) + hy - 0.8);
    eveningWindows.push(...hMesh.userData.windows);
    overworldGroup.add(hMesh);
  }

  // Clover Ranch Fences
  for (const pk of api.pens) {
    const pxp = 20 + (pk % 20) + 0.5, pzp = Math.floor(pk / 20) + 0.5;
    for (const dz of [-1.4, 1.4]) {
      const rail = makeBox(6.6, 0.32, 0.1, 0xc78846);
      rail.position.set(pxp, 0.22, pzp + dz);
      overworldGroup.add(rail);
    }
  }

  // Lampposts
  for (const [lz, list] of Object.entries(api.lamps)) {
    const zId = +lz;
    const oxp = api.ox(zId), ozp = api.oy(zId);
    for (const [lx, ly] of list) {
      const wx = oxp + lx / 24, wz = ozp + ly / 24;
      const pole = makeBox(0.12, 1.25, 0.12, 0x2f2f3d);
      pole.position.set(wx, 0.62, wz);
      const bulb = makeBox(0.24, 0.26, 0.24, 0xffd779, { e: 0xffa834, ei: 0.4 });
      bulb.position.set(wx, 1.32, wz);
      eveningWindows.push(bulb);
      overworldGroup.add(pole, bulb);
    }
  }
}

// === Build Indoor / Cave Scene ===
let builtIndoorKey = '';
function buildIndoor() {
  const api = window.hc();
  const z = api.s.zone;
  const key = `${z}|${api.s.house}|${api.s.floor}`;
  if (key === builtIndoorKey) return;
  builtIndoorKey = key;
  indoorGroup.clear();

  const floorCol = z === 5 ? 0x3b354d : z === 4 ? 0xb57249 : 0xc27c4f;
  const floor = makeBox(20, 0.2, 12, floorCol, { cast: false });
  floor.position.set(10, -0.1, 6);
  indoorGroup.add(floor);

  const wallCol = z === 5 ? 0x2c263b : z === 4 ? 0x875137 : 0x5c7c72;
  const backWall = makeBox(20, 2.4, 0.4, wallCol);
  backWall.position.set(10, 1.2, 1.2);
  const leftWall = makeBox(0.4, 2.4, 12, wallCol);
  leftWall.position.set(0.2, 1.2, 6);
  const rightWall = makeBox(0.4, 2.4, 12, wallCol);
  rightWall.position.set(19.8, 1.2, 6);
  indoorGroup.add(backWall, leftWall, rightWall);

  // Exit doormat
  const matExit = makeBox(3.5, 0.04, 1.0, 0xf2c27c, { cast: false });
  matExit.position.set(10, 0.02, 11.2);
  indoorGroup.add(matExit);

  if (z === 4) {
    // Cottage Furniture: Rug, Bed, Table, TV, Kitchen
    const rug = makeBox(8.5, 0.03, 4.2, 0xb34747, { cast: false });
    rug.position.set(10, 0.02, 7.2);
    const bed = makeBox(api.s.house >= 2 ? 2.8 : 1.8, 0.45, 3.0, 0x3e849c);
    bed.position.set(2.8, 0.23, 3.6);
    const pillow = makeBox(api.s.house >= 2 ? 2.4 : 1.4, 0.2, 0.7, 0xfff0c9);
    pillow.position.set(2.8, 0.5, 2.6);
    const table = makeBox(3.8, 0.65, 1.6, 0xda944e);
    table.position.set(9.6, 0.33, 3.8);
    // 3D TV!
    const tvBox = makeBox(1.1, 0.85, 0.75, 0x384d66);
    tvBox.position.set(13.5, 0.45, 3.0);
    const tvScreen = makeBox(0.82, 0.56, 0.08, 0x7be0f5, { e: 0x5bc9e8, ei: 0.7 });
    tvScreen.position.set(13.5, 0.48, 3.39);
    const antL = makeBox(0.05, 0.4, 0.05, 0x292530);
    antL.position.set(13.25, 1.0, 3.0); antL.rotation.z = 0.35;
    const antR = makeBox(0.05, 0.4, 0.05, 0x292530);
    antR.position.set(13.75, 1.0, 3.0); antR.rotation.z = -0.35;
    // Kitchen Stove
    const stove = makeBox(2.2, 0.9, 2.0, 0x5c5c6b);
    stove.position.set(16.6, 0.45, 3.6);
    const burner = new THREE.Mesh(GEO.cyl, mat(api.s.house ? 0xff703d : 0x29252e, { e: api.s.house ? 0xff451f : 0, ei: api.s.house ? 0.8 : 0 }));
    burner.scale.set(0.9, 0.06, 0.9);
    burner.position.set(16.6, 0.92, 3.6);
    indoorGroup.add(rug, bed, pillow, table, tvBox, tvScreen, antL, antR, stove, burner);
  } else if (z >= 11) {
    const rug = makeBox(8.2, 0.03, 4.0, 0x457a6b, { cast: false });
    rug.position.set(10, 0.02, 7.2);
    const counter = makeBox(5.5, 0.75, 1.2, 0xd89c59);
    counter.position.set(10, 0.38, 5.2);
    const shelfL = makeBox(3.4, 1.3, 0.8, 0x7d4530);
    shelfL.position.set(3.5, 0.65, 2.0);
    const shelfR = shelfL.clone();
    shelfR.position.x = 16.5;
    indoorGroup.add(rug, counter, shelfL, shelfR);
  } else if (z === 5) {
    // Cave crystals along perimeter
    for (let i = 0; i < 12; i++) {
      const cx = (i * 3.7 + 1.5) % 18 + 1;
      const cz = i % 2 === 0 ? 1.8 : 11.2;
      const crys = new THREE.Mesh(GEO.cone, mat(0x7be7f5, { e: 0x4cb8cc, ei: 0.55 }));
      crys.scale.set(0.35, 0.9, 0.35);
      crys.position.set(cx, 0.45, cz);
      indoorGroup.add(crys);
    }
  }
}

// === Dynamic World Objects (Crops, Trees, Rocks, Animals, Machines, Cave Ore/Monsters) ===
const dynPools = new Map();
function syncDynamicObjects(nowSec) {
  const api = window.hc();
  const se = api.season();
  const isOut = api.outside();
  const seen = new Set();

  function put(id, key, builder, x, y, z, scale = 1, rotY = 0) {
    seen.add(id);
    let obj = dynPools.get(id);
    if (!obj || obj.userData.key !== key) {
      if (obj) dynamicGroup.remove(obj);
      obj = builder();
      obj.userData.key = key;
      dynPools.set(id, obj);
      dynamicGroup.add(obj);
    }
    obj.position.set(x, y, z);
    obj.scale.setScalar(scale);
    obj.rotation.y = rotY;
    obj.visible = true;
  }

  if (isOut) {
    // 1. Bell Farm plots, crops, sprinklers, machines, oaks & copper
    api.forEachFarmPlot((fx, fy, fk) => {
      const f = api.s.farm[fk];
      const wet = !!f?.w;
      const hasFert = !!api.s.fert[fk];
      put(`soil:${fk}`, `${wet}|${hasFert}`, () => {
        const g = new THREE.Group();
        const tileM = makeBox(0.92, 0.06, 0.92, wet ? 0x5c3a2f : 0xa35a2f, { cast: false });
        tileM.position.y = 0.02;
        g.add(tileM);
        if (hasFert) {
          const sp = makeBox(0.14, 0.08, 0.14, 0x98e06c, { cast: false });
          sp.position.set(0.26, 0.06, 0.26);
          g.add(sp);
        }
        return g;
      }, fx + 0.5, 0, fy + 0.5);

      if (f) {
        const ratio = Math.min(1, f.age / api.days[f.i]);
        const ripe = f.age >= api.days[f.i];
        const stage = ripe ? 3 : ratio >= 0.5 ? 2 : 1;
        const cHex = [0xff5360, 0xffcb44, 0xbf86fb, 0xfa8425, 0xff7830, 0x94e05a, 0x64d996, 0xff4848, 0xfff4e0, 0x9564ed, 0xdb2245, 0xffed52][f.i] || 0xffcc44;
        put(`crop:${fk}`, `${f.i}|${stage}`, () => {
          const g = new THREE.Group();
          const stem = makeBox(0.14, 0.25 + stage * 0.14, 0.14, 0x4c9e38);
          stem.position.y = (0.25 + stage * 0.14) / 2 + 0.04;
          g.add(stem);
          if (stage >= 2) {
            const leaf = makeBox(0.42, 0.14, 0.42, 0x62ba46);
            leaf.position.y = 0.34;
            g.add(leaf);
          }
          if (ripe) {
            const fruit = new THREE.Mesh(GEO.sphere, mat(cHex, { e: cHex, ei: 0.25 }));
            fruit.scale.setScalar(0.38);
            fruit.position.y = 0.55;
            fruit.castShadow = true;
            g.add(fruit);
          }
          return g;
        }, fx + 0.5, ripe ? Math.sin(nowSec * 3 + fk) * 0.04 : 0, fy + 0.5);
      }

      if (api.s.sprinklers[fk]) {
        const tier = api.s.sprinklers[fk];
        put(`spr:${fk}`, `${tier}`, () => {
          const g = new THREE.Group();
          const b = makeBox(0.32, 0.25, 0.32, tier === 2 ? 0xffd54a : 0x85c7e6, { m: 0.4 });
          b.position.y = 0.14;
          const top = makeBox(0.16, 0.12, 0.16, 0xb9ecff);
          top.position.y = 0.3;
          g.add(b, top);
          return g;
        }, fx + 0.5, 0, fy + 0.5, 1, nowSec * 0.9);
      }
    });

    // Bell Farm Artisan Machines
    (api.s.machines || []).slice(0, 6).forEach((m, idx) => {
      const ready = m.readyDay <= api.s.day;
      put(`mach:${idx}`, `${ready}`, () => {
        const g = new THREE.Group();
        const body = makeBox(0.45, 0.6, 0.45, ready ? 0xffd54a : 0xb87644);
        body.position.y = 0.3;
        g.add(body);
        return g;
      }, 7.3 + idx * 0.65, ready ? Math.abs(Math.sin(nowSec * 4 + idx)) * 0.12 : 0, 3.3);
    });

    // Bell Farm Oaks & Bushes + Regrowth stages
    for (const k of api.trees) {
      const tx = (k % 20) + 0.5, tz = Math.floor(k / 20) + 0.5;
      const chopped = api.s.wood.includes(k);
      const pct = chopped ? api.regrowProgress('wood', k) : 1;
      const stage = !chopped ? 3 : pct >= 0.65 ? 2 : pct >= 0.25 ? 1 : 0;
      const isCherry = Math.abs(k) % 4 === 2;
      put(`oak:${k}`, `${se}|${stage}|${isCherry}`, () => createTree3D(isCherry ? 'cherry' : 'oak', se, stage), tx, 0, tz);
    }

    // Bell Farm Copper Rocks + Regrowth
    for (const k of api.rocks) {
      const rx = (k % 20) + 0.5, rz = Math.floor(k / 20) + 0.5;
      const mined = api.s.rocks.includes(k);
      const pct = mined ? api.regrowProgress('rocks', k) : 1;
      if (mined && pct < 0.35) continue;
      put(`rock:${k}`, `${mined}`, () => {
        const g = new THREE.Group();
        const r = new THREE.Mesh(GEO.sphere, mat(0x707285));
        r.scale.set(mined ? 0.35 : 0.72, mined ? 0.25 : 0.52, mined ? 0.35 : 0.72);
        r.position.y = mined ? 0.12 : 0.24;
        r.castShadow = true;
        const ore = makeBox(0.22, 0.22, 0.22, 0xe08243);
        ore.position.set(0.12, mined ? 0.2 : 0.38, 0.1);
        g.add(r, ore);
        return g;
      }, rx, 0, rz);
    }

    // Clover Ranch Animals
    api.pens.forEach((pk, i) => {
      const bx = 20 + (pk % 20) + 0.5 + Math.sin(nowSec + i) * 0.7;
      const bz = Math.floor(pk / 20) + 0.5;
      if (api.s.stock[i]) {
        put(`anim:${i}`, `${i}`, () => createAnimal3D(i), bx, 0, bz, 1, Math.cos(nowSec + i) > 0 ? 1.2 : -1.2);
      }
    });

    // Pine Woods Pines & Mushrooms + Regrowth
    for (const k of api.grove) {
      const tx = (k % 20) + 0.5, tz = 12 + Math.floor(k / 20) + 0.5;
      const chopped = api.s.gather.includes(k);
      const pct = chopped ? api.regrowProgress('grove', k) : 1;
      const stage = !chopped ? 3 : pct >= 0.65 ? 2 : pct >= 0.25 ? 1 : 0;
      put(`pine:${k}`, `${se}|${stage}`, () => createTree3D('pine', se, stage), tx, 0, tz);
    }
    for (const k of api.fungi) {
      const fx = (k % 20) + 0.5, fz = 12 + Math.floor(k / 20) + 0.5;
      const picked = api.s.gather.includes(k);
      const pct = picked ? api.regrowProgress('fungi', k) : 1;
      if (picked && pct < 0.3) continue;
      put(`fungi:${k}`, `${picked}`, () => {
        const g = new THREE.Group();
        const st = new THREE.Mesh(GEO.cyl, mat(0xfff2c4));
        st.scale.set(0.16, picked ? 0.16 : 0.28, 0.16);
        st.position.y = picked ? 0.08 : 0.14;
        const cap = new THREE.Mesh(GEO.sphere, mat(0xff6b4a));
        cap.scale.set(picked ? 0.26 : 0.44, picked ? 0.16 : 0.26, picked ? 0.26 : 0.44);
        cap.position.y = picked ? 0.18 : 0.3;
        cap.castShadow = true;
        g.add(st, cap);
        return g;
      }, fx, 0, fz);
    }

    // Pearl Beach Palms & Shells
    for (const pxp of [20.8, 22.3, 36.3, 38.8]) {
      put(`palm:${pxp}`, 'palm', () => createTree3D('palm', se, 3), pxp, 0, 14.8);
    }
    for (const k of api.shells) {
      const sx = 20 + (k % 20) + 0.5, sz = 12 + Math.floor(k / 20) + 0.5;
      const picked = api.s.gather.includes(k);
      const pct = picked ? api.regrowProgress('shells', k) : 1;
      if (picked && pct < 0.35) continue;
      put(`shell:${k}`, `${picked}`, () => {
        const m = new THREE.Mesh(GEO.sphere, mat(picked ? 0xc2938e : 0xdfe4ff, { e: picked ? 0 : 0xa3b3ff, ei: 0.3 }));
        m.scale.set(0.32, 0.22, 0.32);
        m.position.y = 0.12;
        return m;
      }, sx, 0, sz);
    }

    // Orchard, Marsh, Ridge Gatherings
    for (const [gz, gx, gy, gid] of api.gatherings) {
      const wx = api.ox(gz) + gx + 0.5, wz = api.oy(gz) + gy + 0.5;
      const pk = gz * 240 + gy * 20 + gx;
      const picked = api.s.picked.includes(pk);
      const pct = picked ? api.regrowProgress('picked', pk) : 1;
      if (gz === 8) {
        put(`gath:${pk}`, `${se}|${picked}|${pct >= 0.35}`, () => {
          const t3 = createTree3D('gold', se, 3);
          if (!picked || pct >= 0.35) {
            const fr = new THREE.Mesh(GEO.sphere, mat(picked ? 0x99dc65 : (gid === 2 ? 0xe84858 : 0xffcc44)));
            fr.scale.setScalar(picked ? 0.14 : 0.24);
            fr.position.set(0.35, 1.15, 0.3);
            t3.add(fr);
          }
          return t3;
        }, wx, 0, wz);
      } else if (gz === 9 && (!picked || pct >= 0.35)) {
        put(`gath:${pk}`, `${picked}`, () => {
          const m = new THREE.Mesh(GEO.sphere, mat(0xff6b4a));
          m.scale.set(picked ? 0.22 : 0.4, 0.24, picked ? 0.22 : 0.4);
          m.position.y = 0.15;
          return m;
        }, wx, 0, wz);
      } else if (gz === 10) {
        put(`gath:${pk}`, `${gid}|${picked}`, () => {
          const r = makeBox(0.55, 0.45, 0.55, 0x6b6c80);
          r.position.y = 0.22;
          if (!picked || pct >= 0.4) {
            const c = new THREE.Mesh(GEO.cone, mat(gid === 20 ? 0x9ef0ff : 0xe88948, { e: gid === 20 ? 0x5cc5ff : 0, ei: 0.4 }));
            c.scale.set(0.32, 0.55, 0.32);
            c.position.y = 0.55;
            r.add(c);
          }
          return r;
        }, wx, 0, wz);
      }
    }
  } else if (api.s.zone === 5) {
    // Echo Caves Ore Nodes & Monsters!
    for (const o of (api.s.oreNodes || [])) {
      const col = o.id === 31 ? 0xffe052 : o.id === 30 ? 0xa8cff0 : o.id === 32 ? 0xb89cf2 : 0xe07d43;
      put(`ore:${o.x}:${o.y}`, `${o.id}`, () => {
        const g = new THREE.Group();
        const rock = new THREE.Mesh(GEO.sphere, mat(0x5b5d70));
        rock.scale.set(0.7, 0.52, 0.7);
        rock.position.y = 0.25;
        const gem = makeBox(0.28, 0.3, 0.28, col, { e: col, ei: 0.3 });
        gem.position.y = 0.45;
        g.add(rock, gem);
        return g;
      }, o.x + 0.5, 0, o.y + 0.5);
    }
    api.s.enemies.forEach((e, idx) => {
      const col = [0x42a36b, 0x584273, 0x77e7f4, 0x9a55cc][e.type] || 0x42a36b;
      put(`mob:${idx}:${e.type}`, `${e.type}|${e.hp}`, () => {
        const g = new THREE.Group();
        const sc = e.type === 3 ? 1.35 : 0.85;
        const body = new THREE.Mesh(GEO.sphere, mat(col, { e: e.type >= 2 ? col : 0, ei: 0.3 }));
        body.scale.set(0.62 * sc, 0.55 * sc, 0.62 * sc);
        body.position.y = 0.35 * sc;
        body.castShadow = true;
        const hpBar = makeBox(0.7 * (e.hp / e.max), 0.08, 0.08, 0xff5a52, { cast: false });
        hpBar.position.y = 1.05 * sc;
        g.add(body, hpBar);
        return g;
      }, e.x + 0.5, Math.sin(nowSec * 3.5 + idx) * 0.08, e.y + 0.5);
    });
  }

  for (const [id, obj] of dynPools.entries()) {
    if (!seen.has(id)) obj.visible = false;
  }
}

// === Actors (Player + 10 NPCs) ===
let playerMesh = null;
const npcMeshes = [];

function syncActors(nowSec) {
  const api = window.hc();
  if (!playerMesh) {
    playerMesh = createCharacterMesh(0xe85535, 0xffcd55, true);
    actorsGroup.add(playerMesh);
  }
  const px3 = api.px / 24, pz3 = api.py / 24;
  playerMesh.position.set(px3, 0, pz3);
  const targetYaw = Math.atan2(api.face[0], api.face[1]);
  playerMesh.rotation.y = targetYaw;

  const { legL, legR, armL, armR } = playerMesh.userData;
  const stride = api.moving ? Math.sin(nowSec * 12) * 0.6 : 0;
  legL.rotation.x = stride;
  legR.rotation.x = -stride;
  armL.rotation.x = -stride * 0.8;

  const swingAge = api.t - api.swing;
  if (swingAge >= 0 && swingAge < 360) {
    armR.rotation.x = -Math.sin((swingAge / 360) * Math.PI) * 1.8;
  } else {
    armR.rotation.x = stride * 0.8;
  }

  // NPCs
  const isOut = api.outside();
  const curZone = api.s.zone;
  api.people.forEach((p, i) => {
    if (!npcMeshes[i]) {
      npcMeshes[i] = createCharacterMesh(api.shirts[i], api.hair[i], false);
      actorsGroup.add(npcMeshes[i]);
    }
    const nm = npcMeshes[i];
    const vis = p.room === (isOut ? 0 : curZone) && curZone !== 5;
    nm.visible = vis;
    if (!vis) return;
    nm.position.set(p.x + 0.5, 0, p.y + 0.5);
    const d = p.dir || [0, 1];
    nm.rotation.y = Math.atan2(d[0], d[1]);
    const walking = p.path && p.path.length > 0 && !(p.delay > 0 || p.wait > 0);
    const nStride = walking ? Math.sin(nowSec * 10 + i) * 0.55 : 0;
    nm.userData.legL.rotation.x = nStride;
    nm.userData.legR.rotation.x = -nStride;
    nm.userData.armL.rotation.x = -nStride * 0.7;
    nm.userData.armR.rotation.x = nStride * 0.7;
  });
}

// === Seasonal Particles & Rain ===
const fxParticles = Array.from({ length: 34 }, (_, i) => {
  const m = makeBox(0.11, 0.08, 0.11, 0xffc4d8, { cast: false, recv: false });
  m.userData = { ox: (i * 1.7) % 16 - 8, oz: (i * 2.3) % 12 - 6, y: 0.4 + (i % 6) * 0.5, phase: i * 0.6 };
  fxGroup.add(m);
  return m;
});

function syncParticles(nowSec, dt) {
  const api = window.hc();
  const isOut = api.outside();
  fxGroup.visible = isOut;
  if (!isOut) return;
  const se = api.season();
  const col = api.s.rain ? 0x9de4ff : [0xffb5cb, api.s.minute >= 1080 ? 0xd9ff70 : 0xfff3a3, 0xeb8438, 0xffffff][se];
  const px3 = api.px / 24, pz3 = api.py / 24;
  for (const m of fxParticles) {
    m.material = mat(col, { e: se === 1 && api.s.minute >= 1080 ? 0xc4ff55 : 0, ei: 0.5 });
    m.userData.y -= dt * (api.s.rain ? 6.5 : 0.75);
    if (m.userData.y < 0.1) m.userData.y = 4.2;
    m.position.set(
      px3 + m.userData.ox + Math.sin(nowSec + m.userData.phase) * 0.4,
      m.userData.y,
      pz3 + m.userData.oz
    );
    m.scale.set(api.s.rain ? 0.04 : 0.12, api.s.rain ? 0.35 : 0.06, api.s.rain ? 0.04 : 0.12);
  }
}

// === Camera Orbit / Zoom & 3D Ground Raycasting ===
let camYaw = 0.0;       // 0 looks straight north (like classic Stardew!), right-drag rotates
let camDist = 14.5;     // zoom distance
let camLookX = 7.5, camLookZ = 4.5;
let draggingOrbit = false, dragMoved = 0, lastPtrX = 0;

const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const ndc = new THREE.Vector2();
const hitPt = new THREE.Vector3();

function rayTile(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
  if (!raycaster.ray.intersectPlane(groundPlane, hitPt)) return null;
  const tx = Math.floor(hitPt.x), tz = Math.floor(hitPt.z);
  const api = window.hc();
  if (api.outside()) return api.tile(tx, tz);
  return api.tile(tx, tz);
}

canvas.addEventListener('pointerdown', e => {
  if (typeof unlock === 'function') unlock();
  dragMoved = 0;
  if (e.button === 2) {
    draggingOrbit = true;
    lastPtrX = e.clientX;
  }
});

window.addEventListener('pointermove', e => {
  if (draggingOrbit) {
    const dx = e.clientX - lastPtrX;
    lastPtrX = e.clientX;
    dragMoved += Math.abs(dx);
    camYaw -= dx * 0.0065;
    return;
  }
  if (e.target !== canvas || document.getElementById('d')?.open) {
    hoverRing.visible = false;
    return;
  }
  const a = rayTile(e.clientX, e.clientY);
  const tipEl = document.getElementById('tip');
  if (a) {
    hoverRing.visible = true;
    hoverRing.position.set(a.X + 0.5, 0.04, a.Y + 0.5);
    if (tipEl) tipEl.textContent = a.name || '';
  } else {
    hoverRing.visible = false;
    if (tipEl) tipEl.textContent = '';
  }
});

window.addEventListener('pointerup', e => {
  if (e.button === 2) draggingOrbit = false;
});

canvas.addEventListener('contextmenu', e => {
  e.preventDefault();
});

canvas.addEventListener('click', e => {
  if (dragMoved > 6 || document.getElementById('d')?.open) return;
  const a = rayTile(e.clientX, e.clientY);
  if (a) window.hc().walk(a.X, a.Y, !a.gate);
});

canvas.addEventListener('wheel', e => {
  if (document.getElementById('d')?.open) return;
  e.preventDefault();
  if (e.shiftKey) {
    camDist = Math.max(8, Math.min(26, camDist + Math.sign(e.deltaY) * 1.4));
  } else if (typeof cycle === 'function') {
    cycle(Math.sign(e.deltaY));
  }
}, { passive: false });

window.addEventListener('keydown', e => {
  if (document.getElementById('d')?.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '[') camYaw -= 0.18;
  if (e.key === ']') camYaw += 0.18;
  if (e.key === '=' || e.key === '+') camDist = Math.max(8, camDist - 1.5);
  if (e.key === '-' || e.key === '_') camDist = Math.min(26, camDist + 1.5);
});

// === Atmosphere & Day/Night Sync ===
const cSky = new THREE.Color();
const cDay = new THREE.Color(0x88ced9);
const cDusk = new THREE.Color(0xe68b67);
const cNight = new THREE.Color(0x18254a);
const cCave = new THREE.Color(0x1f192b);

function updateAtmosphere(api) {
  const isOut = api.outside();
  const z = api.s.zone;
  if (!isOut) {
    const bg = z === 5 ? cCave : cNight.clone().lerp(new THREE.Color(0x2e2124), 0.6);
    scene.background.copy(bg);
    scene.fog.color.copy(bg);
    scene.fog.density = z === 5 ? 0.032 : 0.015;
    sun.intensity = z === 5 ? 0.55 : 1.5;
    hemi.intensity = z === 5 ? 0.7 : 1.05;
    caveLantern.intensity = z === 5 ? 2.4 : 0;
    caveLantern.position.set(api.px / 24, 1.4, api.py / 24);
    for (const w of eveningWindows) w.material.emissiveIntensity = 0.4;
    return;
  }

  caveLantern.intensity = 0;
  const m = api.s.minute;
  const dark = Math.max(0, Math.min(1, Math.max((m - 1040) / 180, (407 - m) / 118)));
  const dusk = Math.sin(dark * Math.PI);

  cSky.copy(cDay).lerp(cDusk, dusk * 0.75).lerp(cNight, dark * 0.85);
  if (api.s.rain) cSky.lerp(new THREE.Color(0x526b84), 0.45);
  scene.background.copy(cSky);
  scene.fog.color.copy(cSky);
  scene.fog.density = api.s.rain ? 0.016 : 0.009;

  sun.intensity = Math.max(0.45, 2.5 * (1 - dark * 0.75));
  sun.color.setHex(0xfff4d6).lerp(new THREE.Color(0xff9b52), dusk * 0.7).lerp(new THREE.Color(0x6f8fd6), dark);
  hemi.intensity = Math.max(0.55, 1.05 * (1 - dark * 0.45));

  for (const w of eveningWindows) {
    w.material.emissiveIntensity = dark > 0.15 ? 1.25 : 0.15;
  }
}

// === Main Three.js Render Loop ===
const timer = new THREE.Timer();
timer.connect(document);

buildOverworld();

let last3DZone = -1;
const routeDots = [];

renderer.setAnimationLoop(() => {
  timer.update();
  const dt = Math.min(Math.max(timer.getDelta(), 0), 0.1);
  if (!window.is3D) return;

  const api = window.hc();
  const isOut = api.outside();
  overworldGroup.visible = isOut;
  indoorGroup.visible = !isOut;

  if (isOut) {
    if (api.season() !== builtSeason || !!api.s.built[0] !== builtBridge || !!api.s.built[1] !== builtTram) {
      buildOverworld();
    }
  } else {
    buildIndoor();
  }

  const nowSec = performance.now() / 1000;
  updateAtmosphere(api);
  syncDynamicObjects(nowSec);
  syncActors(nowSec);
  syncParticles(nowSec, dt);

  // Route breadcrumbs in 3D
  const rLen = api.route?.length || 0;
  while (routeDots.length < rLen) {
    const dot = new THREE.Mesh(GEO.sphere, mat(0xffe885, { e: 0xffc845, ei: 0.4 }));
    dot.scale.setScalar(0.14);
    routeDotsGroup.add(dot);
    routeDots.push(dot);
  }
  for (let i = 0; i < routeDots.length; i++) {
    const dot = routeDots[i];
    if (i < rLen) {
      dot.visible = true;
      dot.position.set(api.route[i].X + 0.5, 0.12, api.route[i].Y + 0.5);
    } else {
      dot.visible = false;
    }
  }

  // Animate fountain drops & bell
  for (const drop of fountainDrops) {
    const p = ((nowSec * 1.4 + drop.userData.idx * 0.12) % 1);
    const ang = drop.userData.idx * 0.8;
    drop.position.set(
      50.5 + Math.cos(ang) * p * 0.8,
      0.95 + Math.sin(p * Math.PI) * 0.65 - p * 0.6,
      6.5 + Math.sin(ang) * p * 0.8
    );
  }
  if (bellObj) bellObj.rotation.z = Math.sin(nowSec * 1.5) * (api.s.level >= 3 ? 0.16 : 0.04);

  // Smooth camera tracking around player (snap on zone change)
  const targetX = api.px / 24;
  const targetZ = api.py / 24;
  if (last3DZone !== api.s.zone || Math.hypot(targetX - camLookX, targetZ - camLookZ) > 10) {
    last3DZone = api.s.zone;
    camLookX = targetX;
    camLookZ = targetZ;
  } else {
    camLookX += (targetX - camLookX) * 0.14;
    camLookZ += (targetZ - camLookZ) * 0.14;
  }

  const dist = isOut ? camDist : 11.5;
  const height = dist * 0.72;
  const horiz = dist * 0.78;
  camera.position.set(
    camLookX + Math.sin(camYaw) * horiz,
    height,
    camLookZ + Math.cos(camYaw) * horiz
  );
  camera.lookAt(camLookX, 0.35, camLookZ);

  // Keep directional sun shadow frustum centered on player
  sun.position.set(camLookX + 12, 22, camLookZ + 10);
  sun.target.position.set(camLookX, 0, camLookZ);

  renderer.render(scene, camera);
});
