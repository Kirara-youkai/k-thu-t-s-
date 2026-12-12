// Nạp model .glb từ ngoài vào cảnh.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

// Ví dụ: await loadModel(scene, '/models/cay.glb', { position: [5, 0, -3], scale: 1 })
// Trả về { model, mixer } (mixer chỉ có khi model có animation, nhớ gọi mixer.update(dt)).
export function loadModel(scene, url, { position = [0, 0, 0], scale = 1 } = {}) {
  return new Promise((resolve, reject) => {
    loader.load(url, (gltf) => {
      const model = gltf.scene;
      model.position.set(...position);
      model.scale.setScalar(scale);
      model.traverse((o) => {
        if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
      });
      scene.add(model);

      let mixer = null;
      if (gltf.animations.length) {
        mixer = new THREE.AnimationMixer(model);
        mixer.clipAction(gltf.animations[0]).play();
      }
      resolve({ model, mixer });
    }, undefined, reject);
  });
}
