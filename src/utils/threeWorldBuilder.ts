import * as THREE from 'three';
import { getPolygonalMaterial } from './threeCharacterBuilder';
import { Landmark3D } from './world3DMapAdapter';

// Shared materials for world structures
const stoneMat = getPolygonalMaterial(0x94a3b8, 0.7, 0.1);
const darkStoneMat = getPolygonalMaterial(0x475569, 0.8, 0.1);
const woodMat = getPolygonalMaterial(0x78350f, 0.9, 0.0);
const redRoofMat = getPolygonalMaterial(0xb91c1c, 0.5, 0.1);
const blueRoofMat = getPolygonalMaterial(0x1d4ed8, 0.5, 0.1);
const goldMat = getPolygonalMaterial(0xf59e0b, 0.3, 0.6);
const sandStoneMat = getPolygonalMaterial(0xd97706, 0.8, 0.1);
const obsidianMat = getPolygonalMaterial(0x0f172a, 0.4, 0.4);
const lavaMat = getPolygonalMaterial(0xef4444, 0.2, 0.8);
const waterMat = getPolygonalMaterial(0x06b6d4, 0.3, 0.5);

/**
 * Builds a 3D low-poly tree based on biome type
 */
export function createWorldTree(type: 'pine' | 'oak' | 'palm' = 'oak'): THREE.Group {
  const group = new THREE.Group();

  if (type === 'pine') {
    // Tall Alpine Pine
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.35, 2.0, 5), woodMat);
    trunk.position.y = 1.0;
    trunk.castShadow = true;
    group.add(trunk);

    const pineMat = getPolygonalMaterial(0x14532d, 0.6, 0.1);
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6 - i * 0.35, 1.8, 6), pineMat);
      cone.position.y = 2.2 + i * 1.1;
      cone.castShadow = true;
      group.add(cone);
    }
  } else if (type === 'palm') {
    // Tropical Oasis Palm
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 3.2, 5), woodMat);
    trunk.position.y = 1.6;
    trunk.rotation.z = (Math.random() - 0.5) * 0.2;
    trunk.castShadow = true;
    group.add(trunk);

    const frondMat = getPolygonalMaterial(0x15803d, 0.5, 0.1);
    for (let i = 0; i < 5; i++) {
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 1.8), frondMat);
      frond.position.set(0, 3.1, 0.8);
      frond.rotation.x = -0.55;
      frond.rotation.y = (i / 5) * Math.PI * 2;
      frond.castShadow = true;
      group.add(frond);
    }
  } else {
    // Deciduous Oak
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 1.8, 5), woodMat);
    trunk.position.y = 0.9;
    trunk.castShadow = true;
    group.add(trunk);

    const foliageMat = getPolygonalMaterial(0x16a34a, 0.6, 0.1);
    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 0), foliageMat);
    foliage.position.y = 2.6;
    foliage.castShadow = true;
    group.add(foliage);

    const subFoliage = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 0), foliageMat);
    subFoliage.position.set(0.6, 2.2, 0.5);
    subFoliage.castShadow = true;
    group.add(subFoliage);
  }

  return group;
}

/**
 * Builds 3D Town / Castle landmark (Cornelia, Pravoca, Gaia)
 */
