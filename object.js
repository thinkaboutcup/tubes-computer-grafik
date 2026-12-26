import * as THREE from 'three';

function box(scene, w, h, d, color, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color }));
  mesh.position.set(x, y, z);
  scene.add(mesh);
}

export function buildRoom(scene) {
  box(scene, 12, .2, 12, '#b8a9a4', 0, -.1, 0);     // lantai
  box(scene, 12, 6, .2, '#8389ad', 0, 3, -6.1);     // dinding belakang
  box(scene, .2, 6, 12, '#b3b0d0', -6.1, 3, 0);     // dinding kiri
  box(scene, 3.2, .8, 4, '#f5edf8', -3, .4, -3.8);  // kasur
}