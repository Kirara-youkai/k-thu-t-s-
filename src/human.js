// Nhân vật 3D với tỉ lệ giải phẫu tự nhiên: khuôn mặt có tròng mắt, đồng tử, mí mắt chớp tự nhiên,
// chân mày, sống mũi, môi (mấp máy khi nói), tai, tóc tạo khối nhiều lớp, bàn tay có ngón cái,
// quần áo có cổ áo/nẹp khuy/giày đế trắng, cùng hệ thống hoạt ảnh mượt mà và biểu tượng tương tác nổi.
import * as THREE from 'three';

const M = (color, rough = 0.78, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const cap = (r, len, mat, seg = 14) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, seg), mat);
const sph = (r, mat, w = 22, h = 16) => new THREE.Mesh(new THREE.SphereGeometry(r, w, h), mat);
const cyl = (rt, rb, len, mat, seg = 14) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, len, seg), mat);

// Hình học & vật liệu dùng chung cho biểu tượng nổi trên đầu NPC
const MARKER_GEO_GEM = new THREE.OctahedronGeometry(0.095, 0);
const MARKER_GEO_RING = new THREE.TorusGeometry(0.13, 0.014, 8, 20);
const MARKER_GEO_DOT = new THREE.SphereGeometry(0.032, 10, 8);
const MARKER_GEO_BAR = new THREE.CapsuleGeometry(0.024, 0.09, 4, 8);
const MARKER_MAT_QUEST = new THREE.MeshBasicMaterial({ color: 0xffd54f });
const MARKER_MAT_QUEST_RING = new THREE.MeshBasicMaterial({ color: 0xff9800, transparent: true, opacity: 0.75 });
const MARKER_MAT_CHAT = new THREE.MeshBasicMaterial({ color: 0x4dd0e1 });
const MARKER_MAT_CHAT_RING = new THREE.MeshBasicMaterial({ color: 0x26c6da, transparent: true, opacity: 0.65 });

const lerpAngle = (cur, target, k) => cur + Math.atan2(Math.sin(target - cur), Math.cos(target - cur)) * k;

