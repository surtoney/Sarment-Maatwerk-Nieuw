import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const PRODUCTS = {
  carport: {
    label: "Carport & overkapping",
    blurb: "Vrijstaand of tegen de woning, met vlak EPDM-dak en optionele berging.",
    walls: [
      ["open", "Open"],
      ["achter", "Achterwand"],
      ["links", "Zijwand links"],
      ["rechts", "Zijwand rechts"],
      ["schuur", "Schuur / berging"],
    ],
    roofs: [
      ["epdm", "EPDM plat dak"],
      ["poly", "Polycarbonaat"],
    ],
    extras: ["led", "vlonder"],
  },
  veranda: {
    label: "Veranda",
    blurb: "Aan de woning, met lichtstraat of dicht dak en optionele glazen schuifwand.",
    walls: [
      ["open", "Open"],
      ["links", "Zijwand links"],
      ["rechts", "Zijwand rechts"],
      ["glas", "Glazen schuifwand"],
    ],
    roofs: [
      ["poly", "Polycarbonaat"],
      ["epdm", "EPDM plat dak"],
    ],
    extras: ["led", "vlonder"],
  },
  tuinkamer: {
    label: "Tuinkamer",
    blurb: "Dichte tuinkamer met glazen schuifpui, zoals in onze recente projecten.",
    walls: [
      ["dicht", "Dichte achter- en zijwanden"],
      ["glas", "Glazen schuifwand voor"],
    ],
    roofs: [["epdm", "EPDM plat dak"]],
    extras: ["led", "vlonder"],
  },
  pergola: {
    label: "Pergola",
    blurb: "Open Douglas-frame met staanders, ringbalken en dwarsliggers.",
    walls: [
      ["open", "Open"],
      ["latten", "Lamellenwand"],
    ],
    roofs: [
      ["open", "Open balkenlaag"],
      ["latten", "Schaduwlatten bovenop"],
    ],
    extras: ["led"],
  },
  vlonder: {
    label: "Vlonder",
    blurb: "Douglas vlonderplanken met optionele balustrade of zitbank.",
    walls: [
      ["open", "Zonder balustrade"],
      ["hek", "Balustrade"],
    ],
    roofs: [["geen", "Geen dak"]],
    extras: ["bank", "led"],
  },
};

const EXTRA_LABELS = {
  led: "Warme LED-spots",
  vlonder: "Vlondervloer",
  bank: "Zitbank",
};

const state = {
  type: "carport",
  width: 4.5,
  depth: 3.2,
  height: 2.6,
  wall: "open",
  roof: "epdm",
  finish: "douglas",
  extras: { led: true, vlonder: false, bank: false },
};

const canvas = document.getElementById("scene");
const fallback = document.getElementById("webgl-fallback");

function formatM(value) {
  return value.toFixed(2).replace(".", ",") + " m";
}

function woodTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#c99a63";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(${120 + (i % 40)}, ${78 + (i % 24)}, ${36 + (i % 16)}, ${0.08 + (i % 5) * 0.02})`;
    g.lineWidth = 1 + (i % 3);
    g.beginPath();
    const y = (i * 17) % 512;
    g.moveTo(0, y);
    g.bezierCurveTo(140, y + 8, 320, y - 10, 512, y + 4);
    g.stroke();
  }
  for (let i = 0; i < 8; i++) {
    g.fillStyle = "rgba(110, 70, 32, 0.18)";
    g.beginPath();
    g.ellipse(40 + i * 58, 80 + (i * 47) % 360, 7, 11, 0.4, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function rabatTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#1b1d1b";
  g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 28) {
    g.fillStyle = y % 56 === 0 ? "#242724" : "#1e211e";
    g.fillRect(0, y, 512, 24);
    g.fillStyle = "#101210";
    g.fillRect(0, y + 24, 512, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function deckTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#b88852";
  g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 36) {
    g.fillStyle = x % 72 === 0 ? "#c49660" : "#b07d48";
    g.fillRect(x, 0, 32, 512);
    g.fillStyle = "rgba(70, 42, 18, 0.35)";
    g.fillRect(x + 32, 0, 4, 512);
    for (let y = 18; y < 512; y += 46) {
      g.fillStyle = "rgba(60, 40, 20, 0.45)";
      g.fillRect(x + 8, y, 3, 3);
      g.fillRect(x + 22, y, 3, 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function polyTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(236, 244, 240, 0.92)";
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,255,255,0.55)";
  for (let x = 0; x < 256; x += 10) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 256);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const textures = {
  wood: woodTexture(),
  rabat: rabatTexture(),
  deck: deckTexture(),
  poly: polyTexture(),
};

function materials() {
  const douglas = new THREE.MeshStandardMaterial({
    map: textures.wood,
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.02,
  });
  const black = new THREE.MeshStandardMaterial({
    map: textures.rabat,
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0.04,
  });
  return {
    wood: douglas,
    wall: state.finish === "zwart" ? black : douglas,
    black,
    deck: new THREE.MeshStandardMaterial({ map: textures.deck, roughness: 0.7 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x9e9e9a, roughness: 0.9 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x8d918c, metalness: 0.7, roughness: 0.35 }),
    epdm: new THREE.MeshStandardMaterial({ color: 0x262827, roughness: 0.92 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xb5b8b6, metalness: 0.55, roughness: 0.35 }),
    glass: new THREE.MeshStandardMaterial({
      color: 0xc5d7e0,
      transparent: true,
      opacity: 0.32,
      roughness: 0.08,
      metalness: 0.15,
      depthWrite: false,
    }),
    frame: new THREE.MeshStandardMaterial({ color: 0x2a2f2c, roughness: 0.45, metalness: 0.35 }),
    poly: new THREE.MeshStandardMaterial({
      map: textures.poly,
      color: 0xe7f0ea,
      transparent: true,
      opacity: 0.5,
      roughness: 0.22,
      metalness: 0.04,
      depthWrite: false,
    }),
    brick: new THREE.MeshStandardMaterial({ color: 0x8a5a48, roughness: 0.88 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x4d6244, roughness: 1 }),
    led: new THREE.MeshStandardMaterial({
      color: 0xffe2a8,
      emissive: 0xffc978,
      emissiveIntensity: 1.4,
    }),
  };
}

function addBox(group, mat, w, h, d, x, y, z, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addPost(group, mats, x, z, height) {
  addBox(group, mats.concrete, 0.28, 0.12, 0.28, x, 0.06, z, false);
  addBox(group, mats.steel, 0.12, 0.08, 0.12, x, 0.16, z, false);
  addBox(group, mats.wood, 0.15, height, 0.15, x, 0.2 + height / 2, z);
}

function addLed(group, mats, lights, x, y, z) {
  addBox(group, mats.led, 0.08, 0.03, 0.08, x, y, z, false);
  const light = new THREE.PointLight(0xffc27a, 1.15, 4.2, 2);
  light.position.set(x, y - 0.08, z);
  lights.add(light);
}

function wallMaterial(mats) {
  return state.finish === "zwart" ? mats.black : mats.wood;
}

function buildRoof(group, mats, lights, w, d, h, kind, slope = 0) {
  const y = h + 0.18;
  if (kind === "geen") return;
  if (kind === "open" || kind === "latten") {
    const count = Math.max(5, Math.round(w / 0.45));
    for (let i = 0; i < count; i++) {
      const x = -w / 2 + 0.2 + (i * (w - 0.4)) / (count - 1);
      addBox(group, mats.wood, 0.08, 0.12, d + 0.18, x, y + 0.08, 0);
    }
    if (kind === "latten") {
      const slats = Math.max(6, Math.round(d / 0.22));
      for (let i = 0; i < slats; i++) {
        const z = -d / 2 + 0.15 + (i * (d - 0.3)) / (slats - 1);
        addBox(group, mats.wood, w + 0.1, 0.04, 0.08, 0, y + 0.18, z);
      }
    }
    return;
  }

  const roofMat = kind === "poly" ? mats.poly : mats.epdm;
  const roof = addBox(group, roofMat, w + 0.22, 0.06, d + 0.22, 0, y + slope * 0.15, 0, false);
  if (slope) roof.rotation.x = -slope;
  addBox(group, mats.trim, w + 0.28, 0.05, 0.04, 0, y + 0.02, d / 2 + 0.1, false);
  addBox(group, mats.trim, w + 0.28, 0.05, 0.04, 0, y + 0.02, -d / 2 - 0.1, false);
  addBox(group, mats.trim, 0.04, 0.05, d + 0.28, w / 2 + 0.1, y + 0.02, 0, false);
  addBox(group, mats.trim, 0.04, 0.05, d + 0.28, -w / 2 - 0.1, y + 0.02, 0, false);

  const joists = Math.max(4, Math.round(w / 0.55));
  for (let i = 0; i < joists; i++) {
    const x = -w / 2 + 0.18 + (i * (w - 0.36)) / (joists - 1);
    addBox(group, mats.wood, 0.06, 0.1, d, x, h + 0.05, 0);
  }

  if (state.extras.led) {
    const spots = Math.max(2, Math.round(w / 1.4));
    for (let i = 0; i < spots; i++) {
      const x = -w / 2 + 0.5 + (i * (w - 1)) / Math.max(1, spots - 1);
      addLed(group, mats, lights, x, h - 0.02, 0);
    }
  }
}

function buildDeck(group, mats, w, d) {
  addBox(group, mats.deck, w + 0.3, 0.06, d + 0.3, 0, 0.03, 0, false);
}

function buildGlassWall(group, mats, w, h, z) {
  const panels = Math.max(3, Math.round(w / 1.15));
  const pw = (w - 0.2) / panels;
  for (let i = 0; i < panels; i++) {
    const x = -w / 2 + 0.1 + pw / 2 + i * pw;
    addBox(group, mats.frame, 0.05, h, 0.06, x - pw / 2, 0.2 + h / 2, z, false);
    addBox(group, mats.glass, pw - 0.08, h - 0.12, 0.02, x, 0.2 + h / 2, z, false);
  }
  addBox(group, mats.frame, 0.05, h, 0.06, w / 2 - 0.1, 0.2 + h / 2, z, false);
  addBox(group, mats.frame, w - 0.12, 0.05, 0.06, 0, 0.22, z, false);
  addBox(group, mats.frame, w - 0.12, 0.05, 0.06, 0, h + 0.16, z, false);
}

function buildStructure(group, lights) {
  const mats = materials();
  const w = state.width;
  const d = state.depth;
  const h = state.type === "vlonder" ? 0.12 : state.height;
  const wallMat = wallMaterial(mats);

  addBox(group, mats.grass, 16, 0.04, 16, 0, -0.02, 0, false);

  if (state.type === "vlonder") {
    buildDeck(group, mats, w, d);
    if (state.wall === "hek") {
      const posts = Math.max(3, Math.round(w / 1.2));
      for (let i = 0; i < posts; i++) {
        const x = -w / 2 + (i * w) / (posts - 1);
        addBox(group, mats.wood, 0.08, 0.9, 0.08, x, 0.5, d / 2);
      }
      addBox(group, mats.wood, w, 0.06, 0.06, 0, 0.92, d / 2);
    }
    if (state.extras.bank) {
      addBox(group, mats.wood, Math.min(1.8, w - 0.4), 0.08, 0.42, 0, 0.42, -d / 2 + 0.35);
      addBox(group, mats.wood, 0.08, 0.38, 0.42, -0.7, 0.22, -d / 2 + 0.35);
      addBox(group, mats.wood, 0.08, 0.38, 0.42, 0.7, 0.22, -d / 2 + 0.35);
    }
    if (state.extras.led) {
      addLed(group, mats, lights, -w / 2 + 0.2, 0.12, d / 2 - 0.2);
      addLed(group, mats, lights, w / 2 - 0.2, 0.12, d / 2 - 0.2);
    }
    return;
  }

  if (state.extras.vlonder) buildDeck(group, mats, w, d);

  const xs = w > 5.4 ? [-w / 2, 0, w / 2] : [-w / 2, w / 2];
  const zs = [-d / 2, d / 2];

  if (state.type === "veranda" || state.type === "tuinkamer") {
    addBox(group, mats.brick, w + 1.4, h + 1.1, 0.28, 0, (h + 1.1) / 2, -d / 2 - 0.2, false);
  }

  xs.forEach((x) => {
    zs.forEach((z) => {
      if ((state.type === "veranda" || state.type === "tuinkamer") && z < 0) return;
      addPost(group, mats, x, z, h);
    });
  });

  if (state.type === "veranda" || state.type === "tuinkamer") {
    xs.forEach((x) => addPost(group, mats, x, d / 2, h));
  }

  addBox(group, mats.wood, w + 0.2, 0.16, 0.16, 0, h + 0.12, d / 2);
  addBox(group, mats.wood, w + 0.2, 0.16, 0.16, 0, h + 0.12, -d / 2);
  addBox(group, mats.wood, 0.16, 0.16, d + 0.2, w / 2, h + 0.12, 0);
  addBox(group, mats.wood, 0.16, 0.16, d + 0.2, -w / 2, h + 0.12, 0);

  if (state.type === "pergola") {
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const braceX = addBox(group, mats.wood, 0.55, 0.08, 0.08, sx * (w / 2 - 0.28), h - 0.22, sz * (d / 2));
      braceX.rotation.z = sx * -0.7;
      const braceZ = addBox(group, mats.wood, 0.08, 0.08, 0.55, sx * (w / 2), h - 0.22, sz * (d / 2 - 0.28));
      braceZ.rotation.x = sz * 0.7;
    });
  }

  const closeBack = state.wall === "achter" || state.wall === "dicht" || state.type === "tuinkamer";
  const closeLeft = state.wall === "links" || state.wall === "dicht" || state.wall === "schuur" || state.type === "tuinkamer";
  const closeRight = state.wall === "rechts" || state.wall === "dicht" || state.type === "tuinkamer";

  if (closeBack && state.type !== "veranda") {
    addBox(group, wallMat, w - 0.1, h, 0.06, 0, 0.2 + h / 2, -d / 2 + 0.04);
  }
  if (closeLeft) addBox(group, wallMat, 0.06, h, d - 0.1, -w / 2 + 0.04, 0.2 + h / 2, 0);
  if (closeRight) addBox(group, wallMat, 0.06, h, d - 0.1, w / 2 - 0.04, 0.2 + h / 2, 0);

  if (state.wall === "schuur") {
    addBox(group, wallMat, w * 0.38, h, 0.06, w * 0.28, 0.2 + h / 2, d / 2 - 0.04);
    addBox(group, mats.wood, 0.7, 1.9, 0.04, w * 0.28, 1.15, d / 2 + 0.01);
  }

  if (state.wall === "glas" || state.type === "tuinkamer") {
    buildGlassWall(group, mats, w, h - 0.05, d / 2 - 0.02);
  }

  if (state.wall === "latten") {
    const slats = Math.max(8, Math.round(w / 0.12));
    for (let i = 0; i < slats; i++) {
      const x = -w / 2 + 0.1 + (i * (w - 0.2)) / (slats - 1);
      addBox(group, mats.wood, 0.04, h - 0.1, 0.04, x, 0.2 + h / 2, -d / 2 + 0.05);
    }
  }

  const slope = state.type === "veranda" && state.roof === "poly" ? 0.12 : 0;
  buildRoof(group, mats, lights, w, d, h, state.roof, slope);
}

function currentProduct() {
  return PRODUCTS[state.type];
}

function applyProductDefaults(type) {
  const product = PRODUCTS[type];
  state.type = type;
  state.wall = product.walls[0][0];
  state.roof = product.roofs[0][0];
  if (type === "tuinkamer") {
    state.wall = "dicht";
    state.finish = "zwart";
  } else if (state.finish === "zwart" && type !== "tuinkamer" && type !== "carport") {
    state.finish = "douglas";
  }
  if (type === "vlonder") {
    state.height = 2.3;
    state.extras.vlonder = true;
  }
}

function specRows() {
  const product = currentProduct();
  const wall = product.walls.find((item) => item[0] === state.wall);
  const roof = product.roofs.find((item) => item[0] === state.roof);
  const extras = Object.keys(EXTRA_LABELS)
    .filter((key) => state.extras[key] && product.extras.includes(key))
    .map((key) => EXTRA_LABELS[key]);
  return [
    ["Product", product.label],
    ["Breedte", formatM(state.width)],
    ["Diepte", formatM(state.depth)],
    ["Hoogte", state.type === "vlonder" ? "Vlonderhoogte" : formatM(state.height)],
    ["Wanden", wall ? wall[1] : "—"],
    ["Dak", roof ? roof[1] : "—"],
    ["Afwerking", state.finish === "zwart" ? "Zwart Zweeds rabat" : "Blank Douglas"],
    ["Extra’s", extras.length ? extras.join(", ") : "Geen"],
  ];
}

function quoteHref() {
  const lines = specRows().map(([k, v]) => `${k}: ${v}`).join("\n");
  const subject = encodeURIComponent("Offerteaanvraag via 3D-configurator");
  const body = encodeURIComponent(
    "Beste Ruud en Lydia,\n\nIk heb in de 3D-configurator het volgende samengesteld:\n\n" +
      lines +
      "\n\nGraag ontvang ik een vrijblijvende offerte.\n"
  );
  return `mailto:info@sarmentmaatwerk.nl?subject=${subject}&body=${body}`;
}

function renderChoices() {
  const productRoot = document.getElementById("product-choices");
  productRoot.innerHTML = "";
  Object.entries(PRODUCTS).forEach(([id, product]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "product-card" + (state.type === id ? " is-active" : "");
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", state.type === id ? "true" : "false");
    btn.innerHTML = `<strong>${product.label}</strong><span>${product.blurb}</span>`;
    btn.addEventListener("click", () => {
      applyProductDefaults(id);
      syncUi();
      rebuild();
    });
    productRoot.appendChild(btn);
  });

  const wallRoot = document.getElementById("wall-choices");
  wallRoot.innerHTML = "";
  currentProduct().walls.forEach(([value, label]) => {
    const lab = document.createElement("label");
    lab.className = "choice";
    lab.innerHTML = `<input type="radio" name="wall" value="${value}" ${state.wall === value ? "checked" : ""}> ${label}`;
    wallRoot.appendChild(lab);
  });

  const roofRoot = document.getElementById("roof-choices");
  roofRoot.innerHTML = "";
  currentProduct().roofs.forEach(([value, label]) => {
    const lab = document.createElement("label");
    lab.className = "choice";
    lab.innerHTML = `<input type="radio" name="roof" value="${value}" ${state.roof === value ? "checked" : ""}> ${label}`;
    roofRoot.appendChild(lab);
  });

  const extraRoot = document.getElementById("extra-choices");
  extraRoot.innerHTML = "";
  currentProduct().extras.forEach((key) => {
    const lab = document.createElement("label");
    lab.className = "choice";
    lab.innerHTML = `<input type="checkbox" data-extra="${key}" ${state.extras[key] ? "checked" : ""}> ${EXTRA_LABELS[key]}`;
    extraRoot.appendChild(lab);
  });
}

function syncUi() {
  document.getElementById("width").value = String(state.width);
  document.getElementById("depth").value = String(state.depth);
  document.getElementById("height").value = String(state.height);
  document.getElementById("width-val").textContent = formatM(state.width);
  document.getElementById("depth-val").textContent = formatM(state.depth);
  document.getElementById("height-val").textContent = formatM(state.height);
  document.getElementById("height-field").hidden = state.type === "vlonder";
  document.querySelector(`input[name="finish"][value="${state.finish}"]`).checked = true;
  renderChoices();
  const spec = document.getElementById("spec-list");
  spec.innerHTML = specRows()
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join("");
  const href = quoteHref();
  document.getElementById("quote-btn").href = href;
  document.getElementById("header-quote").href = href;
}

function bindUi(rebuild) {
  document.getElementById("width").addEventListener("input", (e) => {
    state.width = Number(e.target.value);
    syncUi();
    rebuild();
  });
  document.getElementById("depth").addEventListener("input", (e) => {
    state.depth = Number(e.target.value);
    syncUi();
    rebuild();
  });
  document.getElementById("height").addEventListener("input", (e) => {
    state.height = Number(e.target.value);
    syncUi();
    rebuild();
  });
  document.getElementById("panel-body").addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "wall") state.wall = t.value;
    if (t.name === "roof") state.roof = t.value;
    if (t.name === "finish") state.finish = t.value;
    if (t.dataset.extra) state.extras[t.dataset.extra] = t.checked;
    syncUi();
    rebuild();
  });

  document.querySelectorAll(".panel-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".panel-tabs button").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      document.querySelectorAll(".tab-panel").forEach((panel) => {
        const on = panel.dataset.panel === btn.dataset.tab;
        panel.classList.toggle("is-active", on);
        panel.hidden = !on;
      });
    });
  });

  const panel = document.getElementById("panel");
  const toggle = document.getElementById("panel-toggle");
  toggle.addEventListener("click", () => {
    const collapsed = panel.classList.toggle("is-collapsed");
    toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
  });
}

