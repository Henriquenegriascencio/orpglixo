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
  // 1. FIRE, FIRE 2 & FLARE VFX (FF6: Fire anel de bolas | Fire 2 pilar | Flare esferas solares)
  // -------------------------------------------------------------
  const spawnFireVFX = (x: number, y: number, tier: 1 | 2 | 3 = 1) => {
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
      const maxDuration = 0.78;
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
            v.mesh.position.x += v.vx * delta * 0.6;
            v.mesh.position.y += v.vy * delta * 0.6;
            v.mesh.position.z += v.vz * delta * 0.7;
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
      opacity: 1,
      depthTest: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    const baseSize = isFlare ? 62 : 48;
    sprite.scale.set(baseSize * 0.5, baseSize * 0.8, 1);
    group.add(sprite);

    const solarOrbs: Array<{ sp: THREE.Sprite; mat: THREE.SpriteMaterial; angle: number }> = [];
    if (isFlare) {
      const orbTex = getPixelFireOrbTexture();
      for (let i = 0; i < 6; i++) {
        const oMat = new THREE.SpriteMaterial({ map: orbTex, color: 0xfef08a, transparent: true, opacity: 1, depthTest: false });
        const oSp = new THREE.Sprite(oMat);
        oSp.scale.set(22, 22, 1);
        group.add(oSp);
        solarOrbs.push({ sp: oSp, mat: oMat, angle: (i / 6) * Math.PI * 2 });
      }
    }

    const ringBaseSize = isFlare ? 58 : 42;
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

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(isFlare ? 24 : 14, 4.5, isFlare ? 0xfef08a : 0xf97316);
    group.add(voxelGroup);

    let lifetime = 0;
    const maxDuration = isFlare ? 1.05 : 0.85;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const stepProg = Math.floor(progress * 8) / 8;

        if (isFlare) {
          const r = Math.abs(Math.cos(progress * Math.PI)) * 34;
          solarOrbs.forEach(o => {
            o.angle += delta * 8;
            o.sp.position.set(Math.cos(o.angle) * r, Math.sin(o.angle) * r, Math.sin(progress * Math.PI) * 26);
            o.mat.opacity = Math.max(0, 1 - progress);
          });
          const scaleVal = (0.4 + stepProg * 1.8) * baseSize;
          sprite.scale.set(scaleVal, scaleVal, 1);
          sprite.position.z = Math.sin(progress * Math.PI) * 18;
        } else {
          // FF6 Fire 2: vertical soaring flame column
          const scaleW = (0.7 + Math.sin(progress * Math.PI) * 0.65) * baseSize;
          const scaleH = (0.4 + stepProg * 2.1) * baseSize;
          sprite.scale.set(scaleW, scaleH, 1);
          sprite.position.z = stepProg * 34 - 8;
        }

        const ringScale = (1 + progress * 2.5) * ringBaseSize;
        ringMesh.scale.set(ringScale, ringScale, 1);

        voxels.forEach(v => {
          v.mesh.position.x += v.vx * delta;
          v.mesh.position.y += v.vy * delta;
          v.mesh.position.z += v.vz * delta;
          v.mesh.rotation.x += v.rotX * delta;
          v.mesh.rotation.y += v.rotY * delta;
        });

        const fade = Math.max(0, 1 - progress);
        spriteMat.opacity = fade;
        ringMat.opacity = fade * 0.9;
        vMat.opacity = fade;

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
  // 2. ICE & BLIZZARD VFX (FF6 Ice / Ice 2 / Ice 3)
  // -------------------------------------------------------------
  const spawnIceVFX = (x: number, y: number, isBlizzard: boolean = false) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const iceTex = getPixelIceTexture();
    const count = isBlizzard ? 5 : 3;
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
      const dist = isBlizzard ? 14 : 6 + (i % 2) * 8;
      sp.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist, isBlizzard ? 70 + i * 16 : -18);
      sp.scale.set(isBlizzard ? 38 : 12, isBlizzard ? 38 : 12, 1);
      group.add(sp);
      sprites.push(sp);
    }

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(isBlizzard ? 24 : 14, 4, 0xbae6fd);
    group.add(voxelGroup);

    let lifetime = 0;
    const maxDuration = isBlizzard ? 0.95 : 0.78;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        if (isBlizzard) {
          // FF6 Ice 3: massive ice boulders crashing downward and exploding into blue sparks
          if (progress < 0.45) {
            const t = progress / 0.45;
            sprites.forEach((sp, i) => {
              sp.position.z = THREE.MathUtils.lerp(75 + i * 14, 0, t);
            });
          } else {
            const t = (progress - 0.45) / 0.55;
            sprites.forEach(sp => {
              sp.scale.multiplyScalar(0.92);
              (sp.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - t);
            });
            voxels.forEach(v => {
              v.mesh.position.x += v.vx * delta * 1.15;
              v.mesh.position.y += v.vy * delta * 1.15;
              v.mesh.position.z += v.vz * delta;
              v.vz -= 75 * delta;
            });
            vMat.opacity = Math.max(0, 1 - t);
          }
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
              sp.scale.multiplyScalar(0.95);
              (sp.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - t);
            });
            voxels.forEach(v => {
              v.mesh.position.x += v.vx * delta;
              v.mesh.position.y += v.vy * delta;
              v.mesh.position.z += v.vz * delta;
              v.vz -= 75 * delta;
            });
            vMat.opacity = Math.max(0, 1 - t);
          }
        }

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        sprites.forEach(sp => (sp.material as THREE.Material).dispose());
        vMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 3. THUNDER VFX (FF6 Bolt 1 / Bolt 2 / Bolt 3 + blue corona orbs)
  // -------------------------------------------------------------
  const spawnThunderVFX = (x: number, y: number, isThundaga: boolean = false) => {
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
    const boltH = isThundaga ? 135 : 92;
    boltSprite.scale.set(isThundaga ? 46 : 38, boltH, 1);
    boltSprite.position.set(0, 0, boltH / 2 - 18);
    group.add(boltSprite);

    const sideBolts: THREE.Sprite[] = [];
    if (isThundaga) {
      [-18, 18].forEach(ox => {
        const sMat = new THREE.SpriteMaterial({ map: boltTex, color: 0x38bdf8, transparent: true, opacity: 0.9, depthTest: false });
        const sSp = new THREE.Sprite(sMat);
        sSp.scale.set(24, 96, 1);
        sSp.position.set(ox, ox * 0.4, 34);
        group.add(sSp);
        sideBolts.push(sSp);
      });
    }

    const ringBaseSize = 44;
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

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(isThundaga ? 16 : 8, 4.5, 0x38bdf8);
    group.add(voxelGroup);

    let lifetime = 0;
    const maxDuration = isThundaga ? 0.68 : 0.55;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        const flicker = Math.sin(lifetime * 45) > 0 ? 1 : 0.25;
        boltMat.opacity = Math.max(0, (1 - progress) * flicker);
        sideBolts.forEach(s => {
          (s.material as THREE.SpriteMaterial).opacity = Math.max(0, (1 - progress) * (1.2 - flicker * 0.5));
        });

        const ringScale = (1 + progress * (isThundaga ? 3.5 : 2.5)) * ringBaseSize;
        ringMesh.scale.set(ringScale, ringScale, 1);
        ringMat.opacity = Math.max(0, (1 - progress) * 0.95);

        voxels.forEach(v => {
          v.mesh.position.x += v.vx * delta * 0.8;
          v.mesh.position.y += v.vy * delta * 0.8;
          v.mesh.position.z += v.vz * delta * 0.6;
        });
        vMat.opacity = Math.max(0, 1 - progress);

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
  const spawnHolyLightVFX = (x: number, y: number, mode: 'cure1' | 'cure2' | 'cure3' | 'life' | 'remedy' | 'pearl' = 'cure1') => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    if (mode === 'pearl') {
      // FF6 Pearl / Fade: pale-blue wave + descending silver-white pearl orbs merging into huge pearl sphere
      const pearlTex = getPixelPearlOrbTexture();
      const orbs: Array<{ sp: THREE.Sprite; mat: THREE.SpriteMaterial; sx: number; sy: number }> = [];
      [
        { sx: -22, sy: -10 },
        { sx: 22, sy: 8 },
        { sx: -8, sy: 22 },
      ].forEach(o => {
        const mat = new THREE.SpriteMaterial({ map: pearlTex, transparent: true, opacity: 1, depthTest: false });
        const sp = new THREE.Sprite(mat);
        sp.position.set(o.sx, o.sy, 80);
        sp.scale.set(24, 24, 1);
        group.add(sp);
        orbs.push({ sp, mat, sx: o.sx, sy: o.sy });
      });

      const burstMat = new THREE.SpriteMaterial({ map: pearlTex, transparent: true, opacity: 0, depthTest: false });
      const burstSp = new THREE.Sprite(burstMat);
      burstSp.scale.set(24, 24, 1);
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

      let lifetime = 0;
      const maxDuration = 0.95;
      animationsRef.current.push({
        update: (delta) => {
          lifetime += delta;
          const progress = Math.min(1, lifetime / maxDuration);
          if (progress < 0.5) {
            const t = progress / 0.5;
            orbs.forEach(o => {
              o.sp.position.set(THREE.MathUtils.lerp(o.sx, 0, t), THREE.MathUtils.lerp(o.sy, 0, t), THREE.MathUtils.lerp(80, 0, t));
            });
          } else {
            const t = (progress - 0.5) / 0.5;
            orbs.forEach(o => { o.mat.opacity = 0; });
            const sc = 28 + t * 92;
            burstSp.scale.set(sc, sc, 1);
            burstMat.opacity = Math.max(0, 1 - t);
          }
          const wSc = (1 + progress * 2.8) * 42;
          waveMesh.scale.set(wSc, wSc, 1);
          waveMat.opacity = Math.max(0, (1 - progress) * 0.9);
          return lifetime >= maxDuration;
        },
        cleanup: () => {
          boardGroup.remove(group);
          orbs.forEach(o => o.mat.dispose());
          burstMat.dispose();
          waveMat.dispose();
        },
      });
      return;
    }

    if (mode === 'remedy') {
      // FF6 Remedy: vertical blue-violet purification rain streaks + purple poison bubble pop
      const rainTex = getPixelStreakTexture('#818cf8');
      const drops: Array<{ sp: THREE.Sprite; mat: THREE.SpriteMaterial }> = [];
      for (let i = 0; i < 10; i++) {
        const mat = new THREE.SpriteMaterial({ map: rainTex, transparent: true, opacity: 0.95, depthTest: false });
        const sp = new THREE.Sprite(mat);
        sp.position.set((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30, 35 + i * 7);
        sp.scale.set(10, 32, 1);
        group.add(sp);
        drops.push({ sp, mat });
      }
      const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(10, 4, 0xc084fc);
      group.add(voxelGroup);
      let lifetime = 0;
      const maxDuration = 0.88;
      animationsRef.current.push({
        update: (delta) => {
          lifetime += delta;
          const progress = Math.min(1, lifetime / maxDuration);
          drops.forEach(d => {
            d.sp.position.z -= 75 * delta;
            d.mat.opacity = Math.max(0, 1 - progress);
          });
          voxels.forEach(v => {
            v.mesh.position.x += v.vx * delta * 0.5;
            v.mesh.position.y += v.vy * delta * 0.5;
            v.mesh.position.z += 25 * delta;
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
      const r = isCure3 ? 12 + (i % 3) * 7 : 10 + (i % 2) * 7;
      sp.position.set(Math.cos(angle) * r, Math.sin(angle) * r, -16 + (i % 3) * 10);
      const sc = isCure3 ? 22 : 18;
      sp.scale.set(sc, sc, 1);
      group.add(sp);
      stars.push({
        sprite: sp,
        r,
        angle,
        vz: (isCure2 || isCure3 ? 52 : 38) + Math.random() * 40,
      });
    }

    const ringBaseSize = isCure3 ? 46 : 38;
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
    const maxDuration = 0.9;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        stars.forEach(st => {
          st.angle += delta * (isCure2 || isCure3 ? 5.5 : 4.0);
          st.sprite.position.x = Math.cos(st.angle) * st.r;
          st.sprite.position.y = Math.sin(st.angle) * st.r;
          st.sprite.position.z += st.vz * delta;
          (st.sprite.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - progress);
        });

        const ringScale = (1 + progress * 2.2) * ringBaseSize;
        ringMesh.scale.set(ringScale, ringScale, 1);
        ringMat.opacity = Math.max(0, (1 - progress) * 0.9);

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
  const spawnSlashVFX = (x: number, y: number, isCritical: boolean = false, colorOverride?: number) => {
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
    const maxDuration = isCritical ? 0.45 : 0.35;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        // Rapid stepped pixel expansion
        const stepProg = Math.floor(progress * 6) / 6;
        const curScale = (0.3 + stepProg * 1.1) * baseW;
        slashSprite.scale.set(curScale, curScale, 1);

        voxels.forEach(v => {
          v.mesh.position.x += v.vx * delta;
          v.mesh.position.y += v.vy * delta;
          v.mesh.position.z += v.vz * delta;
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
  // 5B. RANGED PROJECTILE: Pixel Arrow Flying in 3D Arc
  // -------------------------------------------------------------
  const spawnRangedProjectileVFX = (
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    colorHex: number = 0xfde047
  ) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const p0 = gridToWorld(startX, startY);
    const p1 = gridToWorld(endX, endY);
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 1) {
      spawnSlashVFX(endX, endY, false, colorHex);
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

    const peakZ = Math.max(p0.z, p1.z) + 30;
    let lifetime = 0;
    const maxDuration = 0.28;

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
  // 5C. EARTH / SISMO: Pixel Basalt Rocks & Voxels
  // -------------------------------------------------------------
  const spawnEarthVFX = (x: number, y: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.groundZ);
    boardGroup.add(group);

    const { group: voxelGroup, voxels, mat: vMat } = createPixelVoxels(28, 6.5, 0xb45309);
    group.add(voxelGroup);

    const boxGeo = unitBoxGeoRef.current || new THREE.BoxGeometry(1, 1, 1);
    const spireMat = new THREE.MeshBasicMaterial({
      color: 0x78350f,
      transparent: true,
      opacity: 0.95,
    });
    const spires: Array<{ mesh: THREE.Mesh; maxH: number }> = [];
    const spireOffsets = [
      { ox: -14, oy: -10, h: 32, w: 9 },
      { ox: 14, oy: -8, h: 36, w: 10 },
      { ox: -10, oy: 14, h: 28, w: 8 },
      { ox: 12, oy: 12, h: 34, w: 9 },
    ];
    spireOffsets.forEach(s => {
      const m = new THREE.Mesh(boxGeo, spireMat);
      m.scale.set(s.w, s.w, 1);
      m.position.set(s.ox, s.oy, 0);
      group.add(m);
      spires.push({ mesh: m, maxH: s.h });
    });

    const ringBaseSize = 52;
    const ringTex = getPixelRingTexture('#d97706');
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(getSharedPlaneGeo(), ringMat);
    ringMesh.scale.set(ringBaseSize, ringBaseSize, 1);
    group.add(ringMesh);

    const innerRingTex = getPixelRingTexture('#fbbf24');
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
    const maxDuration = 0.85;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        voxels.forEach(v => {
          v.mesh.position.x += v.vx * delta;
          v.mesh.position.y += v.vy * delta;
          v.mesh.position.z += v.vz * delta;
          v.vz -= 90 * delta;
        });

        const spireArc = Math.sin(Math.min(1, progress * 1.15) * Math.PI);
        spires.forEach(sp => {
          const h = Math.max(1, sp.maxH * spireArc);
          sp.mesh.scale.z = h;
          sp.mesh.position.z = h * 0.5;
        });

        const rScale = (1 + progress * 2.6) * ringBaseSize;
        ringMesh.scale.set(rScale, rScale, 1);
        const iScale = (0.65 + progress * 2.0) * ringBaseSize;
        innerRingMesh.scale.set(iScale, iScale, 1);
        const fade = Math.max(0, 1 - progress);
        ringMat.opacity = fade * 0.9;
        innerRingMat.opacity = fade * 0.85;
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
  // 5D. COMET / METEOR: Descending Pixel Comet & Astral Splash Blast
  // -------------------------------------------------------------
  const spawnCometVFX = (x: number, y: number, isSplash: boolean = false) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const ringBaseSize = isSplash ? 60 : 52;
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
    cometSprite.scale.set(42, 42, 1);
    const startOffsetX = (Math.random() - 0.3) * 35 + 32;
    const startOffsetY = (Math.random() - 0.3) * 35 + 32;
    cometSprite.position.set(startOffsetX, startOffsetY, 150);
    group.add(cometSprite);

    let lifetime = 0;
    const maxDuration = isSplash ? 0.65 : 0.72;
    let exploded = isSplash;
    if (isSplash) {
      spawnExplosionVFX(x, y, 0.95);
    }

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        if (!isSplash && progress < 0.38) {
          const t = progress / 0.38;
          cometSprite.position.set(
            THREE.MathUtils.lerp(startOffsetX, 0, t),
            THREE.MathUtils.lerp(startOffsetY, 0, t),
            THREE.MathUtils.lerp(150, 0, t)
          );
        } else {
          if (!exploded) {
            exploded = true;
            voxelGroup.visible = true;
            spawnExplosionVFX(x, y, 1.45);
          }
          cometMat.opacity = 0;
          const postT = isSplash ? progress : Math.min(1, (progress - 0.38) / 0.62);
          voxels.forEach(v => {
            v.mesh.position.x += v.vx * delta;
            v.mesh.position.y += v.vy * delta;
            v.mesh.position.z += v.vz * delta;
            v.vz -= 75 * delta;
          });
          const rScale = (0.9 + postT * 2.4) * ringBaseSize;
          ringMesh.scale.set(rScale, rScale, 1);
          const fade = Math.max(0, 1 - postT);
          ringMat.opacity = fade * 0.9;
          vMat.opacity = fade;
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
  // 5E. FF6 STATUS, BUFF & VENOM PIXEL EFFECTS
  // -------------------------------------------------------------
  const spawnVenomVFX = (x: number, y: number) => {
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
    const maxDuration = 0.85;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const fade = Math.max(0, 1 - progress);

        blobs.forEach(b => {
          b.sp.position.x += b.vx * delta;
          b.sp.position.y += b.vy * delta;
          b.sp.position.z += b.vz * delta;
          b.vz -= 65 * delta;
          b.mat.opacity = fade;
        });

        const rScale = (1 + progress * 1.7) * ringBaseSize;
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

  const spawnSleepVFX = (x: number, y: number) => {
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
    const maxDuration = 0.92;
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

  const spawnMuteVFX = (x: number, y: number) => {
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
    const maxDuration = 0.88;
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

  const spawnDispelBreakVFX = (x: number, y: number) => {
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
    const maxDuration = 0.85;
    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        hexes.forEach(h => {
          const r = 20 + progress * 16;
          h.sp.position.set(Math.cos(h.angle) * r, Math.sin(h.angle) * r, progress * 38);
          h.mat.opacity = Math.max(0, 1 - progress);
        });
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        hexes.forEach(h => h.mat.dispose());
      },
    });
  };

  const spawnStatusDarkVFX = (x: number, y: number, colorHex: number, isSlowMode: boolean = false) => {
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
    const maxDuration = 0.72;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        ringMesh.position.z = isSlowMode ? THREE.MathUtils.lerp(24, -14, progress) : Math.sin(progress * Math.PI) * 14;
        const rScale = (0.7 + progress * 1.4) * ringBaseSize;
        ringMesh.scale.set(rScale, rScale, 1);
        ringMat.opacity = Math.max(0, 1 - progress);
        if (clockMat) clockMat.opacity = Math.max(0, (1 - progress) * 0.85);
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        ringMat.dispose();
        clockMat?.dispose();
      },
    });
  };

  const spawnBuffAuraVFX = (x: number, y: number, colorHex: number, buffStyle: 'shield' | 'haste' | 'fury' = 'shield') => {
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
    const maxDuration = 0.8;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        if (buffStyle === 'shield') {
          const pulse = 1 + Math.sin(progress * Math.PI * 3) * 0.35;
          ringMesh.scale.set(ringBaseSize * pulse, ringBaseSize * pulse, 1);
          ringMesh.position.z = 16;
        } else {
          ringMesh.position.z += 40 * delta;
        }
        const fade = Math.max(0, 1 - progress);
        ringMat.opacity = fade;
        extraSprites.forEach((es, idx) => {
          if (buffStyle === 'haste' && idx > 0) {
            es.sp.position.z += 75 * delta;
          } else if (buffStyle !== 'haste') {
            es.sp.position.z += 45 * delta;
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

  const spawnArcaneBurstVFX = (x: number, y: number, colorHex: number = 0x38bdf8) => {
    spawnSlashVFX(x, y, true, colorHex);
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
        if (kind.includes('flare')) {
          spawnFireVFX(eff.x, eff.y, 3);
        } else if (kind.includes('fogo') || kind.includes('brasa') || kind.includes('incendio') || kind.includes('fusao')) {
          spawnFireVFX(eff.x, eff.y, kind.includes('2') || kind.includes('incendio') || kind.includes('fusao') ? 2 : 1);
        } else if (kind.includes('gelo') || kind.includes('nevasca') || kind.includes('geada') || kind.includes('blizzard')) {
          spawnIceVFX(eff.x, eff.y, kind.includes('nevasca') || kind.includes('gelo 2') || kind.includes('geada'));
        } else if (kind.includes('trovao') || kind.includes('trovoada') || kind.includes('relampago')) {
          spawnThunderVFX(eff.x, eff.y, kind.includes('trovao 2') || (kind.includes('trovao') && !kind.includes('trovoada')));
        } else if (kind.includes('sismo') || kind.includes('terra')) {
          spawnEarthVFX(eff.x, eff.y);
        } else if (kind.includes('cometa') || kind.includes('meteoro') || kind.includes('apocalipse') || kind.includes('singularidade')) {
          spawnCometVFX(eff.x, eff.y, kind.includes('splash'));
        } else if (kind.includes('veneno') || kind.includes('bio') || kind.includes('poison')) {
          spawnVenomVFX(eff.x, eff.y);
        } else if (kind.includes('remedio') || kind.includes('antidoto')) {
          spawnHolyLightVFX(eff.x, eff.y, 'remedy');
        } else if (kind.includes('vida') || kind.includes('reviver') || kind.includes('life')) {
          spawnHolyLightVFX(eff.x, eff.y, 'life');
        } else if (kind.includes('fade') || kind.includes('luz') || kind.includes('julgamento') || kind.includes('divina')) {
          spawnHolyLightVFX(eff.x, eff.y, 'pearl');
        } else if (kind.includes('curaga') || kind.includes('milagre')) {
          spawnHolyLightVFX(eff.x, eff.y, 'cure3');
        } else if (kind.includes('cura 2') || kind.includes('cura_2')) {
          spawnHolyLightVFX(eff.x, eff.y, 'cure2');
        } else if (kind.includes('cura') || kind.includes('aura') || kind.includes('prece')) {
          spawnHolyLightVFX(eff.x, eff.y, 'cure1');
        } else if (kind.includes('escudo') || kind.includes('protetor') || kind.includes('baluarte')) {
          spawnBuffAuraVFX(eff.x, eff.y, 0xfacc15, 'shield');
        } else if (kind.includes('furia')) {
          spawnBuffAuraVFX(eff.x, eff.y, 0xf43f5e, 'fury');
        } else if (kind.includes('pressa') || kind.includes('furacao')) {
          spawnBuffAuraVFX(eff.x, eff.y, 0xfb923c, 'haste');
        } else if (kind.includes('lentidao') || kind.includes('slow')) {
          spawnStatusDarkVFX(eff.x, eff.y, 0x3b82f6, true);
        } else if (kind.includes('sono') || kind.includes('sleep')) {
          spawnSleepVFX(eff.x, eff.y);
        } else if (kind.includes('cegueira') || kind.includes('blind')) {
          spawnStatusDarkVFX(eff.x, eff.y, 0x71717a);
        } else if (kind.includes('silencio') || kind.includes('silence')) {
          spawnMuteVFX(eff.x, eff.y);
        } else if (kind.includes('desarmar') || kind.includes('break')) {
          spawnDispelBreakVFX(eff.x, eff.y);
        } else if (kind.includes('corte') || kind.includes('golpe') || kind.includes('soco') || kind.includes('punho') || kind.includes('chute') || kind.includes('palma') || kind.includes('ki') || kind.includes('lamina') || kind.includes('assalto')) {
          spawnSlashVFX(eff.x, eff.y, true, 0xfacc15);
        } else if (kind.includes('sombrio') || kind.includes('sombras') || kind.includes('oculto') || kind.includes('caotico')) {
          spawnArcaneBurstVFX(eff.x, eff.y, 0xc084fc);
        } else {
          spawnArcaneBurstVFX(eff.x, eff.y, 0x38bdf8);
        }
      } else if (eff.type === 'heal') {
        spawnHolyLightVFX(eff.x, eff.y, 'cure1');
        if (eff.value) {
          spawnDamageNumber3D(eff.x, eff.y, eff.value, true);
        }
      } else if (eff.type === 'attack') {
        const isRanged = eff.attackKind === 'ranged';
        const isSkill = Boolean(eff.magicKind);
        if (isRanged) {
          spawnRangedProjectileVFX(
            eff.startX ?? eff.x,
            eff.startY ?? eff.y,
            eff.x,
            eff.y,
            isSkill ? 0x38bdf8 : 0xfde047
          );
        } else if (eff.attackKind === 'magic') {
          if (eff.startX !== undefined && eff.startY !== undefined && (eff.startX !== eff.x || eff.startY !== eff.y)) {
            spawnRangedProjectileVFX(eff.startX, eff.startY, eff.x, eff.y, 0xc084fc);
          } else {
            spawnSlashVFX(eff.x, eff.y, true, 0x38bdf8);
          }
        } else {
          spawnSlashVFX(eff.x, eff.y, isSkill);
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

  // Watch for Boss Defeat Explosions
  const bossExplosionsHandledRef = useRef<Set<number>>(new Set());
  useEffect(() => {
    if (!is3D || !bossDefeatState) {
      bossExplosionsHandledRef.current.clear();
      return;
    }

    const { x, y, explosions } = bossDefeatState;
    const timers: ReturnType<typeof setTimeout>[] = [];
    explosions.forEach(exp => {
      if (bossExplosionsHandledRef.current.has(exp.id)) return;

      const timer = setTimeout(() => {
        bossExplosionsHandledRef.current.add(exp.id);
        const mult = exp.kind === 'huge' ? 1.6 : exp.kind === 'burst' ? 1.3 : 0.9;
        spawnExplosionVFX(x + (exp.xOffset / 56), y + (exp.yOffset / 56), mult);
        wakeLoopRef.current?.();
      }, exp.delay / (combatSpeed === '2x' ? 2 : 1));

      timers.push(timer);
    });

    return () => {
      timers.forEach(t => clearTimeout(t));
    };
  }, [bossDefeatState, is3D, combatSpeed]);

  if (!is3D) return null;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-[190] overflow-hidden"
    />
  );
};
