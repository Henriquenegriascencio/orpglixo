import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { Player, MapId } from '../types';
import {
  createPolygonalHero,
  createPolygonalEnemy,
  updateCharacterAnimation,
  AnimatedCharacter,
} from '../utils/threeCharacterBuilder';
import {
  WORLD_LANDMARKS,
  Landmark3D,
  tileToWorld3D,
  world3DToTile,
  getSmoothElevation,
  getTileBiomeColor,
  getCachedOverworldMap,
  OVERWORLD_WIDTH,
  OVERWORLD_HEIGHT,
  WORLD_SCALE,
  HALF_WIDTH,
  HALF_HEIGHT,
} from '../utils/world3DMapAdapter';
import {
  createWorldTree,
  createTownLandmark,
  createDungeonLandmark,
  createTreasureChest,
} from '../utils/threeWorldBuilder';
import { MinimapOverlay } from './MinimapOverlay';
import { soundFX } from '../utils/audio';
import { useDeviceMode } from '../context/DeviceModeContext';

interface World3DSceneProps {
  player: Player;
  onMove?: (tileX: number, tileY: number) => void;
  onEncounter: (enemyTypes: string[]) => void;
  onOpenMenu: () => void;
  onEnterTown?: (townId: string) => void;
  onEnterDungeon?: (dungeonId: string) => void;
  onOpenChest?: (chestId: string) => void;
  onBlockedBridge?: () => void;
  isMenuOpen?: boolean;
}

interface World3DMonster {
  id: string;
  x: number;
  z: number;
  originX: number;
  originZ: number;
  type: string;
  char3D: AnimatedCharacter;
  patrolAngle: number;
  radius: number;
}

