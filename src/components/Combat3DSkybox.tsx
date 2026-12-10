import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CombatSceneId } from '../types';
import { CombatSkyPalette } from './CombatScenery';
import type { LiveCameraSnapshot } from './Battle3DVFX';

interface Combat3DSkyboxProps {
  sceneId: CombatSceneId;
  palette: CombatSkyPalette;
  is3D: boolean;
  liveCameraRef: React.MutableRefObject<LiveCameraSnapshot | null>;
  rotX: number;
  rotZ: number;
  cameraX: number;
  cameraY: number;
  zoom: number;
}

const seededRand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

// Procedural 360-degree equirectangular sky dome texture (1024x512)
function createEquirectSkyTexture(sceneId: CombatSceneId, palette: CombatSkyPalette): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Vertical equirectangular sky -> horizon -> lower ground fill
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, palette.zenith);
    grad.addColorStop(0.28, palette.midSky);
    grad.addColorStop(0.50, palette.horizon);
    grad.addColorStop(0.58, palette.groundFar);
    grad.addColorStop(1.0, palette.groundNear);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const horizonY = h * 0.50;

    // 1. Outdoor daylight skies (grass, desert, rock, coast, town, sky dungeon)
    if (palette.isOutdoorClearSky) {
      // Crisp glowing sun in upper hemisphere
      const sunX = sceneId === 'dungeon_ar' ? w * 0.5 : w * 0.72;
      const sunY = h * 0.22;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 92);
      sunGlow.addColorStop(0, 'rgba(255, 253, 210, 0.96)');
      sunGlow.addColorStop(0.3, 'rgba(254, 240, 138, 0.55)');
      sunGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 92, 0, Math.PI * 2);
      ctx.fill();

      // Fluffy panoramic clouds wrapping seamlessly around 360 degrees
      const cloudAlpha = sceneId === 'desert_sand' ? 0.55 : 0.82;
      ctx.fillStyle = `rgba(255, 255, 255, ${cloudAlpha})`;
      for (let i = 0; i < 16; i++) {
        const cx = (i / 16) * w + seededRand(i + 1) * 32;
        const cy = h * (0.28 + seededRand(i + 40) * 0.15);
        const rx = 34 + seededRand(i + 80) * 44;
        const ry = 11 + seededRand(i + 120) * 14;
        const drawCloudPuff = (px: number) => {
          ctx.beginPath();
          ctx.ellipse(px, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.ellipse(px - rx * 0.45, cy + 4, rx * 0.55, ry * 0.75, 0, 0, Math.PI * 2);
          ctx.ellipse(px + rx * 0.45, cy + 3, rx * 0.58, ry * 0.8, 0, 0, Math.PI * 2);
          ctx.fill();
        };
        drawCloudPuff(cx);
        if (cx + rx > w) drawCloudPuff(cx - w);
        if (cx - rx < 0) drawCloudPuff(cx + w);
      }
    }

    // 2. Biome-specific 360 horizon & overhead atmosphere
    if (sceneId === 'grass_plain') {
      ctx.fillStyle = '#3f7e2d';
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 18);
      for (let x = 0; x <= w; x += 16) {
        const wave = Math.sin((x / w) * Math.PI * 6) * 14 + Math.cos((x / w) * Math.PI * 10) * 7;
        ctx.lineTo(x, horizonY - 8 + wave);
      }
      ctx.lineTo(w, horizonY + 30);
      ctx.closePath();
      ctx.fill();
    } else if (sceneId === 'dense_forest') {
      // Overhead leafy canopy glow & dense silhouetted forest wall
      ctx.fillStyle = 'rgba(190, 242, 100, 0.14)';
      for (let i = 0; i < 10; i++) {
        const bx = (i / 10) * w;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + 42, 0);
        ctx.lineTo(bx + 120, horizonY + 10);
        ctx.lineTo(bx + 35, horizonY + 10);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#064e3b';
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 25);
      for (let x = 0; x <= w; x += 12) {
        const treePeak = (Math.sin((x / w) * Math.PI * 36) * 0.5 + 0.5) * 34 + seededRand(x) * 18;
        ctx.lineTo(x, horizonY - 14 - treePeak);
      }
      ctx.lineTo(w, horizonY + 35);
      ctx.closePath();
      ctx.fill();
    } else if (sceneId === 'desert_sand') {
      // Distant golden dunes & ancient desert pyramid silhouette
      ctx.fillStyle = '#c88226';
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 26);
      for (let x = 0; x <= w; x += 16) {
        const dune = Math.sin((x / w) * Math.PI * 8 + 0.6) * 16 + Math.cos((x / w) * Math.PI * 4) * 9;
        ctx.lineTo(x, horizonY - 6 + dune);
      }
      ctx.lineTo(w, horizonY + 32);
      ctx.closePath();
      ctx.fill();

      // Distant pyramid
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.moveTo(w * 0.22 - 42, horizonY + 6);
      ctx.lineTo(w * 0.22, horizonY - 38);
      ctx.lineTo(w * 0.22 + 42, horizonY + 6);
      ctx.fill();
    } else if (sceneId === 'rocky_plain') {
      // 360 rugged mountain ridges
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 25);
      for (let x = 0; x <= w; x += 16) {
        const peak = Math.abs(Math.sin((x / w) * Math.PI * 9)) * 44 + seededRand(x + 7) * 18;
        ctx.lineTo(x, horizonY - peak);
      }
      ctx.lineTo(w, horizonY + 30);
      ctx.closePath();
      ctx.fill();
    } else if (sceneId === 'dungeon_fogo') {
      // Glowing volcanic sky embers + black volcano ridge
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 146, 60, 0.7)' : 'rgba(253, 224, 71, 0.65)';
        ctx.fillRect(seededRand(i * 3) * w, seededRand(i * 7) * horizonY, 3, 3);
      }
      ctx.fillStyle = '#1f0806';
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 25);
      for (let x = 0; x <= w; x += 24) {
        const pk = Math.abs(Math.sin((x / w) * Math.PI * 7)) * 52;
        ctx.lineTo(x, horizonY - pk);
      }
      ctx.lineTo(w, horizonY + 30);
      ctx.closePath();
      ctx.fill();
    } else if (sceneId === 'dungeon_agua') {
      // Overhead ocean surface shimmer + underwater rays
      const surfaceGlow = ctx.createRadialGradient(w * 0.5, 10, 10, w * 0.5, 10, 260);
      surfaceGlow.addColorStop(0, 'rgba(186, 230, 253, 0.6)');
      surfaceGlow.addColorStop(1, 'rgba(14, 116, 144, 0)');
      ctx.fillStyle = surfaceGlow;
      ctx.fillRect(0, 0, w, 240);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.12)';
      for (let i = 0; i < 12; i++) {
        const rx = (i / 12) * w;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + 28, 0);
        ctx.lineTo(rx + 78, horizonY + 40);
        ctx.lineTo(rx + 18, horizonY + 40);
        ctx.closePath();
        ctx.fill();
      }
    } else if (sceneId === 'dungeon_ar') {
      // Radiant cloud sea deck right around horizon
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 24; i++) {
        const cx = (i / 24) * w;
        const cy = horizonY + 12 + Math.sin(i * 1.7) * 8;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 48, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sceneId === 'dungeon_desafio' || sceneId === 'dungeon_final' || sceneId === 'secret_rift') {
      // Starfield & cosmic nebula streaks
      for (let i = 0; i < 160; i++) {
        const sx = seededRand(i * 11 + 3) * w;
        const sy = seededRand(i * 17 + 5) * horizonY * 0.96;
        const size = i % 9 === 0 ? 3 : 1.5;
        ctx.fillStyle =
          sceneId === 'secret_rift'
            ? (i % 3 === 0 ? '#22d3ee' : '#f0abfc')
            : sceneId === 'dungeon_final'
              ? (i % 3 === 0 ? '#f43f5e' : '#c084fc')
              : (i % 4 === 0 ? '#fde047' : '#e0e7ff');
        ctx.fillRect(sx, sy, size, size);
      }
      if (sceneId === 'dungeon_final' || sceneId === 'secret_rift') {
        const neb = ctx.createLinearGradient(0, horizonY - 95, 0, horizonY + 10);
        neb.addColorStop(0, 'rgba(0,0,0,0)');
        neb.addColorStop(0.5, sceneId === 'secret_rift' ? 'rgba(217, 70, 239, 0.34)' : 'rgba(147, 51, 234, 0.32)');
        neb.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = neb;
        ctx.fillRect(0, horizonY - 95, w, 105);
      }
    } else if (sceneId === 'dungeon_terra' || sceneId === 'dungeon_preludio') {
      // Cavern roof stalactites wrapping around horizon
      ctx.fillStyle = '#0c0a09';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.25);
      for (let x = w; x >= 0; x -= 24) {
        const drop = seededRand(x * 0.37) * 58 + 18;
        ctx.lineTo(x, h * 0.16 + drop);
      }
      ctx.closePath();
      ctx.fill();
    } else if (sceneId === 'town_courtyard') {
      // Distant castle walls and roofs wrapping 360
      ctx.fillStyle = '#475569';
      for (let i = 0; i < 20; i++) {
        const bx = (i / 20) * w;
        const bh = 22 + (i % 3) * 14;
        ctx.fillRect(bx, horizonY - bh, 46, bh + 18);
        if (i % 2 === 0) {
          ctx.fillStyle = '#b91c1c';
          ctx.beginPath();
          ctx.moveTo(bx - 4, horizonY - bh);
          ctx.lineTo(bx + 23, horizonY - bh - 18);
          ctx.lineTo(bx + 50, horizonY - bh);
          ctx.fill();
          ctx.fillStyle = '#475569';
        }
      }
    } else if (sceneId === 'castle_interior') {
      // Warm arched palace stained glass bays
      for (let i = 0; i < 12; i++) {
        const wx = (i / 12) * w + 18;
        ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
        ctx.fillRect(wx, horizonY - 82, 34, 72);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

// Procedural tiled terrain ground texture (256x256)
function createGroundPatternTexture(sceneId: CombatSceneId, palette: CombatSkyPalette): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = palette.groundNear;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 280; i++) {
      const px = Math.floor(seededRand(i * 3 + 1) * size);
      const py = Math.floor(seededRand(i * 5 + 2) * size);
      const r = 3 + seededRand(i * 7 + 3) * 8;

      if (sceneId === 'grass_plain' || sceneId === 'dense_forest') {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(74, 222, 128, 0.18)' : 'rgba(10, 45, 16, 0.25)';
        ctx.fillRect(px, py, r, 3);
      } else if (sceneId === 'desert_sand') {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 243, 199, 0.22)' : 'rgba(146, 64, 14, 0.16)';
        ctx.fillRect(px, py, r * 2.2, 2);
      } else if (sceneId === 'rocky_plain' || sceneId === 'dungeon_terra' || sceneId === 'dungeon_preludio') {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(168, 162, 158, 0.22)' : 'rgba(28, 25, 23, 0.28)';
        ctx.fillRect(px, py, r + 2, r * 0.7);
      } else if (sceneId === 'bridge_coast' || sceneId === 'dungeon_agua') {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(125, 211, 252, 0.24)' : 'rgba(8, 51, 68, 0.25)';
        ctx.fillRect(px, py, r * 2.5, 2.5);
      } else if (sceneId === 'dungeon_fogo') {
        ctx.fillStyle = i % 5 === 0 ? 'rgba(249, 115, 22, 0.45)' : 'rgba(12, 10, 9, 0.35)';
        ctx.fillRect(px, py, r * 1.4, 2.5);
      } else if (sceneId === 'dungeon_ar') {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.25)' : 'rgba(148, 163, 184, 0.2)';
        ctx.beginPath();
        ctx.ellipse(px, py, r * 2.4, r * 1.2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.22)';
        ctx.fillRect(px, py, r, r);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(22, 22);
  texture.needsUpdate = true;
  return texture;
}