export function createTownLandmark(townId: string): THREE.Group {
  const town = new THREE.Group();

  // Central Keep / Castle
  const keep = new THREE.Mesh(new THREE.BoxGeometry(6, 5.5, 6), stoneMat);
  keep.position.y = 2.75;
  keep.castShadow = true;
  town.add(keep);

  const roofMat = townId.includes('pravoca') ? blueRoofMat : redRoofMat;
  const keepRoof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 3.5, 4), roofMat);
  keepRoof.position.y = 7.25;
  keepRoof.rotation.y = Math.PI / 4;
  keepRoof.castShadow = true;
  town.add(keepRoof);

  // 4 Corner Watchtowers
  const towerPositions = [
    { x: -4.5, z: -4.5 },
    { x: 4.5, z: -4.5 },
    { x: -4.5, z: 4.5 },
    { x: 4.5, z: 4.5 },
  ];

  towerPositions.forEach(pos => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 6.5, 6), stoneMat);
    tower.position.set(pos.x, 3.25, pos.z);
    tower.castShadow = true;
    town.add(tower);

    const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.2, 6), roofMat);
    towerRoof.position.set(pos.x, 7.6, pos.z);
    towerRoof.castShadow = true;
    town.add(towerRoof);
  });

  // Surrounding Town Houses
  const housePositions = [
    { x: -7, z: 0, r: 0 },
    { x: 7, z: 1, r: Math.PI / 3 },
    { x: 0, z: 7, r: Math.PI / 2 },
  ];

  housePositions.forEach(hp => {
    const house = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 2.4), darkStoneMat);
    house.position.set(hp.x, 1.1, hp.z);
    house.rotation.y = hp.r;
    house.castShadow = true;
    town.add(house);

    const hRoof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.4, 4), roofMat);
    hRoof.position.set(hp.x, 2.9, hp.z);
    hRoof.rotation.y = hp.r + Math.PI / 4;
    hRoof.castShadow = true;
    town.add(hRoof);
  });

  // Entrance Archway Gate
  const gateLeft = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.5, 1.0), stoneMat);
  gateLeft.position.set(-1.8, 1.75, 5.0);
  const gateRight = new THREE.Mesh(new THREE.BoxGeometry(1.0, 3.5, 1.0), stoneMat);
  gateRight.position.set(1.8, 1.75, 5.0);
  const gateArch = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.9, 1.0), stoneMat);
  gateArch.position.set(0, 3.8, 5.0);
  town.add(gateLeft, gateRight, gateArch);

  // If Port city (Pravoca), add docks and sailboat
  if (townId.includes('pravoca')) {
    const dock = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.4, 10), woodMat);
    dock.position.set(0, 0.2, 9.5);
    town.add(dock);

    const boat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 4.5), woodMat);
    boat.position.set(3.5, 0.2, 12);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.5, 4), woodMat);
    mast.position.set(3.5, 2.0, 12);
    const sail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.2, 2.0), getPolygonalMaterial(0xf8fafc, 0.4));
    sail.position.set(3.5, 2.2, 12.5);
    town.add(boat, mast, sail);
  }

  return town;
}

/**
 * Builds 3D Dungeon / Sanctuary landmark
 */
