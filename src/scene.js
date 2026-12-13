// Tạo scene, camera và renderer. Ánh sáng và đồ đạc nằm trong room.js.
import * as THREE from 'three';

export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xa8d4f0); // bầu trời (thấy khi ra ngoài hiên / sân trường)

  const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 260);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  document.body.appendChild(renderer.domElement);

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  const SKY_COLORS = {
    morning: 0xa8d4f0,
    evening: 0xe89c6c,
    night: 0x0b1326,
  };
  const EXPOSURE = {
    morning: 1.1,
    evening: 1.0,
    night: 0.92,
  };

  return {
    scene,
    camera,
    renderer,
    setTimeOfDay(period = 'morning') {
      scene.background.setHex(SKY_COLORS[period] ?? SKY_COLORS.morning);
      renderer.toneMappingExposure = EXPOSURE[period] ?? 1.1;
    },
  };
}