// Build 3D horizon landmarks ring standing along +Z outside the 8x8 battle board
function buildHorizonLandmarks(
  sceneId: CombatSceneId,
  palette: CombatSkyPalette,
  isSoftwareGl: boolean
): { group: THREE.Group; dispose: () => void } {
  const group = new THREE.Group();
  const count = isSoftwareGl ? 24 : 44;

  // Shared materials / geometries tracked via group traversal on cleanup
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x451a03 });
  const leafMatA = new THREE.MeshLambertMaterial({ color: 0x15803d });
  const leafMatB = new THREE.MeshLambertMaterial({ color: 0x065f46 });
  const rockMatA = new THREE.MeshLambertMaterial({ color: 0x57534e, flatShading: true });
  const rockMatB = new THREE.MeshLambertMaterial({ color: 0x78716c, flatShading: true });
  const sandDuneMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
  const cactusMat = new THREE.MeshLambertMaterial({ color: 0x15803d });
  const hillMat = new THREE.MeshLambertMaterial({ color: 0x2f7c2f });
  const cloudMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const pillarMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
  const voidMat = new THREE.MeshLambertMaterial({
    color: 0x1e1b4b,
    emissive: sceneId === 'secret_rift' ? 0x701a75 : 0x3b0764,
    emissiveIntensity: 0.45,
    flatShading: true,
  });
  const crystalGlowMat = new THREE.MeshBasicMaterial({ color: palette.accent });
  const magmaSpireMat = new THREE.MeshLambertMaterial({
    color: 0x291512,
    emissive: 0x7c2d12,
    emissiveIntensity: 0.4,
    flatShading: true,
  });

  const trunkGeo = new THREE.CylinderGeometry(7, 10, 44, 6);
  trunkGeo.rotateX(Math.PI / 2);
  const coneGeo = new THREE.ConeGeometry(34, 86, 6);
  coneGeo.rotateX(Math.PI / 2);
  const rockGeo = new THREE.DodecahedronGeometry(34, 0);
  const spireGeo = new THREE.ConeGeometry(28, 125, 5);
  spireGeo.rotateX(Math.PI / 2);
  const pillarGeo = new THREE.CylinderGeometry(16, 18, 145, 8);
  pillarGeo.rotateX(Math.PI / 2);
  const sphereGeo = new THREE.SphereGeometry(42, 8, 6);

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + seededRand(i + 1) * 0.14;
    const minRadius = sceneId === 'dense_forest' || sceneId === 'rocky_plain' ? 430 : 510;
    const radius = minRadius + seededRand(i * 3 + 9) * 780;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    const scale = 0.78 + seededRand(i * 7 + 13) * 1.1;

    if (sceneId === 'dense_forest') {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.z = 16;
      const foliageBottom = new THREE.Mesh(coneGeo, i % 2 === 0 ? leafMatA : leafMatB);
      foliageBottom.position.z = 56;
      const foliageTop = new THREE.Mesh(coneGeo, i % 2 === 0 ? leafMatB : leafMatA);
      foliageTop.scale.set(0.76, 0.76, 0.85);
      foliageTop.position.z = 92;
      tree.add(trunk, foliageBottom, foliageTop);
      tree.position.set(x, y, -22);
      tree.scale.setScalar(scale * 1.15);
      group.add(tree);
    } else if (sceneId === 'grass_plain') {
      if (i % 3 === 0) {
        // Sparse distant meadow tree
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.z = 14;
        const crown = new THREE.Mesh(coneGeo, leafMatA);
        crown.position.z = 54;
        tree.add(trunk, crown);
        tree.position.set(x, y, -22);
        tree.scale.setScalar(scale * 0.85);
        group.add(tree);
      } else {
        // Gentle green meadow hill mound
        const hill = new THREE.Mesh(sphereGeo, hillMat);
        hill.scale.set(scale * 3.2, scale * 3.2, scale * 0.65);
        hill.position.set(x, y, -26);
        group.add(hill);
      }
    } else if (sceneId === 'desert_sand') {
      if (i % 4 === 0) {
        const cactus = new THREE.Mesh(trunkGeo, cactusMat);
        cactus.scale.set(1.2, 1.2, 1.5 * scale);
        cactus.position.set(x, y, 8);
        group.add(cactus);
      } else {
        // Sweeping golden sand dune dome or sandstone rock
        const dune = new THREE.Mesh(sphereGeo, i % 5 === 0 ? rockMatB : sandDuneMat);
        dune.scale.set(scale * 3.6, scale * 2.2, scale * 0.72);
        dune.rotation.z = angle + 0.5;
        dune.position.set(x, y, -26);
        group.add(dune);
      }
    } else if (sceneId === 'rocky_plain') {
      const rock = new THREE.Mesh(i % 4 === 0 ? spireGeo : rockGeo, i % 2 === 0 ? rockMatA : rockMatB);
      rock.scale.set(scale * (1.2 + seededRand(i) * 0.8), scale * 1.1, scale * (0.9 + seededRand(i + 5) * 1.1));
      rock.rotation.z = seededRand(i + 2) * Math.PI;
      rock.position.set(x, y, -12);
      group.add(rock);
    } else if (sceneId === 'bridge_coast') {
      if (i % 3 === 0) {
        const cliff = new THREE.Mesh(rockGeo, rockMatA);
        cliff.scale.set(scale * 2.0, scale * 1.6, scale * 1.3);
        cliff.position.set(x, y, -18);
        group.add(cliff);
      }
    } else if (sceneId === 'dungeon_fogo') {
      const spire = new THREE.Mesh(spireGeo, magmaSpireMat);
      spire.scale.setScalar(scale * 1.2);
      spire.position.set(x, y, 10);
      group.add(spire);
    } else if (sceneId === 'dungeon_agua') {
      const coral = new THREE.Mesh(i % 2 === 0 ? spireGeo : rockGeo, i % 3 === 0 ? crystalGlowMat : rockMatA);
      coral.scale.set(scale * 0.9, scale * 0.9, scale * 1.15);
      coral.position.set(x, y, 4);
      group.add(coral);
    } else if (sceneId === 'dungeon_terra' || sceneId === 'dungeon_preludio') {
      const stalag = new THREE.Mesh(spireGeo, i % 4 === 0 ? crystalGlowMat : rockMatA);
      stalag.scale.setScalar(scale * 1.1);
      stalag.position.set(x, y, 8);
      group.add(stalag);
    } else if (sceneId === 'dungeon_ar') {
      if (i % 3 === 0) {
        const col = new THREE.Mesh(pillarGeo, pillarMat);
        col.scale.setScalar(scale);
        col.position.set(x, y, 22);
        group.add(col);
      } else {
        const cloud = new THREE.Mesh(sphereGeo, cloudMat);
        cloud.scale.set(scale * 2.4, scale * 1.8, scale * 0.7);
        cloud.position.set(x, y, -8 + seededRand(i) * 28);
        group.add(cloud);
      }
    } else if (sceneId === 'dungeon_desafio' || sceneId === 'town_courtyard' || sceneId === 'castle_interior') {
      if (i % 2 === 0) {
        const pillar = new THREE.Mesh(pillarGeo, i % 4 === 0 ? pillarMat : rockMatA);
        pillar.scale.setScalar(scale * 0.95);
        pillar.position.set(x, y, 24);
        group.add(pillar);
      }
    } else {
      // dungeon_final / secret_rift floating void monoliths
      const mono = new THREE.Mesh(pillarGeo, i % 3 === 0 ? crystalGlowMat : voidMat);
      mono.scale.set(scale * 0.95, scale * 0.95, scale * 1.2);
      mono.position.set(x, y, 28 + seededRand(i * 5) * 45);
      mono.userData.floatBaseZ = mono.position.z;
      mono.userData.floatPhase = i * 0.7;
      group.add(mono);
    }
  }

  const allGeos = [trunkGeo, coneGeo, rockGeo, spireGeo, pillarGeo, sphereGeo];
  const allMats: THREE.Material[] = [
    trunkMat, leafMatA, leafMatB, rockMatA, rockMatB, sandDuneMat,
    cactusMat, hillMat, cloudMat, pillarMat, voidMat, crystalGlowMat, magmaSpireMat,
  ];

  return {
    group,
    dispose: () => {
      allGeos.forEach((g) => g.dispose());
      allMats.forEach((m) => m.dispose());
    },
  };
}