export function createDungeonLandmark(dungeonId: string): THREE.Group {
  const group = new THREE.Group();

  if (dungeonId.includes('preludio')) {
    // Rocky Cavern Archway with glowing crystals
    const cliff = new THREE.Mesh(new THREE.DodecahedronGeometry(5.5, 1), darkStoneMat);
    cliff.position.y = 3.2;
    cliff.scale.set(1.4, 1.0, 0.8);
    cliff.castShadow = true;
    group.add(cliff);

    // Dark Cave Entrance Tunnel
    const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.2, 4.5, 6), obsidianMat);
    tunnel.rotation.x = Math.PI / 2;
    tunnel.position.set(0, 1.6, 1.2);
    group.add(tunnel);

    // Glowing Purple / Blue Entrance Crystals
    const crystalMat = getPolygonalMaterial(0xa855f7, 0.1, 0.8);
    for (let i = 0; i < 4; i++) {
      const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.4, 5), crystalMat);
      crystal.position.set(-2.0 + i * 1.3, 0.8, 3.0);
      crystal.rotation.z = (Math.random() - 0.5) * 0.4;
      group.add(crystal);
    }
  } else if (dungeonId.includes('terra')) {
    // Ancient Desert Sandstone Pyramid / Mastaba
    const pyramid = new THREE.Mesh(new THREE.ConeGeometry(6.5, 6.0, 4), sandStoneMat);
    pyramid.position.y = 3.0;
    pyramid.rotation.y = Math.PI / 4;
    pyramid.castShadow = true;
    group.add(pyramid);

    // Portal entrance
    const portal = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, 1.5), obsidianMat);
    portal.position.set(0, 1.4, 4.0);
    group.add(portal);

    // Flanking Obelisks
    [-3.5, 3.5].forEach(x => {
      const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.6, 4.8, 4), sandStoneMat);
      obelisk.position.set(x, 2.4, 4.2);
      obelisk.castShadow = true;
      group.add(obelisk);
    });
  } else if (dungeonId.includes('fogo')) {
    // Volcanic Caldera with molten lava core
    const volcano = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 7.5, 5.0, 8), darkStoneMat);
    volcano.position.y = 2.5;
    volcano.castShadow = true;
    group.add(volcano);

    const lavaCore = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.3, 8), lavaMat);
    lavaCore.position.y = 4.9;
    group.add(lavaCore);

    // Glowing rim
    const rim = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.35, 5, 12), lavaMat);
    rim.position.y = 5.0;
    rim.rotation.x = Math.PI / 2;
    group.add(rim);
  } else if (dungeonId.includes('agua')) {
    // Sunken Submerged Shrine with marble pillars
    const base = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.5, 0.8, 8), stoneMat);
    base.position.y = 0.4;
    group.add(base);

    const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.2, 8), waterMat);
    waterPool.position.y = 0.85;
    group.add(waterPool);

    // Ring of 6 Marble Columns
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const px = Math.cos(angle) * 3.8;
      const pz = Math.sin(angle) * 3.8;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 4.5, 6), stoneMat);
      pillar.position.set(px, 2.65, pz);
      pillar.castShadow = true;
      group.add(pillar);
    }
  } else if (dungeonId.includes('ar')) {
    // Mirage Tower (Soaring Desert Minaret)
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.8, 12.0, 7), sandStoneMat);
    tower.position.y = 6.0;
    tower.castShadow = true;
    group.add(tower);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.4, 7, 6), goldMat);
    dome.position.y = 12.8;
    group.add(dome);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.4, 3.5, 5), goldMat);
    spire.position.y = 15.6;
    group.add(spire);
  } else if (dungeonId.includes('desafio')) {
    // Citadel of Trials (Floating Fortress Monoliths)
    const fortress = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 6), stoneMat);
    fortress.position.y = 4.0;
    fortress.castShadow = true;
    group.add(fortress);

    const crown = new THREE.Mesh(new THREE.ConeGeometry(4.5, 3.5, 5), blueRoofMat);
    crown.position.y = 8.7;
    group.add(crown);
  } else if (dungeonId.includes('final')) {
    // Chaos Temple (Spire of Chaos)
    const temple = new THREE.Mesh(new THREE.BoxGeometry(6.5, 7.5, 6.5), obsidianMat);
    temple.position.y = 3.75;
    temple.castShadow = true;
    group.add(temple);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(3.8, 6.0, 4), obsidianMat);
    spire.position.y = 10.5;
    spire.rotation.y = Math.PI / 4;
    group.add(spire);

    // Glowing Dark Energy Beacon
    const beacon = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 0), getPolygonalMaterial(0xdc2626, 0.2, 0.9));
    beacon.position.y = 14.5;
    group.add(beacon);
  }

  return group;
}

/**
 * Builds 3D Treasure Chest landmark
 */
export function createTreasureChest(chestId: string): THREE.Group {
  const chest = new THREE.Group();

  // Bottom Box
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.8), woodMat);
  base.position.y = 0.35;
  base.castShadow = true;
  chest.add(base);

  // Curved Lid
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.1, 6), woodMat);
  lid.rotation.z = Math.PI / 2;
  lid.position.y = 0.75;
  lid.castShadow = true;
  chest.add(lid);

  // Gold Bands and Lock
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.12), goldMat);
  lock.position.set(0, 0.55, 0.42);
  chest.add(lock);

  return chest;
}
