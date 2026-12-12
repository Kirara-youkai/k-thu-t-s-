// Các vật thể trong thế giới game. Thêm cây, nhà, kẻ địch... ở đây.
import * as THREE from 'three';

const COLORS = [0xd9694a, 0x4a90d9, 0xe0b84a, 0x8a5ad9, 0x4ad9a0];

function addMesh(scene, mesh, x, y, z) {
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

export function createWorld(scene) {
  // Vật thể rải ngẫu nhiên
  for (let i = 0; i < 25; i++) {
    const s = 1 + Math.random() * 2.5;
    const mat = new THREE.MeshStandardMaterial({ color: COLORS[i % COLORS.length] });
    const geo = i % 3 === 0 ? new THREE.SphereGeometry(s / 2, 32, 16)
              : i % 3 === 1 ? new THREE.BoxGeometry(s, s, s)
              : new THREE.CylinderGeometry(s / 3, s / 3, s * 1.6, 24);
    const h = i % 3 === 2 ? s * 0.8 : s / 2;
    const a = Math.random() * Math.PI * 2;
    const r = 8 + Math.random() * 35;
    addMesh(scene, new THREE.Mesh(geo, mat), Math.cos(a) * r, h, Math.sin(a) * r);
  }

  // Khối xoay ở giữa
  const spinner = addMesh(scene, new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.28, 120, 16),
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.3, roughness: 0.3 })
  ), 0, 2, 0);

  // update(dt) được main.js gọi mỗi khung hình
  return {
    update(dt) {
      spinner.rotation.x += dt * 0.6;
      spinner.rotation.y += dt * 0.9;
    }
  };
}