export const Combat3DSkybox: React.FC<Combat3DSkyboxProps> = React.memo(({
  sceneId,
  palette,
  is3D,
  liveCameraRef,
  rotX,
  rotZ,
  cameraX,
  cameraY,
  zoom,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetCamRef = useRef({ rotX, rotZ, cameraX, cameraY, zoom });
  targetCamRef.current = { rotX, rotZ, cameraX, cameraY, zoom };
  const paletteRef = useRef(palette);
  paletteRef.current = palette;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !is3D) return;
    const activePalette = paletteRef.current;

    const width = container.clientWidth || window.innerWidth || 800;
    const height = container.clientHeight || window.innerHeight || 600;
    const cssPerspective = 1100;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(activePalette.fogHex, activePalette.fogDensity);

    const fov = 2 * Math.atan((height / 2) / cssPerspective) * (180 / Math.PI);
    const camera = new THREE.PerspectiveCamera(fov, width / height, 10, 6500);
    camera.position.set(0, 0, cssPerspective);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });

    let isSoftwareGl = false;
    try {
      const gl = renderer.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const rendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
        isSoftwareGl = /SwiftShader|llvmpipe|Software|Microsoft Basic/i.test(rendererStr);
      }
    } catch {
      isSoftwareGl = false;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Lighting aligned to the board space
    const hemiLight = new THREE.HemisphereLight(0xffffff, activePalette.fogHex, 0.95);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.9);
    dirLight.position.set(350, -250, 900);
    scene.add(dirLight);

    const worldGroup = new THREE.Group();
    worldGroup.rotation.order = 'XYZ';
    scene.add(worldGroup);

    // 1. 360-degree equirectangular skybox dome
    const skyTexture = createEquirectSkyTexture(sceneId, activePalette);
    const skyGeo = new THREE.SphereGeometry(3200, 32, 20);
    // Rotate sphere so equirectangular zenith maps cleanly to +Z (sky normal of board)
    skyGeo.rotateX(Math.PI / 2);
    const skyMat = new THREE.MeshBasicMaterial({
      map: skyTexture,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    worldGroup.add(skyMesh);

    // 2. Extended 3D ground terrain skirt fading smoothly into horizon fog
    const groundTexture = createGroundPatternTexture(sceneId, activePalette);
    const groundGeo = new THREE.CircleGeometry(3000, 48);
    const groundMat = new THREE.MeshLambertMaterial({
      map: groundTexture,
      fog: true,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.position.z = -24;
    worldGroup.add(groundMesh);

    // 3. 3D horizon landmarks ring
    const landmarkSet = buildHorizonLandmarks(sceneId, activePalette, isSoftwareGl);
    const landmarksGroup = landmarkSet.group;
    worldGroup.add(landmarksGroup);

    let rafId: number | null = null;
    let paceTimer: number | null = null;
    let disposed = false;
    const startTime = performance.now();

    const applyCameraSync = (elapsedSec: number) => {
      const live = liveCameraRef.current;
      const curRotX = live ? live.rotX : targetCamRef.current.rotX;
      const curRotZ = live ? live.rotZ : targetCamRef.current.rotZ;
      const curX = live ? live.x : targetCamRef.current.cameraX;
      const curY = live ? live.y : targetCamRef.current.cameraY;
      const curZoom = live ? live.zoom : targetCamRef.current.zoom;

      worldGroup.rotation.x = -(curRotX * Math.PI) / 180;
      worldGroup.rotation.z = -(curRotZ * Math.PI) / 180;
      worldGroup.position.set(curX * 0.22, -curY * 0.22, 0);
      const skyScale = 0.88 + 0.12 * Math.max(0.55, Math.min(1.8, curZoom));
      worldGroup.scale.setScalar(skyScale);

      // Gentle ambient motion on floating skybox landmarks & sky cloud drift
      skyMesh.rotation.z = elapsedSec * 0.008;
      if (sceneId === 'bridge_coast' || sceneId === 'dungeon_agua') {
        groundTexture.offset.x = (elapsedSec * 0.015) % 1;
      } else if (sceneId === 'dungeon_final' || sceneId === 'secret_rift') {
        landmarksGroup.children.forEach((child) => {
          if (typeof child.userData.floatBaseZ === 'number') {
            child.position.z =
              child.userData.floatBaseZ + Math.sin(elapsedSec * 1.4 + (child.userData.floatPhase || 0)) * 14;
          }
        });
      }
    };

    const tick = () => {
      if (disposed) return;
      const elapsedSec = (performance.now() - startTime) / 1000;
      applyCameraSync(elapsedSec);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        paceTimer = window.setTimeout(() => {
          if (!disposed) {
            rafId = requestAnimationFrame(tick);
          }
        }, 40);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const updateSize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth || 800;
      const h = container.clientHeight || window.innerHeight || 600;
      camera.aspect = w / h;
      camera.fov = 2 * Math.atan((h / 2) / cssPerspective) * (180 / Math.PI);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    window.addEventListener('resize', updateSize);

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (paceTimer !== null) clearTimeout(paceTimer);

      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
            disposedGeos.add(mesh.geometry);
            mesh.geometry.dispose();
          }
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            if (m && !disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          });
        }
      });

      landmarkSet.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      skyTexture.dispose();
      groundTexture.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      scene.clear();
    };
  }, [sceneId, is3D, liveCameraRef]);

  if (!is3D) return null;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    />
  );
});

Combat3DSkybox.displayName = 'Combat3DSkybox';
