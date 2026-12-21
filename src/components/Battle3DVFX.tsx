import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { normKey, stripAccents } from '../utils/textFormat';

export interface BattleVFXItem {
  id: number;
  type: 'attack' | 'hit' | 'heal' | 'magic' | 'smoke_puff' | 'shockwave';
  value?: string;
  x: number;
  y: number;
  startX?: number;
  startY?: number;
  attackKind?: 'melee' | 'ranged' | 'magic';
  magicKind?: string;
  durationMs?: number;
}

export interface BossDefeatVFXState {
  unitId: string;
  name: string;
  x: number;
  y: number;
  elev: number;
  phase: number;
  flashColor: 'white' | 'red' | 'yellow' | 'none';
  explosions: Array<{ id: number; xOffset: number; yOffset: number; size: number; delay: number; kind: 'huge' | 'small' | 'burst' }>;
}

export interface LiveCameraSnapshot {
  x: number;
  y: number;
  rotX: number;
  rotZ: number;
  zoom: number;
  isDragging?: boolean;
}

interface Battle3DVFXProps {
  effects: BattleVFXItem[];
  bossDefeatState: BossDefeatVFXState | null;
  elevations: number[][];
  combatSpeed: '1x' | '2x';
  is3D: boolean;
  boardRef?: React.RefObject<HTMLDivElement | null>;
  cameraRigRef?: React.RefObject<HTMLDivElement | null>;
  containerRef?: React.RefObject<HTMLDivElement | null>;
  liveCameraRef?: React.MutableRefObject<LiveCameraSnapshot | null>;
  rotX?: number;
  rotZ?: number;
  cameraX?: number;
  cameraY?: number;
  zoom?: number;
  isDragging?: boolean;
}

interface ActiveAnimation {
  update: (delta: number) => boolean; // return true if finished
  cleanup: () => void;
}

// Helper to create crisp 16-bit pixel art textures with NearestFilter
const createPixelTexture = (
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void
): THREE.Texture => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    draw(ctx);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
};

