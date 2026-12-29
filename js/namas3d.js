/* Purienų 42: stilizuotas trimatis namo maketas (three.js).
   Matmenys apytiksliai, nustatyti iš nuotraukų: 4 aukštai ant cokolio, 4 laiptinės,
   plokščias stogas su saulės kolektoriais, beržai ir ąžuolas kieme, automobilių aikštelė.
   Fasadai nupiešti drobėse (canvas): kreminės plokštės, pilkšvai rudos juostos, grafito angokraščiai.
   Tamsiame vaizde languose užsidega šviesos. */
import * as THREE from "./vendor/three.module.min.js";

const L = 72;        // namo ilgis, m
const W = 13;        // plotis
const FH = 3;        // aukšto aukštis
const FLOORS = 4;
const H = FH * FLOORS;
const PLINTH = 1.1;  // cokolis
const TOP = PLINTH + H;
const PX = 32;       // fasado tekstūros taškai metrui

const CREAM = "#efe9dd";
const TAUPE = "#a89a86";
const GRAPHITE = "#2a2e36";
const FRAME = "#f6f5f1";

function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function start(stage, getTheme) {
  const canvas = stage.querySelector("canvas");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    console.warn("WebGL neveikia, lieka nuotrauka.", err);
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1.6, 10, 900);
  const target = new THREE.Vector3(0, 5, 0);
  const rnd = rng(42);
  const glow = [];   // medžiagos su šviečiančiais langais

  // ---------- Pagalbinės ----------
  const mats = new Map();
  function mat(color, flat) {
    const key = color + (flat ? "f" : "");
    if (!mats.has(key)) mats.set(key, new THREE.MeshLambertMaterial({ color, flatShading: !!flat }));
    return mats.get(key);
  }
  function add(parent, geo, material, x, y, z, shadow) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
    parent.add(m);
    return m;
  }
  function box(parent, w, h, d, material, x, y, z, shadow) {
    return add(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z, shadow);
  }
  function texture(c) {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }
  function facade(wM, hM, paint) {
    const c = document.createElement("canvas");
    const e = document.createElement("canvas");
    c.width = e.width = Math.round(wM * PX);
    c.height = e.height = Math.round(hM * PX);
    const g = c.getContext("2d");
    const ge = e.getContext("2d");
    g.scale(PX, PX); ge.scale(PX, PX);
    ge.fillStyle = "#000"; ge.fillRect(0, 0, wM, hM);
    paint(g, ge, wM, hM);
    const m = new THREE.MeshLambertMaterial({
      map: texture(c), emissiveMap: texture(e), emissive: 0xffffff, emissiveIntensity: 0,
    });
    glow.push(m);
    return m;
  }
  // Fasado plokštės su siūlėmis
  function panels(g, x, y, w, h, color) {
    g.fillStyle = color; g.fillRect(x, y, w, h);
    g.strokeStyle = "rgba(95,80,60,.24)"; g.lineWidth = 0.05;
    g.beginPath();
    for (let yy = y; yy <= y + h + 0.001; yy += 1.5) { g.moveTo(x, yy); g.lineTo(x + w, yy); }
    for (let xx = x; xx <= x + w + 0.001; xx += 1.8) { g.moveTo(xx, y); g.lineTo(xx, y + h); }
    g.stroke();
  }
  // Langas: grafito angokraštis (matomas kairėje ir apačioje), baltas rėmas, stiklai su orlaide viršuje
  const LIGHTS = ["#ffd38a", "#ffe2a8", "#ffc978", "#fff0cf", "#ffdca0", "#bcd4ff"];
  function win(g, ge, x, y, w, h, panes) {
    g.fillStyle = GRAPHITE; g.fillRect(x - 0.34, y - 0.08, w + 0.42, h + 0.28);
    g.fillStyle = FRAME; g.fillRect(x, y, w, h);
    const lit = rnd() < 0.44;
    const light = LIGHTS[Math.floor(rnd() * LIGHTS.length)];
    const curtain = rnd() < 0.45;
    const gap = 0.07;
    const pw = (w - gap * (panes + 1)) / panes;
    const tr = h * 0.28;
    for (let i = 0; i < panes; i++) {
      const px = x + gap + i * (pw + gap);
      const rows = [[y + gap, tr - gap * 1.5], [y + tr + gap * 0.5, h - tr - gap * 1.5]];
      for (const [py, ph] of rows) {
        const grad = g.createLinearGradient(0, py, 0, py + ph);
        grad.addColorStop(0, "#b4cbd9"); grad.addColorStop(1, "#5d7586");
        g.fillStyle = grad; g.fillRect(px, py, pw, ph);
        if (curtain) { g.fillStyle = "rgba(255,255,255,.36)"; g.fillRect(px, py, pw, ph); }
        if (lit) { ge.fillStyle = light; ge.fillRect(px, py, pw, ph); }
      }
    }
  }
  const sillY = (f, h, winH, sill) => h - (f * FH + sill + winH);

  // ---------- Fasadai ----------
  const stairX = [];
  const front = facade(L, H, (g, ge, w, h) => {      // įėjimų pusė
    panels(g, 0, 0, w, h, CREAM);
    const CW = 3.75, SW = 3;
    let x = 0;
    for (const seg of [2, "s", 4, "s", 4, "s", 4, "s", 2]) {
      if (seg === "s") {
        panels(g, x, 0, SW, h, TAUPE);
        for (let f = 0; f < FLOORS; f++) win(g, ge, x + SW / 2 - 0.55, h - (f * FH + 2.75), 1.1, 1.0, 1);
        stairX.push(x + SW / 2 - L / 2);
        x += SW;
      } else {
        for (let k = 0; k < seg; k++) {
          const ww = k % 2 ? 1.5 : 2.1;
          for (let f = 0; f < FLOORS; f++) win(g, ge, x + (CW - ww) / 2 + 0.1, sillY(f, h, 1.55, 0.95), ww, 1.55, ww > 2 ? 3 : 2);
          x += CW;
        }
      }
    }
  });
  const back = facade(L, H, (g, ge, w, h) => {       // kiemo pusė
    panels(g, 0, 0, w, h, CREAM);
    for (let k = 0; k < 10; k++) {
      if (k % 3 === 1) panels(g, k * 7.2, 0, 7.2, 6, TAUPE);
      if (k % 3 === 2) panels(g, k * 7.2 + 3.6, 6, 3.6, 6, TAUPE);
    }
    for (let col = 0; col < 20; col++) {
      const ww = col % 3 === 0 ? 2.2 : 1.6;
      for (let f = 0; f < FLOORS; f++) win(g, ge, col * 3.6 + (3.6 - ww) / 2 + 0.1, sillY(f, h, 1.55, 0.95), ww, 1.55, ww > 2 ? 3 : 2);
    }
  });
  const endWall = () => facade(W, H, (g, ge, w, h) => {
    panels(g, 0, 0, w, h, CREAM);
    panels(g, 4.6, 0, 3.6, h, TAUPE);
    for (let f = 0; f < FLOORS; f++) {
      win(g, ge, 1.5, sillY(f, h, 1.55, 0.95), 1.6, 1.55, 2);
      win(g, ge, 9.9, sillY(f, h, 1.55, 0.95), 1.6, 1.55, 2);
    }
  });
  // Erkeris su įstiklinta lodžija; pirmame aukšte ant palangės gėlės, kaip nuotraukose
  const bay = (wM, panes) => facade(wM, H, (g, ge, w, h) => {
    panels(g, 0, 0, w, h, TAUPE);
    for (let f = 0; f < FLOORS; f++) {
      const y = sillY(f, h, 1.85, 0.8);
      win(g, ge, 0.75, y, w - 1.4, 1.85, panes);
      if (f === 0) {
        const flowers = ["#d8323c", "#7b4bd1", "#e8588f", "#d8323c", "#8e5be0", "#f0b400"];
        for (let i = 0; i < Math.floor((w - 1.6) / 0.42); i++) {
          const fx = 0.95 + i * 0.42;
          g.fillStyle = "#3f7d3a"; g.beginPath(); g.arc(fx, y + 1.86, 0.2, 0, 7); g.fill();
          g.fillStyle = flowers[i % flowers.length]; g.beginPath(); g.arc(fx + 0.03, y + 1.7, 0.15, 0, 7); g.fill();
        }
      }
    }
  });

  // ---------- Namas ----------
  const house = new THREE.Group();
  scene.add(house);
  const roofMat = mat("#2e3035");
  const taupeMat = mat(TAUPE);
  const metalMat = mat("#7c8086");

  box(house, L - 0.3, PLINTH, W - 0.3, mat("#8e8b85"), 0, PLINTH / 2, 0);
  add(house, new THREE.BoxGeometry(L, H, W), [endWall(), endWall(), roofMat, roofMat, front, back], 0, PLINTH + H / 2, 0);

  // parapetas ir skardos
  const creamMat = mat(CREAM);
  for (const s of [1, -1]) {
    box(house, L, 0.7, 0.3, creamMat, 0, TOP + 0.35, s * (W / 2 - 0.15));
    box(house, 0.3, 0.7, W, creamMat, s * (L / 2 - 0.15), TOP + 0.35, 0);
    box(house, L + 0.2, 0.08, 0.5, metalMat, 0, TOP + 0.74, s * (W / 2 - 0.15), false);
    box(house, 0.5, 0.08, W + 0.2, metalMat, s * (L / 2 - 0.15), TOP + 0.74, 0, false);
  }

  // erkeriai kiemo pusėje ir namo galuose
  for (const s of [1, -1]) {
    add(house, new THREE.BoxGeometry(7.2, H, 1.3),
      [taupeMat, taupeMat, metalMat, taupeMat, taupeMat, bay(7.2, 5)],
      s * (L / 2 - 5.6), PLINTH + H / 2, -(W / 2 + 0.65));
  }
  add(house, new THREE.BoxGeometry(1, H, 4.4),
    [bay(4.4, 3), taupeMat, metalMat, taupeMat, taupeMat, taupeMat], L / 2 + 0.5, PLINTH + H / 2, W / 2 - 2.8);
  add(house, new THREE.BoxGeometry(1, H, 4.4),
    [taupeMat, bay(4.4, 3), metalMat, taupeMat, taupeMat, taupeMat], -L / 2 - 0.5, PLINTH + H / 2, -(W / 2 - 2.8));

  // įėjimai: laiptai, durys, stogelis, šviestuvas
  const lamps = [];
  const concrete = mat("#b5b0a6");
  const dark = mat(GRAPHITE);
  for (const sx of stairX) {
    const z = W / 2;
    box(house, 3.2, 0.5, 1.8, concrete, sx, 0.25, z + 0.9);
    box(house, 1.4, 2.3, 0.1, mat("#3b4049"), sx, 1.65, z + 0.05, false);
    box(house, 3.6, 0.16, 2, dark, sx, 3.25, z + 1);
    for (const px of [-1.6, 1.6]) box(house, 0.1, 2.7, 0.1, dark, sx + px, 1.85, z + 1.85, false);
    const lamp = new THREE.PointLight(0xffd9a0, 0, 20, 2);
    lamp.position.set(sx, 2.9, z + 1.3);
    house.add(lamp);
    lamps.push(lamp);
  }

  // stogas: ventiliacijos kaminėliai, saulės kolektoriai, antena
  const ventMat = mat("#9a9c9e");
  for (let i = 0; i < 7; i++) {
    for (const s of [1, -1]) {
      const x = -31 + i * 10.3 + (rnd() - 0.5) * 2;
      const z = s * (2.3 + rnd() * 1.2);
      box(house, 1.5, 0.9, 1, ventMat, x, TOP + 0.45, z);
      box(house, 1.75, 0.1, 1.2, metalMat, x, TOP + 0.95, z, false);
    }
  }
  const collectorTex = (() => {
    const c = document.createElement("canvas"); c.width = 352; c.height = 160;
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, 352, 160);
    grad.addColorStop(0, "#3f6f9c"); grad.addColorStop(0.5, "#1e3550"); grad.addColorStop(1, "#345b82");
    g.fillStyle = grad; g.fillRect(0, 0, 352, 160);
    g.strokeStyle = "#c9d2d8"; g.lineWidth = 5;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 88, 0); g.lineTo(i * 88, 160); g.stroke(); }
    g.strokeRect(0, 0, 352, 160);
    return texture(c);
  })();
  const frameTex = (() => {
    const c = document.createElement("canvas"); c.width = 352; c.height = 160;
    const g = c.getContext("2d");
    g.strokeStyle = "#aab0b5"; g.lineWidth = 7;
    g.strokeRect(4, 4, 344, 152);
    for (let i = 1; i < 6; i++) {
      g.beginPath(); g.moveTo(i * 58.6, 0); g.lineTo(i * 58.6, 160); g.stroke();
      g.lineWidth = 4;
      g.beginPath(); g.moveTo((i - 1) * 58.6, 160); g.lineTo(i * 58.6, 0); g.stroke();
      g.lineWidth = 7;
    }
    g.beginPath(); g.moveTo(0, 80); g.lineTo(352, 80); g.stroke();
    return texture(c);
  })();
  const collectorMat = new THREE.MeshLambertMaterial({ map: collectorTex, side: THREE.DoubleSide });
  const frameMat = new THREE.MeshLambertMaterial({ map: frameTex, side: THREE.DoubleSide, transparent: true, alphaTest: 0.35 });
  [-16, -5, 4, 13].forEach((x, i) => {
    const rack = new THREE.Group();
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 2.5), i === 0 ? collectorMat : frameMat);
    plane.rotation.y = Math.PI / 2;
    plane.castShadow = i === 0;
    rack.add(plane);
    rack.rotation.z = 0.8;
    rack.position.set(x, TOP + 1.2, -0.8);
    house.add(rack);
    box(house, 0.08, 1.9, 0.08, metalMat, x - 0.75, TOP + 0.95, 1.6, false);
    box(house, 0.08, 1.9, 0.08, metalMat, x - 0.75, TOP + 0.95, -3.2, false);
  });
  add(house, new THREE.CylinderGeometry(0.06, 0.06, 6, 5), metalMat, 23, TOP + 3, 0.5, false);

  // ---------- Sklypas ----------
  const GW = 120, GD = 64;
  const plan = (() => {
    const S = 10;
    const c = document.createElement("canvas"); c.width = GW * S; c.height = GD * S;
    const g = c.getContext("2d");
    g.scale(S, S);
    g.fillStyle = "#86a964"; g.fillRect(0, 0, GW, GD);
    const greens = ["#7da25c", "#90b46c", "#799d58", "#8cb067"];
    for (let i = 0; i < 5200; i++) {
      g.fillStyle = greens[i % 4]; g.globalAlpha = 0.5;
      g.fillRect(rnd() * GW, rnd() * GD, 0.5 + rnd() * 1.4, 0.3 + rnd() * 0.5);
    }
    g.globalAlpha = 1;
    const X0 = GW / 2 - L / 2, Y0 = GD / 2 - W / 2, Y1 = GD / 2 + W / 2;
    g.fillStyle = "#cdc4b2"; g.fillRect(10, Y0 - 6.4, GW - 20, 1.7);                 // takas kieme
    g.fillStyle = "#bdb7ab"; g.fillRect(X0 - 1, Y1, L + 2, 3.6);                  // nuogrinda prie įėjimų
    g.fillStyle = "#5d6064"; g.fillRect(8, Y1 + 3.6, GW - 22, 6);                     // privažiavimas
    g.fillRect(8, Y1 + 9.6, 32, 15);                                              // aikštelė
    g.fillRect(GW - 20, Y1 + 3.6, 6, GD - Y1 - 3.6);                                  // išvažiavimas į gatvę
    g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 0.14;
    g.beginPath();
    for (let i = 0; i <= 11; i++) { g.moveTo(9 + i * 2.8, Y1 + 13); g.lineTo(9 + i * 2.8, Y1 + 18.6); }
    g.stroke();
    return texture(c);
  })();
  box(scene, GW, 3, GD, mat("#3a342e"), 0, -1.52, 0, false);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(GW, GD), new THREE.MeshLambertMaterial({ map: plan }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // automobiliai aikštelėje
  const carColors = ["#b4bac0", "#b72d2a", "#f1f1ee", "#1f2a3c", "#2b2e33", "#8a9197", "#c8342f", "#3f4a57"];
  const glassMat = mat("#1b2026");
  [0, 1, 2, 4, 5, 6, 8, 9].forEach((slot, i) => {
    const car = new THREE.Group();
    box(car, 1.8, 0.62, 4.3, mat(carColors[i]), 0, 0.62, 0);
    box(car, 1.62, 0.55, 2.3, glassMat, 0, 1.18, -0.25);
    box(car, 1.9, 0.5, 0.75, glassMat, 0, 0.27, 1.35, false);
    box(car, 1.9, 0.5, 0.75, glassMat, 0, 0.27, -1.35, false);
    car.position.set(-GW / 2 + 10.4 + slot * 2.8, 0, W / 2 + 15.8);
    car.rotation.y = i % 3 === 1 ? Math.PI : 0;
    scene.add(car);
  });

  // medžiai ir krūmai
  const ico = new THREE.IcosahedronGeometry(1, 1);
  function blob(parent, x, y, z, rx, ry, color) {
    const m = add(parent, ico, mat(color, true), x, y, z);
    m.scale.set(rx, ry, rx);
    m.rotation.set(rnd() * 3, rnd() * 3, 0);
    return m;
  }
  function birch(x, z, h) {
    const t = new THREE.Group();
    add(t, new THREE.CylinderGeometry(0.13, 0.26, h * 0.85, 6), mat("#ebe8df"), 0, h * 0.425, 0);
    const greens = ["#6f9f55", "#80af63", "#5f9049", "#8bb86c"];
    for (let i = 0; i < 8; i++) {
      const a = rnd() * 6.28, r = rnd() * 1.7;
      const rr = 1.3 + rnd() * 1.1;
      blob(t, Math.cos(a) * r, h * (0.5 + rnd() * 0.5), Math.sin(a) * r, rr, rr * 1.35, greens[i % 4]);
    }
    t.position.set(x, 0, z);
    scene.add(t);
  }
  function oak(x, z) {
    const t = new THREE.Group();
    add(t, new THREE.CylinderGeometry(0.42, 0.62, 8, 7), mat("#4a3b2e"), 0, 4, 0);
    const greens = ["#3f7a3c", "#4b8a44", "#35692f"];
    for (let i = 0; i < 11; i++) {
      const a = rnd() * 6.28, r = rnd() * 4.2;
      const rr = 2.6 + rnd() * 1.3;
      blob(t, Math.cos(a) * r, 9 + rnd() * 6.5, Math.sin(a) * r, rr, rr * 0.9, greens[i % 3]);
    }
    t.position.set(x, 0, z);
    scene.add(t);
  }
  function smallTree(x, z, h) {
    const t = new THREE.Group();
    add(t, new THREE.CylinderGeometry(0.14, 0.2, h * 0.6, 6), mat("#5a4838"), 0, h * 0.3, 0);
    for (let i = 0; i < 4; i++) {
      const a = rnd() * 6.28;
      blob(t, Math.cos(a) * 0.9, h * (0.6 + rnd() * 0.3), Math.sin(a) * 0.9, 1.5 + rnd() * 0.6, 1.5, i % 2 ? "#5d9a4c" : "#6ea85a");
    }
    t.position.set(x, 0, z);
    scene.add(t);
  }
  function spruce(x, z, h) {
    add(scene, new THREE.CylinderGeometry(0.2, 0.25, 1.5, 6), mat("#4a3b2e"), x, 0.75, z);
    for (let i = 0; i < 3; i++) {
      add(scene, new THREE.ConeGeometry(2.6 - i * 0.7, h * 0.45, 7), mat("#2f5d3a", true), x, 1.5 + h * 0.22 + i * h * 0.25, z);
    }
  }
  [[-46, 15], [-34, 16.5], [-22, 14.5], [-9, 16], [22, 15.5], [35, 14], [49, 16]].forEach(([x, h]) => birch(x + (rnd() - 0.5) * 2, -13.5 - rnd() * 2, h));
  oak(7, -17);
  [-19, -5, 13, 29, 47].forEach((x) => smallTree(x, W / 2 + 14 + rnd() * 3, 5.5 + rnd() * 2));
  spruce(-25.5, W / 2 + 15, 9);
  spruce(52, -23, 8);
  [-29, -15, 0, 15, 30, 44].forEach((x) => blob(scene, x, 0.7, -W / 2 - 2.4, 1.2 + rnd() * 0.5, 0.9, "#4f8a45"));

  // skalbinių džiovykla kieme
  const rust = mat("#7a5a44");
  for (const x of [-52, -47, -42]) {
    box(scene, 0.12, 2.1, 0.12, rust, x, 1.05, -24, false);
    box(scene, 0.1, 0.1, 2.4, rust, x, 2.1, -24, false);
  }
  box(scene, 10, 0.06, 0.06, rust, -47, 2.12, -22.9, false);
  box(scene, 10, 0.06, 0.06, rust, -47, 2.12, -25.1, false);

  // ---------- Šviesa ----------
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.position.set(-70, 85, 60);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -95, right: 95, top: 70, bottom: -70, near: 20, far: 280 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.25;
  scene.add(sun);

  const DAY = { sky: new THREE.Color(0xe3efff), gnd: new THREE.Color(0x8f9478), hemi: 1.55, sun: new THREE.Color(0xfff0d4), sunI: 2.5, glow: 0, lamp: 0 };
  const NIGHT = { sky: new THREE.Color(0x3a4d78), gnd: new THREE.Color(0x0e1016), hemi: 0.62, sun: new THREE.Color(0x8ea8dd), sunI: 0.55, glow: 1.3, lamp: 34 };
  const lerp = (a, b, t) => a + (b - a) * t;
  let mix = getTheme() === "dark" ? 1 : 0;
  let mixTarget = mix;
  function applyMix() {
    const t = mix * mix * (3 - 2 * mix);
    hemi.color.lerpColors(DAY.sky, NIGHT.sky, t);
    hemi.groundColor.lerpColors(DAY.gnd, NIGHT.gnd, t);
    hemi.intensity = lerp(DAY.hemi, NIGHT.hemi, t);
    sun.color.lerpColors(DAY.sun, NIGHT.sun, t);
    sun.intensity = lerp(DAY.sunI, NIGHT.sunI, t);
    for (const m of glow) m.emissiveIntensity = lerp(DAY.glow, NIGHT.glow, t);
    for (const l of lamps) l.intensity = lerp(DAY.lamp, NIGHT.lamp, t);
  }
  applyMix();

  // ---------- Kamera ir valdymas ----------
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let az = 0.72, pol = 1.03, dist = 190;
  let auto = !reduced, dragging = false, visible = true, raf = 0, last = 0;

  function place() {
    const s = Math.sin(pol);
    camera.position.set(target.x + dist * s * Math.sin(az), target.y + dist * Math.cos(pol), target.z + dist * s * Math.cos(az));
    camera.lookAt(target);
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tv = Math.tan((camera.fov * Math.PI) / 360);
    dist = Math.max(66 / (tv * camera.aspect), 43 / tv);
    camera.updateProjectionMatrix();
    request();
  }
  function frame(now) {
    raf = 0;
    const real = Math.min((now - last) / 1000, 1);   // perėjimui: tikras laikas, net jei kadrai reti
    const dt = Math.min(real, 0.05);
    last = now;
    let again = false;
    if (auto && !dragging) { az += dt * 0.075; again = true; }
    if (mix !== mixTarget) {
      const step = real / 0.9;
      mix = mixTarget > mix ? Math.min(mixTarget, mix + step) : Math.max(mixTarget, mix - step);
      applyMix();
      again = true;
    }
    place();
    renderer.render(scene, camera);
    if (again && visible) request();
  }
  function request() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  const autoBtn = stage.querySelector("[data-sukti]");
  const nightBtn = stage.querySelector("[data-naktis]");
  function setAuto(on) {
    auto = on;
    if (autoBtn) {
      autoBtn.setAttribute("aria-pressed", on ? "true" : "false");
      autoBtn.textContent = on ? "Sukasi" : "Sukti";
    }
    request();
  }
  function labelNight() {
    if (nightBtn) nightBtn.textContent = mixTarget ? "Įjungti dieną" : "Įjungti naktį";
  }
  if (autoBtn) autoBtn.addEventListener("click", () => setAuto(!auto));
  if (nightBtn) {
    nightBtn.addEventListener("click", () => {
      const themeBtn = document.querySelector(".theme");
      if (themeBtn) themeBtn.click();
    });
  }
  document.addEventListener("tema", (ev) => {
    mixTarget = ev.detail === "dark" ? 1 : 0;
    labelNight();
    request();
  });

  let px = 0, py = 0;
  canvas.addEventListener("pointerdown", (ev) => {
    dragging = true; px = ev.clientX; py = ev.clientY;
    canvas.setPointerCapture(ev.pointerId);
    if (auto) setAuto(false);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    az -= (ev.clientX - px) * 0.006;
    if (ev.pointerType !== "touch") pol = Math.min(1.45, Math.max(0.6, pol - (ev.clientY - py) * 0.004));
    px = ev.clientX; py = ev.clientY;
    request();
  });
  const stop = () => { dragging = false; };
  canvas.addEventListener("pointerup", stop);
  canvas.addEventListener("pointercancel", stop);
  canvas.addEventListener("keydown", (ev) => {
    const d = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.06], ArrowDown: [0, 0.06] }[ev.key];
    if (!d) return;
    ev.preventDefault();
    if (auto) setAuto(false);
    az += d[0];
    pol = Math.min(1.45, Math.max(0.6, pol + d[1]));
    request();
  });

  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) request();
  }).observe(stage);

  setAuto(auto);
  labelNight();
  resize();
  place();
  renderer.render(scene, camera);
  stage.classList.add("is-ready");
}
