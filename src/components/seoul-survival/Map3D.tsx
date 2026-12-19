'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import type * as T from 'three';
import { Lang } from '@/types';
import { GAME, PLACE_XY, PlaceId } from '@/lib/seoulSurvival';

// A toy-diorama Seoul for the survival game: low-poly landmarks built from primitives (no model files),
// stop pins, and a chibi traveller who walks from the last stop to the current one.
// three.js is loaded only when this map mounts; without WebGL the caller's fallback is shown.

const ROUTE: PlaceId[] = ['airport', 'hotel', 'palace', 'market', 'subway', 'hongdae'];

/** PLACE_XY (360x260 map) to world x/z. */
const world = (p: PlaceId): [number, number] => {
  const [x, y] = PLACE_XY[p];
  // The airport island sits a little closer in 3D than on the flat map, so the whole diorama fits a phone.
  return [p === 'airport' ? -5 : (x - 190) / 22, (y - 140) / 22];
};

const C = {
  land: 0xbfe59a,
  landSide: 0x9cc877,
  sea: 0x8fd3f0,
  river: 0x6ec3ea,
  road: 0xf2e6c9,
  dash: 0xffc93c,
  roof: 0x3f4a5c,
  wall: 0xf4e3c3,
  pillar: 0xc0392b,
  tree: 0x5fb35f,
  cherry: 0xf8b4cf,
  tower: 0xf7f7f7,
  hill: 0x7cc576,
};

// All visits to the airport, hotel and Hongdae in this itinerary are after 21:00.
export const mapLight = (place: PlaceId) =>
  place === 'palace' ? 'morning' : place === 'market' || place === 'subway' ? 'day' : 'night';

