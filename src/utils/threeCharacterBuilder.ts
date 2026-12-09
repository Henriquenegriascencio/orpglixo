import * as THREE from 'three';
import { HeroClass } from '../types';

export type AnimationType = 'idle' | 'walk' | 'run' | 'attack' | 'cast' | 'hit' | 'down' | 'victory';

export interface AnimatedCharacter {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  weapon: THREE.Group;
  weaponMesh?: THREE.Mesh;
  cape?: THREE.Group;
  animType: AnimationType;
  animTime: number;
  isEnemy?: boolean;
}

// Low-poly material cache for optimal WebGL performance
const materialCache = new Map<string, THREE.MeshStandardMaterial>();

export function getPolygonalMaterial(
  colorHex: number,
  roughness = 0.5,
  metalness = 0.1,
  emissiveHex = 0x000000,
  emissiveIntensity = 0
): THREE.MeshStandardMaterial {
  const key = `${colorHex}_${roughness}_${metalness}_${emissiveHex}_${emissiveIntensity}`;
  if (materialCache.has(key)) {
    return materialCache.get(key)!;
  }
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness,
    metalness,
    emissive: emissiveHex,
    emissiveIntensity,
    flatShading: true,
  });
  materialCache.set(key, mat);
  return mat;
}

// Colors for character classes
const CLASS_PALETTES: Record<string, {
  skin: number;
  outfit: number;
  accent: number;
  armor: number;
  hair: number;
  weapon: number;
  cape: number;
  eye: number;
}> = {
  Guerreiro: {
    skin: 0xffdfc4,
    outfit: 0x2563eb,
    accent: 0xd97706,
    armor: 0x94a3b8,
    hair: 0xb91c1c,
    weapon: 0xe2e8f0,
    cape: 0x991b1b,
    eye: 0x0284c7,
  },
  Cavaleiro: {
    skin: 0xffdfc4,
    outfit: 0x1e3a8a,
    accent: 0xfacc15,
    armor: 0xe2e8f0,
    hair: 0xb45309,
    weapon: 0xf8fafc,
    cape: 0x1e40af,
    eye: 0x38bdf8,
  },
  Ladrao: {
    skin: 0xffdfc4,
    outfit: 0x065f46,
    accent: 0x0284c7,
    armor: 0x78350f,
    hair: 0x78350f,
    weapon: 0xcbd5e1,
    cape: 0x047857,
    eye: 0x10b981,
  },
  Ladino: {
    skin: 0xffdfc4,
    outfit: 0x065f46,
    accent: 0x0284c7,
    armor: 0x78350f,
    hair: 0x78350f,
    weapon: 0xcbd5e1,
    cape: 0x047857,
    eye: 0x10b981,
  },
  Ninja: {
    skin: 0xffdfc4,
    outfit: 0x0f172a,
    accent: 0xdc2626,
    armor: 0x27272a,
    hair: 0x020617,
    weapon: 0xe2e8f0,
    cape: 0xdc2626,
    eye: 0xef4444,
  },
  Monge: {
    skin: 0xf4b384,
    outfit: 0xd97706,
    accent: 0xf59e0b,
    armor: 0x78350f,
    hair: 0x292524,
    weapon: 0xfef08a,
    cape: 0xf59e0b,
    eye: 0x451a03,
  },
  Mestre: {
    skin: 0xf4b384,
    outfit: 0x991b1b,
    accent: 0xfacc15,
    armor: 0xb91c1c,
    hair: 0xf8fafc,
    weapon: 0xfacc15,
    cape: 0xdc2626,
    eye: 0xfacc15,
  },
  'Mago Branco': {
    skin: 0xffdfc4,
    outfit: 0xf8fafc,
    accent: 0xdc2626,
    armor: 0xe2e8f0,
    hair: 0xfde047,
    weapon: 0x7dd3fc,
    cape: 0xffffff,
    eye: 0x0284c7,
  },
  'Mago Branco Superior': {
    skin: 0xffdfc4,
    outfit: 0xffffff,
    accent: 0xfacc15,
    armor: 0xf1f5f9,
    hair: 0xffffff,
    weapon: 0x38bdf8,
    cape: 0xfef9c3,
    eye: 0x38bdf8,
  },
  'Mago Negro': {
    skin: 0x020617,
    outfit: 0x1d4ed8,
    accent: 0xf59e0b,
    armor: 0x1e3a8a,
    hair: 0x0f172a,
    weapon: 0x818cf8,
    cape: 0x1e1b4b,
    eye: 0xfacc15,
  },
  'Mago Negro Superior': {
    skin: 0x020617,
    outfit: 0x581c87,
    accent: 0x4c1d95,
    armor: 0x3b0764,
    hair: 0x18181b,
    weapon: 0xc084fc,
    cape: 0x3b0764,
    eye: 0xf43f5e,
  },
  'Mago Vermelho': {
    skin: 0xffdfc4,
    outfit: 0xb91c1c,
    accent: 0xf8fafc,
    armor: 0x991b1b,
    hair: 0x7c2d12,
    weapon: 0xe2e8f0,
    cape: 0x991b1b,
    eye: 0x1d4ed8,
  },
  'Mago Vermelho Superior': {
    skin: 0xffdfc4,
    outfit: 0x991b1b,
    accent: 0xfacc15,
    armor: 0x7f1d1d,
    hair: 0x451a03,
    weapon: 0xf97316,
    cape: 0x7f1d1d,
    eye: 0xfacc15,
  },
  Lifye: {
    skin: 0xe8d5cc,
    outfit: 0x93b5d9,
    accent: 0x38bdf8,
    armor: 0x1e293b,
    hair: 0xdbeafe,
    weapon: 0x334155,
    cape: 0xdbeafe,
    eye: 0xfacc15,
  },
  'Lifye Despertada': {
    skin: 0xfde2d2,
    outfit: 0xf8fafc,
    accent: 0x2563eb,
    armor: 0x0f172a,
    hair: 0xe2e8f0,
    weapon: 0x1e293b,
    cape: 0x1e293b,
    eye: 0xfacc15,
  },
};

