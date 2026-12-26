import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildRoom, glow, sky } from './objects.js';

const $ = id => document.getElementById(id);
const box = $('scene');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, .1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
box.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);

const { items, photo, bulb } = buildRoom(scene);

const hemi = new THREE.HemisphereLight('#ffffff', '#b3b0d0');
const sun = new THREE.DirectionalLight('#ffffff');
sun.position.set(5, 10, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
scene.add(hemi, sun);

// Tekstur foto kelompok (gambar sementara jika file belum ada)
function showPhoto(texture) {
  texture.colorSpace = THREE.SRGBColorSpace;
  // potong tengah supaya foto tidak gepeng
  const ratio = texture.image.width / texture.image.height, frame = 2.55 / 1.75;
  texture.repeat.set(Math.min(1, frame / ratio), Math.min(1, ratio / frame));
  texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2);
  photo.material.map = texture;
  photo.material.needsUpdate = true;
}
new THREE.TextureLoader().load('./assets/foto-kelompok.jpg', showPhoto, undefined, () => {
  const c = document.createElement('canvas');
  c.width = 510; c.height = 350;
  const g = c.getContext('2d');
  g.fillStyle = '#e8b4c8'; g.fillRect(0, 0, 510, 350);
  g.fillStyle = '#32344a'; g.font = '32px sans-serif'; g.textAlign = 'center';
  g.fillText('Foto kelompok', 255, 185);
  showPhoto(new THREE.CanvasTexture(c));
});

// Pilih benda dan transformasi
const pick = $('pick');
for (const [id, g] of Object.entries(items)) pick.add(new Option(g.userData.label, id));
const start = Object.fromEntries(Object.entries(items).map(([id, g]) => [id, g.position.clone()]));
const outline = new THREE.BoxHelper(items.bed, '#ffffff');
scene.add(outline);

const fields = [];
const defs = [['position', 'Posisi', -6, 6, .1], ['rotation', 'Rotasi', -180, 180, 5], ['scale', 'Skala', .5, 1.8, .1]];
for (const [prop, label, min, max, step] of defs) {
  for (const axis of ['x', 'y', 'z']) {
    const row = document.createElement('label');
    row.textContent = `${label} ${axis.toUpperCase()}`;
    const input = Object.assign(document.createElement('input'), { type: 'range', min, max, step });
    row.append(input);
    $('sliders').append(row);
    fields.push({ prop, axis, input });
    input.oninput = () => {
      const v = Number(input.value);
      items[pick.value][prop][axis] = prop === 'rotation' ? THREE.MathUtils.degToRad(v) : v;
    };
  }
}
function select(id) {
  pick.value = id;
  for (const f of fields) {
    const v = items[id][f.prop][f.axis];
    f.input.value = f.prop === 'rotation' ? THREE.MathUtils.radToDeg(v) : v;
  }
  outline.setFromObject(items[id]);
}
pick.onchange = () => select(pick.value);
$('reset').onclick = () => {
  const g = items[pick.value];
  g.position.copy(start[pick.value]);
  g.rotation.set(0, 0, 0);
  g.scale.set(1, 1, 1);
  select(pick.value);
};

// Klik benda (raycasting). Geseran kamera tidak dianggap klik.
const ray = new THREE.Raycaster();
let down;
renderer.domElement.onpointerdown = e => down = [e.clientX, e.clientY];
renderer.domElement.onpointerup = e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  const r = renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
  let hit = ray.intersectObjects(Object.values(items))[0]?.object;
  while (hit && !hit.userData.id) hit = hit.parent;
  if (hit) select(hit.userData.id);
};

// Kamera
function view(position, target) {
  camera.position.set(...position);
  controls.target.set(...target);
  controls.update();
}
$('free').onclick = () => view([11, 9, 13], [0, 1.5, -1]);
$('front').onclick = () => view([0, 4, 17], [0, 2.5, 0]);
$('top').onclick = () => view([0, 19, .01], [0, 0, 0]);

// Cahaya
let night = false;
function light() {
  const p = Number($('power').value);
  hemi.intensity = (night ? .35 : 1.6) * p;
  sun.intensity = (night ? .3 : 1.8) * p;
  hemi.color.set($('color').value);
  sun.color.set($('color').value);
}
function mode(isNight) {
  night = isNight;
  $('color').value = night ? '#8f9dff' : '#fff4e6';
  scene.background = new THREE.Color(night ? '#120c22' : '#b9c4f0');
  bulb.intensity = night ? 14 : 1;
  glow.emissiveIntensity = night ? 1.6 : .2;
  sky.color.set(night ? '#1b2250' : '#a9d8ff');
  sky.emissive.copy(sky.color);
  light();
}
$('day').onclick = () => mode(false);
$('night').onclick = () => mode(true);
$('power').oninput = $('color').oninput = light;

new ResizeObserver(() => {
  const { clientWidth: w, clientHeight: h } = box;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = w < h ? 65 : 45;
  camera.updateProjectionMatrix();
}).observe(box);

mode(false);
select('bed');
$('free').click();
renderer.setAnimationLoop(() => { outline.update(); renderer.render(scene, camera); });