export default function Map3D({ current, visited, lang, fallback }: { current: PlaceId; visited: PlaceId[]; lang: Lang; fallback: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const labels = useRef<Record<string, HTMLSpanElement | null>>({});
  const [failed, setFailed] = useState(false);
  const from = visited[visited.length - 1] ?? current;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import('three');
      const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
      if (disposed) return;

      let renderer: T.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        setFailed(true);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.NeutralToneMapping;
      el.prepend(renderer.domElement);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'pan-y';

      const scene = new THREE.Scene();
      const light = mapLight(current);
      const night = light === 'night';
      const morning = light === 'morning';
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      const mat = (color: number, extra: Partial<T.MeshStandardMaterialParameters> = {}) =>
        new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
      const add = (geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, parent: T.Object3D = scene) => {
        const mesh = new THREE.Mesh(geo, m);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
      };
      const rounded = (w: number, d: number, r: number) => {
        const s = new THREE.Shape();
        s.moveTo(-w / 2 + r, -d / 2);
        s.lineTo(w / 2 - r, -d / 2);
        s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
        s.lineTo(w / 2, d / 2 - r);
        s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
        s.lineTo(-w / 2 + r, d / 2);
        s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
        s.lineTo(-w / 2, -d / 2 + r);
        s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
        const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3 });
        g.rotateX(-Math.PI / 2);
        return g;
      };

      // ---- Sea, land, airport island ----
      const sea = add(new THREE.PlaneGeometry(40, 40), mat(night ? 0x44568b : morning ? 0xbadff1 : C.sea, { roughness: 0.4 }), 0, -0.1, 0);
      sea.rotation.x = -Math.PI / 2;
      sea.castShadow = false;
      add(rounded(9.6, 7.6, 1.4), [mat(night ? 0x859bb9 : C.land), mat(night ? 0x445184 : C.landSide)] as unknown as T.Material, 1.2, -0.5, 0.1);
      const [ax, az] = world('airport');
      add(rounded(2.6, 2.4, 0.9), [mat(night ? 0x859bb9 : C.land), mat(night ? 0x445184 : C.landSide)] as unknown as T.Material, ax, -0.5, az);
      const top = 0.12; // land surface height

      // Bridge from the island to the city
      add(new THREE.BoxGeometry(1.6, 0.12, 0.45), mat(0xd9d9d9), ax + 1.9, top + 0.05, az);

      // ---- Han river across the south of the city ----
      const riverCurve = new THREE.CatmullRomCurve3(
        [[-3.6, 3.2], [-1.2, 2.9], [0.8, 3.4], [3.2, 3.0], [5.9, 3.3]].map(([x, z]) => new THREE.Vector3(x, top + 0.02, z)),
      );
      const river = add(new THREE.TubeGeometry(riverCurve, 60, 0.42, 8, false), mat(C.river, { roughness: 0.3 }), 0, 0, 0);
      river.scale.y = 0.06;
      river.castShadow = false;

      // ---- Day route: a path of yellow dashes through every stop ----
      const pathCurve = new THREE.CatmullRomCurve3(ROUTE.map((p) => { const [x, z] = world(p); return new THREE.Vector3(x, top + 0.03, z); }));
      const dashes = 70;
      const dashMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.03, 0.07), mat(C.dash), dashes);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < dashes; i++) {
        const t = i / (dashes - 1);
        dummy.position.copy(pathCurve.getPoint(t));
        dummy.lookAt(pathCurve.getPoint(Math.min(1, t + 0.01)));
        dummy.rotateY(Math.PI / 2);
        dummy.updateMatrix();
        dashMesh.setMatrixAt(i, dummy.matrix);
      }
      scene.add(dashMesh);

      // ---- Landmarks ----
      const hipRoof = (w: number, d: number, h: number) => {
        const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1);
        g.rotateY(Math.PI / 4);
        g.scale(w, h, d);
        return g;
      };
      // Airport: terminal, tower, plane
      const [axp, azp] = [ax - 0.3, az - 0.2];
      if (night) {
        const bulb = new THREE.SphereGeometry(0.052, 6, 4);
        const warm = mat(0xffcd66, { emissive: 0xffb031, emissiveIntensity: 2 });
        for (let i = -4; i <= 4; i++) {
          add(bulb, warm, ax + i * 0.23, top + 0.05, az + 0.88);
        }
      }
      const terminal = add(new THREE.CylinderGeometry(0.55, 0.55, 1.5, 16, 1, false, 0, Math.PI), mat(0xcfe8f7, { roughness: 0.3 }), axp, top, azp);
      terminal.rotation.z = Math.PI / 2;
      terminal.rotation.y = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.1, 0.12, 0.9, 8), mat(0xffffff), axp + 0.9, top + 0.45, azp - 0.4);
      add(new THREE.CylinderGeometry(0.2, 0.15, 0.18, 8), mat(0x86c5e8), axp + 0.9, top + 0.95, azp - 0.4);
      // Local +X points down the runway. Only the opening airport view gets an approach.
      const runwayZ = az + 0.68;
      add(new THREE.BoxGeometry(2.15, 0.025, 0.4), mat(0x364665), ax, top + 0.014, runwayZ);
      const plane = new THREE.Group();
      const white = mat(0xffffff, { emissive: 0xcdeaff, emissiveIntensity: night ? 0.72 : 0.12 });
      const blue = mat(0x2460dc, { emissive: 0x155acb, emissiveIntensity: 0.65 });
      add(new THREE.CapsuleGeometry(0.105, 0.94, 4, 10), white, 0, 0, 0, plane).rotation.z = Math.PI / 2;
      add(new THREE.BoxGeometry(0.17, 0.28, 0.04), blue, -0.48, 0.13, 0, plane).rotation.z = 0.32;
      add(new THREE.BoxGeometry(0.15, 0.04, 0.52), blue, -0.46, 0.04, 0, plane);
      add(new THREE.BoxGeometry(0.1, 0.065, 0.15), mat(0x173967), 0.44, 0.065, 0, plane);
      for (const side of [-1, 1]) {
        const wing = add(new THREE.BoxGeometry(0.21, 0.05, 0.72), white, -0.06, 0, side * 0.35, plane);
        wing.rotation.y = -side * 0.34;
        const colour = side < 0 ? 0xff1638 : 0x00ff87;
        const wingLight = add(
          new THREE.SphereGeometry(0.059, 8, 6),
          mat(colour, { emissive: colour, emissiveIntensity: 2 }),
          -0.18, 0.02, side * 0.69, plane,
        );
        wingLight.castShadow = false;
      }
      scene.add(plane);
      const planeShadow = new THREE.Mesh(
        new THREE.CircleGeometry(1, 20),
        new THREE.MeshBasicMaterial({ color: 0x06142a, transparent: true, depthWrite: false }),
      );
      planeShadow.rotation.x = -Math.PI / 2;
      scene.add(planeShadow);

      const approachSeconds = 2;
      const rolloutSeconds = 1;
      const landingDuration = approachSeconds + rolloutSeconds;
      let landed = false;
      let airportLabelLift = 0;
      const updateLanding = (elapsed: number) => {
        const flight = reduced.matches ? landingDuration : Math.min(elapsed, landingDuration);
        const approach = Math.min(1, flight / approachSeconds);
        const descent = 1 - approach;
        const roll = Math.max(0, flight - approachSeconds) / rolloutSeconds;
        const height = 4.25 * descent ** 1.35;
        // Hold left of the traveller until the aircraft clears the yellow cap.
        const travel = 0.6 * approach ** 3 + 0.9 * roll * (1 - roll / 2);
        plane.position.set(ax - 1.04 + travel, top + 0.14 + height, runwayZ);
        plane.rotation.z = 0.13 * (1 - roll) - 0.27 * descent;
        plane.rotation.x = 0.35 * descent;
        planeShadow.position.set(plane.position.x, top + 0.032, runwayZ);
        planeShadow.scale.set(0.55 + 0.15 * descent, 0.18 + 0.12 * descent, 1);
        planeShadow.material.opacity = 0.46 - 0.35 * descent;
        airportLabelLift = Math.round(54 * (1 - roll));
        landed = flight >= landingDuration;
      };
      updateLanding(current === 'airport' ? 0 : landingDuration);

      // Palace: platform, two halls with hip roofs, red pillars, a wall around it
      const [px, pz] = world('palace');
      const palace = new THREE.Group();
      palace.position.set(px, top, pz);
      scene.add(palace);
      add(new THREE.BoxGeometry(2.2, 0.12, 1.5), mat(0xe9dcc0), 0, 0.06, 0, palace);
      add(new THREE.BoxGeometry(1.1, 0.35, 0.6), mat(C.wall), 0, 0.3, -0.2, palace);
      add(hipRoof(1.6, 1.0, 0.45), mat(C.roof), 0, 0.68, -0.2, palace);
      for (const dx of [-0.45, -0.15, 0.15, 0.45]) add(new THREE.CylinderGeometry(0.035, 0.035, 0.35, 6), mat(C.pillar), dx, 0.3, 0.12, palace);
      add(new THREE.BoxGeometry(0.6, 0.25, 0.3), mat(C.wall), 0, 0.25, 0.6, palace);
      add(hipRoof(0.9, 0.5, 0.3), mat(C.roof), 0, 0.52, 0.6, palace);
      for (const [wx, wz, ww, wd] of [[0, -0.74, 2.2, 0.06], [-1.08, 0, 0.06, 1.5], [1.08, 0, 0.06, 1.5]] as const)
        add(new THREE.BoxGeometry(ww, 0.22, wd), mat(0xb8a98a), wx, 0.17, wz, palace);

      // Market: a row of stalls with striped awnings
      const [mx, mz] = world('market');
      const awnings = [0xff7aa2, 0x6ec3ea, 0xffc93c, 0x7cd992];
      awnings.forEach((color, i) => {
        const x = mx - 0.75 + i * 0.5;
        add(new THREE.BoxGeometry(0.42, 0.3, 0.4), mat(0xfff4e0), x, top + 0.15, mz);
        const aw = add(new THREE.BoxGeometry(0.48, 0.04, 0.3), mat(color), x, top + 0.36, mz + 0.28);
        aw.rotation.x = 0.35;
      });
      for (let i = 0; i < 6; i++) {
        const lamp = add(new THREE.SphereGeometry(0.05, 8, 6), mat(0xff8a3d, { emissive: 0xff7a1a, emissiveIntensity: 1.2 }), mx - 0.8 + i * 0.32, top + 0.55, mz + 0.45);
        lamp.castShadow = false;
      }

      // Hotel (Myeongdong): a tall blue tower with window stripes
      const [hx, hz] = world('hotel');
      add(new THREE.BoxGeometry(0.6, 1.4, 0.6), mat(0x8ec5ff), hx + 0.1, top + 0.7, hz - 0.35);
      for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.62, 0.05, 0.62), mat(0xffffff), hx + 0.1, top + 0.25 + i * 0.25, hz - 0.35);
      add(new THREE.BoxGeometry(0.45, 0.8, 0.45), mat(0xffd1dc), hx + 0.75, top + 0.4, hz - 0.1);

      // Namsan with N Seoul Tower
      const [nx, nz] = [hx - 0.7, hz + 1.3];
      const hill = add(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.hill), nx, top - 0.05, nz);
      hill.scale.set(0.95, 0.55, 0.75);
      add(new THREE.CylinderGeometry(0.05, 0.09, 1.1, 8), mat(C.tower), nx, top + 1.0, nz);
      add(new THREE.CylinderGeometry(0.2, 0.16, 0.16, 12), mat(C.tower), nx, top + 1.45, nz);
      add(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 4), mat(0xff5a5a), nx, top + 1.75, nz);

      // Subway entrance: a glass canopy over stairs, green pillar sign
      const [sx, sz] = world('subway');
      add(new THREE.BoxGeometry(0.7, 0.06, 0.5), mat(0x2e3a4b), sx, top + 0.02, sz);
      const canopy = add(new THREE.BoxGeometry(0.8, 0.04, 0.6), mat(0xbfe3ff, { transparent: true, opacity: 0.7 }), sx, top + 0.42, sz);
      canopy.rotation.x = -0.25;
      add(new THREE.BoxGeometry(0.08, 0.6, 0.08), mat(0x22c55e), sx + 0.5, top + 0.3, sz - 0.2);

      // Hongdae: colourful low buildings with glowing neon strips
      const [gx, gz] = world('hongdae');
      const shops: [number, number, number, number][] = [
        [-0.6, -0.4, 0.7, 0xb39dff],
        [0, -0.5, 0.95, 0x9fb7ff],
        [0.6, -0.4, 0.6, 0xffa7d1],
        [-0.3, 0.35, 0.5, 0xffc6a5],
      ];
      const neon = [0xff4fd8, 0x38f2ff, 0xfff15a, 0x7cff7a];
      shops.forEach(([dx, dz, h, color], i) => {
        add(new THREE.BoxGeometry(0.5, h, 0.5), mat(color), gx + dx, top + h / 2, gz + dz);
        const strip = add(new THREE.BoxGeometry(0.52, 0.06, 0.52), mat(neon[i], { emissive: neon[i], emissiveIntensity: 1.5 }), gx + dx, top + h - 0.12, gz + dz);
        strip.castShadow = false;
      });

      // ---- Trees: instanced green and cherry-blossom pompoms, kept off the stops ----
      const spots = ROUTE.map(world);
      const rand = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
      const treeAt: [number, number, boolean][] = [];
      for (let tries = 0; treeAt.length < 46 && tries < 1000; tries++) {
        const x = -3.0 + rand() * 8.4;
        const z = -3.0 + rand() * 5.6;
        if (spots.some(([sx2, sz2]) => Math.hypot(x - sx2, z - sz2) < 1.15)) continue;
        if (Math.hypot(x - nx, z - nz) < 0.8 && rand() < 0.5) continue;
        treeAt.push([x, z, rand() < 0.35]);
      }
      const crown = new THREE.SphereGeometry(0.18, 8, 6);
      for (const cherry of [false, true]) {
        const list = treeAt.filter((t) => t[2] === cherry);
        const inst = new THREE.InstancedMesh(crown, mat(cherry ? C.cherry : C.tree), list.length);
        list.forEach(([x, z], i) => {
          dummy.position.set(x, top + 0.25, z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(0.8 + rand() * 0.5);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        });
        inst.castShadow = true;
        scene.add(inst);
      }

      // ---- Stop pins ----
      const pins: Partial<Record<PlaceId, T.Group>> = {};
      for (const p of ROUTE) {
        const [x, z] = world(p);
        const active = p === current;
        const done = visited.includes(p);
        const color = active ? 0xf43f5e : done ? 0x8b5cf6 : 0xffffff;
        const pin = new THREE.Group();
        add(new THREE.SphereGeometry(active ? 0.17 : 0.12, 16, 12), mat(color, { roughness: 0.4 }), 0, 0.22, 0, pin);
        const tip = add(new THREE.ConeGeometry(active ? 0.1 : 0.07, 0.22, 12), mat(color, { roughness: 0.4 }), 0, 0.06, 0, pin);
        tip.rotation.x = Math.PI;
        pin.position.set(x, top + (p === 'palace' || p === 'hongdae' ? 1.05 : 0.95), z);
        scene.add(pin);
        pins[p] = pin;
      }

      // ---- Chibi traveller, dressed like the scene art: yellow cap, pastel hoodie, jeans, yellow backpack ----
      const hero = new THREE.Group();
      add(new THREE.CylinderGeometry(0.09, 0.1, 0.14, 12), mat(0x6f8fd6), 0, 0.07, 0, hero);
      add(new THREE.CapsuleGeometry(0.11, 0.1, 4, 10), mat(0xf7b5d6), 0, 0.22, 0, hero);
      add(new THREE.TorusGeometry(0.105, 0.025, 6, 16), mat(0xa7e3c3), 0, 0.2, 0, hero).rotation.x = Math.PI / 2;
      add(new THREE.SphereGeometry(0.165, 16, 12), mat(0x6b4423), 0, 0.47, -0.03, hero);
      add(new THREE.SphereGeometry(0.15, 16, 12), mat(0xffe0c8), 0, 0.46, 0.02, hero);
      for (const ex of [-0.05, 0.05]) add(new THREE.SphereGeometry(0.022, 8, 6), mat(0x2b2b2b), ex, 0.47, 0.16, hero);
      add(new THREE.SphereGeometry(0.16, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xffd23f), 0, 0.52, 0, hero);
      add(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), mat(0xffd23f), 0, 0.53, 0.12, hero);
      add(new THREE.BoxGeometry(0.2, 0.22, 0.11), mat(0xffc21a), 0, 0.25, -0.14, hero);
      add(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 10), mat(0xe8b04a), 0, 0.39, -0.15, hero).rotation.z = Math.PI / 2;
      const [fx, fz] = world(from);
      const [tx, tz] = world(current);
      hero.scale.setScalar(2);
      hero.position.set(fx, top, fz);
      hero.rotation.y = from === current ? 0.35 : Math.atan2(tx - fx, tz - fz);
      if (night) {
        hero.traverse((part) => {
          if (part instanceof THREE.Mesh) {
            part.material.emissive.copy(part.material.color);
            part.material.emissiveIntensity = 0.45;
          }
        });
      }
      scene.add(hero);

      // ---- Lights and camera ----
      scene.add(new THREE.HemisphereLight(night ? 0xabcaff : 0xffffff, night ? 0x815db6 : 0xb7d7a8, night ? 1.15 : 1.6));
      const sun = new THREE.DirectionalLight(night ? 0xb3c9ff : morning ? 0xffd594 : 0xffffff, night ? 1.3 : 2.2);
      sun.position.set(morning ? -6 : 5, morning ? 6 : 9, 6);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
      scene.add(sun);

      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
      const target = new THREE.Vector3(-0.75, 0, -0.4);
      camera.position.set(target.x + 1, 10, target.z + 10);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.copy(target);
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.enableDamping = true;
      controls.minPolarAngle = 0.55;
      controls.maxPolarAngle = 1.05;
      controls.minAzimuthAngle = -0.35;
      controls.maxAzimuthAngle = 0.75;

      const resize = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        renderer.setSize(w, h);
        const view = 8.2;
        const aspect = w / h;
        Object.assign(camera, { left: -view * aspect / 2, right: (view * aspect) / 2, top: view / 2, bottom: -view / 2 });
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      // ---- Loop: walk, bob, pins, labels ----
      const timer = new THREE.Timer();
      timer.connect(document);
      const walkSec = from === current ? 0 : 1.6;
      const v = new THREE.Vector3();
      // Place the destination first so longer translations move around it.
      const order = [current, ...ROUTE.filter((place) => place !== current)];
      const placed: { x: number; y: number; half: number }[] = [];
      renderer.setAnimationLoop(() => {
        timer.update();
        const t = reduced.matches ? 0 : timer.getElapsed();
        if (!landed) updateLanding(t);
        const k = walkSec && !reduced.matches ? Math.min(1, t / walkSec) : 1;
        const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        hero.position.x = fx + (tx - fx) * e;
        hero.position.z = fz + (tz - fz) * e;
        hero.position.y = top + (k < 1 ? Math.abs(Math.sin(t * 14)) * 0.08 : Math.abs(Math.sin(t * 3)) * 0.03);
        placed.length = 0;
        for (const p of order) {
          const pin = pins[p]!;
          pin.position.y = top + 0.95 + (p === current ? Math.sin(t * 3) * 0.1 : 0);
          pin.visible = p !== current || k < 0.85;
          const label = labels.current[p];
          if (label) {
            v.set(pin.position.x, top + (p === current ? 2 : 1.3), pin.position.z).project(camera);
            // Keep labels inside the frame near the edges.
            const half = label.offsetWidth / 2 + 4;
            const lx = Math.min(Math.max(((v.x + 1) / 2) * el.clientWidth, half), el.clientWidth - half);
            const gap = label.offsetHeight + 3;
            let ly = Math.max(gap, Math.round(((1 - v.y) / 2) * el.clientHeight));
            // Keep the HTML name above the approach, including the longer English label.
            if (p === 'airport') ly = Math.max(gap, ly - airportLabelLift);
            const overlaps = () => placed.some((r) => Math.abs(r.x - lx) < r.half + half && Math.abs(r.y - ly) < gap);
            while (ly >= 2 * gap && overlaps()) ly -= gap;
            while (overlaps()) ly += gap;
            placed.push({ x: lx, y: ly, half });
            label.style.transform = `translate(-50%, -100%) translate(${lx}px, ${ly}px)`;
          }
        }
        controls.update();
        renderer.render(scene, camera);
      });

      cleanup = () => {
        renderer.setAnimationLoop(null);
        ro.disconnect();
        controls.dispose();
        timer.dispose();
        scene.traverse((o) => {
          const m = o as T.Mesh;
          if (m.geometry) m.geometry.dispose();
          const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
          mats.forEach((x) => x.dispose());
        });
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
    })().catch(() => setFailed(true));

    return () => {
      disposed = true;
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, from, visited.join(',')]);

  if (failed) return <>{fallback}</>;

  return (
    <div
      ref={box}
      className="relative w-full aspect-[16/11] rounded-3xl overflow-hidden border border-sky-100 dark:border-gray-800 bg-gradient-to-b from-sky-200 to-sky-100 dark:from-sky-900 dark:to-sky-950"
    >
      {ROUTE.map((p) => (
        <span
          key={p}
          ref={(n) => {
            labels.current[p] = n;
          }}
          className={`absolute left-0 top-0 whitespace-nowrap px-1.5 py-0.5 rounded-full text-[10px] font-extrabold shadow pointer-events-none ${
            p === current ? 'bg-rose-500 text-white' : 'bg-white/90 text-gray-800'
          }`}
        >
          {GAME.places[p][lang]}
        </span>
      ))}
    </div>
  );
}