// Enemy Palettes
const ENEMY_PALETTES: Record<string, { body: number; accent: number; eyes: number; detail: number }> = {
  goblin: { body: 0x22c55e, accent: 0x854d0e, eyes: 0xfacc15, detail: 0x15803d },
  wolf: { body: 0x64748b, accent: 0xcbd5e1, eyes: 0xfacc15, detail: 0x334155 },
  shadow: { body: 0x09090b, accent: 0xa855f7, eyes: 0x38bdf8, detail: 0x312e81 },
  specter: { body: 0x0284c7, accent: 0x38bdf8, eyes: 0xecfeff, detail: 0x0c4a6e },
  gargoyle: { body: 0x475569, accent: 0x94a3b8, eyes: 0xef4444, detail: 0x1e293b },
  slime: { body: 0x10b981, accent: 0x6ee7b7, eyes: 0x0f172a, detail: 0x047857 },
  boss: { body: 0x7f1d1d, accent: 0xf59e0b, eyes: 0xfef08a, detail: 0x18181b },
};

/**
 * Creates a stylized polygonal 3D hero character with class-specific silhouettes, capes, facial eyes, and weapons
 */
export function createPolygonalHero(heroClass: HeroClass | string, name = 'Heroi'): AnimatedCharacter {
  const palette = CLASS_PALETTES[heroClass] || CLASS_PALETTES['Guerreiro'];
  const root = new THREE.Group();
  root.name = `hero_${name}`;

  const body = new THREE.Group();
  root.add(body);

  const skinMat = getPolygonalMaterial(palette.skin, 0.55);
  const outfitMat = getPolygonalMaterial(palette.outfit, 0.42);
  const accentMat = getPolygonalMaterial(palette.accent, 0.3, 0.25);
  const armorMat = getPolygonalMaterial(palette.armor, 0.25, 0.55);
  const hairMat = getPolygonalMaterial(palette.hair, 0.65);
  const capeMat = getPolygonalMaterial(palette.cape, 0.72);
  const eyeWhiteMat = getPolygonalMaterial(0xf8fafc, 0.2);
  const eyeIrisMat = getPolygonalMaterial(palette.eye, 0.15, 0.1, palette.eye, heroClass.includes('Mago Negro') ? 0.8 : 0.1);
  const beltMat = getPolygonalMaterial(0x451a03, 0.6);

  // 1. Torso / Pelvis / Chest / Belt / Collar
  const hipsMesh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.24, 0.26), outfitMat);
  hipsMesh.position.y = 0.94;
  hipsMesh.castShadow = true;
  body.add(hipsMesh);

  const beltMesh = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.08, 0.28), beltMat);
  beltMesh.position.y = 1.07;
  body.add(beltMesh);

  const buckleMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.04), accentMat);
  buckleMesh.position.set(0, 1.07, 0.14);
  body.add(buckleMesh);

  const chestMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.54, 0.3),
    heroClass.includes('Monge') || heroClass.includes('Mestre') ? skinMat : outfitMat
  );
  chestMesh.position.y = 1.35;
  chestMesh.castShadow = true;
  body.add(chestMesh);

  if (heroClass.includes('Monge') || heroClass.includes('Mestre')) {
    // Open martial gi lapels
    const leftGi = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.32), outfitMat);
    leftGi.position.set(-0.15, 1.35, 0);
    const rightGi = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.32), outfitMat);
    rightGi.position.set(0.15, 1.35, 0);
    body.add(leftGi, rightGi);
  } else if (heroClass.includes('Mago')) {
    // Flowing lower robe skirt
    const robeSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.65, 6), outfitMat);
    robeSkirt.position.y = 0.72;
    robeSkirt.castShadow = true;
    body.add(robeSkirt);

    // Ornamental stole / collar trim
    const trimMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.45, 0.32), accentMat);
    trimMesh.position.y = 1.32;
    body.add(trimMesh);
  } else if (heroClass === 'Lifye') {
    // Unawakened Lifye: Ice-blue trapezoid poncho, small black front clasp, grey scarf & dark shorts
    const shortsMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.41, 0.24, 0.27),
      getPolygonalMaterial(0x475569, 0.5)
    );
    shortsMesh.position.y = 0.94;
    body.add(shortsMesh);

    const ponchoMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 0.54, 4), outfitMat);
    ponchoMesh.rotation.y = Math.PI / 4;
    ponchoMesh.position.y = 1.32;
    ponchoMesh.castShadow = true;
    body.add(ponchoMesh);

    const claspMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.16, 0.06),
      getPolygonalMaterial(0x090d16, 0.4)
    );
    claspMesh.position.set(0, 1.42, 0.18);
    body.add(claspMesh);

    const scarfMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.14, 0.32),
      getPolygonalMaterial(0x94a3b8, 0.6)
    );
    scarfMesh.position.set(0, 1.61, 0.01);
    body.add(scarfMesh);
  } else if (heroClass === 'Lifye Despertada') {
    // Corrected Awakened Lifye (Image 2): white upper bodysuit, black lower bodysuit w/ gold diamond, black choker & blue hip fins
    const blackPelvis = new THREE.Mesh(
      new THREE.BoxGeometry(0.41, 0.26, 0.27),
      getPolygonalMaterial(0x090d16, 0.35)
    );
    blackPelvis.position.y = 0.96;
    body.add(blackPelvis);

    const waistDark = new THREE.Mesh(
      new THREE.BoxGeometry(0.43, 0.2, 0.29),
      getPolygonalMaterial(0x090d16, 0.35)
    );
    waistDark.position.y = 1.15;
    body.add(waistDark);

    const goldDotMat = getPolygonalMaterial(0xfacc15, 0.2, 0.2, 0xfacc15, 0.25);
    const goldDiamond = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), goldDotMat);
    goldDiamond.rotation.z = Math.PI / 4;
    goldDiamond.position.set(0, 1.12, 0.15);
    body.add(goldDiamond);

    const whiteChest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.31), outfitMat);
    whiteChest.position.y = 1.43;
    whiteChest.castShadow = true;
    body.add(whiteChest);

    const hipFinL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.26, 0.18), accentMat);
    hipFinL.position.set(-0.24, 0.94, 0);
    const hipFinR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.26, 0.18), accentMat);
    hipFinR.position.set(0.24, 0.94, 0);
    body.add(hipFinL, hipFinR);

    const choker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.07, 8),
      getPolygonalMaterial(0x090d16, 0.4)
    );
    choker.position.y = 1.66;
    body.add(choker);
  } else {
    // Breastplate / Tunic chest overlay
    const plateMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.32), armorMat);
    plateMesh.position.y = 1.41;
    plateMesh.castShadow = true;
    body.add(plateMesh);
  }

  // Flowing Articulated Cape / Scarf
  const capeGroup = new THREE.Group();
  capeGroup.position.set(0, 1.56, -0.17);
  body.add(capeGroup);

  if (heroClass.includes('Ninja') || heroClass.includes('Monge') || heroClass.includes('Mestre')) {
    // Trailing dynamic scarf ribbon
    const scarfCollar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.34), capeMat);
    scarfCollar.position.set(0, 0.04, 0.16);
    capeGroup.add(scarfCollar);

    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.05), capeMat);
    ribbon.position.set(-0.08, -0.34, -0.08);
    ribbon.rotation.x = 0.25;
    ribbon.rotation.z = -0.15;
    capeGroup.add(ribbon);
  } else if (heroClass === 'Lifye') {
    // Pale ice-blue trailing right-side cape (Image 1 & 3)
    const sideCape = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.98, 0.06), capeMat);
    sideCape.position.set(0.22, -0.45, -0.02);
    sideCape.rotation.x = 0.08;
    sideCape.castShadow = true;
    capeGroup.add(sideCape);
  } else if (heroClass === 'Lifye Despertada') {
    // Split dark slate back cape with thin gold trim (Image 2)
    const capeL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.05), capeMat);
    capeL.position.set(-0.18, -0.45, -0.04);
    capeL.rotation.x = 0.14;
    capeL.rotation.z = 0.08;
    const capeR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.05), capeMat);
    capeR.position.set(0.18, -0.45, -0.04);
    capeR.rotation.x = 0.14;
    capeR.rotation.z = -0.08;
    const goldTrimMat = getPolygonalMaterial(0xfacc15, 0.25, 0.2);
    const hemL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.06), goldTrimMat);
    hemL.position.set(-0.22, -0.9, -0.09);
    const hemR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.06), goldTrimMat);
    hemR.position.set(0.22, -0.9, -0.09);
    capeGroup.add(capeL, capeR, hemL, hemR);
  } else {
    // Broad RPG Hero Cape / Coat Tail
    const capeGeo = new THREE.BoxGeometry(0.56, 0.95, 0.05);
    const capeMesh = new THREE.Mesh(capeGeo, capeMat);
    capeMesh.position.set(0, -0.45, -0.04);
    capeMesh.rotation.x = 0.12;
    capeMesh.castShadow = true;
    capeGroup.add(capeMesh);

    if (heroClass === 'Cavaleiro' || heroClass.includes('Superior')) {
      const capeHem = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.06), accentMat);
      capeHem.position.set(0, -0.9, -0.09);
      capeHem.rotation.x = 0.12;
      capeGroup.add(capeHem);
    }
  }

  // 2. Head, Eyes & Signature Class Headwear
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.82;
  body.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  if (heroClass.includes('Mago Negro')) {
    // Wide-brimmed bent Witch/Wizard Hat + glowing eyes
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.06, 8), accentMat);
    brim.position.y = 0.18;
    brim.rotation.x = -0.08;
    headGroup.add(brim);

    const hatLower = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 7), accentMat);
    hatLower.position.set(0, 0.4, -0.02);
    hatLower.rotation.x = -0.14;
    headGroup.add(hatLower);

    const hatTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 6), outfitMat);
    hatTip.position.set(0.06, 0.64, -0.14);
    hatTip.rotation.x = -0.55;
    hatTip.rotation.z = -0.25;
    headGroup.add(hatTip);

    const eyeGeo = new THREE.BoxGeometry(0.08, 0.05, 0.04);
    const leftEye = new THREE.Mesh(eyeGeo, eyeIrisMat);
    leftEye.position.set(-0.08, 0.02, 0.17);
    const rightEye = new THREE.Mesh(eyeGeo, eyeIrisMat);
    rightEye.position.set(0.08, 0.02, 0.17);
    headGroup.add(leftEye, rightEye);
  } else if (heroClass.includes('Mago Vermelho')) {
    // Feathered Cavalier Musketeer Hat + Eyes + Hair
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.16), hairMat);
    hairBack.position.set(0, 0.04, -0.12);
    headGroup.add(hairBack);

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 8), outfitMat);
    brim.position.y = 0.19;
    brim.rotation.z = 0.08;
    headGroup.add(brim);

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.24, 7), outfitMat);
    crown.position.y = 0.32;
    headGroup.add(crown);

    const feather = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 0.1), accentMat);
    feather.position.set(0.22, 0.38, -0.04);
    feather.rotation.z = -0.42;
    headGroup.add(feather);
  } else if (heroClass === 'Cavaleiro') {
    // Full Paladin Helmet with Visor & Golden Plume
    const helm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), armorMat);
    helm.position.y = 0.03;
    headGroup.add(helm);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.06), getPolygonalMaterial(0x0f172a, 0.4));
    visor.position.set(0, 0.02, 0.18);
    headGroup.add(visor);

    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.34), accentMat);
    crest.position.set(0, 0.28, -0.02);
    headGroup.add(crest);
  } else if (heroClass.includes('Mago Branco')) {
    // White Mage Hood Cowl with Red Border or Gold Tiara
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.38), outfitMat);
    cowl.position.set(0, 0.03, -0.03);
    headGroup.add(cowl);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.07, 0.39), accentMat);
    trim.position.set(0, 0.19, -0.02);
    headGroup.add(trim);
  } else if (heroClass === 'Ninja') {
    // Ninja Hood, Face Mask & Crimson Plate
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.2, 0.37), outfitMat);
    hood.position.y = 0.11;
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.36), armorMat);
    mask.position.y = -0.11;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.07, 0.38), accentMat);
    band.position.y = 0.12;
    headGroup.add(hood, mask, band);
  } else if (heroClass === 'Lifye') {
    // Unawakened Lifye (Photo 1 & 3): continuous flowing silver-blue long hair + slim cheek strands + simple black clips
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.4), hairMat);
    hairTop.position.y = 0.14;
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.72, 0.12), hairMat);
    hairBack.position.set(0, -0.22, -0.17);
    hairBack.rotation.x = 0.06;
    const hairBackUpper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.14), hairMat);
    hairBackUpper.position.set(0, -0.02, -0.14);
    const sideLockL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.08), hairMat);
    sideLockL.position.set(-0.165, -0.03, 0.09);
    const sideLockR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.08), hairMat);
    sideLockR.position.set(0.165, -0.03, 0.09);
    const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.08), hairMat);
    bangs.position.set(0, 0.09, 0.16);
    const clipMat = getPolygonalMaterial(0x090d16, 0.3);
    const clipL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.05), clipMat);
    clipL.position.set(-0.18, 0.1, 0.13);
    const clipR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.05), clipMat);
    clipR.position.set(0.18, 0.1, 0.13);
    headGroup.add(hairTop, hairBack, hairBackUpper, sideLockL, sideLockR, bangs, clipL, clipR);
  } else if (heroClass === 'Lifye Despertada') {
    // Awakened Lifye / Mulher Misteriosa (Photo 2): broad continuous flowing silver-white back hair + slim cheek strands + center forehead black mark
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.18, 0.39), hairMat);
    hairTop.position.y = 0.14;
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.84, 0.12), hairMat);
    hairBack.position.set(0, -0.28, -0.17);
    hairBack.rotation.x = 0.08;
    const hairBackUpper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.14), hairMat);
    hairBackUpper.position.set(0, -0.02, -0.14);
    const sideLockL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.08), hairMat);
    sideLockL.position.set(-0.16, -0.04, 0.09);
    const sideLockR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.08), hairMat);
    sideLockR.position.set(0.16, -0.04, 0.09);
    const bangsL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.08), hairMat);
    bangsL.position.set(-0.1, 0.09, 0.16);
    const bangsR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.08), hairMat);
    bangsR.position.set(0.1, 0.09, 0.16);

    const markMat = getPolygonalMaterial(0x090d16, 0.3);
    const foreheadMark = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.13, 0.03), markMat);
    foreheadMark.position.set(0, 0.1, 0.185);
    const foreheadGem = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.035), accentMat);
    foreheadGem.position.set(0, 0.09, 0.188);

    headGroup.add(hairTop, hairBack, hairBackUpper, sideLockL, sideLockR, bangsL, bangsR, foreheadMark, foreheadGem);
  } else {
    // Stylized Spiky Hair + Headband / Bandana
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.38), hairMat);
    hairTop.position.y = 0.14;
    headGroup.add(hairTop);

    const spikeL = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 4), hairMat);
    spikeL.position.set(-0.14, 0.25, 0.04);
    spikeL.rotation.z = 0.35;
    const spikeM = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 4), hairMat);
    spikeM.position.set(0, 0.28, 0.05);
    const spikeR = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 4), hairMat);
    spikeR.position.set(0.14, 0.25, 0.04);
    spikeR.rotation.z = -0.35;
    headGroup.add(spikeL, spikeM, spikeR);

    const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.1), hairMat);
    bangs.position.set(0, 0.09, 0.16);
    headGroup.add(bangs);

    const band = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.06, 0.39), accentMat);
    band.position.y = 0.11;
    headGroup.add(band);
  }

  // Expressive Eyes for non-Black-Mage & non-Cavaleiro classes
  if (!heroClass.includes('Mago Negro') && heroClass !== 'Cavaleiro') {
    const eyeBgGeo = new THREE.BoxGeometry(0.07, 0.06, 0.02);
    const eyeIrisGeo = new THREE.BoxGeometry(0.04, 0.05, 0.025);
    const lBg = new THREE.Mesh(eyeBgGeo, eyeWhiteMat);
    lBg.position.set(-0.08, 0.0, 0.172);
    const lIris = new THREE.Mesh(eyeIrisGeo, eyeIrisMat);
    lIris.position.set(-0.075, 0.0, 0.175);
    const rBg = new THREE.Mesh(eyeBgGeo, eyeWhiteMat);
    rBg.position.set(0.08, 0.0, 0.172);
    const rIris = new THREE.Mesh(eyeIrisGeo, eyeIrisMat);
    rIris.position.set(0.075, 0.0, 0.175);
    headGroup.add(lBg, lIris, rBg, rIris);
  }

  // 3. Articulated Arms + Stylized Pauldrons
  const pauldronSize = heroClass === 'Cavaleiro' || heroClass === 'Guerreiro' ? 0.24 : 0.18;
  const pauldronMat = heroClass === 'Cavaleiro' || heroClass === 'Lifye Despertada' ? accentMat : armorMat;
  const armSleeveMat = heroClass === 'Lifye Despertada' ? armorMat : outfitMat;

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.33, 1.55, 0);
  body.add(leftArm);

  const leftShoulder = new THREE.Mesh(new THREE.BoxGeometry(pauldronSize, heroClass === 'Lifye Despertada' ? 0.09 : pauldronSize, pauldronSize), pauldronMat);
  leftShoulder.position.set(-0.02, 0.04, 0);
  leftArm.add(leftShoulder);

  const leftBicep = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.35, 0.14), armSleeveMat);
  leftBicep.position.set(-0.02, -0.22, 0);
  leftArm.add(leftBicep);

  const handMat = heroClass === 'Lifye Despertada' ? accentMat : skinMat;
  const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.15, 0.13), handMat);
  leftHand.position.set(-0.02, -0.46, 0);
  leftArm.add(leftHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.33, 1.55, 0);
  body.add(rightArm);

  const rightShoulder = new THREE.Mesh(new THREE.BoxGeometry(pauldronSize, heroClass === 'Lifye Despertada' ? 0.09 : pauldronSize, pauldronSize), pauldronMat);
  rightShoulder.position.set(0.02, 0.04, 0);
  rightArm.add(rightShoulder);

  const rightBicep = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.35, 0.14), armSleeveMat);
  rightBicep.position.set(0.02, -0.22, 0);
  rightArm.add(rightBicep);

  const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.15, 0.13), handMat);
  rightHand.position.set(0.02, -0.46, 0);
  rightArm.add(rightHand);

  // 4. Class-Specific Weapons
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0.02, -0.48, 0.1);
  rightArm.add(weaponGroup);

  let weaponMesh: THREE.Mesh | undefined;
  const weaponMat = getPolygonalMaterial(palette.weapon, 0.25, 0.75);

  if (heroClass.includes('Mago Branco') || heroClass.includes('Mago Negro')) {
    const staffShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.45, 6), getPolygonalMaterial(0x78350f, 0.7));
    staffShaft.rotation.x = Math.PI / 2;
    staffShaft.position.set(0, 0, 0.25);
    weaponGroup.add(staffShaft);

    const glowMat = getPolygonalMaterial(palette.weapon, 0.15, 0.5, palette.weapon, 0.45);
    const staffOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), glowMat);
    staffOrb.position.set(0, 0, 1.0);
    weaponGroup.add(staffOrb);
    weaponMesh = staffOrb;
  } else if (heroClass.includes('Monge') || heroClass === 'Mestre') {
    const auraMat = getPolygonalMaterial(palette.weapon, 0.2, 0.3, palette.weapon, 0.5);
    const fistR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), auraMat);
    fistR.position.set(0, -0.02, 0.05);
    weaponGroup.add(fistR);

    const fistL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), auraMat);
    fistL.position.set(-0.02, -0.5, 0.05);
    leftArm.add(fistL);
    weaponMesh = fistR;
  } else if (heroClass === 'Ladrao' || heroClass === 'Ladino' || heroClass === 'Ninja') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.72), weaponMat);
    blade.position.set(0, 0, 0.38);
    blade.castShadow = true;
    const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.07), accentMat);
    hilt.position.set(0, 0, 0.04);
    weaponGroup.add(blade, hilt);
    weaponMesh = blade;
  } else if (heroClass.includes('Mago Vermelho')) {
    const rapier = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 1.15), weaponMat);
    rapier.position.set(0, 0, 0.58);
    const guard = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 4), accentMat);
    guard.position.set(0, 0, 0.05);
    weaponGroup.add(rapier, guard);
    weaponMesh = rapier;
  } else if (heroClass === 'Lifye') {
    // Unawakened Lifye: Blocky Tactical Rifle + Floating Support Drone
    const rifleBody = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.85), weaponMat);
    rifleBody.position.set(0, 0.03, 0.42);
    rifleBody.castShadow = true;
    const rifleBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.45, 6), getPolygonalMaterial(0x64748b, 0.2, 0.8));
    rifleBarrel.rotation.x = Math.PI / 2;
    rifleBarrel.position.set(0, 0.05, 0.96);
    const rifleGlow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.24), accentMat);
    rifleGlow.position.set(0, 0.08, 0.45);
    weaponGroup.add(rifleBody, rifleBarrel, rifleGlow);
    weaponMesh = rifleBody;

    // Floating boxy support drone above left shoulder
    const droneGroup = new THREE.Group();
    droneGroup.position.set(-0.56, 1.95, 0.08);
    const droneCore = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.24), armorMat);
    const droneEye = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.06, 0.04),
      getPolygonalMaterial(0x38bdf8, 0.1, 0.2, 0x38bdf8, 0.7)
    );
    droneEye.position.set(0, 0, 0.125);
    droneGroup.add(droneCore, droneEye);
    body.add(droneGroup);
  } else if (heroClass === 'Lifye Despertada') {
    const buildSmgGroup = (targetGroup: THREE.Group) => {
      const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.48), weaponMat);
      receiver.position.set(0, 0.02, 0.24);
      receiver.castShadow = true;
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.26, 6), getPolygonalMaterial(0x64748b, 0.2, 0.8));
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.04, 0.56);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.09), getPolygonalMaterial(0x090d16, 0.3));
      mag.position.set(0, -0.14, 0.28);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.22), accentMat);
      strip.position.set(0, 0.06, 0.22);
      targetGroup.add(receiver, barrel, mag, strip);
      return receiver;
    };
    weaponMesh = buildSmgGroup(weaponGroup);
    const leftSmgGroup = new THREE.Group();
    leftSmgGroup.position.set(-0.02, -0.48, 0.1);
    buildSmgGroup(leftSmgGroup);
    leftArm.add(leftSmgGroup);
  } else {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 1.22), weaponMat);
    blade.position.set(0, 0, 0.6);
    blade.castShadow = true;
    const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.07, 0.09), accentMat);
    hilt.position.set(0, 0, 0.05);
    weaponGroup.add(blade, hilt);
    weaponMesh = blade;
  }

  // 5. Articulated Legs
  const legUpperMat = heroClass === 'Lifye Despertada' ? armorMat : heroClass === 'Lifye' ? getPolygonalMaterial(0x475569, 0.5) : outfitMat;
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.85, 0);
  body.add(leftLeg);

  const legUpperGeo = new THREE.BoxGeometry(0.17, 0.44, 0.19);
  const leftThigh = new THREE.Mesh(legUpperGeo, legUpperMat);
  leftThigh.position.y = -0.22;
  leftThigh.castShadow = true;
  leftLeg.add(leftThigh);

  const bootGeo = new THREE.BoxGeometry(0.19, 0.44, 0.25);
  const leftBoot = new THREE.Mesh(bootGeo, armorMat);
  leftBoot.position.set(0, -0.62, 0.03);
  leftBoot.castShadow = true;
  leftLeg.add(leftBoot);

  if (heroClass === 'Lifye') {
    // Simple cyan strap lines on left boot (Image 1 & 3)
    const strap1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.26), accentMat);
    strap1.position.set(0, -0.52, 0.03);
    const strap2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.26), accentMat);
    strap2.position.set(0, -0.66, 0.03);
    leftLeg.add(strap1, strap2);
  }

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14, 0.85, 0);
  body.add(rightLeg);

  const rightThigh = new THREE.Mesh(legUpperGeo, legUpperMat);
  rightThigh.position.y = -0.22;
  rightThigh.castShadow = true;
  rightLeg.add(rightThigh);

  const rightBoot = new THREE.Mesh(bootGeo, armorMat);
  rightBoot.position.set(0, -0.62, 0.03);
  rightBoot.castShadow = true;
  rightLeg.add(rightBoot);

  return {
    root,
    body,
    head: headMesh,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    weapon: weaponGroup,
    weaponMesh,
    cape: capeGroup,
    animType: 'idle',
    animTime: 0,
    isEnemy: false,
  };
}