export const Battle3DVFX: React.FC<Battle3DVFXProps> = ({
  effects,
  bossDefeatState,
  elevations,
  combatSpeed,
  is3D,
  boardRef,
  cameraRigRef,
  containerRef: externalContainerRef,
  liveCameraRef,
  rotX = 50,
  rotZ = 35,
  cameraX = 0,
  cameraY = 0,
  zoom = 1,
  isDragging = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const boardGroupRef = useRef<THREE.Group | null>(null);
  const animationsRef = useRef<ActiveAnimation[]>([]);
  const handledEffectsRef = useRef<Set<number>>(new Set());
  const speedRef = useRef<number>(1);
  const elevationsRef = useRef<number[][]>(elevations);
  const textureCacheRef = useRef<Map<string, THREE.Texture>>(new Map());
  const unitPlaneGeoRef = useRef<THREE.PlaneGeometry | null>(null);
  const unitBoxGeoRef = useRef<THREE.BoxGeometry | null>(null);
  const isSoftwareWebGLRef = useRef<boolean>(false);
  const wakeLoopRef = useRef<(() => void) | null>(null);

  const targetCamRef = useRef({ x: cameraX, y: cameraY, rotX, rotZ, zoom, isDragging });
  targetCamRef.current = { x: cameraX, y: cameraY, rotX, rotZ, zoom, isDragging };

  speedRef.current = combatSpeed === '2x' ? 2.0 : 1.0;
  elevationsRef.current = elevations;

  // Converts grid coordinate (0..7) to exact Three.js board space coordinate
  const gridToWorld = (gridX: number, gridY: number, elevOverride?: number) => {
    const rx = Math.max(0, Math.min(7, Math.round(gridX)));
    const ry = Math.max(0, Math.min(7, Math.round(gridY)));
    const elev = elevOverride !== undefined ? elevOverride : (elevationsRef.current[ry]?.[rx] || 0);
    return {
      x: (gridX - 3.5) * 56,
      y: (3.5 - gridY) * 56,
      z: elev * 16 + 24, // Character center height
      groundZ: elev * 16 + 2, // Tile ground surface height
    };
  };

  // Setup Three.js WebGL Scene with Pixel Art alignment
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !is3D) return;

    const width = container.clientWidth || window.innerWidth || 800;
    const height = container.clientHeight || window.innerHeight || 600;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const boardGroup = new THREE.Group();
    boardGroup.rotation.order = 'XYZ';
    scene.add(boardGroup);
    boardGroupRef.current = boardGroup;

    // Perspective matches CSS container perspective (1100px)
    const cssPerspective = 1100;
    const fov = 2 * Math.atan((height / 2) / cssPerspective) * (180 / Math.PI);
    const camera = new THREE.PerspectiveCamera(fov, width / height, 1, 4000);
    camera.position.set(0, 0, cssPerspective);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(200, 300, 600);
    scene.add(dirLight);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false, // Crisp pixel edges without blurring
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(1); // 1:1 pixel rendering for crisp retro appearance
    renderer.setClearColor(0x000000, 0);
    rendererRef.current = renderer;

    // Detect software WebGL rasterizers so voxel counts stay smooth on CPU renderers
    try {
      const gl = renderer.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const rendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
        isSoftwareWebGLRef.current = /SwiftShader|llvmpipe|Software|Microsoft Basic/i.test(rendererStr);
      }
    } catch {
      isSoftwareWebGLRef.current = false;
    }

    unitPlaneGeoRef.current = new THREE.PlaneGeometry(1, 1);
    unitBoxGeoRef.current = new THREE.BoxGeometry(1, 1, 1);

    container.appendChild(renderer.domElement);

    // Cache container center to avoid calling getBoundingClientRect() on container every frame
    let cachedContainerCenterX = width / 2;
    let cachedContainerCenterY = height / 2;
    const refreshContainerMetrics = () => {
      const cEl = externalContainerRef?.current || container;
      const rect = cEl.getBoundingClientRect();
      cachedContainerCenterX = rect.left + rect.width / 2;
      cachedContainerCenterY = rect.top + rect.height / 2;
    };
    refreshContainerMetrics();

    let animationFrameId: number | null = null;
    let lastTime = performance.now();
    let needsFinalClearFrame = false;

    const syncBoardToCamera = () => {
      const liveCam = liveCameraRef?.current;
      if (liveCam && (liveCam.isDragging || targetCamRef.current.isDragging)) {
        boardGroup.position.set(liveCam.x, -liveCam.y, 0);
        boardGroup.scale.set(liveCam.zoom, liveCam.zoom, liveCam.zoom);
        boardGroup.rotation.x = -(liveCam.rotX * Math.PI) / 180;
        boardGroup.rotation.z = -(liveCam.rotZ * Math.PI) / 180;
        return;
      }

      const cameraRigEl = cameraRigRef?.current;
      const boardEl = boardRef?.current;
      const refEl = cameraRigEl || boardEl;
      if (refEl) {
        const rigRect = refEl.getBoundingClientRect();
        const liveCenterX = (rigRect.left + rigRect.width / 2) - cachedContainerCenterX;
        const liveCenterY = (rigRect.top + rigRect.height / 2) - cachedContainerCenterY;

        const targetRotX = liveCam ? liveCam.rotX : targetCamRef.current.rotX;
        const targetRotZ = liveCam ? liveCam.rotZ : targetCamRef.current.rotZ;
        let liveZoom = liveCam ? liveCam.zoom : targetCamRef.current.zoom;
        if (cameraRigEl && cameraRigEl.offsetWidth > 0) {
          liveZoom = rigRect.width / cameraRigEl.offsetWidth;
        }

        boardGroup.position.set(liveCenterX, -liveCenterY, 0);
        boardGroup.scale.set(liveZoom, liveZoom, liveZoom);
        boardGroup.rotation.x = -(targetRotX * Math.PI) / 180;
        boardGroup.rotation.z = -(targetRotZ * Math.PI) / 180;
      } else {
        const target = liveCam || targetCamRef.current;
        boardGroup.position.set(target.x, -target.y, 0);
        boardGroup.scale.set(target.zoom, target.zoom, target.zoom);
        boardGroup.rotation.x = -(target.rotX * Math.PI) / 180;
        boardGroup.rotation.z = -(target.rotZ * Math.PI) / 180;
      }
    };

    const animate = () => {
      animationFrameId = null;
      if (typeof document !== 'undefined' && document.hidden) {
        animationFrameId = requestAnimationFrame(animate);
        return;
      }
      const now = performance.now();
      const rawDelta = (now - lastTime) / 1000;
      lastTime = now;
      const delta = Math.min(rawDelta, 0.1) * speedRef.current;

      const activeAnims = animationsRef.current;
      if (activeAnims.length === 0 && !needsFinalClearFrame) {
        return;
      }

      if (activeAnims.length > 0) {
        syncBoardToCamera();
        for (let i = activeAnims.length - 1; i >= 0; i--) {
          const anim = activeAnims[i];
          const isDone = anim.update(delta);
          if (isDone) {
            anim.cleanup();
            activeAnims.splice(i, 1);
          }
        }
        needsFinalClearFrame = activeAnims.length === 0;
      } else {
        needsFinalClearFrame = false;
      }

      renderer.render(scene, camera);

      if (activeAnims.length > 0 || needsFinalClearFrame) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    const wakeLoop = () => {
      if (animationFrameId === null) {
        lastTime = performance.now();
        animationFrameId = requestAnimationFrame(animate);
      }
    };
    wakeLoopRef.current = wakeLoop;

    // Initial clear render so canvas starts transparent and clean
    renderer.render(scene, camera);

    const updateSize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth || window.innerWidth || 800;
      const h = container.clientHeight || window.innerHeight || 600;
      camera.aspect = w / h;
      camera.fov = 2 * Math.atan((h / 2) / cssPerspective) * (180 / Math.PI);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      refreshContainerMetrics();
      if (animationsRef.current.length > 0) {
        wakeLoop();
      }
    };

    const resizeObserver = new ResizeObserver(() => updateSize());
    resizeObserver.observe(container);
    window.addEventListener('resize', updateSize);

    return () => {
      wakeLoopRef.current = null;
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      animationsRef.current.forEach(anim => anim.cleanup());
      animationsRef.current = [];
      textureCacheRef.current.forEach(tex => tex.dispose());
      textureCacheRef.current.clear();
      unitPlaneGeoRef.current?.dispose();
      unitPlaneGeoRef.current = null;
      unitBoxGeoRef.current?.dispose();
      unitBoxGeoRef.current = null;
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      scene.clear();
    };
  }, [is3D]);

  const getCachedTexture = (key: string, builder: () => THREE.Texture): THREE.Texture => {
    const existing = textureCacheRef.current.get(key);
    if (existing) return existing;
    const created = builder();
    textureCacheRef.current.set(key, created);
    return created;
  };

  // -------------------------------------------------------------
  // PIXEL ART TEXTURE GENERATORS (CACHED)
  // -------------------------------------------------------------

  // 16-bit Pixel Slash Texture
  const getPixelSlashTexture = (colorHex: number): THREE.Texture => {
    return getCachedTexture(`slash_${colorHex}`, () => createPixelTexture(64, 64, (ctx) => {
      const colorStr = '#' + colorHex.toString(16).padStart(6, '0');
      const pixelBlocks = [
        { x: 8, y: 52, s: 6 },
        { x: 12, y: 44, s: 7 },
        { x: 18, y: 35, s: 8 },
        { x: 25, y: 26, s: 9 },
        { x: 34, y: 18, s: 9 },
        { x: 44, y: 13, s: 8 },
        { x: 52, y: 10, s: 6 },
        { x: 57, y: 8, s: 4 },
      ];
      ctx.fillStyle = '#000000';
      pixelBlocks.forEach(b => ctx.fillRect(b.x - 2, b.y - 2, b.s + 4, b.s + 4));
      ctx.fillStyle = colorStr;
      pixelBlocks.forEach(b => ctx.fillRect(b.x, b.y, b.s, b.s));
      ctx.fillStyle = '#ffffff';
      pixelBlocks.slice(1, -1).forEach(b => ctx.fillRect(b.x + 2, b.y + 2, Math.max(2, b.s - 4), Math.max(2, b.s - 4)));
    }));
  };

  // 16-bit Pixel Flame Cluster
  const getPixelFireTexture = (isFlare: boolean): THREE.Texture => {
    return getCachedTexture(`fire_${isFlare ? '1' : '0'}`, () => createPixelTexture(48, 48, (ctx) => {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(8, 20, 32, 24);
      ctx.fillRect(12, 12, 24, 12);
      ctx.fillRect(18, 4, 12, 10);

      ctx.fillStyle = isFlare ? '#dc2626' : '#ea580c';
      ctx.fillRect(10, 22, 28, 20);
      ctx.fillRect(14, 14, 20, 10);
      ctx.fillRect(20, 6, 8, 8);

      ctx.fillStyle = isFlare ? '#f97316' : '#facc15';
      ctx.fillRect(14, 24, 20, 16);
      ctx.fillRect(16, 16, 16, 10);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(18, 26, 12, 12);
      ctx.fillRect(20, 18, 8, 8);
    }));
  };

  // 16-bit Pixel Ice Diamond
  const getPixelIceTexture = (): THREE.Texture => {
    return getCachedTexture('ice', () => createPixelTexture(48, 48, (ctx) => {
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(20, 4, 8, 8);
      ctx.fillRect(14, 12, 20, 12);
      ctx.fillRect(8, 24, 32, 12);
      ctx.fillRect(14, 36, 20, 6);
      ctx.fillRect(20, 42, 8, 4);

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(22, 6, 4, 6);
      ctx.fillRect(16, 14, 16, 8);
      ctx.fillRect(10, 24, 14, 10);
      ctx.fillRect(16, 36, 8, 4);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(22, 8, 3, 4);
      ctx.fillRect(18, 16, 4, 4);
      ctx.fillRect(12, 25, 4, 4);
    }));
  };

  // 16-bit Jagged Pixel Lightning Bolt
  const getPixelLightningTexture = (): THREE.Texture => {
    return getCachedTexture('lightning', () => createPixelTexture(32, 96, (ctx) => {
      const steps = [
        { x: 16, y: 0, w: 6, h: 18 },
        { x: 12, y: 16, w: 10, h: 6 },
        { x: 10, y: 20, w: 6, h: 22 },
        { x: 14, y: 40, w: 12, h: 6 },
        { x: 18, y: 44, w: 6, h: 26 },
        { x: 12, y: 68, w: 12, h: 6 },
        { x: 10, y: 72, w: 6, h: 22 },
      ];
      ctx.fillStyle = '#000000';
      steps.forEach(s => ctx.fillRect(s.x - 2, s.y, s.w + 4, s.h));
      ctx.fillStyle = '#fef08a';
      steps.forEach(s => ctx.fillRect(s.x, s.y, s.w, s.h));
      ctx.fillStyle = '#ffffff';
      steps.forEach(s => ctx.fillRect(s.x + 1, s.y + 1, Math.max(2, s.w - 2), s.h - 2));
    }));
  };

  // 16-bit Pixel Sparkle Star
  const getPixelSparkleTexture = (colorStr: string): THREE.Texture => {
    return getCachedTexture(`sparkle_${colorStr}`, () => createPixelTexture(24, 24, (ctx) => {
      ctx.fillStyle = '#000000';
      ctx.fillRect(10, 2, 4, 20);
      ctx.fillRect(2, 10, 20, 4);
      ctx.fillRect(8, 8, 8, 8);

      ctx.fillStyle = colorStr;
      ctx.fillRect(11, 4, 2, 16);
      ctx.fillRect(4, 11, 16, 2);
      ctx.fillRect(9, 9, 6, 6);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(11, 11, 2, 2);
    }));
  };

  // 16-bit Pixel Explosion Burst
  const getPixelExplosionTexture = (): THREE.Texture => {
    return getCachedTexture('explosion', () => createPixelTexture(64, 64, (ctx) => {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(12, 12, 40, 40);
      ctx.fillRect(20, 4, 24, 56);
      ctx.fillRect(4, 20, 56, 24);

      ctx.fillStyle = '#ea580c';
      ctx.fillRect(16, 16, 32, 32);
      ctx.fillRect(24, 8, 16, 48);
      ctx.fillRect(8, 24, 48, 16);

      ctx.fillStyle = '#fde047';
      ctx.fillRect(20, 20, 24, 24);
      ctx.fillRect(26, 14, 12, 36);
      ctx.fillRect(14, 26, 36, 12);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(26, 26, 12, 12);
    }));
  };

  // 16-bit Pixel Arrow
  const getPixelArrowTexture = (colorStr: string): THREE.Texture => {
    return getCachedTexture(`arrow_${colorStr}`, () => createPixelTexture(48, 24, (ctx) => {
      ctx.fillStyle = '#000000';
      ctx.fillRect(2, 6, 4, 12);
      ctx.fillRect(6, 8, 4, 8);
      ctx.fillRect(10, 10, 24, 4);
      ctx.fillRect(34, 8, 4, 8);
      ctx.fillRect(38, 6, 4, 12);
      ctx.fillRect(42, 9, 4, 6);

      ctx.fillStyle = colorStr;
      ctx.fillRect(3, 7, 2, 10);
      ctx.fillRect(10, 11, 24, 2);
      ctx.fillRect(35, 9, 2, 6);
      ctx.fillRect(39, 7, 2, 10);
      ctx.fillRect(43, 10, 2, 4);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(39, 10, 3, 3);
    }));
  };

  // 16-bit Pixel Smoke Puff
  const getPixelSmokeTexture = (): THREE.Texture => {
    return getCachedTexture('smoke', () => createPixelTexture(32, 32, (ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(6, 6, 20, 20);
      ctx.fillRect(10, 2, 12, 28);
      ctx.fillRect(2, 10, 28, 12);

      ctx.fillStyle = '#64748b';
      ctx.fillRect(8, 8, 16, 16);
      ctx.fillRect(12, 4, 8, 24);
      ctx.fillRect(4, 12, 24, 8);

      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(10, 10, 8, 8);
      ctx.fillRect(18, 14, 6, 6);
    }));
  };

  // 16-bit Pixel Ground Shockwave Ring
  const getPixelRingTexture = (colorStr: string): THREE.Texture => {
    return getCachedTexture(`ring_${colorStr}`, () => createPixelTexture(64, 64, (ctx) => {
      ctx.fillStyle = '#000000';
      ctx.fillRect(20, 4, 24, 4);
      ctx.fillRect(20, 56, 24, 4);
      ctx.fillRect(4, 20, 4, 24);
      ctx.fillRect(56, 20, 4, 24);
      ctx.fillRect(10, 10, 12, 4);
      ctx.fillRect(42, 10, 12, 4);
      ctx.fillRect(10, 50, 12, 4);
      ctx.fillRect(42, 50, 12, 4);

      ctx.fillStyle = colorStr;
      ctx.fillRect(22, 6, 20, 2);
      ctx.fillRect(22, 56, 20, 2);
      ctx.fillRect(6, 22, 2, 20);
      ctx.fillRect(56, 22, 2, 20);
      ctx.fillRect(12, 12, 8, 2);
      ctx.fillRect(44, 12, 8, 2);
      ctx.fillRect(12, 50, 8, 2);
      ctx.fillRect(44, 50, 8, 2);
    }));
  };

  // FF6 Fire Orb
  const getPixelFireOrbTexture = (): THREE.Texture => {
    return getCachedTexture('ff6_fire_orb', () => createPixelTexture(24, 24, (ctx) => {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(4, 4, 16, 16);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(5, 5, 14, 14);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(7, 7, 10, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(9, 9, 6, 6);
    }));
  };

  // FF6 Acid Slime Blob (Poison / Bio)
  const getPixelSlimeBlobTexture = (): THREE.Texture => {
    return getCachedTexture('ff6_slime_blob', () => createPixelTexture(24, 24, (ctx) => {
      ctx.fillStyle = '#052e16';
      ctx.fillRect(5, 6, 14, 13);
      ctx.fillRect(7, 4, 10, 16);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(6, 7, 12, 11);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(8, 8, 8, 7);
      ctx.fillStyle = '#dcfce7';
      ctx.fillRect(9, 9, 3, 3);
    }));
  };

  // FF6 Sleep Full Moon
  const getPixelMoonTexture = (): THREE.Texture => {
    return getCachedTexture('ff6_moon', () => createPixelTexture(48, 48, (ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(24, 24, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(24, 24, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.arc(22, 22, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(15, 16, 4, 4);
      ctx.fillRect(28, 26, 5, 5);
      ctx.fillRect(20, 30, 3, 3);
    }));
  };

  // FF6 Mute / Silencio Oval Stamp
  const getPixelMuteStampTexture = (): THREE.Texture => {
    return getCachedTexture('ff6_mute_stamp', () => createPixelTexture(96, 40, (ctx) => {
      ctx.fillStyle = '#064e3b';
      ctx.beginPath();
      ctx.ellipse(48, 20, 44, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a7f3d0';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ecfdf5';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SILENCIO', 48, 21);
    }));
  };

  // FF6 Pearl / Fade Sphere
  const getPixelPearlOrbTexture = (): THREE.Texture => {
    return getCachedTexture('ff6_pearl_orb', () => createPixelTexture(36, 36, (ctx) => {
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.arc(18, 18, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(17, 17, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(15, 15, 7, 0, Math.PI * 2);
      ctx.fill();
    }));
  };

  // FF6 Haste2 / Slow2 Clock Face
  const getPixelClockTexture = (colorStr: string): THREE.Texture => {
    return getCachedTexture(`ff6_clock_${colorStr}`, () => createPixelTexture(48, 48, (ctx) => {
      ctx.strokeStyle = colorStr;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(24, 24, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = colorStr;
      ctx.globalAlpha = 0.2;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(24, 24);
      ctx.lineTo(24, 10);
      ctx.moveTo(24, 24);
      ctx.lineTo(35, 24);
      ctx.stroke();
    }));
  };

  // FF6 Dispel Hexagon Crystal
  const getPixelHexPrismTexture = (colorStr: string): THREE.Texture => {
    return getCachedTexture(`ff6_hex_${colorStr}`, () => createPixelTexture(28, 32, (ctx) => {
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.moveTo(14, 1);
      ctx.lineTo(26, 8);
      ctx.lineTo(26, 24);
      ctx.lineTo(14, 31);
      ctx.lineTo(2, 24);
      ctx.lineTo(2, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colorStr;
      ctx.beginPath();
      ctx.moveTo(14, 4);
      ctx.lineTo(23, 10);
      ctx.lineTo(23, 22);
      ctx.lineTo(14, 28);
      ctx.lineTo(5, 22);
      ctx.lineTo(5, 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(11, 10, 6, 12);
    }));
  };

  // FF6 Space Meteor Rock
  const getPixelSpaceRockTexture = (): THREE.Texture => {
    return getCachedTexture('ff6_space_rock', () => createPixelTexture(44, 44, (ctx) => {
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.moveTo(22, 4);
      ctx.lineTo(36, 11);
      ctx.lineTo(40, 26);
      ctx.lineTo(28, 39);
      ctx.lineTo(11, 36);
      ctx.lineTo(5, 20);
      ctx.lineTo(12, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#78716c';
      ctx.fillRect(12, 12, 18, 16);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(16, 16, 8, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(18, 18, 4, 4);
    }));
  };

  // FF6 Remedy Vertical Purification Rain / Haste Speed Streak
  const getPixelStreakTexture = (colorStr: string): THREE.Texture => {
    return getCachedTexture(`ff6_streak_${colorStr}`, () => createPixelTexture(12, 48, (ctx) => {
      ctx.fillStyle = colorStr;
      ctx.fillRect(4, 2, 4, 44);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(5, 8, 2, 32);
    }));
  };

  // Spawns 3D pixel voxel cubes for debris/sparks using shared unit geometry
  const createPixelVoxels = (count: number, size: number, colorHex: number) => {
    const effectiveCount = isSoftwareWebGLRef.current ? Math.max(4, Math.ceil(count * 0.55)) : count;
    const geo = unitBoxGeoRef.current || new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 1,
    });
    const voxels: Array<{ mesh: THREE.Mesh; vx: number; vy: number; vz: number; rotX: number; rotY: number }> = [];
    const group = new THREE.Group();

    for (let i = 0; i < effectiveCount; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.scale.set(size, size, size);
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 55;
      voxels.push({
        mesh,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        vz: 20 + Math.random() * 50,
        rotX: (Math.random() - 0.5) * 6,
        rotY: (Math.random() - 0.5) * 6,
      });
      group.add(mesh);
    }
    return { group, voxels, mat };
  };

  const getSharedPlaneGeo = () => unitPlaneGeoRef.current || new THREE.PlaneGeometry(1, 1);

  // -------------------------------------------------------------
  // 1. FIRE, FIRE 2 & FLARE VFX (FF6: Fire anel de bolas | Fire 2 pilar | Flare implosao solar multi-fase)
  // -------------------------------------------------------------
  const spawnFireVFX = (x: number, y: number, tier: 1 | 2 | 3 = 1, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    if (tier === 1) {
      // FF6 Fire 1: 6 flame orbs orbiting inward then flashing
      const orbTex = getPixelFireOrbTexture();
      const orbs: Array<{ sp: THREE.Sprite; mat: THREE.SpriteMaterial; angle: number }> = [];
      for (let i = 0; i < 6; i++) {
        const mat = new THREE.SpriteMaterial({ map: orbTex, transparent: true, opacity: 1, depthTest: false });
        const sp = new THREE.Sprite(mat);
        const angle = (i / 6) * Math.PI * 2;
        sp.scale.set(20, 20, 1);
        group.add(sp);
        orbs.push({ sp, mat, angle });
      }
      const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(10, 4, 0xf97316);
      group.add(voxelGroup);

      let lifetime = 0;
      const maxDuration = Math.max(0.65, durationSec ?? 0.78);
      animationsRef.current.push({
        update: (delta) => {
          lifetime += delta;
          const progress = Math.min(1, lifetime / maxDuration);
          const radius = (1 - progress) * 28;
          orbs.forEach(o => {
            o.angle += delta * 9;
            o.sp.position.set(Math.cos(o.angle) * radius, Math.sin(o.angle) * radius, Math.sin(progress * Math.PI) * 14);
            o.mat.opacity = Math.max(0, 1 - Math.max(0, (progress - 0.6) / 0.4));
          });
          voxels.forEach(v => {
            v.mesh.position.x += v.vx * delta * 0.5;
            v.mesh.position.y += v.vy * delta * 0.5;
            v.mesh.position.z += v.vz * delta * 0.6;
          });
          vMat.opacity = Math.max(0, 1 - progress);
          return lifetime >= maxDuration;
        },
        cleanup: () => {
          boardGroup.remove(group);
          orbs.forEach(o => o.mat.dispose());
          vMat.dispose();
        },
      });
      return;
    }

    const isFlare = tier === 3;
    const fireTex = getPixelFireTexture(isFlare);
    const spriteMat = new THREE.SpriteMaterial({
      map: fireTex,
      transparent: true,
      opacity: isFlare ? 0.15 : 1,
      depthTest: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    const baseSize = isFlare ? 68 : 50;
    sprite.scale.set(baseSize * 0.5, baseSize * 0.8, 1);
    group.add(sprite);

    const solarOrbs: Array<{ sp: THREE.Sprite; mat: THREE.SpriteMaterial; angle: number }> = [];
    if (isFlare) {
      const orbTex = getPixelFireOrbTexture();
      for (let i = 0; i < 8; i++) {
        const oMat = new THREE.SpriteMaterial({ map: orbTex, color: 0xfef08a, transparent: true, opacity: 1, depthTest: false });
        const oSp = new THREE.Sprite(oMat);
        oSp.scale.set(24, 24, 1);
        group.add(oSp);
        solarOrbs.push({ sp: oSp, mat: oMat, angle: (i / 8) * Math.PI * 2 });
      }
    }

    const ringBaseSize = isFlare ? 62 : 44;
    const ringTex = getPixelRingTexture(isFlare ? '#facc15' : '#fb923c');
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(getSharedPlaneGeo(), ringMat);
    ringMesh.scale.set(ringBaseSize, ringBaseSize, 1);
    ringMesh.position.set(0, 0, -22);
    group.add(ringMesh);

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(isFlare ? 26 : 16, 4.5, isFlare ? 0xfef08a : 0xf97316);
    group.add(voxelGroup);

    let lifetime = 0;
    const maxDuration = Math.max(0.85, durationSec ?? (isFlare ? 3.5 : 1.05));
    let flareExploded = false;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        if (isFlare) {
          if (progress < 0.52) {
            // Phase 1: Converging high-speed solar orbs + pulsing heat core
            const p1 = progress / 0.52;
            const r = (1 - p1 * 0.85) * 44;
            solarOrbs.forEach((o, idx) => {
              o.angle += delta * (6 + p1 * 8);
              o.sp.position.set(
                Math.cos(o.angle) * r,
                Math.sin(o.angle) * r,
                Math.sin(p1 * Math.PI * 2 + idx) * 18 + 12
              );
              o.mat.opacity = 0.85 + Math.sin(progress * 28) * 0.15;
            });
            const pulse = 0.35 + Math.sin(p1 * Math.PI * 5) * 0.15;
            sprite.scale.set(baseSize * pulse, baseSize * pulse, 1);
            spriteMat.opacity = 0.4 + p1 * 0.6;
            const ringPulse = (0.7 + ((p1 * 3) % 1) * 1.4) * ringBaseSize;
            ringMesh.scale.set(ringPulse, ringPulse, 1);
            ringMat.opacity = 0.65;
          } else {
            // Phase 2 & 3: Massive solar supernova detonation & shockwave
            if (!flareExploded) {
              flareExploded = true;
              spawnExplosionVFX(x, y, 1.55);
            }
            const p2 = (progress - 0.52) / 0.48;
            solarOrbs.forEach(o => {
              o.angle += delta * 12;
              const rExp = p2 * 56;
              o.sp.position.set(Math.cos(o.angle) * rExp, Math.sin(o.angle) * rExp, p2 * 40);
              o.mat.opacity = Math.max(0, 1 - p2);
            });
            const stepProg = Math.floor(p2 * 10) / 10;
            const scaleVal = (0.8 + stepProg * 2.1) * baseSize;
            sprite.scale.set(scaleVal, scaleVal * 1.15, 1);
            sprite.position.z = Math.sin(p2 * Math.PI) * 28;
            spriteMat.opacity = Math.max(0, 1 - p2);

            const ringScale = (0.9 + p2 * 3.2) * ringBaseSize;
            ringMesh.scale.set(ringScale, ringScale, 1);
            ringMat.opacity = Math.max(0, (1 - p2) * 0.95);

            voxels.forEach(v => {
              v.mesh.position.x += v.vx * delta * 0.95;
              v.mesh.position.y += v.vy * delta * 0.95;
              v.mesh.position.z += v.vz * delta * 0.95;
              v.mesh.rotation.x += v.rotX * delta;
              v.mesh.rotation.y += v.rotY * delta;
            });
            vMat.opacity = Math.max(0, 1 - p2);
          }
        } else {
          // FF6 Fire 2 / Fire 3 / Inferno: sustained pulsing vertical flame pillar
          const wave = (progress * (maxDuration > 2 ? 4 : 2)) % 1;
          const stepProg = Math.floor(wave * 8) / 8;
          const scaleW = (0.75 + Math.sin(progress * Math.PI) * 0.75) * baseSize;
          const scaleH = (0.5 + stepProg * 2.2) * baseSize;
          sprite.scale.set(scaleW, scaleH, 1);
          sprite.position.z = stepProg * 38 - 6;

          const ringScale = (0.8 + wave * 2.4) * ringBaseSize;
          ringMesh.scale.set(ringScale, ringScale, 1);

          voxels.forEach(v => {
            v.mesh.position.x += v.vx * delta * (0.45 + 0.55 / Math.max(1, maxDuration));
            v.mesh.position.y += v.vy * delta * (0.45 + 0.55 / Math.max(1, maxDuration));
            v.mesh.position.z += v.vz * delta * 0.55;
            v.mesh.rotation.x += v.rotX * delta;
            v.mesh.rotation.y += v.rotY * delta;
            if (maxDuration > 1.8 && v.mesh.position.length() > 65) {
              v.mesh.position.set(0, 0, 0);
            }
          });

          const fade = progress > 0.78 ? Math.max(0, (1 - progress) / 0.22) : 1;
          spriteMat.opacity = fade;
          ringMat.opacity = fade * (1 - wave * 0.5) * 0.9;
          vMat.opacity = fade;
        }

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        spriteMat.dispose();
        solarOrbs.forEach(o => o.mat.dispose());
        ringMat.dispose();
        vMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 2. ICE & BLIZZARD VFX (FF6 Ice / Ice 2 / Ice 3 / Geada)
  // -------------------------------------------------------------
  const spawnIceVFX = (x: number, y: number, isBlizzard: boolean = false, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const iceTex = getPixelIceTexture();
    const count = isBlizzard ? 6 : 3;
    const sprites: THREE.Sprite[] = [];

    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: iceTex,
        color: isBlizzard ? 0x38bdf8 : 0xe0f2fe,
        transparent: true,
        opacity: 1,
        depthTest: false,
      });
      const sp = new THREE.Sprite(mat);
      const angle = (i / count) * Math.PI * 2;
      const dist = isBlizzard ? 16 : 6 + (i % 2) * 8;
      sp.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist, isBlizzard ? 80 + i * 16 : -18);
      sp.scale.set(isBlizzard ? 40 : 14, isBlizzard ? 40 : 14, 1);
      group.add(sp);
      sprites.push(sp);
    }

    const ringBaseSize = isBlizzard ? 50 : 38;
    const ringMat = new THREE.MeshBasicMaterial({
      map: getPixelRingTexture('#38bdf8'),
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(getSharedPlaneGeo(), ringMat);
    ringMesh.scale.set(ringBaseSize, ringBaseSize, 1);
    ringMesh.position.set(0, 0, -20);
    group.add(ringMesh);

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(isBlizzard ? 24 : 14, 4, 0xbae6fd);
    group.add(voxelGroup);

    let lifetime = 0;
    const maxDuration = Math.max(0.7, durationSec ?? (isBlizzard ? 1.15 : 0.78));

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        if (isBlizzard) {
          const waveCount = maxDuration > 1.8 ? 2 : 1;
          const waveP = (progress * waveCount) % 1;
          if (waveP < 0.48) {
            const t = waveP / 0.48;
            sprites.forEach((sp, i) => {
              const angle = (i / count) * Math.PI * 2 + progress * 2.5;
              const dist = 16;
              sp.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist, THREE.MathUtils.lerp(82 + i * 14, 0, t));
              sp.scale.set(40, 40, 1);
              (sp.material as THREE.SpriteMaterial).opacity = 1;
            });
          } else {
            const t = (waveP - 0.48) / 0.52;
            sprites.forEach(sp => {
              const s = Math.max(6, 40 * (1 - t * 0.7));
              sp.scale.set(s, s, 1);
              (sp.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - t);
            });
            voxels.forEach(v => {
              v.mesh.position.x += v.vx * delta * 0.75;
              v.mesh.position.y += v.vy * delta * 0.75;
              v.mesh.position.z += v.vz * delta * 0.65;
              v.vz -= 65 * delta;
              if (waveCount > 1 && v.mesh.position.z < -25) {
                v.mesh.position.set(0, 0, 5);
                v.vz = 25 + Math.random() * 45;
              }
            });
          }
          const rSc = (0.8 + waveP * 2.4) * ringBaseSize;
          ringMesh.scale.set(rSc, rSc, 1);
          const overallFade = progress > 0.8 ? Math.max(0, (1 - progress) / 0.2) : 1;
          ringMat.opacity = overallFade * (1 - waveP * 0.4) * 0.9;
          vMat.opacity = overallFade;
        } else {
          if (progress < 0.35) {
            const t = progress / 0.35;
            sprites.forEach(sp => {
              const sc = (0.25 + t * 0.9) * 34;
              sp.scale.set(sc, sc, 1);
              sp.position.z = THREE.MathUtils.lerp(-18, 14, t);
            });
          } else {
            const t = (progress - 0.35) / 0.65;
            sprites.forEach(sp => {
              sp.scale.multiplyScalar(0.96);
              (sp.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - t);
            });
            voxels.forEach(v => {
              v.mesh.position.x += v.vx * delta * 0.7;
              v.mesh.position.y += v.vy * delta * 0.7;
              v.mesh.position.z += v.vz * delta * 0.7;
              v.vz -= 65 * delta;
            });
            vMat.opacity = Math.max(0, 1 - t);
          }
          const rSc = (0.9 + progress * 2.0) * ringBaseSize;
          ringMesh.scale.set(rSc, rSc, 1);
          ringMat.opacity = Math.max(0, 1 - progress);
        }

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        sprites.forEach(sp => (sp.material as THREE.Material).dispose());
        ringMat.dispose();
        vMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 3. THUNDER VFX (FF6 Bolt 1 / Bolt 2 / Bolt 3 multi-strike lightning)
  // -------------------------------------------------------------
  const spawnThunderVFX = (x: number, y: number, isThundaga: boolean = false, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const boltTex = getPixelLightningTexture();
    const boltMat = new THREE.SpriteMaterial({
      map: boltTex,
      transparent: true,
      opacity: 1,
      depthTest: false,
    });
    const boltSprite = new THREE.Sprite(boltMat);
    const boltH = isThundaga ? 145 : 96;
    boltSprite.scale.set(isThundaga ? 50 : 38, boltH, 1);
    boltSprite.position.set(0, 0, boltH / 2 - 18);
    group.add(boltSprite);

    const sideBolts: THREE.Sprite[] = [];
    if (isThundaga) {
      [-20, 20].forEach(ox => {
        const sMat = new THREE.SpriteMaterial({ map: boltTex, color: 0x38bdf8, transparent: true, opacity: 0.9, depthTest: false });
        const sSp = new THREE.Sprite(sMat);
        sSp.scale.set(26, 105, 1);
        sSp.position.set(ox, ox * 0.4, 34);
        group.add(sSp);
        sideBolts.push(sSp);
      });
    }

    const ringBaseSize = 46;
    const ringTex = getPixelRingTexture('#67e8f9');
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(getSharedPlaneGeo(), ringMat);
    ringMesh.scale.set(ringBaseSize, ringBaseSize, 1);
    ringMesh.position.set(0, 0, -22);
    group.add(ringMesh);

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(isThundaga ? 18 : 10, 4.5, 0x38bdf8);
    group.add(voxelGroup);

    let lifetime = 0;
    const maxDuration = Math.max(0.55, durationSec ?? (isThundaga ? 1.1 : 0.65));

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const strikeWave = (progress * (isThundaga ? 3 : 2)) % 1;

        const flicker = Math.sin(lifetime * 42) > 0 ? 1 : 0.22;
        const overallFade = progress > 0.78 ? Math.max(0, (1 - progress) / 0.22) : 1;
        boltMat.opacity = overallFade * flicker;
        boltSprite.position.x = Math.sin(Math.floor(lifetime * 18)) * (isThundaga ? 7 : 3);
        sideBolts.forEach((s, i) => {
          (s.material as THREE.SpriteMaterial).opacity = overallFade * (1.15 - flicker * 0.45);
          s.position.x = (i === 0 ? -20 : 20) + Math.cos(Math.floor(lifetime * 20) + i) * 6;
        });

        const ringScale = (0.85 + strikeWave * (isThundaga ? 3.2 : 2.2)) * ringBaseSize;
        ringMesh.scale.set(ringScale, ringScale, 1);
        ringMat.opacity = overallFade * (1 - strikeWave * 0.5) * 0.95;

        voxels.forEach(v => {
          v.mesh.position.x += v.vx * delta * 0.6;
          v.mesh.position.y += v.vy * delta * 0.6;
          v.mesh.position.z += v.vz * delta * 0.5;
          if (v.mesh.position.length() > 55 && progress < 0.7) {
            v.mesh.position.set(0, 0, 0);
          }
        });
        vMat.opacity = overallFade;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        boltMat.dispose();
        sideBolts.forEach(s => (s.material as THREE.Material).dispose());
        ringMat.dispose();
        vMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 4. CURA / MILAGRE / VIDA / REMEDIO / FADE (FF6 Cure 1/2/3, Life, Remedy, Pearl)
  // -------------------------------------------------------------
  const spawnHolyLightVFX = (
    x: number,
    y: number,
    mode: 'cure1' | 'cure2' | 'cure3' | 'life' | 'remedy' | 'pearl' = 'cure1',
    durationSec?: number
  ) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    if (mode === 'pearl') {
      // FF6 Pearl / Fade: multi-stage sacred pale-blue rings + orbiting pearl spheres + grand radiant nova
      const pearlTex = getPixelPearlOrbTexture();
      const orbs: Array<{ sp: THREE.Sprite; mat: THREE.SpriteMaterial; sx: number; sy: number; angle: number }> = [];
      const orbCount = 6;
      for (let i = 0; i < orbCount; i++) {
        const angle = (i / orbCount) * Math.PI * 2;
        const mat = new THREE.SpriteMaterial({ map: pearlTex, transparent: true, opacity: 1, depthTest: false });
        const sp = new THREE.Sprite(mat);
        sp.position.set(Math.cos(angle) * 28, Math.sin(angle) * 28, 90);
        sp.scale.set(24, 24, 1);
        group.add(sp);
        orbs.push({ sp, mat, sx: Math.cos(angle) * 28, sy: Math.sin(angle) * 28, angle });
      }

      const burstMat = new THREE.SpriteMaterial({ map: pearlTex, transparent: true, opacity: 0, depthTest: false });
      const burstSp = new THREE.Sprite(burstMat);
      burstSp.scale.set(28, 28, 1);
      group.add(burstSp);

      const waveMat = new THREE.MeshBasicMaterial({
        map: getPixelRingTexture('#bae6fd'),
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
      });
      const waveMesh = new THREE.Mesh(getSharedPlaneGeo(), waveMat);
      waveMesh.scale.set(42, 42, 1);
      waveMesh.position.set(0, 0, -20);
      group.add(waveMesh);

      const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(20, 4, 0xe0f2fe);
      group.add(voxelGroup);

      let lifetime = 0;
      const maxDuration = Math.max(0.95, durationSec ?? 4.8);
      animationsRef.current.push({
        update: (delta) => {
          lifetime += delta;
          const progress = Math.min(1, lifetime / maxDuration);
          if (progress < 0.58) {
            const t = progress / 0.58;
            orbs.forEach((o, i) => {
              o.angle += delta * (3.2 + t * 4.5);
              const r = THREE.MathUtils.lerp(36, 4, t);
              const zH = THREE.MathUtils.lerp(95 - i * 8, 6, t);
              o.sp.position.set(Math.cos(o.angle) * r, Math.sin(o.angle) * r, zH);
              o.mat.opacity = 0.95;
            });
            const ringWave = (progress * 4) % 1;
            const wSc = (0.7 + ringWave * 2.4) * 44;
            waveMesh.scale.set(wSc, wSc, 1);
            waveMat.opacity = (1 - ringWave * 0.6) * 0.85;
            vMat.opacity = 0;
          } else {
            const t = (progress - 0.58) / 0.42;
            orbs.forEach(o => {
              o.mat.opacity = Math.max(0, 1 - t * 2);
            });
            const sc = 32 + Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5) * 105;
            burstSp.scale.set(sc, sc, 1);
            burstMat.opacity = t < 0.3 ? t / 0.3 : Math.max(0, 1 - (t - 0.3) / 0.7);
            const wSc = (1 + t * 3.4) * 46;
            waveMesh.scale.set(wSc, wSc, 1);
            waveMat.opacity = Math.max(0, (1 - t) * 0.95);
            voxels.forEach(v => {
              v.mesh.position.x += v.vx * delta * 0.9;
              v.mesh.position.y += v.vy * delta * 0.9;
              v.mesh.position.z += v.vz * delta * 0.9;
            });
            vMat.opacity = Math.max(0, 1 - t);
          }
          return lifetime >= maxDuration;
        },
        cleanup: () => {
          boardGroup.remove(group);
          orbs.forEach(o => o.mat.dispose());
          burstMat.dispose();
          waveMat.dispose();
          vMat.dispose();
        },
      });
      return;
    }

    if (mode === 'remedy') {
      const rainTex = getPixelStreakTexture('#818cf8');
      const drops: Array<{ sp: THREE.Sprite; mat: THREE.SpriteMaterial }> = [];
      for (let i = 0; i < 12; i++) {
        const mat = new THREE.SpriteMaterial({ map: rainTex, transparent: true, opacity: 0.95, depthTest: false });
        const sp = new THREE.Sprite(mat);
        sp.position.set((Math.random() - 0.5) * 32, (Math.random() - 0.5) * 32, 35 + i * 7);
        sp.scale.set(10, 32, 1);
        group.add(sp);
        drops.push({ sp, mat });
      }
      const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(10, 4, 0xc084fc);
      group.add(voxelGroup);
      let lifetime = 0;
      const maxDuration = Math.max(0.85, durationSec ?? 1.8);
      animationsRef.current.push({
        update: (delta) => {
          lifetime += delta;
          const progress = Math.min(1, lifetime / maxDuration);
          drops.forEach(d => {
            d.sp.position.z -= 75 * delta;
            if (d.sp.position.z < -20 && progress < 0.8) {
              d.sp.position.z = 55;
            }
            d.mat.opacity = progress > 0.78 ? Math.max(0, (1 - progress) / 0.22) : 0.95;
          });
          voxels.forEach(v => {
            v.mesh.position.x += v.vx * delta * 0.4;
            v.mesh.position.y += v.vy * delta * 0.4;
            v.mesh.position.z += 22 * delta;
          });
          vMat.opacity = Math.max(0, 1 - progress);
          return lifetime >= maxDuration;
        },
        cleanup: () => {
          boardGroup.remove(group);
          drops.forEach(d => d.mat.dispose());
          vMat.dispose();
        },
      });
      return;
    }

    const isLife = mode === 'life';
    const isCure3 = mode === 'cure3';
    const isCure2 = mode === 'cure2';
    const starTex = getPixelSparkleTexture(isLife ? '#fde047' : '#6ee7b7');
    const stars: Array<{ sprite: THREE.Sprite; r: number; angle: number; vz: number }> = [];
    const count = isCure3 ? 16 : isCure2 ? 12 : 8;

    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: starTex,
        transparent: true,
        opacity: 1,
        depthTest: false,
      });
      const sp = new THREE.Sprite(mat);
      const angle = (i / count) * Math.PI * 2;
      const r = isCure3 ? 14 + (i % 3) * 7 : 10 + (i % 2) * 7;
      sp.position.set(Math.cos(angle) * r, Math.sin(angle) * r, -16 + (i % 3) * 10);
      const sc = isCure3 ? 22 : 18;
      sp.scale.set(sc, sc, 1);
      group.add(sp);
      stars.push({
        sprite: sp,
        r,
        angle,
        vz: (isCure2 || isCure3 ? 42 : 34) + Math.random() * 26,
      });
    }

    const ringBaseSize = isCure3 ? 48 : 38;
    const ringTex = getPixelRingTexture(isLife ? '#facc15' : '#4ade80');
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(getSharedPlaneGeo(), ringMat);
    ringMesh.scale.set(ringBaseSize, ringBaseSize, 1);
    ringMesh.position.set(0, 0, -22);
    group.add(ringMesh);

    let lifetime = 0;
    const maxDuration = Math.max(0.85, durationSec ?? (isCure3 ? 2.1 : isLife ? 1.7 : 0.95));

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const wave = (progress * (maxDuration > 1.5 ? 2 : 1)) % 1;

        stars.forEach(st => {
          st.angle += delta * (isCure2 || isCure3 ? 5.2 : 4.0);
          st.sprite.position.x = Math.cos(st.angle) * st.r;
          st.sprite.position.y = Math.sin(st.angle) * st.r;
          st.sprite.position.z += st.vz * delta;
          if (st.sprite.position.z > 55 && progress < 0.78) {
            st.sprite.position.z = -18;
          }
          (st.sprite.material as THREE.SpriteMaterial).opacity = progress > 0.78 ? Math.max(0, (1 - progress) / 0.22) : 1;
        });

        const ringScale = (0.9 + wave * 2.1) * ringBaseSize;
        ringMesh.scale.set(ringScale, ringScale, 1);
        ringMat.opacity = progress > 0.78 ? Math.max(0, ((1 - progress) / 0.22) * 0.9) : (1 - wave * 0.45) * 0.9;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        stars.forEach(st => (st.sprite.material as THREE.Material).dispose());
        ringMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 5. PHYSICAL SLASH & MELEE: Pixel Slash Blade + 3D Pixel Voxels
  // -------------------------------------------------------------
  const spawnSlashVFX = (x: number, y: number, isCritical: boolean = false, colorOverride?: number, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const slashColor = colorOverride ?? (isCritical ? 0xf43f5e : 0xfde047);
    const slashTex = getPixelSlashTexture(slashColor);
    const slashMat = new THREE.SpriteMaterial({
      map: slashTex,
      transparent: true,
      opacity: 1,
      depthTest: false,
    });
    const slashSprite = new THREE.Sprite(slashMat);
    const baseW = isCritical ? 56 : 44;
    slashSprite.scale.set(baseW * 0.3, baseW * 0.3, 1);
    group.add(slashSprite);

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(isCritical ? 18 : 10, 4, slashColor);
    group.add(voxelGroup);

    let lifetime = 0;
    const maxDuration = Math.max(0.32, durationSec ?? (isCritical ? 0.5 : 0.38));

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        const stepProg = Math.floor(progress * 6) / 6;
        const curScale = (0.35 + stepProg * 1.15) * baseW;
        slashSprite.scale.set(curScale, curScale, 1);

        voxels.forEach(v => {
          v.mesh.position.x += v.vx * delta * (0.4 + 0.6 / Math.max(1, maxDuration));
          v.mesh.position.y += v.vy * delta * (0.4 + 0.6 / Math.max(1, maxDuration));
          v.mesh.position.z += v.vz * delta * (0.4 + 0.6 / Math.max(1, maxDuration));
        });

        const fade = Math.max(0, 1 - progress);
        slashMat.opacity = fade;
        vMat.opacity = fade;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        slashMat.dispose();
        vMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 5B. RANGED PROJECTILE: Pixel Arrow / Burst Flying in 3D Arc
  // -------------------------------------------------------------
  const spawnRangedProjectileVFX = (
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    colorHex: number = 0xfde047,
    durationSec?: number
  ) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const p0 = gridToWorld(startX, startY);
    const p1 = gridToWorld(endX, endY);
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 1) {
      spawnSlashVFX(endX, endY, false, colorHex, durationSec);
      return;
    }

    const group = new THREE.Group();
    group.position.set(p0.x, p0.y, p0.z + 8);
    boardGroup.add(group);

    const colorStr = '#' + colorHex.toString(16).padStart(6, '0');
    const arrowTex = getPixelArrowTexture(colorStr);
    const arrowMat = new THREE.SpriteMaterial({
      map: arrowTex,
      transparent: true,
      opacity: 1,
      depthTest: false,
    });
    const arrowSprite = new THREE.Sprite(arrowMat);
    arrowSprite.scale.set(38, 19, 1);
    group.add(arrowSprite);

    const peakZ = Math.max(p0.z, p1.z) + 32;
    let lifetime = 0;
    const maxDuration = Math.max(0.28, Math.min(1.6, durationSec ?? 0.35));

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const t = Math.min(1, lifetime / maxDuration);
        const curX = THREE.MathUtils.lerp(p0.x, p1.x, t);
        const curY = THREE.MathUtils.lerp(p0.y, p1.y, t);
        const arcZ = THREE.MathUtils.lerp(p0.z + 8, p1.z + 6, t) + Math.sin(t * Math.PI) * (peakZ - Math.max(p0.z, p1.z));
        group.position.set(curX, curY, arcZ);

        if (t > 0.85) {
          arrowMat.opacity = (1 - t) / 0.15;
        }
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        arrowMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 5C. EARTH / SISMO & TSUNAMI / MAREMOTO: Sustained Multi-Wave Spires & Shockwaves
  // -------------------------------------------------------------
  const spawnEarthVFX = (x: number, y: number, isWaterMode: boolean = false, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.groundZ);
    boardGroup.add(group);

    const voxelColor = isWaterMode ? 0x38bdf8 : 0xb45309;
    const spireColor = isWaterMode ? 0x0284c7 : 0x78350f;
    const ringOuterStr = isWaterMode ? '#0ea5e9' : '#d97706';
    const ringInnerStr = isWaterMode ? '#e0f2fe' : '#fbbf24';

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(28, 6.5, voxelColor);
    group.add(voxelGroup);

    const boxGeo = unitBoxGeoRef.current || new THREE.BoxGeometry(1, 1, 1);
    const spireMat = new THREE.MeshBasicMaterial({
      color: spireColor,
      transparent: true,
      opacity: 0.95,
    });
    const spires: Array<{ mesh: THREE.Mesh; maxH: number }> = [];
    const spireOffsets = [
      { ox: -14, oy: -10, h: 36, w: 9 },
      { ox: 14, oy: -8, h: 42, w: 10 },
      { ox: -10, oy: 14, h: 32, w: 8 },
      { ox: 12, oy: 12, h: 38, w: 9 },
    ];
    spireOffsets.forEach(s => {
      const m = new THREE.Mesh(boxGeo, spireMat);
      m.scale.set(s.w, s.w, 1);
      m.position.set(s.ox, s.oy, 0);
      group.add(m);
      spires.push({ mesh: m, maxH: s.h });
    });

    const ringBaseSize = 54;
    const ringTex = getPixelRingTexture(ringOuterStr);
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(getSharedPlaneGeo(), ringMat);
    ringMesh.scale.set(ringBaseSize, ringBaseSize, 1);
    group.add(ringMesh);

    const innerRingTex = getPixelRingTexture(ringInnerStr);
    const innerRingMat = new THREE.MeshBasicMaterial({
      map: innerRingTex,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const innerRingMesh = new THREE.Mesh(getSharedPlaneGeo(), innerRingMat);
    innerRingMesh.scale.set(ringBaseSize * 0.6, ringBaseSize * 0.6, 1);
    innerRingMesh.position.set(0, 0, 2);
    group.add(innerRingMesh);

    let lifetime = 0;
    const maxDuration = Math.max(0.85, durationSec ?? 1.2);
    const tremorWaves = maxDuration > 3 ? 4 : maxDuration > 1.5 ? 2 : 1;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const waveP = (progress * tremorWaves) % 1;

        voxels.forEach(v => {
          v.mesh.position.x += v.vx * delta * 0.75;
          v.mesh.position.y += v.vy * delta * 0.75;
          v.mesh.position.z += v.vz * delta * 0.8;
          v.vz -= 85 * delta;
          if (tremorWaves > 1 && v.mesh.position.z < -8 && progress < 0.85) {
            v.mesh.position.set(0, 0, 4);
            v.vz = 25 + Math.random() * 55;
          }
        });

        const spireArc = Math.sin(waveP * Math.PI);
        spires.forEach((sp, idx) => {
          const jitter = Math.sin(lifetime * 28 + idx) * 2.5;
          const h = Math.max(2, sp.maxH * (0.25 + spireArc * 0.85) + jitter);
          sp.mesh.scale.z = h;
          sp.mesh.position.z = h * 0.5;
        });

        const rScale = (0.85 + waveP * 2.7) * ringBaseSize;
        ringMesh.scale.set(rScale, rScale, 1);
        const iScale = (0.6 + waveP * 2.1) * ringBaseSize;
        innerRingMesh.scale.set(iScale, iScale, 1);

        const fade = progress > 0.84 ? Math.max(0, (1 - progress) / 0.16) : 1;
        const waveFade = 1 - waveP * 0.35;
        ringMat.opacity = fade * waveFade * 0.9;
        innerRingMat.opacity = fade * waveFade * 0.85;
        vMat.opacity = fade;
        spireMat.opacity = fade * 0.95;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        vMat.dispose();
        spireMat.dispose();
        ringMat.dispose();
        innerRingMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 5D. COMET / METEOR: Multi-Meteor Descent & Astral Splash Blast
  // -------------------------------------------------------------
  const spawnCometVFX = (x: number, y: number, isSplash: boolean = false, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const ringBaseSize = isSplash ? 60 : 54;
    const ringTex = getPixelRingTexture('#c084fc');
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      opacity: isSplash ? 0.95 : 0,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(getSharedPlaneGeo(), ringMat);
    ringMesh.scale.set(ringBaseSize, ringBaseSize, 1);
    ringMesh.position.set(0, 0, -20);
    group.add(ringMesh);

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(isSplash ? 16 : 24, 5, 0xc084fc);
    voxelGroup.visible = isSplash;
    group.add(voxelGroup);

    const rockTex = getPixelSpaceRockTexture();
    const cometMat = new THREE.SpriteMaterial({
      map: rockTex,
      transparent: true,
      opacity: isSplash ? 0 : 1,
      depthTest: false,
    });
    const cometSprite = new THREE.Sprite(cometMat);
    cometSprite.scale.set(44, 44, 1);
    const startOffsetX = 36;
    const startOffsetY = 36;
    cometSprite.position.set(startOffsetX, startOffsetY, 160);
    group.add(cometSprite);

    let lifetime = 0;
    const maxDuration = Math.max(0.65, durationSec ?? (isSplash ? 0.8 : 4.2));
    const impactDrops = !isSplash && maxDuration >= 2.2 ? 3 : 1;
    let lastImpactDrop = -1;
    if (isSplash) {
      spawnExplosionVFX(x, y, 0.95);
    }

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        if (isSplash) {
          voxels.forEach(v => {
            v.mesh.position.x += v.vx * delta * 0.7;
            v.mesh.position.y += v.vy * delta * 0.7;
            v.mesh.position.z += v.vz * delta * 0.7;
            v.vz -= 65 * delta;
          });
          const rScale = (0.9 + progress * 2.5) * ringBaseSize;
          ringMesh.scale.set(rScale, rScale, 1);
          const fade = Math.max(0, 1 - progress);
          ringMat.opacity = fade * 0.9;
          vMat.opacity = fade;
        } else {
          const dropIdx = Math.min(impactDrops - 1, Math.floor(progress * impactDrops));
          const dropP = (progress * impactDrops) - dropIdx;
          const ox = (dropIdx === 1 ? -28 : dropIdx === 2 ? 12 : 34);
          const oy = (dropIdx === 1 ? 30 : dropIdx === 2 ? -24 : 34);

          if (dropP < 0.55) {
            const t = dropP / 0.55;
            cometSprite.position.set(
              THREE.MathUtils.lerp(ox, 0, t),
              THREE.MathUtils.lerp(oy, 0, t),
              THREE.MathUtils.lerp(165, 0, t)
            );
            cometMat.opacity = 1;
            const ringFade = Math.max(0, 1 - dropP * 2);
            ringMat.opacity = dropIdx > 0 ? ringFade * 0.8 : 0;
          } else {
            if (lastImpactDrop !== dropIdx) {
              lastImpactDrop = dropIdx;
              voxelGroup.visible = true;
              voxels.forEach(v => {
                v.mesh.position.set(0, 0, 0);
                v.vz = 25 + Math.random() * 45;
              });
              spawnExplosionVFX(x, y, dropIdx === impactDrops - 1 ? 1.55 : 1.15);
            }
            cometMat.opacity = 0;
            const postT = (dropP - 0.55) / 0.45;
            voxels.forEach(v => {
              v.mesh.position.x += v.vx * delta * 0.9;
              v.mesh.position.y += v.vy * delta * 0.9;
              v.mesh.position.z += v.vz * delta * 0.9;
              v.vz -= 75 * delta;
            });
            const rScale = (0.9 + postT * 2.5) * ringBaseSize;
            ringMesh.scale.set(rScale, rScale, 1);
            const fade = Math.max(0, 1 - postT);
            ringMat.opacity = fade * 0.95;
            vMat.opacity = fade;
          }
        }

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        cometMat.dispose();
        ringMat.dispose();
        vMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 5F. SPECIAL LONG-SFX SHOWCASE ANIMATIONS
  // -------------------------------------------------------------

  // Ultima / Apocalipse / Supernova / Singularidade
  const spawnUltimaVFX = (x: number, y: number, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.75,
      wireframe: false,
      side: THREE.DoubleSide,
    });
    const sphereGeo = new THREE.SphereGeometry(1, 14, 10);
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
    group.add(sphereMesh);

    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
    });
    const coreMesh = new THREE.Mesh(sphereGeo, coreMat);
    group.add(coreMesh);

    const outerRingMat = new THREE.MeshBasicMaterial({
      map: getPixelRingTexture('#22d3ee'),
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const outerRing = new THREE.Mesh(getSharedPlaneGeo(), outerRingMat);
    outerRing.position.set(0, 0, -18);
    group.add(outerRing);

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(26, 4.5, 0xa5f3fc);
    group.add(voxelGroup);

    let lifetime = 0;
    const maxDuration = Math.max(1.2, durationSec ?? 4.2);

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        if (progress < 0.35) {
          // Implosion gather
          const t = progress / 0.35;
          const sc = 8 + Math.sin(t * Math.PI * 3) * 4 + t * 14;
          sphereMesh.scale.set(sc, sc, sc);
          coreMesh.scale.set(sc * 0.55, sc * 0.55, sc * 0.55);
          sphereMat.opacity = 0.4 + t * 0.5;
          const rSc = (1.8 - t * 1.1) * 52;
          outerRing.scale.set(rSc, rSc, 1);
          outerRingMat.opacity = t * 0.9;
          vMat.opacity = 0;
        } else {
          // Massive cyan Ultima dome expansion
          const t = (progress - 0.35) / 0.65;
          const dome = 20 + Math.pow(t, 0.7) * 95;
          sphereMesh.scale.set(dome, dome, dome);
          coreMesh.scale.set(dome * 0.48, dome * 0.48, dome * 0.48);
          sphereMat.opacity = t < 0.65 ? 0.62 : Math.max(0, 0.62 * (1 - (t - 0.65) / 0.35));
          coreMat.opacity = t < 0.55 ? 0.95 : Math.max(0, 0.95 * (1 - (t - 0.55) / 0.45));

          const rSc = (1 + t * 3.8) * 54;
          outerRing.scale.set(rSc, rSc, 1);
          outerRingMat.opacity = Math.max(0, 1 - t);

          voxels.forEach(v => {
            v.mesh.position.x += v.vx * delta * 0.9;
            v.mesh.position.y += v.vy * delta * 0.9;
            v.mesh.position.z += v.vz * delta * 0.9;
          });
          vMat.opacity = Math.max(0, 1 - t);
        }

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        sphereGeo.dispose();
        sphereMat.dispose();
        coreMat.dispose();
        outerRingMat.dispose();
        vMat.dispose();
      },
    });
  };

  // Disparo de Rifle / Raio Laser / Raio do Juizo
  const spawnLaserBeamVFX = (
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    colorHex: number = 0x38bdf8,
    durationSec?: number
  ) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const p0 = gridToWorld(startX, startY);
    const p1 = gridToWorld(endX, endY);
    const isOrbital = Math.hypot(p1.x - p0.x, p1.y - p0.y) < 1;

    const group = new THREE.Group();
    boardGroup.add(group);

    const beamGeo = unitBoxGeoRef.current || new THREE.BoxGeometry(1, 1, 1);
    const outerBeamMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
    });
    const innerBeamMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
    });

    const outerBeam = new THREE.Mesh(beamGeo, outerBeamMat);
    const innerBeam = new THREE.Mesh(beamGeo, innerBeamMat);
    group.add(outerBeam);
    group.add(innerBeam);

    if (isOrbital) {
      outerBeam.position.set(p1.x, p1.y, p1.z + 75);
      innerBeam.position.set(p1.x, p1.y, p1.z + 75);
    } else {
      const midX = (p0.x + p1.x) / 2;
      const midY = (p0.y + p1.y) / 2;
      const midZ = (p0.z + p1.z) / 2 + 4;
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const dz = p1.z - p0.z;
      const length = Math.max(12, Math.hypot(dx, dy, dz));
      const yaw = Math.atan2(dy, dx);

      outerBeam.position.set(midX, midY, midZ);
      innerBeam.position.set(midX, midY, midZ);
      outerBeam.rotation.z = yaw;
      innerBeam.rotation.z = yaw;
      outerBeam.scale.set(length, 10, 10);
      innerBeam.scale.set(length, 4.5, 4.5);
    }

    const impactRingMat = new THREE.MeshBasicMaterial({
      map: getPixelRingTexture('#' + colorHex.toString(16).padStart(6, '0')),
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const impactRing = new THREE.Mesh(getSharedPlaneGeo(), impactRingMat);
    impactRing.position.set(p1.x, p1.y, p1.z - 14);
    group.add(impactRing);

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(16, 4.2, colorHex);
    voxelGroup.position.set(p1.x, p1.y, p1.z);
    group.add(voxelGroup);

    let lifetime = 0;
    const maxDuration = Math.max(0.8, durationSec ?? 3.6);

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        if (progress < 0.16) {
          // Charge up & snap laser
          const t = progress / 0.16;
          if (isOrbital) {
            outerBeam.scale.set(6 + t * 14, 6 + t * 14, 180);
            innerBeam.scale.set(3 + t * 6, 3 + t * 6, 180);
          } else {
            const dx = p1.x - p0.x;
            const dy = p1.y - p0.y;
            const dz = p1.z - p0.z;
            const fullLen = Math.max(12, Math.hypot(dx, dy, dz));
            outerBeam.scale.set(fullLen * t, 6 + t * 9, 6 + t * 9);
            innerBeam.scale.set(fullLen * t, 3 + t * 4, 3 + t * 4);
          }
          outerBeamMat.opacity = 0.9;
          innerBeamMat.opacity = 1;
        } else {
          const pulse = 1 + Math.sin(lifetime * 36) * 0.28;
          const fade = progress > 0.82 ? Math.max(0, (1 - progress) / 0.18) : 1;
          if (isOrbital) {
            outerBeam.scale.set(20 * pulse, 20 * pulse, 180);
            innerBeam.scale.set(9 * pulse, 9 * pulse, 180);
          } else {
            const fullLen = Math.max(12, Math.hypot(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z));
            outerBeam.scale.set(fullLen, 14 * pulse, 14 * pulse);
            innerBeam.scale.set(fullLen, 6 * pulse, 6 * pulse);
          }
          outerBeamMat.opacity = fade * 0.88;
          innerBeamMat.opacity = fade * 0.98;
        }

        const ringWave = (progress * 3) % 1;
        const rSc = (0.7 + ringWave * 2.2) * 44;
        impactRing.scale.set(rSc, rSc, 1);
        impactRingMat.opacity = (progress > 0.82 ? Math.max(0, (1 - progress) / 0.18) : 1) * (1 - ringWave * 0.5);

        voxels.forEach(v => {
          v.mesh.position.x += v.vx * delta * 0.55;
          v.mesh.position.y += v.vy * delta * 0.55;
          v.mesh.position.z += v.vz * delta * 0.55;
          if (v.mesh.position.length() > 52 && progress < 0.75) {
            v.mesh.position.set(0, 0, 0);
          }
        });
        vMat.opacity = progress > 0.82 ? Math.max(0, (1 - progress) / 0.18) : 0.95;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        outerBeamMat.dispose();
        innerBeamMat.dispose();
        impactRingMat.dispose();
        vMat.dispose();
      },
    });
  };

  // Constant Punching / Monk & Boss Multi-Hit Combo Flurry
  const spawnPunchFlurryVFX = (x: number, y: number, colorHex: number = 0xfbbf24, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const maxDuration = Math.max(0.8, durationSec ?? 4.5);
    const totalStrikes = Math.max(4, Math.min(20, Math.round(maxDuration * 3.4)));
    let lifetime = 0;
    let firedStrikes = 0;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const targetIndex = Math.floor(progress * totalStrikes);

        while (firedStrikes <= targetIndex && firedStrikes < totalStrikes) {
          const isFinisher = firedStrikes === totalStrikes - 1;
          const jx = x + (Math.random() - 0.5) * 0.55;
          const jy = y + (Math.random() - 0.5) * 0.55;
          spawnSlashVFX(jx, jy, isFinisher, isFinisher ? 0xf97316 : colorHex, isFinisher ? 0.58 : 0.28);
          if (isFinisher) {
            spawnExplosionVFX(x, y, 0.95);
          }
          firedStrikes++;
        }

        return lifetime >= maxDuration;
      },
      cleanup: () => {},
    });
  };

  // Huge Slash Barrage (Corte Supremo, Lamina Divina, Passo das Sombras, Explosao de Ki, etc.)
  const spawnHugeSlashBarrageVFX = (x: number, y: number, colorHex: number = 0xfacc15, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const maxDuration = Math.max(0.85, durationSec ?? 3.5);
    const totalSlashes = Math.max(3, Math.min(12, Math.round(maxDuration * 2.4)));
    let lifetime = 0;
    let firedSlashes = 0;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const targetIndex = Math.floor(progress * totalSlashes);

        while (firedSlashes <= targetIndex && firedSlashes < totalSlashes) {
          const isFinisher = firedSlashes === totalSlashes - 1;
          const angle = firedSlashes * 1.15;
          const rad = isFinisher ? 0 : 0.28;
          spawnSlashVFX(
            x + Math.cos(angle) * rad,
            y + Math.sin(angle) * rad,
            isFinisher,
            isFinisher ? 0xffffff : colorHex,
            isFinisher ? 0.65 : 0.36
          );
          if (isFinisher) {
            spawnExplosionVFX(x, y, 1.05);
          }
          firedSlashes++;
        }

        return lifetime >= maxDuration;
      },
      cleanup: () => {},
    });
  };

  // Eerie / Vortice Abissal / Voz Abissal / Escuridao / Morte
  const spawnEerieVortexVFX = (x: number, y: number, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const ringBaseSize = 52;
    const outerRingMat = new THREE.MeshBasicMaterial({
      map: getPixelRingTexture('#a855f7'),
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const outerRing = new THREE.Mesh(getSharedPlaneGeo(), outerRingMat);
    outerRing.position.set(0, 0, -18);
    group.add(outerRing);

    const innerRingMat = new THREE.MeshBasicMaterial({
      map: getPixelRingTexture('#f43f5e'),
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const innerRing = new THREE.Mesh(getSharedPlaneGeo(), innerRingMat);
    innerRing.position.set(0, 0, 8);
    group.add(innerRing);

    const orbTex = getPixelPearlOrbTexture();
    const wisps: Array<{ sp: THREE.Sprite; mat: THREE.SpriteMaterial; angle: number; r: number }> = [];
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.SpriteMaterial({
        map: orbTex,
        color: i % 2 === 0 ? 0xa855f7 : 0xf43f5e,
        transparent: true,
        opacity: 0.9,
        depthTest: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.scale.set(18, 18, 1);
      group.add(sp);
      wisps.push({ sp, mat, angle: (i / 8) * Math.PI * 2, r: 24 + (i % 2) * 10 });
    }

    let lifetime = 0;
    const maxDuration = Math.max(1.0, durationSec ?? 4.8);

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const pulse = (progress * 3) % 1;
        const fade = progress > 0.82 ? Math.max(0, (1 - progress) / 0.18) : 1;

        wisps.forEach((w, i) => {
          w.angle += delta * (4.5 + progress * 4.5);
          const curR = w.r * (0.45 + Math.sin(progress * Math.PI * 3 + i) * 0.4);
          w.sp.position.set(
            Math.cos(w.angle) * curR,
            Math.sin(w.angle) * curR,
            Math.sin(progress * Math.PI * 2 + i) * 24 + 12
          );
          w.mat.opacity = fade * 0.9;
        });

        const oSc = (1.6 - pulse * 0.9) * ringBaseSize;
        outerRing.scale.set(oSc, oSc, 1);
        outerRing.rotation.z += delta * 2.5;
        outerRingMat.opacity = fade * 0.85;

        const iSc = (0.5 + pulse * 1.8) * ringBaseSize;
        innerRing.scale.set(iSc, iSc, 1);
        innerRing.rotation.z -= delta * 3.5;
        innerRingMat.opacity = fade * (1 - pulse * 0.5) * 0.85;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        outerRingMat.dispose();
        innerRingMat.dispose();
        wisps.forEach(w => w.mat.dispose());
      },
    });
  };

  // Grito / Dragon Esper Roar
  const spawnDragonRoarVFX = (x: number, y: number, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const ringBaseSize = 54;
    const rings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phaseOffset: number }> = [];
    ['#f59e0b', '#ef4444', '#fef08a'].forEach((col, i) => {
      const mat = new THREE.MeshBasicMaterial({
        map: getPixelRingTexture(col),
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(getSharedPlaneGeo(), mat);
      mesh.position.set(0, 0, i * 10 - 12);
      group.add(mesh);
      rings.push({ mesh, mat, phaseOffset: i * 0.33 });
    });

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(22, 4.5, 0xfbbf24);
    group.add(voxelGroup);

    let lifetime = 0;
    const maxDuration = Math.max(0.9, durationSec ?? 3.1);

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const fade = progress > 0.8 ? Math.max(0, (1 - progress) / 0.2) : 1;

        rings.forEach(r => {
          const p = (progress * 3 + r.phaseOffset) % 1;
          const sc = (0.5 + p * 3.0) * ringBaseSize;
          r.mesh.scale.set(sc, sc, 1);
          r.mat.opacity = fade * (1 - p) * 0.95;
        });

        voxels.forEach(v => {
          v.mesh.position.x += v.vx * delta * 0.65;
          v.mesh.position.y += v.vy * delta * 0.65;
          v.mesh.position.z += v.vz * delta * 0.65;
          if (v.mesh.position.length() > 58 && progress < 0.72) {
            v.mesh.position.set(0, 0, 0);
          }
        });
        vMat.opacity = fade;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        rings.forEach(r => r.mat.dispose());
        vMat.dispose();
      },
    });
  };

  // Dreno / Rasp: Life orbs siphoning from target back to caster
  const spawnDrainVFX = (
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    durationSec?: number
  ) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const casterPos = gridToWorld(startX, startY);
    const targetPos = gridToWorld(endX, endY);
    const group = new THREE.Group();
    boardGroup.add(group);

    const orbTex = getPixelPearlOrbTexture();
    const orbs: Array<{ sp: THREE.Sprite; mat: THREE.SpriteMaterial; offset: number }> = [];
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.SpriteMaterial({
        map: orbTex,
        color: i % 2 === 0 ? 0xf43f5e : 0x4ade80,
        transparent: true,
        opacity: 0.95,
        depthTest: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.scale.set(16, 16, 1);
      group.add(sp);
      orbs.push({ sp, mat, offset: i / 8 });
    }

    let lifetime = 0;
    const maxDuration = Math.max(0.8, durationSec ?? 2.6);

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const fade = progress > 0.8 ? Math.max(0, (1 - progress) / 0.2) : 1;

        orbs.forEach(o => {
          const t = (progress * 2.5 + o.offset) % 1;
          const arcZ = Math.sin(t * Math.PI) * 32;
          o.sp.position.set(
            THREE.MathUtils.lerp(targetPos.x, casterPos.x, t),
            THREE.MathUtils.lerp(targetPos.y, casterPos.y, t),
            THREE.MathUtils.lerp(targetPos.z, casterPos.z, t) + arcZ
          );
          o.mat.opacity = fade * Math.sin(t * Math.PI);
        });

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        orbs.forEach(o => o.mat.dispose());
      },
    });
  };

  // -------------------------------------------------------------
  // 5E. FF6 STATUS, BUFF & VENOM PIXEL EFFECTS
  // -------------------------------------------------------------
  const spawnVenomVFX = (x: number, y: number, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.groundZ + 8);
    boardGroup.add(group);

    // FF6 Bio / Poison: bubbling acid-green slime blobs splattering outward + purple haze ring
    const slimeTex = getPixelSlimeBlobTexture();
    const blobs: Array<{ sp: THREE.Sprite; mat: THREE.SpriteMaterial; vx: number; vy: number; vz: number }> = [];
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.SpriteMaterial({ map: slimeTex, transparent: true, opacity: 1, depthTest: false });
      const sp = new THREE.Sprite(mat);
      const angle = (i / 6) * Math.PI * 2;
      sp.scale.set(20, 20, 1);
      group.add(sp);
      blobs.push({ sp, mat, vx: Math.cos(angle) * 34, vy: Math.sin(angle) * 34, vz: 32 + (i % 2) * 18 });
    }

    const ringBaseSize = 40;
    const ringTex = getPixelRingTexture('#a855f7');
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(getSharedPlaneGeo(), ringMat);
    ringMesh.scale.set(ringBaseSize, ringBaseSize, 1);
    group.add(ringMesh);

    let lifetime = 0;
    const maxDuration = Math.max(0.85, durationSec ?? 1.0);

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const fade = progress > 0.72 ? Math.max(0, (1 - progress) / 0.28) : 1;

        blobs.forEach(b => {
          b.sp.position.x += b.vx * delta * 0.75;
          b.sp.position.y += b.vy * delta * 0.75;
          b.sp.position.z += b.vz * delta * 0.75;
          b.vz -= 55 * delta;
          if (b.sp.position.z < -8 && progress < 0.7) {
            b.sp.position.set(0, 0, 2);
            b.vz = 32;
          }
          b.mat.opacity = fade;
        });

        const rScale = (1 + ((progress * 2) % 1) * 1.7) * ringBaseSize;
        ringMesh.scale.set(rScale, rScale, 1);
        ringMat.opacity = fade;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        blobs.forEach(b => b.mat.dispose());
        ringMat.dispose();
      },
    });
  };

  const spawnSleepVFX = (x: number, y: number, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z + 18);
    boardGroup.add(group);

    const moonMat = new THREE.SpriteMaterial({ map: getPixelMoonTexture(), transparent: true, opacity: 1, depthTest: false });
    const moonSp = new THREE.Sprite(moonMat);
    moonSp.position.set(0, 0, 38);
    moonSp.scale.set(42, 42, 1);
    group.add(moonSp);

    let lifetime = 0;
    const maxDuration = Math.max(0.85, durationSec ?? 1.0);
    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        moonSp.position.z = THREE.MathUtils.lerp(38, 4, progress);
        moonMat.opacity = progress < 0.7 ? 1 : Math.max(0, (1 - progress) / 0.3);
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        moonMat.dispose();
      },
    });
  };

  const spawnMuteVFX = (x: number, y: number, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z + 14);
    boardGroup.add(group);

    const stampMat = new THREE.SpriteMaterial({ map: getPixelMuteStampTexture(), transparent: true, opacity: 1, depthTest: false });
    const stampSp = new THREE.Sprite(stampMat);
    stampSp.scale.set(74, 30, 1);
    stampSp.position.set(0, 0, 26);
    group.add(stampSp);

    let lifetime = 0;
    const maxDuration = Math.max(0.85, durationSec ?? 1.0);
    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        if (progress < 0.28) {
          const t = progress / 0.28;
          stampSp.position.z = THREE.MathUtils.lerp(28, 0, t);
          const sc = THREE.MathUtils.lerp(1.4, 1.0, t);
          stampSp.scale.set(74 * sc, 30 * sc, 1);
        } else {
          stampMat.opacity = Math.max(0, 1 - (progress - 0.28) / 0.72);
        }
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        stampMat.dispose();
      },
    });
  };

  const spawnDispelBreakVFX = (x: number, y: number, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const hexTex = getPixelHexPrismTexture('#fb923c');
    const hexes: Array<{ sp: THREE.Sprite; mat: THREE.SpriteMaterial; angle: number }> = [];
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.SpriteMaterial({ map: hexTex, transparent: true, opacity: 1, depthTest: false });
      const sp = new THREE.Sprite(mat);
      const angle = (i / 6) * Math.PI * 2;
      sp.position.set(Math.cos(angle) * 20, Math.sin(angle) * 20, 0);
      sp.scale.set(18, 22, 1);
      group.add(sp);
      hexes.push({ sp, mat, angle });
    }

    let lifetime = 0;
    const maxDuration = Math.max(0.85, durationSec ?? 1.8);
    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        hexes.forEach(h => {
          const r = 20 + progress * 20;
          const ang = h.angle + progress * Math.PI * 2.2;
          h.sp.position.set(Math.cos(ang) * r, Math.sin(ang) * r, progress * 44);
          h.mat.opacity = progress > 0.75 ? Math.max(0, (1 - progress) / 0.25) : 1;
        });
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        hexes.forEach(h => h.mat.dispose());
      },
    });
  };

  const spawnStatusDarkVFX = (x: number, y: number, colorHex: number, isSlowMode: boolean = false, durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const ringBaseSize = 40;
    const colorStr = '#' + colorHex.toString(16).padStart(6, '0');
    const ringTex = getPixelRingTexture(colorStr);
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(getSharedPlaneGeo(), ringMat);
    ringMesh.scale.set(ringBaseSize, ringBaseSize, 1);
    group.add(ringMesh);

    let clockMat: THREE.SpriteMaterial | null = null;
    if (isSlowMode) {
      clockMat = new THREE.SpriteMaterial({ map: getPixelClockTexture('#60a5fa'), transparent: true, opacity: 0.85, depthTest: false });
      const clockSp = new THREE.Sprite(clockMat);
      clockSp.scale.set(44, 44, 1);
      clockSp.position.set(0, 0, 14);
      group.add(clockSp);
    }

    let lifetime = 0;
    const maxDuration = Math.max(0.72, durationSec ?? 1.0);

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        ringMesh.position.z = isSlowMode ? THREE.MathUtils.lerp(24, -14, progress) : Math.sin(progress * Math.PI) * 14;
        const rScale = (0.7 + ((progress * 1.5) % 1) * 1.4) * ringBaseSize;
        ringMesh.scale.set(rScale, rScale, 1);
        const fade = progress > 0.72 ? Math.max(0, (1 - progress) / 0.28) : 1;
        ringMat.opacity = fade;
        if (clockMat) clockMat.opacity = fade * 0.85;
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        ringMat.dispose();
        clockMat?.dispose();
      },
    });
  };

  const spawnBuffAuraVFX = (x: number, y: number, colorHex: number, buffStyle: 'shield' | 'haste' | 'fury' = 'shield', durationSec?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.groundZ);
    boardGroup.add(group);

    const ringBaseSize = 42;
    const colorStr = '#' + colorHex.toString(16).padStart(6, '0');
    const ringTex = getPixelRingTexture(colorStr);
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(getSharedPlaneGeo(), ringMat);
    ringMesh.scale.set(ringBaseSize, ringBaseSize, 1);
    group.add(ringMesh);

    const extraSprites: Array<{ sp: THREE.Sprite; mat: THREE.SpriteMaterial }> = [];
    if (buffStyle === 'haste') {
      const clockMat = new THREE.SpriteMaterial({ map: getPixelClockTexture('#fb923c'), transparent: true, opacity: 0.85, depthTest: false });
      const clockSp = new THREE.Sprite(clockMat);
      clockSp.scale.set(44, 44, 1);
      clockSp.position.set(0, 0, 22);
      group.add(clockSp);
      extraSprites.push({ sp: clockSp, mat: clockMat });

      const streakTex = getPixelStreakTexture('#fef08a');
      for (let i = 0; i < 4; i++) {
        const sMat = new THREE.SpriteMaterial({ map: streakTex, transparent: true, opacity: 0.95, depthTest: false });
        const sSp = new THREE.Sprite(sMat);
        sSp.scale.set(8, 28, 1);
        sSp.position.set((i - 1.5) * 12, 0, 0);
        group.add(sSp);
        extraSprites.push({ sp: sSp, mat: sMat });
      }
    } else {
      const starTex = getPixelSparkleTexture(colorStr);
      const starMat = new THREE.SpriteMaterial({
        map: starTex,
        transparent: true,
        opacity: 1,
        depthTest: false,
      });
      const starSprite = new THREE.Sprite(starMat);
      starSprite.scale.set(24, 24, 1);
      group.add(starSprite);
      extraSprites.push({ sp: starSprite, mat: starMat });
    }

    let lifetime = 0;
    const maxDuration = Math.max(0.8, durationSec ?? 1.8);

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        if (buffStyle === 'shield') {
          const pulse = 1 + Math.sin(progress * Math.PI * 5) * 0.35;
          ringMesh.scale.set(ringBaseSize * pulse, ringBaseSize * pulse, 1);
          ringMesh.position.z = 16;
        } else {
          ringMesh.position.z += 30 * delta;
          if (ringMesh.position.z > 48) ringMesh.position.z = 2;
        }
        const fade = progress > 0.78 ? Math.max(0, (1 - progress) / 0.22) : 1;
        ringMat.opacity = fade;
        extraSprites.forEach((es, idx) => {
          if (buffStyle === 'haste' && idx > 0) {
            es.sp.position.z += 75 * delta;
            if (es.sp.position.z > 50) es.sp.position.z = -5;
          } else if (buffStyle !== 'haste') {
            es.sp.position.z += 35 * delta;
            if (es.sp.position.z > 45) es.sp.position.z = 0;
          }
          es.mat.opacity = fade;
        });
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        ringMat.dispose();
        extraSprites.forEach(es => es.mat.dispose());
      },
    });
  };

  const spawnArcaneBurstVFX = (x: number, y: number, colorHex: number = 0x38bdf8, durationSec?: number) => {
    spawnSlashVFX(x, y, true, colorHex, durationSec);
  };

  // -------------------------------------------------------------
  // 6. 3D PIXEL EXPLOSION: Boss Defeats & Impact Shockwaves
  // -------------------------------------------------------------
  const spawnExplosionVFX = (x: number, y: number, sizeMultiplier: number = 1.0) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const expTex = getPixelExplosionTexture();
    const expMat = new THREE.SpriteMaterial({
      map: expTex,
      transparent: true,
      opacity: 1,
      depthTest: false,
    });
    const expSprite = new THREE.Sprite(expMat);
    const baseW = 54 * sizeMultiplier;
    expSprite.scale.set(baseW * 0.3, baseW * 0.3, 1);
    group.add(expSprite);

    const ringBaseSize = 42 * sizeMultiplier;
    const ringTex = getPixelRingTexture('#f97316');
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(getSharedPlaneGeo(), ringMat);
    ringMesh.scale.set(ringBaseSize, ringBaseSize, 1);
    ringMesh.position.set(0, 0, -22);
    group.add(ringMesh);

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(Math.floor(22 * sizeMultiplier), 5, 0xfde047);
    group.add(voxelGroup);

    let lifetime = 0;
    const maxDuration = 0.6;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        const stepProg = Math.floor(progress * 6) / 6;
        const sc = (0.4 + stepProg * 1.8) * baseW;
        expSprite.scale.set(sc, sc, 1);

        const rScale = (1 + progress * 2.8) * ringBaseSize;
        ringMesh.scale.set(rScale, rScale, 1);

        voxels.forEach(v => {
          v.mesh.position.x += v.vx * delta;
          v.mesh.position.y += v.vy * delta;
          v.mesh.position.z += v.vz * delta;
        });

        const fade = Math.max(0, 1 - progress);
        expMat.opacity = fade;
        ringMat.opacity = fade * 0.9;
        vMat.opacity = fade;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        expMat.dispose();
        ringMat.dispose();
        vMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 7. ENEMY DEFEAT PIXEL SMOKE PUFF
  // -------------------------------------------------------------
  const spawnSmokePuffVFX = (x: number, y: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const smokeTex = getPixelSmokeTexture();
    const count = 4;
    const sprites: THREE.Sprite[] = [];

    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: smokeTex,
        transparent: true,
        opacity: 0.9,
        depthTest: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10);
      sp.scale.set(24, 24, 1);
      group.add(sp);
      sprites.push(sp);
    }

    let lifetime = 0;
    const maxDuration = 0.65;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        sprites.forEach(sp => {
          sp.position.z += 20 * delta;
          const sc = (1 + progress * 1.4) * 24;
          sp.scale.set(sc, sc, 1);
          (sp.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - progress);
        });

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        sprites.forEach(sp => (sp.material as THREE.Material).dispose());
      },
    });
  };

  // -------------------------------------------------------------
  // 8. 3D DAMAGE NUMBER (Pixel Typography, Clean No Emojis)
  // -------------------------------------------------------------
  const spawnDamageNumber3D = (
    gridX: number,
    gridY: number,
    value: string,
    isHealMode: boolean = false
  ) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const valStr = String(value || '').trim();
    if (!valStr) return;
    const valNorm = stripAccents(valStr).toUpperCase();

    const isCritical = valStr.includes('!') && !valNorm.includes('BLOQ') && !valNorm.includes('MISS') && !valNorm.includes('FOGO') && !valNorm.includes('VENENO');
    const isWeakness = valNorm.includes('FRAQ');
    const isBlocked = valNorm.includes('BLOQ');
    const isMiss = valNorm.includes('MISS') || valNorm.includes('ERROU');
    const isHeal = isHealMode || valStr.startsWith('+') || valNorm.includes('CURA');
    const isMp = valNorm.includes('MP');
    const isPoison = valNorm.includes('VENENO');
    const isBurn = valNorm.includes('FOGO');

    const cleanNumber = stripAccents(valStr)
      .replace(/BLOQ!?/gi, '')
      .replace(/FRAQ!?/gi, '')
      .replace(/CRITICO!?/gi, '')
      .replace(/CURA/gi, '')
      .replace(/MP/gi, '')
      .replace(/VENENO/gi, '')
      .replace(/FOGO/gi, '')
      .replace(/!/g, '')
      .replace(/\+/g, '')
      .replace(/[\[\]\(\)\%"']/g, '')
      .trim() || valStr;

    let mainColor = '#ffffff';
    let shadowColor = '#000000';
    let glowColor = 'rgba(255, 255, 255, 0.9)';
    let badgeText = '';
    let badgeBorderColor = '#eab308';
    let badgeBgColor = 'rgba(69, 26, 3, 0.85)';
    let badgeTextColor = '#fde047';

    if (isMiss) {
      mainColor = '#cbd5e1';
      shadowColor = '#0f172a';
      glowColor = 'rgba(203, 213, 225, 0.6)';
    } else if (isHeal) {
      mainColor = '#4ade80';
      shadowColor = '#14532d';
      glowColor = 'rgba(74, 222, 128, 1)';
    } else if (isMp) {
      mainColor = '#c084fc';
      shadowColor = '#4c1d95';
      glowColor = 'rgba(192, 132, 252, 1)';
    } else if (isCritical) {
      mainColor = '#fde047';
      shadowColor = '#78350f';
      glowColor = 'rgba(253, 224, 71, 1)';
      badgeText = '* CRÍTICO *';
      badgeBorderColor = '#fde047';
      badgeBgColor = 'rgba(120, 53, 15, 0.9)';
      badgeTextColor = '#fef08a';
    } else if (isWeakness) {
      mainColor = '#fb923c';
      shadowColor = '#7c2d12';
      glowColor = 'rgba(251, 146, 60, 1)';
      badgeText = 'FRAQUEZA';
      badgeBorderColor = '#fb923c';
      badgeBgColor = 'rgba(124, 45, 18, 0.9)';
      badgeTextColor = '#fed7aa';
    } else if (isBlocked) {
      mainColor = '#cbd5e1';
      shadowColor = '#334155';
      glowColor = 'rgba(203, 213, 225, 0.6)';
      badgeText = 'BLOQUEADO';
      badgeBorderColor = '#94a3b8';
      badgeBgColor = 'rgba(30, 41, 59, 0.9)';
      badgeTextColor = '#f1f5f9';
    } else if (isBurn) {
      mainColor = '#f87171';
      shadowColor = '#7f1d1d';
      glowColor = 'rgba(248, 113, 113, 1)';
      badgeText = 'FOGO';
      badgeBorderColor = '#ef4444';
      badgeBgColor = 'rgba(127, 29, 29, 0.9)';
      badgeTextColor = '#fee2e2';
    } else if (isPoison) {
      mainColor = '#c084fc';
      shadowColor = '#581c87';
      glowColor = 'rgba(192, 132, 252, 1)';
      badgeText = 'VENENO';
      badgeBorderColor = '#a855f7';
      badgeBgColor = 'rgba(88, 28, 135, 0.9)';
      badgeTextColor = '#f3e8ff';
    }

    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    const centerX = 192;
    const textY = badgeText ? 122 : 98;

    if (badgeText) {
      ctx.font = "bold 20px 'Final Fantasy VI SNESb', monospace";
      const badgeMetrics = ctx.measureText(badgeText);
      const bWidth = badgeMetrics.width + 24;
      const bHeight = 28;
      const bx = centerX - bWidth / 2;
      const by = 24;

      ctx.fillStyle = badgeBgColor;
      ctx.strokeStyle = badgeBorderColor;
      ctx.lineWidth = 2;
      ctx.fillRect(bx, by, bWidth, bHeight);
      ctx.strokeRect(bx, by, bWidth, bHeight);

      ctx.fillStyle = badgeTextColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, centerX, by + bHeight / 2);
    }

    const displayText = isMiss ? 'MISS' : isHeal ? `+${cleanNumber}` : cleanNumber;
    ctx.font = "bold 64px 'Final Fantasy VI SNESb', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 1. Thick Outer Black Border
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 10;
    ctx.lineJoin = 'miter';
    ctx.strokeText(displayText, centerX, textY);

    // 2. 8-direction Solid Black Fill Expansion
    ctx.fillStyle = '#000000';
    for (let dx = -3; dx <= 3; dx += 1.5) {
      for (let dy = -3; dy <= 3; dy += 1.5) {
        if (Math.hypot(dx, dy) >= 1.5) {
          ctx.fillText(displayText, centerX + dx, textY + dy);
        }
      }
    }

    // 3. 3D Extrusion Shadow
    for (let s = 6; s >= 2; s--) {
      ctx.fillStyle = shadowColor;
      ctx.fillText(displayText, centerX, textY + s * 1.5);
    }

    // 4. Main Colored Text
    ctx.fillStyle = mainColor;
    ctx.fillText(displayText, centerX, textY);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.NearestFilter;
    texture.magFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;

    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      opacity: 0,
      depthTest: false,
      depthWrite: false,
    });

    const sprite = new THREE.Sprite(spriteMat);
    sprite.renderOrder = 999999;

    const pos = gridToWorld(gridX, gridY);
    const startZ = pos.z + 42;
    sprite.position.set(pos.x, pos.y, startZ);

    const baseWidth = 84;
    const baseHeight = 42;
    sprite.scale.set(baseWidth * 0.4, baseHeight * 0.4, 1);
    boardGroup.add(sprite);

    let elapsed = 0;
    const duration = 1.15;

    animationsRef.current.push({
      update: (delta) => {
        elapsed += delta;
        const progress = Math.min(1, elapsed / duration);

        if (progress < 0.2) {
          const t = progress / 0.2;
          const curScale = THREE.MathUtils.lerp(0.4, 1.25, t);
          sprite.scale.set(baseWidth * curScale, baseHeight * curScale, 1);
          spriteMat.opacity = Math.min(1, t * 1.5);
          sprite.position.z = startZ + t * 30;
        } else if (progress < 0.65) {
          const t = (progress - 0.2) / 0.45;
          const curScale = THREE.MathUtils.lerp(1.25, 1.0, t);
          sprite.scale.set(baseWidth * curScale, baseHeight * curScale, 1);
          spriteMat.opacity = 1;
          sprite.position.z = startZ + 30 + Math.sin(t * Math.PI) * 12 + t * 15;
        } else {
          const t = (progress - 0.65) / 0.35;
          spriteMat.opacity = Math.max(0, 1 - t);
          sprite.position.z = startZ + 57 + t * 18;
        }

        return progress >= 1;
      },
      cleanup: () => {
        boardGroup.remove(sprite);
        texture.dispose();
        spriteMat.dispose();
      },
    });
  };

  // Watch for incoming effects
  useEffect(() => {
    if (!is3D) return;

    const currentIds = new Set(effects.map(e => e.id));
    handledEffectsRef.current.forEach(id => {
      if (!currentIds.has(id)) {
        handledEffectsRef.current.delete(id);
      }
    });

    effects.forEach(eff => {
      if (handledEffectsRef.current.has(eff.id)) return;
      handledEffectsRef.current.add(eff.id);

      if (eff.type === 'hit') {
        spawnDamageNumber3D(eff.x, eff.y, eff.value || '0', false);
      } else if (eff.type === 'magic') {
        const kind = normKey(eff.magicKind);
        const durSec = eff.durationMs ? eff.durationMs / 1000 : undefined;
        const sx = eff.startX ?? eff.x;
        const sy = eff.startY ?? eff.y;

        if (kind.includes('ultima') || kind.includes('apocalipse') || kind.includes('singularidade') || kind.includes('supernova') || kind.includes('cosmos') || kind.includes('colapso')) {
          spawnUltimaVFX(eff.x, eff.y, durSec);
        } else if (kind.includes('laser') || kind.includes('rifle') || kind.includes('juizo') || kind.includes('canhao')) {
          spawnLaserBeamVFX(sx, sy, eff.x, eff.y, kind.includes('juizo') ? 0xfacc15 : 0x38bdf8, durSec);
        } else if (kind.includes('rajada') || kind.includes('submetralhadora') || kind.includes('tiro fatal')) {
          spawnPunchFlurryVFX(eff.x, eff.y, 0x38bdf8, durSec);
        } else if (kind.includes('vortice') || kind.includes('eerie') || kind.includes('canto') || kind.includes('voz abissal') || kind.includes('escuridao') || kind.includes('ceifador') || kind.includes('perdicao') || kind.includes('morte')) {
          spawnEerieVortexVFX(eff.x, eff.y, durSec);
        } else if (kind.includes('grito') || kind.includes('primordial')) {
          spawnDragonRoarVFX(eff.x, eff.y, durSec);
        } else if (kind.includes('dreno') || kind.includes('sugar')) {
          spawnDrainVFX(sx, sy, eff.x, eff.y, durSec);
        } else if (kind.includes('flare')) {
          spawnFireVFX(eff.x, eff.y, 3, durSec);
        } else if (kind.includes('fogo') || kind.includes('brasa') || kind.includes('incendio') || kind.includes('fusao') || kind.includes('inferno')) {
          spawnFireVFX(eff.x, eff.y, kind.includes('2') || kind.includes('3') || kind.includes('incendio') || kind.includes('fusao') || kind.includes('inferno') ? 2 : 1, durSec);
        } else if (kind.includes('gelo') || kind.includes('nevasca') || kind.includes('geada') || kind.includes('blizzard')) {
          spawnIceVFX(eff.x, eff.y, kind.includes('nevasca') || kind.includes('gelo 2') || kind.includes('gelo 3') || kind.includes('geada'), durSec);
        } else if (kind.includes('trovao') || kind.includes('trovoada') || kind.includes('relampago') || kind.includes('tempestade')) {
          spawnThunderVFX(eff.x, eff.y, kind.includes('2') || kind.includes('3') || kind.includes('tempestade') || (kind.includes('trovao') && !kind.includes('trovoada')), durSec);
        } else if (kind.includes('tsunami') || kind.includes('maremoto')) {
          spawnEarthVFX(eff.x, eff.y, true, durSec);
        } else if (kind.includes('sismo') || kind.includes('terra')) {
          spawnEarthVFX(eff.x, eff.y, false, durSec);
        } else if (kind.includes('cometa') || kind.includes('meteoro')) {
          spawnCometVFX(eff.x, eff.y, kind.includes('splash'), durSec);
        } else if (kind.includes('veneno') || kind.includes('bio') || kind.includes('poison')) {
          spawnVenomVFX(eff.x, eff.y, durSec);
        } else if (kind.includes('remedio') || kind.includes('antidoto')) {
          spawnHolyLightVFX(eff.x, eff.y, 'remedy', durSec);
        } else if (kind.includes('vida') || kind.includes('reviver') || kind.includes('life')) {
          spawnHolyLightVFX(eff.x, eff.y, 'life', durSec);
        } else if (kind.includes('fade') || kind.includes('luz') || kind.includes('julgamento') || kind.includes('divina')) {
          spawnHolyLightVFX(eff.x, eff.y, 'pearl', durSec);
        } else if (kind.includes('curaga') || kind.includes('milagre') || kind.includes('elixir')) {
          spawnHolyLightVFX(eff.x, eff.y, 'cure3', durSec);
        } else if (kind.includes('cura 2') || kind.includes('cura_2')) {
          spawnHolyLightVFX(eff.x, eff.y, 'cure2', durSec);
        } else if (kind.includes('cura') || kind.includes('aura') || kind.includes('prece')) {
          spawnHolyLightVFX(eff.x, eff.y, 'cure1', durSec);
        } else if (kind.includes('escudo') || kind.includes('protetor') || kind.includes('baluarte')) {
          spawnBuffAuraVFX(eff.x, eff.y, 0xfacc15, 'shield', durSec);
        } else if (kind.includes('furia')) {
          spawnBuffAuraVFX(eff.x, eff.y, 0xf43f5e, 'fury', durSec);
        } else if (kind.includes('pressa') || kind.includes('sobrevelocidade')) {
          spawnBuffAuraVFX(eff.x, eff.y, 0xfb923c, 'haste', durSec);
        } else if (kind.includes('lentidao') || kind.includes('slow')) {
          spawnStatusDarkVFX(eff.x, eff.y, 0x3b82f6, true, durSec);
        } else if (kind.includes('sono') || kind.includes('sleep')) {
          spawnSleepVFX(eff.x, eff.y, durSec);
        } else if (kind.includes('cegueira') || kind.includes('blind')) {
          spawnStatusDarkVFX(eff.x, eff.y, 0x71717a, false, durSec);
        } else if (kind.includes('silencio') || kind.includes('silence')) {
          spawnMuteVFX(eff.x, eff.y, durSec);
        } else if (kind.includes('desarmar') || kind.includes('break')) {
          spawnDispelBreakVFX(eff.x, eff.y, durSec);
        } else if (kind.includes('soco') || kind.includes('punho') || kind.includes('chute') || kind.includes('palma') || kind.includes('combo') || kind.includes('tentaculo') || kind.includes('martelo') || kind.includes('esmagamento')) {
          spawnPunchFlurryVFX(eff.x, eff.y, 0xfbbf24, durSec);
        } else if (kind.includes('corte') || kind.includes('golpe') || kind.includes('lamina') || kind.includes('assalto') || kind.includes('furacao') || kind.includes('sombras') || kind.includes('oculto') || kind.includes('shuriken') || kind.includes('ki')) {
          spawnHugeSlashBarrageVFX(eff.x, eff.y, kind.includes('sombras') || kind.includes('oculto') ? 0xc084fc : 0xfacc15, durSec);
        } else if (kind.includes('sombrio') || kind.includes('caotico')) {
          spawnEerieVortexVFX(eff.x, eff.y, durSec);
        } else {
          spawnArcaneBurstVFX(eff.x, eff.y, 0x38bdf8, durSec);
        }
      } else if (eff.type === 'heal') {
        spawnHolyLightVFX(eff.x, eff.y, 'cure1', eff.durationMs ? eff.durationMs / 1000 : undefined);
        if (eff.value) {
          spawnDamageNumber3D(eff.x, eff.y, eff.value, true);
        }
      } else if (eff.type === 'attack') {
        const isRanged = eff.attackKind === 'ranged';
        const isSkill = Boolean(eff.magicKind);
        const durSec = eff.durationMs ? eff.durationMs / 1000 : undefined;
        const kind = normKey(eff.magicKind);
        if (kind.includes('rifle') || kind.includes('laser')) {
          spawnLaserBeamVFX(eff.startX ?? eff.x, eff.startY ?? eff.y, eff.x, eff.y, 0x38bdf8, durSec);
        } else if (kind.includes('rajada') || kind.includes('submetralhadora')) {
          spawnPunchFlurryVFX(eff.x, eff.y, 0x38bdf8, durSec);
        } else if (isRanged) {
          spawnRangedProjectileVFX(
            eff.startX ?? eff.x,
            eff.startY ?? eff.y,
            eff.x,
            eff.y,
            isSkill ? 0x38bdf8 : 0xfde047,
            durSec
          );
        } else if (eff.attackKind === 'magic') {
          if (eff.startX !== undefined && eff.startY !== undefined && (eff.startX !== eff.x || eff.startY !== eff.y)) {
            spawnRangedProjectileVFX(eff.startX, eff.startY, eff.x, eff.y, 0xc084fc, durSec);
          } else {
            spawnSlashVFX(eff.x, eff.y, true, 0x38bdf8, durSec);
          }
        } else {
          spawnSlashVFX(eff.x, eff.y, isSkill, undefined, durSec);
        }
      } else if (eff.type === 'shockwave') {
        spawnExplosionVFX(eff.x, eff.y, 0.7);
      } else if (eff.type === 'smoke_puff') {
        spawnSmokePuffVFX(eff.x, eff.y);
      }
    });

    if (animationsRef.current.length > 0) {
      wakeLoopRef.current?.();
    }
  }, [effects, is3D]);

  // Boss defeat now uses the red translucent fade-out animation on the boss sprite without crazy explosions
  useEffect(() => {
    void bossDefeatState;
    void combatSpeed;
  }, [bossDefeatState, combatSpeed]);

  if (!is3D) return null;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-[190] overflow-hidden"
    />
  );
};
