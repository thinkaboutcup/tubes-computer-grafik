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

scene.background = new THREE.Color('#b9c4f0');
camera.position.set(11, 9, 13);
controls.target.set(0, 1.5, -1);
controls.update();
select('bed');
renderer.setAnimationLoop(() => { outline.update(); renderer.render(scene, camera); });