export function createHuman(o = {}) {
  const {
    skin = 0xe8b98c,
    hair = 0x17110d,
    hairStyle = 'short', // short | long | bun | ponytail | bald | side | spiky | bob
    shirt = 0xf4f1ea,
    pants = 0x1d2a52,
    shoes = 0x1f222a,
    socks = 0xf8f8f6,
    eyeColor = 0x2b1d14,
    female = false,
    height = 1.7,
    skirt = false,
    longSleeve = false,
    glasses = false,
    tie = null,
    ribbon = null,
    collar = false,
    apron = null,
    jacket = null,
    belly = 0,
    bag = null,
    mustache = false,
  } = o;

  const skinM = M(skin, 0.65);
  const shirtM = M(shirt, 0.82);
  const jacketM = jacket ? M(jacket, 0.78) : shirtM;
  const pantsM = M(pants, 0.82);
  const hairM = M(hair, 0.52);
  const shoeM = M(shoes, 0.55);
  const soleM = M(0xf2f2ef, 0.7);
  const scleraM = M(0xfcfcfc, 0.25);
  const irisM = M(eyeColor, 0.2);
  const pupilM = M(0x0c0b0a, 0.12);
  const lipColor = female ? 0xc85c5d : 0xa35952;
  const lipM = M(lipColor, 0.45);

  const g = new THREE.Group();
  const body = new THREE.Group();
  body.scale.setScalar(height / 1.7);
  g.add(body);

  const add = (parent, mesh, x = 0, y = 0, z = 0) => {
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // ---- Hông & Chân ----
  const hips = new THREE.Group();
  hips.position.y = 0.92;
  body.add(hips);
  const pelvis = add(hips, cap(female ? 0.135 : 0.132, 0.05, skirt ? shirtM : pantsM, 16), 0, 0.01, 0);
  pelvis.scale.set(1.08, 0.82, 0.74);

  const legs = {};
  for (const s of [-1, 1]) {
    const thigh = new THREE.Group();
    thigh.position.set(s * (female ? 0.082 : 0.088), -0.02, 0);
    hips.add(thigh);
    const thighM = cyl(female ? 0.072 : 0.078, female ? 0.055 : 0.06, 0.41, skirt ? skinM : pantsM, 14);
    add(thigh, thighM, 0, -0.21, 0);
    const kneeCap = add(thigh, sph(female ? 0.052 : 0.058, skirt ? skinM : pantsM, 12, 10), 0, -0.42, 0.005);
    kneeCap.scale.set(1, 0.9, 1);

    const knee = new THREE.Group();
    knee.position.y = -0.43;
    thigh.add(knee);
    const calfM = cyl(female ? 0.054 : 0.058, 0.04, 0.39, skirt ? skinM : pantsM, 14);
    add(knee, calfM, 0, -0.2, 0);
    if (skirt) {
      add(knee, cyl(0.045, 0.043, 0.14, M(socks, 0.8), 12), 0, -0.35, 0);
    }

    const foot = new THREE.Group();
    foot.position.set(0, -0.42, 0.02);
    knee.add(foot);
    add(foot, new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.026, 0.22), soleM), 0, -0.045, 0.03);
    const upper = add(foot, cap(0.044, 0.12, shoeM, 12), 0, -0.018, 0.035);
    upper.rotation.x = Math.PI / 2;
    upper.scale.set(1.02, 1.0, 0.72);
    add(foot, new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.045, 0.09), shoeM), 0, -0.015, -0.03);
    legs[s] = { thigh, knee, foot };
  }

  if (skirt) {
    const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.25, 0.37, 24, 1, true), pantsM);
    sk.material.side = THREE.DoubleSide;
    add(hips, sk, 0, -0.17, 0);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const pleat = add(hips, new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.35, 0.02), pantsM), Math.sin(a) * 0.19, -0.18, Math.cos(a) * 0.19);
      pleat.rotation.y = a;
      pleat.rotation.x = 0.22;
    }
  }

  // ---- Thân trên ----
  const spine = new THREE.Group();
  spine.position.y = 0.02;
  hips.add(spine);

  const waist = add(spine, cyl(female ? 0.125 : 0.145, female ? 0.118 : 0.132, 0.24, jacketM, 16), 0, 0.13, 0);
  waist.scale.set(1.06, 1, 0.72 + belly);
  const chest = add(spine, cyl(female ? 0.132 : 0.162, female ? 0.122 : 0.142, 0.28, jacketM, 18), 0, 0.37, 0);
  chest.scale.set(1.08, 1, 0.72 + belly * 0.4);
  if (female) {
    const bust = add(spine, cap(0.072, 0.08, jacketM, 12), 0, 0.39, 0.052);
    bust.rotation.z = Math.PI / 2;
    bust.scale.set(0.8, 1, 0.8);
  }

  const shBridge = add(spine, cap(0.058, female ? 0.24 : 0.3, jacketM, 12), 0, 0.515, 0);
  shBridge.rotation.z = Math.PI / 2;

  if (jacket) {
    add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.025), shirtM), 0, 0.38, 0.105);
  }
  add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.38, 0.01), shirtM), 0, 0.34, (0.72 + belly * 0.4) * 0.155);

  if (apron) {
    const apM = M(apron, 0.88);
    add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.56, 0.024), apM), 0, 0.26, 0.125 + belly * 0.1);
    add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.025, 0.22), apM), 0, 0.16, 0.01);
  }
  if (bag) {
    const bM = M(bag, 0.8);
    add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.36, 0.12), bM), 0, 0.34, -0.16);
    add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.17, 0.05), M(bag, 0.75)), 0, 0.26, -0.22);
    for (const s of [-1, 1]) {
      add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.32, 0.02), bM), s * 0.095, 0.38, 0.1);
    }
  }

  add(spine, cyl(0.044, 0.052, 0.12, skinM, 14), 0, 0.59, 0.005);

  if (collar) {
    const colM = M(0xffffff, 0.7);
    for (const s of [-1, 1]) {
      const c = add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.042, 0.016), colM), s * 0.036, 0.565, 0.068);
      c.rotation.set(0.32, s * 0.18, -s * 0.42);
    }
  }
  if (tie) {
    const tieM = M(tie, 0.5);
    add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.032, 0.016), tieM), 0, 0.545, 0.092);
    add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.27, 0.012), tieM), 0, 0.39, 0.112);
  }
  if (ribbon) {
    const ribM = M(ribbon, 0.55);
    add(spine, sph(0.018, ribM, 10, 8), 0, 0.54, 0.095);
    for (const s of [-1, 1]) {
      const wing = add(spine, new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.022, 0.012), ribM), s * 0.026, 0.538, 0.092);
      wing.rotation.z = s * 0.24;
    }
  }

  // ---- Đầu & Gương mặt ----
  const head = new THREE.Group();
  head.position.set(0, 0.71, 0.006);
  spine.add(head);

  const skull = add(head, sph(0.104, skinM, 28, 22), 0, 0.015, -0.004);
  skull.scale.set(0.88, 1.04, 0.98);
  const cheeks = add(head, sph(0.088, skinM, 22, 18), 0, -0.025, 0.012);
  cheeks.scale.set(0.92, 0.88, 0.9);
  const chin = add(head, sph(0.052, skinM, 18, 14), 0, -0.072, 0.036);
  chin.scale.set(0.9, 0.72, 0.88);

  const eyelids = [];
  for (const s of [-1, 1]) {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(s * 0.037, 0.012, 0.088);
    eyeGrp.rotation.y = s * 0.14;
    head.add(eyeGrp);

    const ew = add(eyeGrp, sph(0.015, scleraM, 14, 10), 0, 0, 0);
    ew.scale.set(1.12, 0.78, 0.45);
    const iris = add(eyeGrp, sph(0.009, irisM, 12, 10), 0, 0, 0.0055);
    iris.scale.set(1, 0.95, 0.4);
    const pup = add(eyeGrp, sph(0.005, pupilM, 10, 8), 0, 0, 0.0075);
    pup.scale.set(1, 1, 0.4);
    add(eyeGrp, sph(0.0022, scleraM, 8, 6), -0.003, 0.003, 0.009);

    const lid = add(eyeGrp, sph(0.0158, skinM, 12, 8), 0, 0.003, 0.002);
    lid.scale.set(1.16, 0.16, 0.55);
    eyelids.push(lid);

    const brow = add(head, cap(0.0042, 0.026, hairM, 8), s * 0.038, 0.039, 0.09);
    brow.rotation.z = Math.PI / 2 + s * -0.08;
    brow.rotation.y = s * 0.14;

    const ear = add(head, sph(0.021, skinM, 12, 10), s * 0.092, -0.005, -0.006);
    ear.scale.set(0.42, 0.95, 0.72);
    ear.rotation.y = s * 0.25;

    if (female) {
      const lash = add(eyeGrp, cap(0.0022, 0.024, pupilM, 6), 0, 0.0095, 0.0055);
      lash.rotation.z = Math.PI / 2;
    }
  }

  const noseBridge = add(head, cap(0.0075, 0.024, skinM, 10), 0, -0.002, 0.095);
  noseBridge.rotation.x = -0.22;
  const noseTip = add(head, sph(0.011, skinM, 12, 10), 0, -0.018, 0.102);
  noseTip.scale.set(1.08, 0.84, 0.9);

  if (mustache) {
    const mus = add(head, cap(0.005, 0.028, hairM, 8), 0, -0.036, 0.094);
    mus.rotation.z = Math.PI / 2;
  }

  const mouth = add(head, cap(0.0055, 0.024, lipM, 10), 0, -0.052, 0.091);
  mouth.rotation.z = Math.PI / 2;
  mouth.scale.set(0.75, 1, 0.7);

  if (glasses) {
    const rimM = M(0x23272e, 0.35, { metalness: 0.45 });
    for (const s of [-1, 1]) {
      const frame = add(head, new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.0026, 8, 20), rimM), s * 0.038, 0.012, 0.101);
      frame.scale.set(1.08, 0.86, 1);
      frame.rotation.y = s * 0.12;
      add(head, new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.003, 0.095), rimM), s * 0.072, 0.015, 0.05);
    }
    add(head, new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.0028, 0.003), rimM), 0, 0.015, 0.102);
  }

  if (hairStyle !== 'bald') {
    const topCap = add(head, new THREE.Mesh(new THREE.SphereGeometry(0.109, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), hairM), 0, 0.016, -0.009);
    topCap.scale.set(0.92, 1.07, 1.02);
    topCap.rotation.x = -0.28;

    const backCrown = add(head, sph(0.098, hairM, 20, 14), 0, 0.0, -0.026);
    backCrown.scale.set(0.91, 1.0, 0.92);

    if (hairStyle === 'spiky') {
      for (let i = -2; i <= 2; i++) {
        const sp = add(head, new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.07, 8), hairM), i * 0.032, 0.095, 0.045 - Math.abs(i) * 0.012);
        sp.rotation.set(0.45, 0, -i * 0.25);
      }
    } else if (hairStyle === 'side') {
      const sweep = add(head, cap(0.034, 0.11, hairM, 10), -0.01, 0.088, 0.062);
      sweep.rotation.set(0.28, 0.25, Math.PI / 2 - 0.18);
      sweep.scale.set(0.65, 1, 0.8);
    } else {
      for (let i = -2; i <= 2; i++) {
        const strand = add(head, cap(0.022, 0.052, hairM, 8), i * 0.028, 0.082 - Math.abs(i) * 0.006, 0.072 - Math.abs(i) * 0.01);
        strand.rotation.set(0.55, i * 0.15, -i * 0.18);
        strand.scale.set(1, 1, 0.55);
      }
    }

    if (hairStyle === 'long') {
      const drape = add(head, cap(0.092, 0.23, hairM, 16), 0, -0.1, -0.045);
      drape.scale.set(1.02, 1, 0.65);
      for (const s of [-1, 1]) {
        const sideL = add(head, cap(0.026, 0.19, hairM, 10), s * 0.088, -0.065, 0.012);
        sideL.rotation.z = s * 0.06;
      }
    } else if (hairStyle === 'bob') {
      const bobBack = add(head, cap(0.095, 0.1, hairM, 14), 0, -0.045, -0.042);
      bobBack.scale.set(1.04, 1, 0.72);
      for (const s of [-1, 1]) add(head, cap(0.024, 0.1, hairM, 10), s * 0.088, -0.035, 0.01);
    } else if (hairStyle === 'bun') {
      add(head, sph(0.048, hairM, 16, 12), 0, 0.088, -0.092);
      add(head, cap(0.085, 0.06, hairM, 14), 0, -0.02, -0.045).scale.set(1, 1, 0.68);
    } else if (hairStyle === 'ponytail') {
      add(head, new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 8, 14), M(0xd32f2f, 0.5)), 0, 0.035, -0.105);
      const pt = add(head, cap(0.032, 0.21, hairM, 12), 0, -0.07, -0.13);
      pt.rotation.x = 0.34;
    }
  }

  // ---- Tay ----
  const arms = {};
  for (const s of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(s * (female ? 0.162 : 0.192), 0.505, 0);
    spine.add(shoulder);
    add(shoulder, sph(female ? 0.046 : 0.054, jacketM, 14, 12), 0, 0, 0);
    add(shoulder, cyl(female ? 0.042 : 0.048, female ? 0.036 : 0.042, 0.26, jacketM, 12), 0, -0.14, 0);

    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    shoulder.add(elbow);
    const armMat = longSleeve ? jacketM : skinM;
    add(elbow, cyl(female ? 0.035 : 0.04, 0.028, 0.25, armMat, 12), 0, -0.13, 0);

    const handGrp = new THREE.Group();
    handGrp.position.set(0, -0.275, 0.005);
    elbow.add(handGrp);
    const palm = add(handGrp, sph(0.032, skinM, 12, 10), 0, -0.01, 0);
    palm.scale.set(0.7, 1.15, 0.92);
    const fingers = add(handGrp, cap(0.02, 0.03, skinM, 8), 0, -0.042, 0.003);
    fingers.scale.set(0.65, 1, 0.9);
    const thumb = add(handGrp, cap(0.009, 0.022, skinM, 6), -s * 0.014, -0.015, 0.026);
    thumb.rotation.x = 0.45;

    shoulder.rotation.z = s * 0.08;
    arms[s] = { shoulder, elbow, hand: handGrp };
  }

  // ---- Biểu tượng nhiệm vụ / tương tác nổi trên đầu ----
  const marker = new THREE.Group();
  marker.position.set(0, 2.04, 0);
  marker.visible = false;
  body.add(marker);

  const questGroup = new THREE.Group();
  const qBar = new THREE.Mesh(MARKER_GEO_BAR, MARKER_MAT_QUEST);
  qBar.position.y = 0.08;
  const qDot = new THREE.Mesh(MARKER_GEO_DOT, MARKER_MAT_QUEST);
  qDot.position.y = -0.02;
  const qRing = new THREE.Mesh(MARKER_GEO_RING, MARKER_MAT_QUEST_RING);
  qRing.rotation.x = Math.PI / 2;
  qRing.position.y = -0.08;
  questGroup.add(qBar, qDot, qRing);
  marker.add(questGroup);

  const chatGroup = new THREE.Group();
  const cGem = new THREE.Mesh(MARKER_GEO_GEM, MARKER_MAT_CHAT);
  cGem.scale.set(0.85, 1.15, 0.85);
  cGem.position.y = 0.03;
  const cRing = new THREE.Mesh(MARKER_GEO_RING, MARKER_MAT_CHAT_RING);
  cRing.rotation.x = Math.PI / 2;
  cRing.scale.setScalar(0.85);
  cRing.position.y = -0.07;
  chatGroup.add(cGem, cRing);
  marker.add(chatGroup);

  let talking = false;
  let action = 'idle';
  let markerType = null;
  let targetBodyYaw = null;

  const smoothJoint = (cur, target, k = 0.18) => cur + (target - cur) * k;

  const api = {
    group: g,
    head,
    spine,
    hips,
    arms,
    legs,
    parts: { skull, mouth, eyelids },
    pose: 'stand',
    holding: false,
    setTalking(v) { talking = !!v; },
    setAction(a) { action = a || 'idle'; },
    getAction() { return action; },
    setBodyYaw(yaw) { targetBodyYaw = yaw; },
    setMarker(type) {
      markerType = type || null;
      marker.visible = !!markerType;
      questGroup.visible = markerType === 'quest';
      chatGroup.visible = markerType === 'chat';
    },
    setPose(pose, seat = 0.45) {
      if (pose === 'sit') {
        hips.position.y = seat + 0.09;
        for (const s of [-1, 1]) {
          legs[s].thigh.rotation.x = -Math.PI / 2 + 0.05;
          legs[s].knee.rotation.x = Math.PI / 2 - 0.1;
          legs[s].foot.rotation.x = 0;
        }
      } else {
        hips.position.y = 0.92;
        for (const s of [-1, 1]) {
          legs[s].thigh.rotation.x = 0;
          legs[s].knee.rotation.x = 0;
          legs[s].foot.rotation.x = 0;
        }
      }
      api.pose = pose;
    },
    update(t, { lookYaw = 0, phase = 0 } = {}) {
      if (targetBodyYaw !== null) {
        g.rotation.y = lerpAngle(g.rotation.y, targetBodyYaw, 0.14);
      }

      // Nhịp thở & lắc đầu tự nhiên
      const b = Math.sin(t * 1.65 + phase);
      spine.scale.set(1, 1 + b * 0.007, 1 + b * 0.012);

      const act = talking && action === 'idle' ? 'talk' : action;
      let targetHeadX = Math.sin(t * 0.4 + phase) * 0.03 + (talking ? Math.sin(t * 9) * 0.04 : 0);
      let targetHeadZ = 0;
      let targetSpineX = 0;

      if (act === 'sad') {
        targetHeadX = 0.22 + Math.sin(t * 1.1 + phase) * 0.03;
        targetSpineX = 0.1;
      } else if (act === 'think') {
        targetHeadX = -0.06;
        targetHeadZ = 0.12;
      } else if (act === 'phone') {
        targetHeadX = 0.28;
        targetSpineX = 0.05;
      } else if (act === 'panic') {
        targetHeadZ = Math.sin(t * 11) * 0.09;
      }

      head.rotation.y += (lookYaw + Math.sin(t * 0.55 + phase) * 0.06 - head.rotation.y) * 0.12;
      head.rotation.x = smoothJoint(head.rotation.x, targetHeadX, 0.16);
      head.rotation.z = smoothJoint(head.rotation.z, targetHeadZ, 0.16);
      spine.rotation.x = smoothJoint(spine.rotation.x, targetSpineX, 0.14);

      // Chớp mắt tự nhiên
      const blinkCycle = (t + phase * 0.7) % 3.4;
      const blinkAmt = blinkCycle < 0.13 ? Math.sin((blinkCycle / 0.13) * Math.PI) : 0;
      for (let i = 0; i < eyelids.length; i++) {
        eyelids[i].scale.y = 0.16 + blinkAmt * 0.82;
        eyelids[i].position.y = 0.005 - blinkAmt * 0.005;
      }

      // Mấp máy môi
      if (talking) {
        const openAmt = 0.7 + Math.abs(Math.sin(t * 15)) * 1.6;
        mouth.scale.x = openAmt;
      } else {
        mouth.scale.x += (0.75 - mouth.scale.x) * 0.2;
      }

      // Biểu tượng nổi trên đầu
      if (marker.visible) {
        marker.position.y = 2.05 + Math.sin(t * 3.1 + phase) * 0.055;
        questGroup.rotation.y = t * 1.6;
        chatGroup.rotation.y = t * 1.4;
      }

      if (api.holding) return;

      // Vận động tay & chân mượt mà
      let rShX = -Math.sin(t * 1.2 + phase) * 0.035;
      let rShZ = 0.08;
      let rShY = 0;
      let rElX = -0.14;
      let lShX = Math.sin(t * 1.2 + phase) * 0.035;
      let lShZ = -0.08;
      let lShY = 0;
      let lElX = -0.14;
      let hipY = api.pose === 'sit' ? 0.54 : 0.92;

      if (act === 'wave') {
        rShX = -2.45;
        rShZ = 0.35 + Math.sin(t * 7 + phase) * 0.25;
        rElX = -0.35 + Math.sin(t * 7 + phase) * 0.2;
        lShX = 0.05;
        lElX = -0.12;
      } else if (act === 'cheer') {
        rShX = -2.6 + Math.sin(t * 9 + phase) * 0.25;
        rShZ = 0.35;
        rElX = -0.25;
        lShX = -2.6 + Math.sin(t * 9 + phase) * 0.25;
        lShZ = -0.35;
        lElX = -0.25;
        hipY += Math.abs(Math.sin(t * 6)) * 0.05;
      } else if (act === 'panic') {
        rShX = -1.2 + Math.sin(t * 14) * 0.22;
        rShZ = 0.45;
        rElX = -1.3;
        lShX = -1.2 + Math.sin(t * 14) * 0.22;
        lShZ = -0.45;
        lElX = -1.3;
      } else if (act === 'read') {
        rShX = -0.65;
        rShZ = -0.12;
        rElX = -1.05;
        lShX = -0.65;
        lShZ = 0.12;
        lElX = -1.05;
      } else if (act === 'think') {
        rShX = -0.82;
        rShZ = -0.18;
        rElX = -1.65;
        lShX = -0.25;
        lShZ = -0.1;
        lElX = -0.9;
      } else if (act === 'sad') {
        rShX = 0.08;
        rShZ = 0.03;
        rElX = -0.08;
        lShX = 0.08;
        lShZ = -0.03;
        lElX = -0.08;
      } else if (act === 'point') {
        rShX = -1.35 + Math.sin(t * 2.5) * 0.05;
        rShZ = 0.08;
        rElX = -0.12;
        lShX = -0.12;
        lElX = -0.25;
      } else if (act === 'phone') {
        rShX = -0.78;
        rShZ = -0.22;
        rElX = -1.25;
        lShX = -0.72;
        lShZ = 0.22;
        lElX = -1.2;
      } else if (act === 'walk') {
        const w = Math.sin(t * 6.4 + phase);
        rShX = -w * 0.48;
        lShX = w * 0.48;
        rElX = -0.28 + Math.max(0, w) * 0.2;
        lElX = -0.28 + Math.max(0, -w) * 0.2;
        hipY += Math.abs(w) * 0.025;
        if (api.pose === 'stand') {
          legs[1].thigh.rotation.x = smoothJoint(legs[1].thigh.rotation.x, w * 0.52, 0.25);
          legs[-1].thigh.rotation.x = smoothJoint(legs[-1].thigh.rotation.x, -w * 0.52, 0.25);
          legs[1].knee.rotation.x = smoothJoint(legs[1].knee.rotation.x, Math.max(0, -w) * 0.55, 0.25);
          legs[-1].knee.rotation.x = smoothJoint(legs[-1].knee.rotation.x, Math.max(0, w) * 0.55, 0.25);
        }
      } else if (act === 'talk' || talking) {
        rShX = -0.48 + Math.sin(t * 4.5 + phase) * 0.18;
        rShY = Math.sin(t * 3 + phase) * 0.08;
        rElX = -0.82 + Math.cos(t * 4.5 + phase) * 0.2;
        lShX = -0.24 + Math.cos(t * 3.5 + phase) * 0.1;
        lElX = -0.52 + Math.sin(t * 3.5 + phase) * 0.12;
      }

      if (act !== 'walk' && api.pose === 'stand') {
        legs[1].thigh.rotation.x = smoothJoint(legs[1].thigh.rotation.x, 0, 0.18);
        legs[-1].thigh.rotation.x = smoothJoint(legs[-1].thigh.rotation.x, 0, 0.18);
        legs[1].knee.rotation.x = smoothJoint(legs[1].knee.rotation.x, 0, 0.18);
        legs[-1].knee.rotation.x = smoothJoint(legs[-1].knee.rotation.x, 0, 0.18);
      }

      hips.position.y = smoothJoint(hips.position.y, hipY, 0.2);
      arms[1].shoulder.rotation.x = smoothJoint(arms[1].shoulder.rotation.x, rShX, 0.2);
      arms[1].shoulder.rotation.z = smoothJoint(arms[1].shoulder.rotation.z, rShZ, 0.2);
      arms[1].shoulder.rotation.y = smoothJoint(arms[1].shoulder.rotation.y, rShY, 0.2);
      arms[1].elbow.rotation.x = smoothJoint(arms[1].elbow.rotation.x, rElX, 0.2);
      arms[-1].shoulder.rotation.x = smoothJoint(arms[-1].shoulder.rotation.x, lShX, 0.2);
      arms[-1].shoulder.rotation.z = smoothJoint(arms[-1].shoulder.rotation.z, lShZ, 0.2);
      arms[-1].shoulder.rotation.y = smoothJoint(arms[-1].shoulder.rotation.y, lShY, 0.2);
      arms[-1].elbow.rotation.x = smoothJoint(arms[-1].elbow.rotation.x, lElX, 0.2);
    },
  };
  api.setPose('stand');
  return api;
}