/**
 * Creates a stylized polygonal 3D enemy with distinct silhouettes per monster family
 */
export function createPolygonalEnemy(enemyType = 'shadow', name = 'Inimigo'): AnimatedCharacter {
  const normalized = enemyType.toLowerCase();
  const key =
    normalized.includes('boss') ? 'boss' :
    normalized.includes('goblin') || normalized.includes('orc') ? 'goblin' :
    normalized.includes('lobo') || normalized.includes('wolf') ? 'wolf' :
    normalized.includes('fantasma') || normalized.includes('specter') ? 'specter' :
    normalized.includes('garg') || normalized.includes('dragao') ? 'gargoyle' :
    normalized.includes('slime') ? 'slime' :
    'shadow';

  const pal = ENEMY_PALETTES[key] || ENEMY_PALETTES.shadow;
  const root = new THREE.Group();
  root.name = `enemy_${name}`;

  const body = new THREE.Group();
  root.add(body);

  const bodyMat = getPolygonalMaterial(pal.body, 0.45, 0.15);
  const accentMat = getPolygonalMaterial(pal.accent, 0.35, 0.3);
  const detailMat = getPolygonalMaterial(pal.detail, 0.55, 0.1);
  const eyeMat = getPolygonalMaterial(pal.eyes, 0.1, 0, pal.eyes, 0.6);

  const headMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), bodyMat);
  headMesh.position.y = 1.55;
  headMesh.castShadow = true;
  body.add(headMesh);

  // Glowing Eyes
  const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.055, 0.06), eyeMat);
  leftEye.position.set(-0.12, 1.58, 0.31);
  const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.055, 0.06), eyeMat);
  rightEye.position.set(0.12, 1.58, 0.31);
  body.add(leftEye, rightEye);

  if (key === 'goblin') {
    // Pointed goblin ears & jagged mohawk
    const earGeo = new THREE.ConeGeometry(0.1, 0.35, 4);
    const lEar = new THREE.Mesh(earGeo, bodyMat);
    lEar.position.set(-0.4, 1.6, 0);
    lEar.rotation.z = Math.PI / 2.2;
    const rEar = new THREE.Mesh(earGeo, bodyMat);
    rEar.position.set(0.4, 1.6, 0);
    rEar.rotation.z = -Math.PI / 2.2;
    body.add(lEar, rEar);
  } else if (key === 'wolf') {
    // Wolf snout & upright ears
    headMesh.position.set(0, 1.25, 0.28);
    leftEye.position.set(-0.12, 1.32, 0.54);
    rightEye.position.set(0.12, 1.32, 0.54);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.32), accentMat);
    snout.position.set(0, 1.18, 0.55);
    const wEarL = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.25, 4), detailMat);
    wEarL.position.set(-0.16, 1.62, 0.22);
    const wEarR = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.25, 4), detailMat);
    wEarR.position.set(0.16, 1.62, 0.22);
    body.add(snout, wEarL, wEarR);
  } else if (key === 'gargoyle' || key === 'boss') {
    // Horns & Bat Wings
    const hornGeo = new THREE.ConeGeometry(0.1, 0.48, 5);
    const hornL = new THREE.Mesh(hornGeo, accentMat);
    hornL.position.set(-0.24, 1.92, 0);
    hornL.rotation.z = 0.45;
    const hornR = new THREE.Mesh(hornGeo, accentMat);
    hornR.position.set(0.24, 1.92, 0);
    hornR.rotation.z = -0.45;
    body.add(hornL, hornR);

    const wingGeo = new THREE.BoxGeometry(0.95, 0.65, 0.06);
    const wingL = new THREE.Mesh(wingGeo, detailMat);
    wingL.position.set(-0.75, 1.45, -0.22);
    wingL.rotation.y = 0.35;
    wingL.rotation.z = 0.25;
    const wingR = new THREE.Mesh(wingGeo, detailMat);
    wingR.position.set(0.75, 1.45, -0.22);
    wingR.rotation.y = -0.35;
    wingR.rotation.z = -0.25;
    body.add(wingL, wingR);

    if (key === 'boss') {
      root.scale.set(1.35, 1.35, 1.35);
    }
  }

  // Torso
  const torsoMesh = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.05, 6), detailMat);
  torsoMesh.position.y = 1.0;
  torsoMesh.rotation.y = Math.PI / 6;
  torsoMesh.castShadow = true;
  body.add(torsoMesh);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.42, 1.25, 0);
  const leftClaw = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.55, 0.15), accentMat);
  leftClaw.position.y = -0.25;
  leftArm.add(leftClaw);
  body.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.42, 1.25, 0);
  const rightClaw = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.55, 0.15), accentMat);
  rightClaw.position.y = -0.25;
  rightArm.add(rightClaw);
  body.add(rightArm);

  // Legs / Wisps
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.2, 0.5, 0);
  const leftTendril = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.6, 5), bodyMat);
  leftTendril.position.y = -0.3;
  leftLeg.add(leftTendril);
  body.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.2, 0.5, 0);
  const rightTendril = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.6, 5), bodyMat);
  rightTendril.position.y = -0.3;
  rightLeg.add(rightTendril);
  body.add(rightLeg);

  const weaponGroup = new THREE.Group();
  rightArm.add(weaponGroup);

  return {
    root,
    body,
    head: headMesh,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    weapon: weaponGroup,
    animType: 'idle',
    animTime: 0,
    isEnemy: true,
  };
}

