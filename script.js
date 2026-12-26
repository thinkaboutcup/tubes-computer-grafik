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

scene.background = new THREE.Color('#b9c4f0');
camera.position.set(11, 9, 13);
controls.target.set(0, 1.5, -1);
controls.update();
renderer.setAnimationLoop(() => renderer.render(scene, camera));