export const World3DScene: React.FC<World3DSceneProps> = ({
  player,
  onMove,
  onEncounter,
  onOpenMenu,
  onEnterTown,
  onEnterDungeon,
  onOpenChest,
  onBlockedBridge,
  isMenuOpen = false,
}) => {
  const { isMobile } = useDeviceMode();
  const mountRef = useRef<HTMLDivElement>(null);

  // Initial 3D spawn position (default Cornelia area: tile 36, 96)
  const initialSpawn = useMemo(() => {
    let tileX = player.x;
    let tileY = player.y;
    if (tileX === undefined || tileY === undefined || (tileX === 0 && tileY === 0)) {
      tileX = 36;
      tileY = 96;
    }
    return tileToWorld3D(tileX, tileY);
  }, []);

  const [currentTilePos, setCurrentTilePos] = useState<{ x: number; y: number }>(() => {
    let tileX = player.x;
    let tileY = player.y;
    if (tileX === undefined || tileY === undefined || (tileX === 0 && tileY === 0)) {
      tileX = 36;
      tileY = 96;
    }
    return { x: tileX, y: tileY };
  });

  const lastReportedTile = useRef<{ x: number; y: number }>(currentTilePos);

  const playerPosRef = useRef<THREE.Vector3>(
    new THREE.Vector3(
      initialSpawn.x,
      Math.max(0.2, getSmoothElevation(initialSpawn.x, initialSpawn.z) + 0.05),
      initialSpawn.z
    )
  );

  const playerRotationRef = useRef<number>(0);
  const keysPressedRef = useRef<Record<string, boolean>>({});
  const storyFlagsRef = useRef<Record<string, boolean>>(player.storyFlags || {});
  useEffect(() => {
    storyFlagsRef.current = player.storyFlags || {};
  }, [player.storyFlags]);
  const onBlockedBridgeRef = useRef(onBlockedBridge);
  useEffect(() => {
    onBlockedBridgeRef.current = onBlockedBridge;
  }, [onBlockedBridge]);
  const lastBlockedBridgeRef = useRef<number>(0);

  // 3D Engine references
  const party3DRef = useRef<AnimatedCharacter[]>([]);
  const monsters3DRef = useRef<World3DMonster[]>([]);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const activeLandmarkRef = useRef<Landmark3D | null>(null);

  // UI state
  const [currentZoneName, setCurrentZoneName] = useState<string>('REINO DE CORNELIA');
  const [interactionPrompt, setInteractionPrompt] = useState<string | null>(null);
  const [openedChests, setOpenedChests] = useState<Set<string>>(new Set());
  const [isSprinting, setIsSprinting] = useState<boolean>(false);

  const handleLandmarkInteract = () => {
    const lm = activeLandmarkRef.current;
    if (!lm) return;
    soundFX.playSelect();

    if (lm.type === 'town' && onEnterTown) {
      onEnterTown(lm.mapId);
    } else if (lm.type === 'dungeon' && onEnterDungeon) {
      onEnterDungeon(lm.mapId);
    } else if (lm.type === 'chest') {
      soundFX.playSave();
      setOpenedChests((prev) => new Set(prev).add(lm.id));
      if (onOpenChest) onOpenChest(lm.id);
    }
  };

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x38bdf8); // Vibrant fantasy sky blue
    scene.fog = new THREE.FogExp2(0x38bdf8, 0.009);

    // Camera (Third person cinematic chase camera)
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 400);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // Lights
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 1.4);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 2.4);
    sunLight.position.set(60, 90, 50);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 280;
    const d = 75;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    scene.add(sunLight);

    // Ambient colored rim lighting
    const warmRim = new THREE.PointLight(0xf59e0b, 1.5, 120);
    warmRim.position.set(-80, 25, 40);
    scene.add(warmRim);

    // ================= OCEAN WATER PLANE =================
    const oceanGeo = new THREE.PlaneGeometry(HALF_WIDTH * 2.8, HALF_HEIGHT * 2.8, 16, 16);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7, // Vibrant azure blue
      roughness: 0.2,
      metalness: 0.4,
      transparent: true,
      opacity: 0.88,
      flatShading: true,
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.y = -0.55;
    oceanMesh.receiveShadow = true;
    scene.add(oceanMesh);

    // ================= CONTINUOUS TERRAIN MESH =================
    const gridResX = 140;
    const gridResZ = 110;
    const terrainGeo = new THREE.PlaneGeometry(HALF_WIDTH * 2, HALF_HEIGHT * 2, gridResX, gridResZ);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);

      // Smooth elevation with low-poly mountain peaks and rolling plains
      const elev = getSmoothElevation(vx, vz);
      posAttr.setY(i, elev);

      // Biome vertex coloring
      const { tileX, tileY } = world3DToTile(vx, vz);
      const tile = getCachedOverworldMap()[tileY]?.[tileX] || '~';
      const colorHex = getTileBiomeColor(tile);
      const c = new THREE.Color(colorHex);

      // Snow on high mountain summits
      if (elev > 4.5) {
        c.setHex(0xf8fafc);
      } else if (elev > 2.8 && tile === 'M') {
        c.setHex(0x94a3b8);
      }

      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.75,
      metalness: 0.15,
      flatShading: true,
    });

    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    terrainMesh.castShadow = true;
    scene.add(terrainMesh);

    // ================= PROCEDURAL BIOME VEGETATION =================
    const treeTypes: ('pine' | 'oak' | 'palm')[] = ['pine', 'oak', 'palm'];
    for (let i = 0; i < 110; i++) {
      const rx = (Math.random() - 0.5) * (HALF_WIDTH * 1.7);
      const rz = (Math.random() - 0.5) * (HALF_HEIGHT * 1.7);
      const { tileX, tileY } = world3DToTile(rx, rz);
      const tile = getCachedOverworldMap()[tileY]?.[tileX];

      if (tile === 'T' || tile === '.' || tile === 'D') {
        const elev = getSmoothElevation(rx, rz);
        if (elev > 0.15 && elev < 4.0) {
          const type: 'pine' | 'oak' | 'palm' =
            tile === 'T' ? 'pine' : tile === 'D' ? 'palm' : 'oak';
          const tree = createWorldTree(type);
          tree.position.set(rx, elev, rz);
          scene.add(tree);
        }
      }
    }

    // ================= 3D WORLD LANDMARKS =================
    WORLD_LANDMARKS.forEach((lm) => {
      let landmarkMesh: THREE.Group | THREE.Mesh | null = null;
      const elev = Math.max(0.1, getSmoothElevation(lm.worldX, lm.worldZ));

      if (lm.type === 'town') {
        landmarkMesh = createTownLandmark(lm.id);
      } else if (lm.type === 'dungeon') {
        landmarkMesh = createDungeonLandmark(lm.id);
      } else if (lm.type === 'chest') {
        landmarkMesh = createTreasureChest(lm.id);
      }

      if (landmarkMesh) {
        landmarkMesh.position.set(lm.worldX, elev, lm.worldZ);
        scene.add(landmarkMesh);
      }
    });

    // ================= 3D PARTY HEROES =================
    const partyChars: AnimatedCharacter[] = [];
    const partyMembers =
      player.party && player.party.length > 0
        ? player.party
        : [
            {
              id: 'p1',
              name: 'Guerreiro',
              heroClass: 'Guerreiro',
              level: 1,
              exp: 0,
              stats: {} as any,
              weapon: {} as any,
              emoji: '⚔️',
              magics: [],
            },
          ];

    partyMembers.forEach((hero, idx) => {
      const char = createPolygonalHero(hero.heroClass || 'Guerreiro', hero.name);
      const spawnElev = Math.max(
        0.2,
        getSmoothElevation(playerPosRef.current.x, playerPosRef.current.z + idx * 1.5) + 0.05
      );
      char.root.position.set(playerPosRef.current.x, spawnElev, playerPosRef.current.z + idx * 1.5);
      char.root.rotation.y = Math.PI;
      scene.add(char.root);
      partyChars.push(char);
    });
    party3DRef.current = partyChars;

    // ================= 3D PATROLLING MONSTERS =================
    const monsters: World3DMonster[] = [];
    const mobSpawns = [
      { tileX: 42, tileY: 90, type: 'goblin', radius: 4 },
      { tileX: 30, tileY: 100, type: 'wolf', radius: 5 },
      { tileX: 52, tileY: 82, type: 'goblin', radius: 6 },
      { tileX: 78, tileY: 92, type: 'wolf', radius: 5 },
      { tileX: 115, tileY: 80, type: 'shadow', radius: 6 },
      { tileX: 28, tileY: 48, type: 'specter', radius: 6 },
      { tileX: 68, tileY: 52, type: 'gargoyle', radius: 7 },
      { tileX: 138, tileY: 100, type: 'shadow', radius: 5 },
    ];

    mobSpawns.forEach((sp, idx) => {
      const { x, z } = tileToWorld3D(sp.tileX, sp.tileY);
      const char = createPolygonalEnemy(sp.type, `overworld_enemy_${idx}`);
      const elev = Math.max(0.2, getSmoothElevation(x, z));
      char.root.position.set(x, elev, z);
      scene.add(char.root);

      monsters.push({
        id: `overworld_mob_${idx}`,
        x,
        z,
        originX: x,
        originZ: z,
        type: sp.type,
        char3D: char,
        patrolAngle: Math.random() * Math.PI * 2,
        radius: sp.radius,
      });
    });
    monsters3DRef.current = monsters;

    // ================= KEYBOARD & INPUT HANDLING =================
    const onKeyDown = (e: KeyboardEvent) => {
      const keyLower = e.key.toLowerCase();
      keysPressedRef.current[keyLower] = true;
      keysPressedRef.current[e.key] = true;

      // Hotkey: TECLA M abre o menu geral
      if (keyLower === 'm') {
        soundFX.playSelect();
        onOpenMenu();
        return;
      }

      // Hotkey: E ou ESPACO interage com o local em foco
      if (keyLower === 'e' || e.key === ' ') {
        handleLandmarkInteract();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const keyLower = e.key.toLowerCase();
      keysPressedRef.current[keyLower] = false;
      keysPressedRef.current[e.key] = false;
    };

    const onBlur = () => {
      keysPressedRef.current = {};
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    // ================= ANIMATION & GAME LOOP =================
    let lastTime = performance.now();
    let animId: number;

    const gameLoop = (time: number) => {
      animId = requestAnimationFrame(gameLoop);
      const delta = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      const keys = keysPressedRef.current;
      const isRunning = !!(keys['shift'] || keys['Shift'] || isSprinting);
      const moveSpeed = (isRunning ? 12.0 : 7.2) * delta;
      let isMoving = false;

      // Movement vector based on WASD or Arrow Keys
      const moveDir = new THREE.Vector3();
      if (keys['w'] || keys['W'] || keys['arrowup'] || keys['ArrowUp']) moveDir.z -= 1;
      if (keys['s'] || keys['S'] || keys['arrowdown'] || keys['ArrowDown']) moveDir.z += 1;
      if (keys['a'] || keys['A'] || keys['arrowleft'] || keys['ArrowLeft']) moveDir.x -= 1;
      if (keys['d'] || keys['D'] || keys['arrowright'] || keys['ArrowRight']) moveDir.x += 1;

      if (moveDir.lengthSq() > 0) {
        moveDir.normalize();
        isMoving = true;

        const targetAngle = Math.atan2(moveDir.x, moveDir.z);
        playerRotationRef.current = targetAngle;

        const currentX = playerPosRef.current.x;
        const currentZ = playerPosRef.current.z;
        const currentElev = getSmoothElevation(currentX, currentZ);

        // Try movement along X (axis-independent sliding)
        const nextX = Math.max(-HALF_WIDTH * 0.95, Math.min(HALF_WIDTH * 0.95, currentX + moveDir.x * moveSpeed));
        const { tileX: txX, tileY: tyX } = world3DToTile(nextX, currentZ);
        const tileXType = getCachedOverworldMap()[tyX]?.[txX] || '~';
        const elevX = getSmoothElevation(nextX, currentZ);
        const isRoyalBridgeX = txX >= 84 && txX <= 88 && (tyX === 77 || tyX === 78);
        const bridgeBlockedX = isRoyalBridgeX && !storyFlagsRef.current['cornelia_bridge_unlocked'];
        const canMoveX = !bridgeBlockedX && (tileXType !== '~' || elevX > -0.35 || elevX > currentElev);

        // Try movement along Z (axis-independent sliding)
        const nextZ = Math.max(-HALF_HEIGHT * 0.95, Math.min(HALF_HEIGHT * 0.95, currentZ + moveDir.z * moveSpeed));
        const { tileX: txZ, tileY: tyZ } = world3DToTile(currentX, nextZ);
        const tileZType = getCachedOverworldMap()[tyZ]?.[txZ] || '~';
        const elevZ = getSmoothElevation(currentX, nextZ);
        const isRoyalBridgeZ = txZ >= 84 && txZ <= 88 && (tyZ === 77 || tyZ === 78);
        const bridgeBlockedZ = isRoyalBridgeZ && !storyFlagsRef.current['cornelia_bridge_unlocked'];
        const canMoveZ = !bridgeBlockedZ && (tileZType !== '~' || elevZ > -0.35 || elevZ > currentElev);

        if (bridgeBlockedX || bridgeBlockedZ) {
          const now = performance.now();
          if (now - lastBlockedBridgeRef.current > 700) {
            lastBlockedBridgeRef.current = now;
            onBlockedBridgeRef.current?.();
          }
        }

        if (canMoveX) {
          playerPosRef.current.x = nextX;
        }
        if (canMoveZ) {
          playerPosRef.current.z = nextZ;
        }

        const newElev = getSmoothElevation(playerPosRef.current.x, playerPosRef.current.z);
        playerPosRef.current.y = Math.max(0.15, newElev + 0.05);

        // Real-time tile synchronization for minimap
        const { tileX: curTileX, tileY: curTileY } = world3DToTile(playerPosRef.current.x, playerPosRef.current.z);
        if (curTileX !== lastReportedTile.current.x || curTileY !== lastReportedTile.current.y) {
          lastReportedTile.current = { x: curTileX, y: curTileY };
          setCurrentTilePos({ x: curTileX, y: curTileY });
          if (onMove) onMove(curTileX, curTileY);
        }
      }

      // Update Party Leader 3D model
      if (party3DRef.current.length > 0) {
        const leader = party3DRef.current[0];
        leader.root.position.copy(playerPosRef.current);
        leader.root.rotation.y = THREE.MathUtils.lerp(
          leader.root.rotation.y,
          playerRotationRef.current,
          delta * 12
        );
        updateCharacterAnimation(leader, delta, isMoving ? (isRunning ? 'run' : 'walk') : 'idle');

        // Party members follow smoothly behind leader
        for (let i = 1; i < party3DRef.current.length; i++) {
          const follower = party3DRef.current[i];
          const prev = party3DRef.current[i - 1];
          const distToPrev = follower.root.position.distanceTo(prev.root.position);
          const targetDist = 1.65;

          if (distToPrev > targetDist) {
            const dir = new THREE.Vector3().subVectors(prev.root.position, follower.root.position).normalize();
            follower.root.position.addScaledVector(dir, moveSpeed * 1.15);
            follower.root.position.y = Math.max(
              0.15,
              getSmoothElevation(follower.root.position.x, follower.root.position.z) + 0.05
            );
            follower.root.rotation.y = THREE.MathUtils.lerp(
              follower.root.rotation.y,
              Math.atan2(dir.x, dir.z),
              delta * 8
            );
            updateCharacterAnimation(follower, delta, isRunning ? 'run' : 'walk');
          } else {
            updateCharacterAnimation(follower, delta, 'idle');
          }
        }
      }

      // Third-Person Cinematic Camera follow behind leader
      if (cameraRef.current) {
        const camOffset = new THREE.Vector3(0, 6.2, 10.5);
        const targetCamPos = playerPosRef.current.clone().add(camOffset);
        cameraRef.current.position.lerp(targetCamPos, delta * 6.0);
        cameraRef.current.lookAt(
          playerPosRef.current.x,
          playerPosRef.current.y + 1.8,
          playerPosRef.current.z
        );
      }

      // Animate Patrolling Monsters
      for (const mob of monsters3DRef.current) {
        mob.patrolAngle += delta * 0.5;
        mob.x = mob.originX + Math.cos(mob.patrolAngle) * mob.radius;
        mob.z = mob.originZ + Math.sin(mob.patrolAngle) * mob.radius;
        const mobElev = getSmoothElevation(mob.x, mob.z);

        mob.char3D.root.position.set(mob.x, Math.max(0.2, mobElev), mob.z);
        mob.char3D.root.rotation.y = mob.patrolAngle + Math.PI / 2;
        updateCharacterAnimation(mob.char3D, delta, 'walk');

        // Collision / Battle start detection
        const distToPlayer = playerPosRef.current.distanceTo(mob.char3D.root.position);
        if (distToPlayer < 2.5) {
          soundFX.playEncounter();
          const secondaryEnemy = mob.type === 'goblin' ? 'wolf' : mob.type === 'wolf' ? 'shadow' : 'specter';
          onEncounter([mob.type, secondaryEnemy]);
          break;
        }
      }

      // Proximity check for nearest landmark
      let nearestLandmark: Landmark3D | null = null;
      let minDistance = 9.5;

      for (const lm of WORLD_LANDMARKS) {
        const dist = playerPosRef.current.distanceTo(new THREE.Vector3(lm.worldX, playerPosRef.current.y, lm.worldZ));
        if (dist < minDistance) {
          minDistance = dist;
          nearestLandmark = lm;
        }
      }

      activeLandmarkRef.current = nearestLandmark;

      if (nearestLandmark) {
        const suffix = isMobile ? 'TOQUE AQUI' : 'PRESSIONE E OU ESPACO';
        if (nearestLandmark.type === 'town') {
          setInteractionPrompt(`ENTRAR EM ${nearestLandmark.name} - ${suffix}`);
        } else if (nearestLandmark.type === 'dungeon') {
          setInteractionPrompt(`ENTRAR NA ${nearestLandmark.name} - ${suffix}`);
        } else if (nearestLandmark.type === 'chest') {
          const isOpened = openedChests.has(nearestLandmark.id);
          setInteractionPrompt(
            isOpened ? `${nearestLandmark.name} JA COLETADO` : `ABRIR ${nearestLandmark.name} - ${suffix}`
          );
        }
      } else {
        setInteractionPrompt(null);
      }

      // Update current dynamic zone name in HUD based on player position
      const px = playerPosRef.current.x;
      const pz = playerPosRef.current.z;
      if (pz > 40 && px < 0) {
        setCurrentZoneName('REINO DE CORNELIA');
      } else if (pz > 40 && px >= 0) {
        setCurrentZoneName('VALES DO PRELUDIO E MONTE GULG');
      } else if (px > 50 && pz <= 40 && pz > -30) {
        setCurrentZoneName('LITORAL DE PRAVOCA E RECIFES');
      } else if (px < -30 && pz < 40 && pz > -50) {
        setCurrentZoneName('DESERTO DO SANTUARIO DA TERRA');
      } else if (pz <= -50) {
        setCurrentZoneName('TERRAS ALTAS DO NORTE E GAIA');
      } else {
        setCurrentZoneName('PLANALTO CENTRAL DOS DESAFIOS');
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(gameLoop);

    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [openedChests, isSprinting, isMobile]);

  return (
    <div className="relative w-full h-full select-none overflow-hidden bg-slate-950 font-mono">
      {/* 3D WebGL Canvas */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full z-0" />

      {/* Top Left: Zone Indicator and Navigation Guide */}
      <div className={`absolute top-2.5 left-2.5 sm:top-3 sm:left-4 z-10 flex flex-col gap-1.5 pointer-events-none ${isMobile ? 'max-w-[calc(100vw-165px)]' : ''}`}>
        <div className="flex items-center gap-2 bg-black/80 border border-yellow-500/80 px-3 py-1.5 rounded-lg text-white font-black text-[11px] sm:text-xs uppercase shadow-xl backdrop-blur-xs">
          {!isMobile && <span className="text-yellow-400">ZONA ATUAL:</span>}
          <span className="text-cyan-300 tracking-wider truncate">{currentZoneName}</span>
        </div>

        {isMobile ? (
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              onClick={onOpenMenu}
              className="min-h-[40px] px-3.5 py-1.5 bg-slate-900/90 border border-cyan-300/70 rounded-lg text-cyan-300 active:bg-cyan-500 active:text-black cursor-pointer font-black text-xs uppercase shadow-lg"
            >
              MENU
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 bg-black/75 border border-white/20 px-3 py-1 rounded-md text-[11px] font-bold text-stone-300 uppercase shadow-md backdrop-blur-xs pointer-events-auto">
            <span className="text-white">WASD / SETAS - ANDAR</span>
            <span className="text-stone-500">|</span>
            <button
              onClick={onOpenMenu}
              className="text-cyan-300 hover:text-cyan-200 cursor-pointer font-black"
            >
              TECLA M - MENU
            </button>
          </div>
        )}
      </div>

      {/* Bottom Right: Translucent 2D Minimap Overlay (somente apos obter o mapa do Rei de Cornelia) */}
      {!!player.storyFlags?.['map_unlocked'] && (
        <MinimapOverlay
          mapId="OVERWORLD"
          playerPos={currentTilePos}
          isMenuOpen={isMenuOpen}
          position="bottom-right"
        />
      )}

      {/* Bottom Center: Dynamic Proximity Interaction Prompt */}
      {interactionPrompt && (
        <button
          onClick={handleLandmarkInteract}
          className="absolute bottom-20 sm:bottom-8 left-1/2 -translate-x-1/2 z-20 min-h-[44px] max-w-[90vw] bg-yellow-400 hover:bg-yellow-300 active:scale-95 text-slate-950 font-black px-5 py-2.5 rounded-xl border-2 border-white shadow-[0_0_25px_rgba(250,204,21,0.9)] text-xs sm:text-sm tracking-wider uppercase text-center pointer-events-auto cursor-pointer"
        >
          {interactionPrompt}
        </button>
      )}

      {/* Bottom Left: Virtual D-Pad for Direct Touch & Mouse Walking */}
      <div className="absolute bottom-5 left-4 sm:bottom-6 sm:left-6 z-20 flex flex-col items-center gap-1 select-none pointer-events-auto opacity-85 hover:opacity-100 transition-opacity touch-none-select">
        <button
          onMouseDown={() => { keysPressedRef.current['w'] = true; }}
          onMouseUp={() => { keysPressedRef.current['w'] = false; }}
          onMouseLeave={() => { keysPressedRef.current['w'] = false; }}
          onTouchStart={(e) => { e.preventDefault(); keysPressedRef.current['w'] = true; }}
          onTouchEnd={(e) => { e.preventDefault(); keysPressedRef.current['w'] = false; }}
          className={`${isMobile ? 'w-12 h-12' : 'w-11 h-11'} bg-black/85 hover:bg-black active:bg-yellow-400 active:text-black border-2 border-white/30 rounded-xl flex items-center justify-center text-white font-black text-base shadow-xl cursor-pointer`}
        >
          ▲
        </button>
        <div className="flex gap-1">
          <button
            onMouseDown={() => { keysPressedRef.current['a'] = true; }}
            onMouseUp={() => { keysPressedRef.current['a'] = false; }}
            onMouseLeave={() => { keysPressedRef.current['a'] = false; }}
            onTouchStart={(e) => { e.preventDefault(); keysPressedRef.current['a'] = true; }}
            onTouchEnd={(e) => { e.preventDefault(); keysPressedRef.current['a'] = false; }}
            className={`${isMobile ? 'w-12 h-12' : 'w-11 h-11'} bg-black/85 hover:bg-black active:bg-yellow-400 active:text-black border-2 border-white/30 rounded-xl flex items-center justify-center text-white font-black text-base shadow-xl cursor-pointer`}
          >
            ◀
          </button>
          <button
            onMouseDown={() => { keysPressedRef.current['s'] = true; }}
            onMouseUp={() => { keysPressedRef.current['s'] = false; }}
            onMouseLeave={() => { keysPressedRef.current['s'] = false; }}
            onTouchStart={(e) => { e.preventDefault(); keysPressedRef.current['s'] = true; }}
            onTouchEnd={(e) => { e.preventDefault(); keysPressedRef.current['s'] = false; }}
            className={`${isMobile ? 'w-12 h-12' : 'w-11 h-11'} bg-black/85 hover:bg-black active:bg-yellow-400 active:text-black border-2 border-white/30 rounded-xl flex items-center justify-center text-white font-black text-base shadow-xl cursor-pointer`}
          >
            ▼
          </button>
          <button
            onMouseDown={() => { keysPressedRef.current['d'] = true; }}
            onMouseUp={() => { keysPressedRef.current['d'] = false; }}
            onMouseLeave={() => { keysPressedRef.current['d'] = false; }}
            onTouchStart={(e) => { e.preventDefault(); keysPressedRef.current['d'] = true; }}
            onTouchEnd={(e) => { e.preventDefault(); keysPressedRef.current['d'] = false; }}
            className={`${isMobile ? 'w-12 h-12' : 'w-11 h-11'} bg-black/85 hover:bg-black active:bg-yellow-400 active:text-black border-2 border-white/30 rounded-xl flex items-center justify-center text-white font-black text-base shadow-xl cursor-pointer`}
          >
            ▶
          </button>
        </div>
      </div>

      {/* Bottom Right: Sprint Toggle Button */}
      <button
        onClick={() => {
          setIsSprinting((prev) => !prev);
        }}
        className={`absolute ${
          player.storyFlags?.['map_unlocked']
            ? isMobile
              ? 'bottom-[116px] right-3'
              : 'bottom-[144px] right-3 sm:right-4'
            : 'bottom-5 right-4 sm:bottom-6 sm:right-6'
        } z-20 min-h-[44px] px-4 py-2.5 rounded-xl border-2 font-black text-xs uppercase shadow-xl cursor-pointer pointer-events-auto transition-all ${
          isSprinting
            ? 'bg-yellow-400 text-black border-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.8)]'
            : 'bg-black/80 text-white border-white/30 hover:bg-black/90'
        }`}
      >
        {isSprinting ? 'CORRENDO - ATIVO' : isMobile ? 'CORRER' : 'CORRER - SHIFT'}
      </button>
    </div>
  );
};
