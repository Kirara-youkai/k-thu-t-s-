// Điều khiển người chơi: chuột nhìn quanh, WASD đi, Shift chạy, Space nhảy.
// Có va chạm với đồ đạc (colliders) và giới hạn trong phòng (bounds).
const EYE = 1.7;       // độ cao mắt so với sàn
const RADIUS = 0.28;   // "độ béo" của người chơi
const GROUND_MARGIN = 0.1; // đứng được trên mặt vật khi tâm người còn cách mép trong khoảng này
const STEP = 0.32;     // bậc cao tới mức này thì tự bước lên được (cầu thang)
const BODY = 1.8;      // chiều cao người (để biết vật ở tầng trên có chặn mình không)
const GRAVITY = 20;
const JUMP = 5.5;
const WALK = 2.4;
const RUN = 4.2;

// sounds: { onStep, onJump, onLand } là các hàm phát tiếng (không bắt buộc)
export function createPlayer(camera, domElement, { bounds, colliders = [], spawn = { x: 0.3, z: 1.2 }, sounds = {} }) {
  // Có thể đổi sang không gian khác (nhà -> trường học) bằng setWorld
  let world = { bounds, colliders, spawn };
  let yaw = 0, pitch = 0, targetYaw = 0, targetPitch = 0, velY = 0;
  let x = spawn.x, z = spawn.z, feet = 0;
  let enabled = false;
  let touchMode = false;
  let stepTimer = 0;
  let vMoveX = 0, vMoveY = 0, vSprint = false, vJumpQueued = false;
  const keys = {};

  addEventListener('keydown', (e) => {
    if (!enabled) return;
    keys[e.code] = true;
    if (e.code === 'Space') e.preventDefault();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  domElement.addEventListener('click', () => {
    if (!touchMode && enabled && document.pointerLockElement !== domElement) {
      const p = domElement.requestPointerLock();
      if (p && p.catch) p.catch(() => {});
    }
  });
  addEventListener('mousemove', (e) => {
    if (document.pointerLockElement !== domElement) return;
    yaw -= e.movementX * 0.002;
    pitch = Math.max(-1.4, Math.min(1.4, pitch - e.movementY * 0.002));
    targetYaw = yaw;
    targetPitch = pitch;
  });

  // Chân đang thấp hơn mặt trên của vật nào thì không được đi vào vật đó
  // c.step / c.pad (tùy chọn, dùng cho bậc thang): độ cao bước lên được / độ dày vùng chặn quanh vật
  // c.minY (tùy chọn): vật ở tầng trên, bỏ qua khi đầu người còn thấp hơn minY (đang ở tầng dưới)
  const blocked = (px, pz, f) => world.colliders.some((c) =>
    f < c.top - (c.step === undefined ? STEP : c.step) && (c.minY === undefined || f + BODY > c.minY)
    && px > c.minX - (c.pad === undefined ? RADIUS : c.pad) && px < c.maxX + (c.pad === undefined ? RADIUS : c.pad)
    && pz > c.minZ - (c.pad === undefined ? RADIUS : c.pad) && pz < c.maxZ + (c.pad === undefined ? RADIUS : c.pad));

  // Độ cao mặt đứng được tại vị trí (sàn, hoặc mặt giường, bàn...)
  const groundAt = (px, pz, f) => {
    let g = 0;
    for (const c of world.colliders) {
      if (c.top <= f + (c.step === undefined ? STEP : c.step) && px > c.minX - GROUND_MARGIN && px < c.maxX + GROUND_MARGIN && pz > c.minZ - GROUND_MARGIN && pz < c.maxZ + GROUND_MARGIN) {
        g = Math.max(g, c.top);
      }
    }
    return g;
  };

  return {
    setEnabled(value) {
      enabled = value;
      if (!value) {
        for (const k in keys) keys[k] = false;
        vMoveX = 0; vMoveY = 0; vSprint = false; vJumpQueued = false;
        targetYaw = yaw; targetPitch = pitch;
      }
    },
    setTouchMode(v) { touchMode = !!v; },
    setVirtualMove(mx, my) { vMoveX = mx; vMoveY = my; },
    setVirtualSprint(v) { vSprint = !!v; },
    triggerVirtualJump() { if (enabled) vJumpQueued = true; },
    addLookDelta(dx, dy) {
      if (!enabled) return;
      targetYaw -= dx * 0.0048;
      targetPitch = Math.max(-1.4, Math.min(1.4, targetPitch - dy * 0.0048));
    },

    getPosition() { return { x, z, feet }; },

    // Đặt người chơi đứng tại (px, pz), nhìn theo hướng newYaw
    setPose(px, pz, newYaw = 0, newPitch = 0, newFeet = 0) {
      x = px; z = pz; feet = newFeet; velY = 0;
      yaw = newYaw; pitch = newPitch;
      targetYaw = yaw; targetPitch = pitch;
    },

    reset() {
      x = world.spawn.x; z = world.spawn.z; feet = 0;
      yaw = world.spawn.yaw || 0; pitch = 0;
      targetYaw = yaw; targetPitch = 0; velY = 0;
    },

    // Chuyển sang không gian khác: { bounds, colliders, spawn: {x, z, yaw?} } rồi đặt người chơi ở điểm xuất phát
    setWorld(w) {
      world = { bounds: w.bounds, colliders: w.colliders || [], spawn: w.spawn };
      this.reset();
    },

    update(dt) {
      if (enabled) {
        const lookBlend = 1 - Math.exp(-42 * dt);
        if (Math.abs(targetYaw - yaw) > 1e-4) yaw += (targetYaw - yaw) * lookBlend;
        else yaw = targetYaw;
        if (Math.abs(targetPitch - pitch) > 1e-4) pitch += (targetPitch - pitch) * lookBlend;
        else pitch = targetPitch;

        const sprinting = !!(keys.ShiftLeft || keys.ShiftRight || vSprint);
        const speed = (sprinting ? RUN : WALK) * dt;
        const kbFwd = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
        const kbSide = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
        const fwd = Math.max(-1, Math.min(1, kbFwd + vMoveY));
        const side = Math.max(-1, Math.min(1, kbSide + vMoveX));
        const mag = Math.hypot(fwd, side);
        const scale = mag > 1 ? 1 / mag : 1;
        const fMove = fwd * scale, sMove = side * scale;
        const dx = (-Math.sin(yaw) * fMove + Math.cos(yaw) * sMove) * speed;
        const dz = (-Math.cos(yaw) * fMove - Math.sin(yaw) * sMove) * speed;

        // Trọng lực, nhảy, đứng lên mặt giường/bàn
        const ground = groundAt(x, z, feet);
        const onGround = feet <= ground + 0.001;
        if (onGround && (keys.Space || vJumpQueued)) {
          velY = JUMP;
          if (sounds.onJump) sounds.onJump();
        }
        vJumpQueued = false;
        velY -= GRAVITY * dt;
        let nextFeet = feet + velY * dt;
        if (nextFeet <= ground) {
          if (velY < -3 && sounds.onLand) sounds.onLand();
          nextFeet = ground;
          velY = 0;
        }
        const maxFeet = world.bounds.height - 0.1 - EYE; // không cho đầu xuyên trần
        if (nextFeet > maxFeet) { nextFeet = maxFeet; velY = Math.min(velY, 0); }
        feet = nextFeet;

        // Di chuyển từng trục để trượt dọc theo đồ đạc và tường
        if (!blocked(x + dx, z, feet)) x += dx;
        if (!blocked(x, z + dz, feet)) z += dz;
        const b = world.bounds;
        x = Math.max(b.minX + RADIUS, Math.min(b.maxX - RADIUS, x));
        z = Math.max(b.minZ + RADIUS, Math.min(b.maxZ - RADIUS, z));

        // Tiếng bước chân khi đang đi trên mặt đứng được
        if ((Math.abs(fMove) > 0.08 || Math.abs(sMove) > 0.08) && onGround && velY === 0) {
          stepTimer += dt;
          if (stepTimer >= (sprinting ? 0.3 : 0.45)) {
            stepTimer = 0;
            if (sounds.onStep) sounds.onStep();
          }
        } else {
          stepTimer = 0.3;
        }

        camera.position.set(x, feet + EYE, z);
        camera.rotation.set(pitch, yaw, 0, 'YXZ');
      }
    }
  };
}
