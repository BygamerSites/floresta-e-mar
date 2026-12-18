/* Sistemas extras: ambiência, headshots e chefe final de Floresta e Mar. */
(() => {
  'use strict';

  const AMBIENCE_FILE = 'universfield-dark-horror-soundscape-345814.mp3';
  const BOSS_SCREAM_FILE = 'jusatti890-scream-horror-sfx-490899.mp3';
  const ambience = new Audio(new URL(AMBIENCE_FILE, document.baseURI).href);
  ambience.loop = true;
  ambience.preload = 'auto';
  ambience.volume = 0.38;
  const bossScream = new Audio(new URL(BOSS_SCREAM_FILE, document.baseURI).href);
  bossScream.preload = 'auto';
  bossScream.volume = 0.82;

  function play(a, restart = false) {
    try {
      if (restart) {
        a.pause();
        a.currentTime = 0;
      }
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    } catch (_) {}
  }
  play(ambience);
  document.addEventListener('pointerdown', () => play(ambience), { passive: true });
  document.addEventListener('keydown', e => {
    if (e.code === 'KeyM' && !e.repeat) {
      ambience.muted = !ambience.muted;
      bossScream.muted = ambience.muted;
    }
    if (!e.repeat) play(ambience);
  });

  const style = document.createElement('style');
  style.textContent = `
    #bossHud{position:fixed;z-index:60;left:50%;top:14px;transform:translateX(-50%);width:min(720px,86vw);display:none;pointer-events:none;text-align:center;color:#f4eeee;font:700 13px/1.2 system-ui,sans-serif;text-shadow:0 2px 5px #000}
    #bossHud .bossName{letter-spacing:.22em;color:#ff5967;margin:0 0 6px;font-size:clamp(12px,2.2vw,17px)}
    #bossHud .bossTrack{height:22px;border:2px solid #ff4252;border-radius:12px;background:rgba(13,0,3,.86);box-shadow:0 0 9px #ff001c,0 0 24px #9d0018;overflow:hidden}
    #bossHud .bossFill{height:100%;width:100%;background:linear-gradient(90deg,#65000c,#f20a20 55%,#ff7580);box-shadow:0 0 14px #ff002a;transition:width .12s linear}
    #bossHud .bossHp{font-size:11px;letter-spacing:.12em;margin-top:4px;color:#ffd7da}
    #bossQte{position:fixed;z-index:61;left:50%;bottom:17%;transform:translateX(-50%);display:none;max-width:90vw;padding:12px 20px;border:2px solid #ff3648;border-radius:9px;background:rgba(27,0,4,.92);color:#fff;text-align:center;font:800 clamp(16px,3vw,25px)/1.25 system-ui,sans-serif;text-shadow:0 0 10px #ff001c;box-shadow:0 0 22px #f00028;pointer-events:none}
  `;
  document.head.appendChild(style);
  const hud = document.createElement('div');
  hud.id = 'bossHud';
  hud.innerHTML = '<div class="bossName">A MASSA DE CARNE</div><div class="bossTrack"><div class="bossFill"></div></div><div class="bossHp"></div>';
  document.body.appendChild(hud);
  const fill = hud.querySelector('.bossFill');
  const hpText = hud.querySelector('.bossHp');
  const qte = document.createElement('div');
  qte.id = 'bossQte';
  document.body.appendChild(qte);

  const state = {
    boss: null,
    active: false,
    hp: 0,
    maxHp: 720,
    attackIn: 5,
    minionIn: 10,
    rocks: [],
    trap: null,
    grab: null,
    headFX: [],
    defeated: false,
    ended: false,
    elapsed: 0
  };
  window.__bossActive = false;

  const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const playerXZ = () => ({ x: typeof px === 'number' ? px : (P?.[0]?.px || 0), z: typeof pz === 'number' ? pz : (P?.[0]?.pz || 0) });
  const ground = (x, z) => typeof chao === 'function' ? chao(x, z) : 0;
  const distance2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

  function glowTexture(color = '255,0,28') {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 3, 64, 64, 64);
    g.addColorStop(0, `rgba(${color},.78)`);
    g.addColorStop(.25, `rgba(${color},.46)`);
    g.addColorStop(.62, `rgba(${color},.12)`);
    g.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace || t.colorSpace;
    return t;
  }
  const redGlow = glowTexture('255,0,24');
  const soulGlow = glowTexture('190,235,255');

  function showHud() {
    hud.style.display = 'block';
    hud.setAttribute('aria-label', 'Barra de vida do chefão');
    updateHud();
  }
  function updateHud() {
    fill.style.width = `${Math.max(0, Math.min(100, state.hp / state.maxHp * 100))}%`;
    hpText.textContent = `${Math.ceil(Math.max(0, state.hp))} / ${state.maxHp}`;
  }
  function sayText(text, seconds = 2.5) {
    if (typeof say === 'function') say(text, seconds);
  }

  function bossMaterials(root) {
    root.traverse(o => {
      if (!o.isMesh || !o.material) return;
      const tint = m => {
        const copy = m.clone();
        if (copy.color) {
          copy.color.multiplyScalar(.74);
          copy.color.lerp(new THREE.Color(0xc91624), .19);
        }
        if (copy.emissive) copy.emissive.set(0x56000a);
        copy.needsUpdate = true;
        return copy;
      };
      o.material = Array.isArray(o.material) ? o.material.map(tint) : tint(o.material);
    });
  }

  function fallbackFlesh(root) {
    const material = new THREE.MeshLambertMaterial({ color: 0x71121c, emissive: 0x46000a });
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), material);
      const a = i * 2.399;
      m.scale.set(.9 + (i % 3) * .18, .85 + (i % 2) * .2, .8 + (i % 4) * .08);
      m.position.set(Math.cos(a) * (i % 3) * .66, .55 + Math.floor(i / 3) * .93, Math.sin(a) * (i % 3) * .56);
      root.add(m);
    }
  }

  function addAura(root) {
    const glowMat = new THREE.SpriteMaterial({ map: redGlow, color: 0xff142b, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending });
    [[0, .9, 8, 7], [0, 2.4, 9, 8], [0, 3.8, 7, 7]].forEach(([x, y, w, h]) => {
      const s = new THREE.Sprite(glowMat.clone());
      s.position.set(x, y, 0);
      s.scale.set(w, h, 1);
      s.frustumCulled = false;
      s.renderOrder = 2;
      root.add(s);
    });
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 18, 14),
      new THREE.MeshBasicMaterial({ color: 0xff0022, wireframe: true, transparent: true, opacity: .32, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    shell.position.y = 2.1;
    shell.scale.set(1.2, 1.18, .96);
    shell.renderOrder = 3;
    root.add(shell);
    const light = new THREE.PointLight(0xff001e, 5, 18, 2);
    light.position.set(0, 2.2, 0);
    root.add(light);
  }

  function clearAttackObjects() {
    for (const r of state.rocks) scene.remove(r.mesh);
    state.rocks.length = 0;
    if (state.trap) {
      scene.remove(state.trap.group);
      state.trap = null;
    }
    state.grab = null;
    qte.style.display = 'none';
  }

  function startBoss() {
    if (state.active || state.defeated) return;
    state.active = true;
    state.ended = false;
    state.hp = state.maxHp;
    state.attackIn = 5;
    state.minionIn = 9;
    state.elapsed = 0;
    window.__bossActive = true;
    const fwd = camera.getWorldDirection(vec());
    fwd.y = 0;
    if (fwd.lengthSq() < .01) fwd.set(-Math.sin(yaw || 0), 0, -Math.cos(yaw || 0));
    fwd.normalize();
    const p = playerXZ();
    const bx = Math.max(-31, Math.min(41, p.x + fwd.x * 16));
    const bz = Math.max(-31, Math.min(31, p.z + fwd.z * 16));
    const root = new THREE.Group();
    const poses = [
      [0, 0, 0, 0, 1], [-1.16, .05, .2, -.55, 1], [1.15, .08, .1, .56, 1],
      [0, .95, .2, 3.12, 1], [-.86, 1.16, -.46, -.7, .92], [.85, 1.22, -.42, .72, .92],
      [0, 2.07, .12, .15, .84], [0, .08, 1.05, 3.14, .95]
    ];
    let added = 0;
    if (typeof MD !== 'undefined' && MD.zom && typeof fit === 'function') {
      for (const [x, y, z, rot, scale] of poses) {
        const body = fit('zom', 0, 1.75);
        if (!body.children.length) continue;
        bossMaterials(body);
        body.position.set(x, y, z);
        body.rotation.y = rot;
        body.scale.multiplyScalar(scale);
        root.add(body);
        added++;
      }
    }
    if (!added) fallbackFlesh(root);
    addAura(root);
    root.position.set(bx, ground(bx, bz), bz);
    scene.add(root);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 4.55, 56),
      new THREE.MeshBasicMaterial({ color: 0xff1028, transparent: true, opacity: .8, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(bx, ground(bx, bz) + .035, bz);
    ring.renderOrder = 3;
    scene.add(ring);
    state.boss = { root, ring, x: bx, z: bz, radius: 4.65, hitFlash: 0, dying: 0 };
    showHud();
    play(bossScream, true);
    sayText('O CHEFÃO SURGIU! Elimine a massa de carne!', 5);
  }
  window.__startBoss = startBoss;

  function spawnMinion() {
    if (!state.boss || typeof zumbi !== 'function') return;
    const alive = Z.filter(z => z.bossMinion && z.hp > 0).length;
    if (alive >= 3) return;
    const a = Math.random() * Math.PI * 2;
    const r = 5.8 + Math.random() * 1.5;
    const x = state.boss.x + Math.cos(a) * r;
    const z = state.boss.z + Math.sin(a) * r;
    const count = Z.length;
    zumbi();
    const minion = Z[count] || Z[Z.length - 1];
    if (!minion) return;
    minion.bossMinion = true;
    minion.hp = 5;
    minion.sai = 0;
    minion.o.position.set(x, ground(x, z), z);
    if (minion.terra) minion.terra.position.copy(minion.o.position);
    if (minion.voice) minion.voice.volume = .18;
  }

  function launchRocks() {
    if (!state.boss) return;
    sayText('PEDRAS! Mova-se para escapar!', 2.1);
    const p = playerXZ();
    for (let i = -1; i <= 1; i++) {
      const mesh = new THREE.Mesh(
        new THREE.DodecahedronGeometry(.42 + Math.random() * .18, 0),
        new THREE.MeshLambertMaterial({ color: 0x332c2d, emissive: 0x27070a })
      );
      const start = vec(state.boss.x + i * .8, ground(state.boss.x, state.boss.z) + 3.35, state.boss.z + .2);
      const target = vec(p.x + i * 1.35, ground(p.x, p.z) + .8, p.z);
      const flight = Math.max(.7, Math.hypot(target.x - start.x, target.z - start.z) / 9.5);
      const v = target.sub(start).multiplyScalar(1 / flight);
      v.y = (ground(p.x, p.z) + .8 - start.y + .5 * 10 * flight * flight) / flight;
      mesh.position.copy(start);
      scene.add(mesh);
      state.rocks.push({ mesh, v, age: 0, ttl: flight + .8 });
    }
  }

  function castSouls() {
    if (state.trap || !state.boss) return;
    const p = playerXZ();
    const x = p.x, z = p.z, y = ground(x, z) + .04, radius = 3.8;
    const group = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.CircleGeometry(radius, 40), new THREE.MeshBasicMaterial({ color: 0x300922, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = .01;
    group.add(floor);
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius - .13, radius, 56), new THREE.MeshBasicMaterial({ color: 0x9a26c8, transparent: true, opacity: .95, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = .035;
    group.add(ring);
    const souls = [];
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soulGlow, color: 0xc9edff, transparent: true, opacity: .72, depthWrite: false, blending: THREE.AdditiveBlending }));
      s.position.set(Math.cos(a) * (1.1 + (i % 3) * .35), .1, Math.sin(a) * (1.1 + (i % 3) * .35));
      s.scale.set(.8, 1.15, 1);
      group.add(s);
      souls.push({ sprite: s, phase: i * .48 });
    }
    group.position.set(x, y, z);
    scene.add(group);
    state.trap = { group, ring, floor, souls, x, z, radius, age: 0, life: 6.2, activeAfter: 1.05, drain: 0 };
    sayText('ALMAS DO CHÃO! Saia do círculo!', 3);
  }

  function beginGrab() {
    if (state.grab || !state.boss) return;
    const p = playerXZ();
    if (distance2(p.x, p.z, state.boss.x, state.boss.z) > 7.2) return;
    state.grab = { time: 2.55, presses: 0 };
    qte.style.display = 'block';
    qte.textContent = 'O CHEFÃO TE AGARROU — APERTE V RAPIDAMENTE! 0 / 9';
    sayText('APERTE V RAPIDAMENTE PARA ESCAPAR!', 2.6);
    if (bossScream.paused || bossScream.ended) play(bossScream, true);
  }

  function damageBoss(amount) {
    if (!state.active || !state.boss || state.boss.dying) return;
    state.hp = Math.max(0, state.hp - amount);
    state.boss.hitFlash = .12;
    updateHud();
  }
  function testBossShot() {
    if (!state.active || !state.boss || !camera) return false;
    camera.updateMatrixWorld(true);
    const origin = camera.position.clone();
    const dir = camera.getWorldDirection(vec());
    const center = vec(state.boss.x, ground(state.boss.x, state.boss.z) + 2.15, state.boss.z);
    const delta = center.sub(origin);
    const t = delta.dot(dir);
    if (t <= 0 || t > 65) return false;
    const miss = delta.addScaledVector(dir, -t).length();
    if (miss > state.boss.radius + t * .006) return false;
    damageBoss(S[cur]?.w ? 24 : 14);
    return true;
  }

  function makeHeadFX(zombie, position, direction) {
    if (!zombie || zombie.headFX || !position) return;
    if (zombie.toco) {
      scene.remove(zombie.toco);
      zombie.toco = null;
    }
    const group = new THREE.Group();
    const skin = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshLambertMaterial({ color: 0xb79787, emissive: 0x160305 }));
    skin.scale.set(.83, 1.12, .84);
    group.add(skin);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(.145, 9, 6), new THREE.MeshLambertMaterial({ color: 0x171316 }));
    hair.scale.set(.91, .48, .93);
    hair.position.y = .105;
    group.add(hair);
    for (const x of [-.055, .055]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(.022, 6, 5), new THREE.MeshBasicMaterial({ color: 0x9b0018 }));
      eye.position.set(x, .025, -.128);
      group.add(eye);
    }
    const blood = new THREE.Mesh(new THREE.SphereGeometry(.11, 7, 5), new THREE.MeshBasicMaterial({ color: 0x940014 }));
    blood.scale.set(.9, .34, .86);
    blood.position.y = -.13;
    group.add(blood);
    group.position.copy(position);
    scene.add(group);
    const dir = direction ? direction.clone() : vec(0, 0, -1);
    dir.y = .12;
    dir.normalize();
    const fx = { group, v: dir.multiplyScalar(2.2).add(vec((Math.random() - .5) * 1.8, 4.2, (Math.random() - .5) * 1.8)), age: 0, zombie };
    zombie.headFX = fx;
    state.headFX.push(fx);
    if (typeof sangue === 'function') sangue(position, 12, 1.1);
  }

  function headCandidate() {
    if (!camera || !Array.isArray(Z)) return null;
    camera.updateMatrixWorld(true);
    const origin = camera.position.clone();
    const dir = camera.getWorldDirection(vec());
    let best = null;
    for (const zombie of Z) {
      const head = zombie.B && zombie.B.Head;
      if (!head || zombie.sem || zombie.hp <= 0) continue;
      const p = head.getWorldPosition(vec());
      const d = p.clone().sub(origin);
      const t = d.dot(dir);
      if (t <= 0 || t > 32) continue;
      const miss = d.addScaledVector(dir, -t).length();
      if (miss <= .23 + t * .02 && (!best || t < best.t)) best = { zombie, head, position: p, t, direction: dir.clone() };
    }
    return best;
  }

  let bossShotCheckedByAtirou = false;
  if (typeof atirou === 'function') {
    const baseAtirou = atirou;
    atirou = function (...args) {
      const hit = headCandidate();
      const result = baseAtirou.apply(this, args);
      if (hit && !hit.zombie.sem) {
        hit.zombie.sem = true;
        hit.head.scale.setScalar(.001);
        hit.zombie.__headFXPos = hit.position;
        hit.zombie.__headFXDir = hit.direction;
        makeHeadFX(hit.zombie, hit.position, hit.direction);
      }
      bossShotCheckedByAtirou = true;
      testBossShot();
      return result;
    };
  }

  if (typeof shoot === 'function') {
    const baseShoot = shoot;
    shoot = function (...args) {
      const s = S[cur];
      const alt = !!s?.w;
      const ammoBefore = ammo;
      const altAmmoBefore = s?.m;
      const heads = Z.map(z => ({ z, sem: !!z.sem, pos: z.B?.Head ? z.B.Head.getWorldPosition(vec()) : null }));
      bossShotCheckedByAtirou = false;
      const result = baseShoot.apply(this, args);
      const fired = alt ? (s && s.m < altAmmoBefore) : ammo < ammoBefore;
      if (fired) {
        const dir = camera.getWorldDirection(vec());
        for (const h of heads) {
          if (!h.sem && h.z.sem) makeHeadFX(h.z, h.z.__headFXPos || h.pos, h.z.__headFXDir || dir);
          h.z.__headFXPos = null;
          h.z.__headFXDir = null;
        }
        if (!bossShotCheckedByAtirou) testBossShot();
        bossShotCheckedByAtirou = false;
      }
      return result;
    };
  }

  if (typeof coronhada === 'function') {
    const baseCoronhada = coronhada;
    coronhada = function (...args) {
      if (state.grab && state.active) {
        state.grab.presses++;
        qte.textContent = `O CHEFÃO TE AGARROU — APERTE V RAPIDAMENTE! ${Math.min(9, state.grab.presses)} / 9`;
      }
      return baseCoronhada.apply(this, args);
    };
  }

  if (typeof move === 'function') {
    const baseMove = move;
    move = function (dt, c) {
      let controls = c;
      const trap = state.trap;
      if (trap && state.active && distance2(px, pz, trap.x, trap.z) < trap.radius) {
        controls = { ...c, fx: c.fx * .3, sx: c.sx * .3 };
      }
      return baseMove.call(this, dt, controls);
    };
  }

  function updateHeadFX(dt) {
    for (let i = state.headFX.length - 1; i >= 0; i--) {
      const fx = state.headFX[i];
      fx.age += dt;
      fx.v.y -= 9.8 * dt;
      fx.group.position.addScaledVector(fx.v, dt);
      fx.group.rotation.x += dt * 4.2;
      fx.group.rotation.z += dt * 3.1;
      const floorY = ground(fx.group.position.x, fx.group.position.z) + .06;
      if (fx.group.position.y < floorY) {
        fx.group.position.y = floorY;
        fx.v.y = Math.abs(fx.v.y) * .24;
        fx.v.x *= .55;
        fx.v.z *= .55;
      }
      if (fx.age > 2.8) {
        scene.remove(fx.group);
        if (fx.zombie) fx.zombie.headFX = null;
        state.headFX.splice(i, 1);
      }
    }
  }

  function updateRocks(dt) {
    for (let i = state.rocks.length - 1; i >= 0; i--) {
      const r = state.rocks[i];
      r.age += dt;
      r.ttl -= dt;
      r.v.y -= 10 * dt;
      r.mesh.position.addScaledVector(r.v, dt);
      r.mesh.rotation.x += dt * 3.5;
      r.mesh.rotation.z += dt * 2.7;
      const p = playerXZ();
      const playerY = ground(p.x, p.z) + 1.05;
      if (distance2(r.mesh.position.x, r.mesh.position.z, p.x, p.z) < .82 && Math.abs(r.mesh.position.y - playerY) < 1.1) {
        if (typeof dano === 'function') dano(0, 26);
        r.ttl = -1;
        sayText('Uma pedra atingiu você!', 1.5);
      }
      if (r.mesh.position.y <= ground(r.mesh.position.x, r.mesh.position.z) + .12 || r.ttl <= 0) {
        scene.remove(r.mesh);
        state.rocks.splice(i, 1);
      }
    }
  }

  function updateTrap(dt) {
    const trap = state.trap;
    if (!trap) return;
    trap.age += dt;
    trap.life -= dt;
    const pulse = 1 + Math.sin(trap.age * 7) * .055;
    trap.ring.scale.set(pulse, pulse, 1);
    const p = playerXZ();
    const inside = distance2(p.x, p.z, trap.x, trap.z) < trap.radius;
    const active = trap.age >= trap.activeAfter;
    trap.ring.material.color.set(active ? 0xff1632 : 0x9a26c8);
    trap.ring.material.opacity = active ? .94 : .68;
    for (const s of trap.souls) {
      const rise = (trap.age * 1.15 + s.phase) % 2.1;
      s.sprite.position.y = .12 + rise;
      s.sprite.material.opacity = .22 + Math.sin(rise / 2.1 * Math.PI) * .62;
    }
    if (inside && active && fase === 2) {
      if (typeof dano === 'function') dano(0, 8 * dt);
      trap.drain += dt;
      if (trap.drain > 1.5) {
        trap.drain = 0;
        if (typeof sangue === 'function') sangue(vec(p.x, ground(p.x, p.z) + 1, p.z), 3, .45);
      }
    }
    if (trap.life <= 0) {
      scene.remove(trap.group);
      state.trap = null;
    }
  }

  function updateGrab(dt) {
    if (!state.grab) return;
    state.grab.time -= dt;
    if (state.grab.presses >= 9) {
      state.grab = null;
      qte.style.display = 'none';
      sayText('Você escapou das garras do chefão!', 2);
      return;
    }
    qte.textContent = `O CHEFÃO TE AGARROU — APERTE V RAPIDAMENTE! ${Math.min(9, state.grab.presses)} / 9`;
    if (state.grab.time <= 0) {
      state.grab = null;
      qte.style.display = 'none';
      if (typeof S !== 'undefined' && S[0]) S[0].hp = 0;
      if (typeof fim === 'function') fim('O chefão agarrou você e te devorou.');
    }
  }

  function beginAttack() {
    if (!state.boss || state.grab) return;
    const p = playerXZ();
    const close = distance2(p.x, p.z, state.boss.x, state.boss.z) < 7.2;
    const n = Math.random();
    if (close && n < .36) beginGrab();
    else if (n < .55) launchRocks();
    else castSouls();
  }

  function finishBoss() {
    if (!state.boss || state.boss.dying) return;
    state.boss.dying = 1.35;
    state.grab = null;
    qte.style.display = 'none';
    clearAttackObjects();
    sayText('A MASSA DE CARNE ESTÁ MORRENDO!', 1.5);
  }

  function updateBoss(dt) {
    if (!state.boss) return;
    const b = state.boss;
    if (state.hp <= 0 && !b.dying) finishBoss();
    if (b.dying) {
      b.dying -= dt;
      b.root.scale.setScalar(Math.max(.08, b.dying / 1.35));
      b.root.rotation.y += dt * 5;
      if (b.dying <= 0 && !state.ended) {
        state.ended = true;
        state.active = false;
        state.defeated = true;
        window.__bossActive = false;
        scene.remove(b.root);
        scene.remove(b.ring);
        hud.style.display = 'none';
        if (typeof fim === 'function') fim('VITÓRIA! Você derrotou o chefão da floresta.');
      }
      return;
    }
    if (!state.active || fase !== 2) return;
    state.elapsed += dt;
    b.root.position.y = ground(b.x, b.z) + Math.sin(state.elapsed * 2.2) * .08;
    b.root.rotation.y += dt * .055;
    b.ring.position.y = ground(b.x, b.z) + .035;
    if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
    updateRocks(dt);
    updateTrap(dt);
    updateGrab(dt);
    if (state.minionIn > 0) state.minionIn -= dt;
    if (state.minionIn <= 0) {
      spawnMinion();
      state.minionIn = 12 + Math.random() * 3;
    }
    if (state.attackIn > 0) state.attackIn -= dt;
    if (state.attackIn <= 0) {
      beginAttack();
      state.attackIn = 6.5 + Math.random() * 3;
      if (bossScream.paused || bossScream.ended) play(bossScream, true);
    }
    updateHud();
  }

  if (typeof mundo === 'function') {
    const baseMundo = mundo;
    mundo = function (dt) {
      baseMundo.call(this, dt);
      updateHeadFX(dt);
      updateBoss(dt);
    };
  }

  if (typeof begin === 'function') {
    const baseBegin = begin;
    begin = function (...args) {
      window.__bossActive = false;
      state.boss = null;
      state.active = false;
      state.defeated = false;
      state.ended = false;
      state.hp = state.maxHp;
      clearAttackObjects();
      hud.style.display = 'none';
      play(ambience);
      return baseBegin.apply(this, args);
    };
  }

  if (typeof fim === 'function') {
    const baseFim = fim;
    fim = function (...args) {
      qte.style.display = 'none';
      hud.style.display = 'none';
      state.active = false;
      window.__bossActive = false;
      clearAttackObjects();
      bossScream.pause();
      return baseFim.apply(this, args);
    };
  }
})();