/**
 * Updates procedural skeletal & cape animation for 3D polygonal characters
 */
export function updateCharacterAnimation(
  char: AnimatedCharacter,
  delta: number,
  customAnim?: AnimationType
) {
  if (customAnim) char.animType = customAnim;
  char.animTime += delta;
  const t = char.animTime;

  const { body, leftArm, rightArm, leftLeg, rightLeg, cape, animType, isEnemy } = char;

  switch (animType) {
    case 'idle': {
      const breath = Math.sin(t * 2.8) * 0.04;
      body.position.y = breath;
      body.rotation.x = Math.sin(t * 1.5) * 0.02;
      body.rotation.z = Math.cos(t * 1.2) * 0.01;

      leftArm.rotation.x = Math.sin(t * 2.0) * 0.08 + (isEnemy ? 0.3 : 0.1);
      leftArm.rotation.z = Math.cos(t * 2.0) * 0.04 - 0.15;

      rightArm.rotation.x = Math.cos(t * 2.0) * 0.08 + (isEnemy ? 0.3 : 0.25);
      rightArm.rotation.z = 0.2;

      leftLeg.rotation.x = 0.05;
      rightLeg.rotation.x = -0.05;
      leftLeg.rotation.z = 0.08;
      rightLeg.rotation.z = -0.08;
      if (cape) {
        cape.rotation.x = 0.06 + Math.sin(t * 2.2) * 0.05;
      }
      break;
    }

    case 'walk':
    case 'run': {
      const speed = animType === 'run' ? 10.5 : 6.0;
      const stride = animType === 'run' ? 0.85 : 0.55;

      body.position.y = Math.abs(Math.sin(t * speed)) * 0.08;
      body.rotation.y = Math.sin(t * (speed / 2)) * 0.12;

      leftLeg.rotation.x = Math.sin(t * speed) * stride;
      rightLeg.rotation.x = -Math.sin(t * speed) * stride;

      leftArm.rotation.x = -Math.sin(t * speed) * (stride * 0.8);
      rightArm.rotation.x = Math.sin(t * speed) * (stride * 0.8) + 0.2;
      if (cape) {
        cape.rotation.x = (animType === 'run' ? 0.45 : 0.25) + Math.sin(t * speed) * 0.12;
      }
      break;
    }

    case 'attack': {
      const attackPhase = (t * 5.0) % (Math.PI * 2);
      const strike = Math.sin(attackPhase);

      body.rotation.y = strike * 0.6;
      body.position.z = Math.max(0, strike * 0.4);

      rightArm.rotation.x = -Math.PI / 2 + strike * 1.8;
      rightArm.rotation.y = strike * 0.8;
      rightArm.rotation.z = -strike * 0.5;

      leftArm.rotation.x = strike * 0.5;
      leftLeg.rotation.x = 0.3;
      rightLeg.rotation.x = -0.4;
      if (cape) {
        cape.rotation.x = 0.35;
      }
      break;
    }

    case 'cast': {
      body.position.y = 0.15 + Math.sin(t * 4.0) * 0.08;
      leftArm.rotation.x = -Math.PI * 0.75 + Math.sin(t * 6.0) * 0.1;
      leftArm.rotation.z = -0.4;
      rightArm.rotation.x = -Math.PI * 0.75 + Math.cos(t * 6.0) * 0.1;
      rightArm.rotation.z = 0.4;
      if (cape) {
        cape.rotation.x = 0.5 + Math.sin(t * 5.0) * 0.15;
      }
      break;
    }

    case 'hit': {
      body.position.z = -0.25;
      body.rotation.x = -0.35;
      leftArm.rotation.x = -0.6;
      rightArm.rotation.x = -0.6;
      break;
    }

    case 'down': {
      body.position.y = -0.55;
      body.position.z = -0.3;
      body.rotation.x = -Math.PI / 2.3;
      body.rotation.z = 0.2;

      leftArm.rotation.x = 0.8;
      rightArm.rotation.x = 0.6;
      leftLeg.rotation.x = 0.4;
      rightLeg.rotation.x = 0.2;
      break;
    }

    case 'victory': {
      body.position.y = 0.05 + Math.sin(t * 3) * 0.04;
      rightArm.rotation.x = -Math.PI * 0.85;
      rightArm.rotation.z = 0.2;
      leftArm.rotation.x = 0.2;
      leftArm.rotation.z = -0.4;
      if (cape) {
        cape.rotation.x = 0.25 + Math.sin(t * 4) * 0.08;
      }
      break;
    }
  }
}
