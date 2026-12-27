import * as THREE from 'three';

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, ...extra });
const C = { purple: mat('#8389ad'), lilac: mat('#b3b0d0'), pink: mat('#e8b4c8'), white: mat('#f5edf8'),
  black: mat('#24202a'), wood: mat('#8a6650'), green: mat('#477d55', { flatShading: true }) };
const cyan = mat('#a8d8e0', { emissive: '#a8d8e0', emissiveIntensity: .45 });
export const glow = mat('#fff1c4', { emissive: '#ffc977', emissiveIntensity: .2 });
export const sky = mat('#a9d8ff', { emissive: '#a9d8ff', emissiveIntensity: .5 });

function add(group, geometry, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  group.add(m);
  return m;
}
const box = (g, w, h, d, m, x, y, z) => add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (g, a, b, h, m, x, y, z) => add(g, new THREE.CylinderGeometry(a, b, h, 32), m, x, y, z);
const ball = (g, r, m, x, y, z) => add(g, new THREE.SphereGeometry(r, 24, 16), m, x, y, z);

// Tekstur lantai kayu dibuat dengan canvas
function woodTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    g.fillStyle = ['#b8a9a4', '#ad9e9a', '#c2b4ae'][i % 3];
    g.fillRect(i * 64, 0, 62, 512);
    g.fillStyle = '#8c7e7b';
    g.fillRect(i * 64, (i * 197) % 512, 62, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Poster karakter anime orisinal, digambar dengan canvas
function animeTexture() {
  const c = document.createElement('canvas');
  c.width = 300; c.height = 380;
  const g = c.getContext('2d');
  const oval = (color, x, y, rx, ry) => {
    g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
  };
  g.fillStyle = '#f6e3ea'; g.fillRect(0, 0, 300, 380);
  oval('#8a7aa8', 150, 170, 115, 130);
  oval('#ffe0c7', 150, 195, 85, 100);
  oval('#8a7aa8', 150, 110, 95, 45);
  for (const x of [115, 185]) {
    oval('#1b1b3a', x, 200, 18, 27);
    oval('#a8d8e0', x, 208, 11, 14);
    oval('#ffffff', x - 6, 188, 6, 8);
  }
  oval('#d9577f', 150, 260, 12, 6);
  g.fillStyle = '#8389ad'; g.fillRect(70, 300, 160, 80);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildRoom(scene) {
  const room = new THREE.Group();
  scene.add(room);
  box(room, 12, .2, 12, mat('#ffffff', { map: woodTexture() }), 0, -.1, 0);
  box(room, 12, 6, .2, C.purple, 0, 3, -6.1);
  box(room, .2, 6, 12, C.lilac, -6.1, 3, 0);
  box(room, .05, 2.2, 2.6, C.white, -5.98, 3.5, -.8);       // jendela
  box(room, .05, 1.9, 2.3, sky, -5.95, 3.5, -.8);
  box(room, .08, 1.9, .08, C.white, -5.92, 3.5, -.8);
  for (let i = 0; i < 24; i++) ball(room, .07, glow, -5.6 + i * .49, 5.5 - Math.abs(Math.sin(i * .8)) * .25, -5.9);
  cyl(room, 2.3, 2.3, .04, C.pink, .3, .02, .3);            // karpet

  const items = {};
  // Tiap benda punya Group sendiri di posisinya, jadi rotasi & skala berporos di benda itu
  const item = (id, label, x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.userData = { id, label };
    scene.add(g);
    items[id] = g;
    return g;
  };

  let g = item('bed', 'Kasur', -3, 0, -3.8);
  box(g, 3.2, .5, 4, C.black, 0, .35, 0);
  box(g, 3.1, .35, 3.9, C.white, 0, .75, 0);
  box(g, 3.2, .12, 2.6, C.purple, 0, .98, .65);
  box(g, 3.3, 1.8, .25, C.black, 0, .9, -2);
  for (const x of [-.75, .75]) box(g, 1.1, .25, .7, C.pink, x, 1.05, -1.4);

  // karakter bantal peluk buatan sendiri (bentuk kucing)
  ball(g, .28, C.white, 1.1, 1.3, -.4);
  for (const x of [.95, 1.25]) add(g, new THREE.ConeGeometry(.1, .2, 4), C.white, x, 1.58, -.4);

  g = item('desk', 'Meja gaming', 3.5, 0, -4.9);
  box(g, 2.8, .15, 1.3, C.wood, 0, 1.4, 0);
  for (const x of [-1.25, 1.25]) for (const z of [-.5, .5]) box(g, .12, 1.35, .12, C.wood, x, .68, z);
  for (const x of [-.6, .6]) {              // dua monitor
    box(g, 1.1, .7, .08, C.black, x, 2.05, -.35);
    box(g, 1, .6, .02, cyan, x, 2.05, -.3);
    box(g, .1, .3, .1, C.black, x, 1.6, -.38);
  }
  box(g, 1.1, .06, .4, C.black, -.2, 1.51, .25);   // keyboard
  box(g, 1.1, .02, .05, C.pink, -.2, 1.55, .4);
  ball(g, .1, C.white, .65, 1.53, .25).scale.y = .5; // mouse
  box(g, .5, 1, .9, C.black, .8, .5, 0);            // PC tower
  for (const y of [.3, .7]) add(g, new THREE.TorusGeometry(.14, .025, 8, 24), cyan, .8, y, .46);
  box(g, 2.8, .04, .04, cyan, 0, 1.32, .66);        // LED meja

  g = item('chair', 'Kursi gaming', 3.5, 0, -3.3);
  box(g, 1, .18, 1, C.pink, 0, .8, 0);
  box(g, .9, 1.7, .18, C.black, 0, 1.75, .45);
  for (const x of [-.3, .3]) box(g, .1, 1.6, .02, C.pink, x, 1.75, .55);
  box(g, .6, .25, .25, C.pink, 0, 2.35, .4);
  for (const x of [-.4, .4]) for (const z of [-.4, .4]) cyl(g, .05, .05, .75, C.black, x, .38, z);

  g = item('wardrobe', 'Lemari', -5.3, 0, 2);
  box(g, 1.2, 3.4, 2, C.black, 0, 1.7, 0);
  box(g, .04, 3.2, .04, C.lilac, .62, 1.7, 0);
  for (const z of [-.2, .2]) ball(g, .08, C.pink, .66, 1.7, z);

  g = item('arcade', 'Mesin arcade', 1.4, 0, -5.4);
  box(g, 1, 1.5, .9, C.purple, 0, .75, 0);
  box(g, 1, .2, 1.1, C.black, 0, 1.55, .1);
  box(g, 1, 1.1, .6, C.purple, 0, 2.2, -.15);
  box(g, .8, .7, .02, cyan, 0, 2.2, .16);
  box(g, 1.05, .35, .7, C.pink, 0, 2.95, -.1);
  cyl(g, .03, .03, .25, C.white, -.2, 1.77, .3);
  ball(g, .08, C.pink, -.2, 1.93, .3);
  for (const x of [.1, .3]) cyl(g, .07, .07, .08, cyan, x, 1.69, .35);

  g = item('plant', 'Tanaman', -5, 0, 4.7);
  cyl(g, .45, .3, .7, C.pink, 0, .35, 0);
  for (const [x, y, z] of [[0, 1.3, 0], [.35, 1, .1], [-.3, 1.05, -.1], [0, 1.75, .1]]) ball(g, .42, C.green, x, y, z);

  g = item('lamp', 'Lampu', -.5, 0, -5.3);
  cyl(g, .4, .45, .1, C.black, 0, .05, 0);
  cyl(g, .05, .05, 2.6, C.black, 0, 1.35, 0);
  cyl(g, .3, .55, .6, glow, 0, 2.8, 0);
  const bulb = new THREE.PointLight('#ffc48a', 2, 9);
  bulb.position.set(0, 2.5, .3);
  g.add(bulb);

  g = item('poster', 'Foto kelompok', -3, 3.6, -5.95);
  box(g, 2.8, 2, .08, C.black, 0, 0, 0);
  const photo = add(g, new THREE.PlaneGeometry(2.55, 1.75), new THREE.MeshBasicMaterial(), 0, 0, .06);

  g = item('anime', 'Poster anime', .8, 4.3, -5.95);
  add(g, new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({ map: animeTexture() }), 0, 0, .05);

  g = item('shelf', 'Rak manga & figure', 5.2, 0, -1);
  for (const z of [-1, 1]) box(g, .7, 2.4, .1, C.wood, 0, 1.2, z);
  for (const y of [.1, 1.2, 2.35]) box(g, .7, .1, 2.1, C.wood, 0, y, 0);
  [C.pink, C.purple, C.white, C.lilac, C.black, C.pink].forEach((m, i) => {
    box(g, .5, .75, .2, m, 0, .53, -.8 + i * .25);
    box(g, .5, .6, .2, m, 0, 1.55, .8 - i * .25);
  });

  // figure robot di atas rak
  box(g, .3, .4, .3, C.white, 0, 2.75, 0);
  box(g, .36, .3, .36, C.pink, 0, 3.1, 0);
  box(g, .02, .07, .24, cyan, -.19, 3.12, 0);

  return { items, photo, bulb };
}
