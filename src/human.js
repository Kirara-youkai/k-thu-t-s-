// Người (NPC) dựng bằng hình khối nhưng có tỉ lệ cơ thể thật: đầu có mặt (mắt, mày, mũi, miệng, tai, tóc),
// cổ, thân, vai, tay 2 đốt, chân 2 đốt, giày. Biết đứng, ngồi và cử động nhẹ (thở, quay đầu, vẫy tay...).
// Dùng: const p = createHuman({ female: true, hairStyle: 'long', shirt: 0xffffff }); scene.add(p.group); p.update(t);
// Người quay mặt về hướng +z (xoay bằng group.rotation.y).
import * as THREE from 'three';

const M = (color, rough = 0.8, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const cap = (r, len, mat, seg = 12) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, seg), mat);

export function createHuman(o = {}) {
  const {
    skin = 0xe8b98c, hair = 0x17110d, hairStyle = 'short', // short | long | bun | ponytail | bald | side
    shirt = 0xf4f1ea, pants = 0x1d2a52, shoes = 0x1b1b1f, socks = 0xffffff,
    female = false, height = 1.7, skirt = false, longSleeve = false,
    glasses = false, tie = null, collar = false, apron = null, belly = 0, bag = null, age = 'adult',
  } = o;
  const skinM = M(skin, 0.7), shirtM = M(shirt, 0.85), pantsM = M(pants, 0.85), hairM = M(hair, 0.6), shoeM = M(shoes, 0.6);
  const g = new THREE.Group();
  const body = new THREE.Group(); body.scale.setScalar(height / 1.7); g.add(body);
  const add = (parent, mesh, x = 0, y = 0, z = 0) => { mesh.position.set(x, y, z); mesh.castShadow = true; parent.add(mesh); return mesh; };

  // ---- hông + chân ----
  const hips = new THREE.Group(); hips.position.y = 0.92; body.add(hips);
  const pelvis = add(hips, cap(female ? 0.15 : 0.145, 0.04, skirt ? shirtM : pantsM, 14), 0, 0.0, 0); pelvis.scale.set(1.05, 0.8, 0.75);
  const legs = {};
  for (const s of [-1, 1]) {
    const thigh = new THREE.Group(); thigh.position.set(s * 0.085, -0.02, 0); hips.add(thigh);
    add(thigh, cap(female ? 0.07 : 0.078, 0.3, skirt ? skinM : pantsM), 0, -0.22, 0);
    const knee = new THREE.Group(); knee.position.y = -0.44; thigh.add(knee);
    add(knee, cap(0.056, 0.3, skirt ? skinM : pantsM), 0, -0.2, 0);
    if (skirt) add(knee, new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.06, 0.16, 10), M(socks)), 0, -0.36, 0);
    const foot = add(knee, new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.24), shoeM), 0, -0.47, 0.05);
    foot.geometry.translate(0, 0, 0);
    legs[s] = { thigh, knee, foot };
  }
  if (skirt) { // váy / đầm xòe
    const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.34, 20, 1, true), pantsM);
    sk.material.side = THREE.DoubleSide; add(hips, sk, 0, -0.17, 0);
  }

  // ---- thân ----
  const spine = new THREE.Group(); spine.position.y = 0.02; hips.add(spine);
  const waist = add(spine, cap(female ? 0.115 : 0.135, 0.12, shirtM, 14), 0, 0.14, 0); waist.scale.set(1, 1, 0.72 + belly);
  const chest = add(spine, cap(female ? 0.135 : 0.16, 0.14, shirtM, 16), 0, 0.37, 0); chest.scale.set(1.05, 1, 0.68);
  const shoulders = add(spine, cap(0.06, female ? 0.26 : 0.32, shirtM), 0, 0.53, 0); shoulders.rotation.z = Math.PI / 2;
  if (apron) { const a = add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.55, 0.03), M(apron, 0.9)), 0, 0.3, (0.72 + belly) * 0.13 + 0.02); void a; }
  if (bag) { const b = add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.12), M(bag, 0.8)), 0, 0.36, -0.15); void b; }
  const neck = add(spine, new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.1, 12), skinM), 0, 0.6, 0);
  void neck;
  if (collar) { // cổ áo sơ mi
    for (const s of [-1, 1]) { const c = add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.015), M(0xffffff)), s * 0.035, 0.59, 0.075); c.rotation.set(0.25, 0, -s * 0.5); }
  }
  if (tie) { const t = add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.012), M(tie, 0.5)), 0, 0.42, 0.115); void t; }

  // ---- đầu ----
  const head = new THREE.Group(); head.position.y = 0.72; spine.add(head);
  const skull = add(head, new THREE.Mesh(new THREE.SphereGeometry(0.108, 28, 20), skinM), 0, 0, 0); skull.scale.set(0.9, 1.12, 1.0);
  const jaw = add(head, new THREE.Mesh(new THREE.SphereGeometry(0.08, 20, 14), skinM), 0, -0.05, 0.02); jaw.scale.set(0.95, 0.85, 0.9);
  const eyeW = M(0xffffff, 0.3), eyeB = M(0x1a1410, 0.2);
  for (const s of [-1, 1]) {
    const e = add(head, new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), eyeW), s * 0.04, 0.018, 0.097); e.scale.z = 0.5;
    const p = add(head, new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 8), eyeB), s * 0.04, 0.018, 0.104); p.scale.z = 0.5;
    const br = add(head, new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.007, 0.01), hairM), s * 0.04, 0.05, 0.098); br.rotation.z = s * -0.12;
    const ear = add(head, new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), skinM), s * 0.098, -0.005, 0); ear.scale.set(0.5, 1, 0.8);
    if (female) { const ln = add(head, new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.003, 0.004), eyeB), s * 0.04, 0.034, 0.1); void ln; }
  }
  const nose = add(head, new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.04, 8), skinM), 0, -0.012, 0.11); nose.rotation.x = Math.PI / 2 - 0.25;
  const mouth = add(head, new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.008, 0.01), M(female ? 0xc4504f : 0x9a4a42, 0.5)), 0, -0.052, 0.095);
  if (glasses) {
    for (const s of [-1, 1]) { const r = add(head, new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.003, 6, 18), M(0x222222, 0.4)), s * 0.04, 0.018, 0.108); void r; }
    add(head, new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.003, 0.003), M(0x222222)), 0, 0.022, 0.108);
  }
  // tóc
  const hairCap = (r = 0.118, t = 0.5) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16, 0, Math.PI * 2, 0, Math.PI * t), hairM); m.scale.set(0.93, 1.12, 1.04); return m; };
  if (hairStyle !== 'bald') {
    const cp = add(head, hairCap(), 0, 0.01, -0.02); cp.rotation.x = -0.32;
    const fringe = add(head, new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.022, 0.04), hairM), 0, 0.088, 0.066); fringe.rotation.x = 0.45;
    if (hairStyle === 'side') { fringe.rotation.z = 0.1; fringe.position.x = -0.01; }
    if (hairStyle === 'long') {
      const back = add(head, cap(0.1, 0.22, hairM), 0, -0.1, -0.05); back.scale.set(1.05, 1, 0.75);
      for (const s of [-1, 1]) { const sd = add(head, cap(0.028, 0.2, hairM), s * 0.1, -0.06, 0.03); void sd; }
    } else if (hairStyle === 'bun') {
      add(head, new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 12), hairM), 0, 0.1, -0.085);
      add(head, cap(0.095, 0.08, hairM), 0, -0.03, -0.05).scale.set(1, 1, 0.7);
    } else if (hairStyle === 'ponytail') {
      const pt = add(head, cap(0.03, 0.2, hairM), 0, -0.08, -0.12); pt.rotation.x = 0.35;
    }
  }

  // ---- tay ----
  const arms = {};
  for (const s of [-1, 1]) {
    const shoulder = new THREE.Group(); shoulder.position.set(s * (female ? 0.17 : 0.2), 0.52, 0); spine.add(shoulder);
    add(shoulder, new THREE.Mesh(new THREE.SphereGeometry(female ? 0.05 : 0.057, 12, 10), shirtM), 0, 0, 0);
    add(shoulder, cap(female ? 0.042 : 0.048, 0.2, shirtM), 0, -0.15, 0);
    const elbow = new THREE.Group(); elbow.position.y = -0.3; shoulder.add(elbow);
    add(elbow, cap(0.04, 0.2, longSleeve ? shirtM : skinM), 0, -0.14, 0);
    const hand = add(elbow, new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), skinM), 0, -0.3, 0); hand.scale.set(0.9, 1.15, 0.7);
    shoulder.rotation.z = s * 0.07;
    arms[s] = { shoulder, elbow, hand };
  }

  // ---- tư thế ----
  let seatH = 0;
  const api = {
    group: g, head, spine, hips, arms, legs, parts: { skull },
    // 'stand' | 'sit' (seat = độ cao mặt ghế, mét)
    setPose(pose, seat = 0.45) {
      if (pose === 'sit') {
        seatH = seat;
        hips.position.y = seat + 0.1;
        for (const s of [-1, 1]) { legs[s].thigh.rotation.x = -Math.PI / 2 + 0.04; legs[s].knee.rotation.x = Math.PI / 2 - 0.1; legs[s].foot.rotation.x = 0; }
      } else {
        seatH = 0; hips.position.y = 0.92;
        for (const s of [-1, 1]) { legs[s].thigh.rotation.x = 0; legs[s].knee.rotation.x = 0; }
      }
      api.pose = pose;
    },
    pose: 'stand',
    // animation nhẹ; t = thời gian (giây); lookAt: góc quay đầu mong muốn (rad, tương đối) – tùy chọn
    update(t, { lookYaw = 0, phase = 0 } = {}) {
      const b = Math.sin(t * 1.6 + phase);
      spine.scale.set(1, 1 + b * 0.008, 1 + b * 0.012);
      head.rotation.y += (lookYaw + Math.sin(t * 0.5 + phase) * 0.08 - head.rotation.y) * 0.1;
      head.rotation.x = Math.sin(t * 0.37 + phase) * 0.03;
      if (api.pose === 'stand' && !api.holding) {
        arms[-1].shoulder.rotation.x = Math.sin(t * 1.2 + phase) * 0.03;
        arms[1].shoulder.rotation.x = -Math.sin(t * 1.2 + phase) * 0.03;
        arms[-1].elbow.rotation.x = -0.12; arms[1].elbow.rotation.x = -0.12;
      }
    },
    holding: false,
  };
  api.setPose('stand');
  return api;
}