function start() {
  if (!window.WebGLRenderingContext) {
    fallback.hidden = false;
    canvas.hidden = true;
    return;
  }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fa4b0);
  scene.fog = new THREE.Fog(0x8fa4b0, 16, 28);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
  camera.position.set(6.4, 3.6, 7.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.target.set(0, 1.2, 0);
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 3.2;
  controls.maxDistance = 16;

  scene.add(new THREE.HemisphereLight(0xf2f0e6, 0x3d4a38, 0.85));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.55);
  sun.position.set(6, 10, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 28;
  sun.shadow.camera.left = -10;
  sun.shadow.camera.right = 10;
  sun.shadow.camera.top = 10;
  sun.shadow.camera.bottom = -10;
  scene.add(sun);

  const model = new THREE.Group();
  const lights = new THREE.Group();
  scene.add(model);
  scene.add(lights);

  function rebuild() {
    while (model.children.length) {
      const child = model.children.pop();
      child.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
      });
    }
    while (lights.children.length) lights.remove(lights.children[0]);
    buildStructure(model, lights);
  }

  function resize() {
    const w = canvas.clientWidth || canvas.parentElement.clientWidth;
    const h = canvas.clientHeight || canvas.parentElement.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
  }

  function setView(name) {
    const dist = Math.max(state.width, state.depth) + 3.4;
    const y = state.type === "vlonder" ? 2.4 : state.height + 1.1;
    if (name === "front") camera.position.set(0, y * 0.7, dist);
    else if (name === "side") camera.position.set(dist, y * 0.7, 0.2);
    else if (name === "top") camera.position.set(0.01, dist + 1.5, 0.01);
    else camera.position.set(dist * 0.78, y, dist * 0.86);
    controls.target.set(0, state.type === "vlonder" ? 0.2 : 1.15, 0);
    controls.update();
    document.querySelectorAll(".view-presets button").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === name);
    });
  }

  document.querySelectorAll(".view-presets button").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });

  const params = new URLSearchParams(location.search);
  const requested = params.get("type");
  if (requested && PRODUCTS[requested]) applyProductDefaults(requested);

  bindUi(rebuild);
  syncUi();
  rebuild();
  resize();
  setView("perspective");

  window.addEventListener("resize", resize);

  function tick() {
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();
}

try {
  start();
} catch (err) {
  console.error(err);
  fallback.hidden = false;
  canvas.hidden = true;
}
