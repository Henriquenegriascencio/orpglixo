import { MapTile } from '../types';

export const OVERWORLD_WIDTH = 160;
export const OVERWORLD_HEIGHT = 120;

export function generateOverworldMap(): MapTile[][] {
  // Initialize with deep ocean
  const map: MapTile[][] = Array.from({ length: OVERWORLD_HEIGHT }, () =>
    Array.from({ length: OVERWORLD_WIDTH }, () => '~' as MapTile)
  );

  const setTile = (x: number, y: number, tile: MapTile) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix >= 0 && ix < OVERWORLD_WIDTH && iy >= 0 && iy < OVERWORLD_HEIGHT) {
      map[iy][ix] = tile;
    }
  };

  const getTile = (x: number, y: number): MapTile => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix >= 0 && ix < OVERWORLD_WIDTH && iy >= 0 && iy < OVERWORLD_HEIGHT) {
      return map[iy][ix];
    }
    return '~';
  };

  // Organic landmass drawing with smooth multi-frequency harmonic curves
  const fillOrganicLand = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    tile: MapTile,
    roughness: number = 0.24
  ) => {
    const minX = Math.max(0, Math.floor(cx - rx * (1.15 + roughness)));
    const maxX = Math.min(OVERWORLD_WIDTH - 1, Math.ceil(cx + rx * (1.15 + roughness)));
    const minY = Math.max(0, Math.floor(cy - ry * (1.15 + roughness)));
    const maxY = Math.min(OVERWORLD_HEIGHT - 1, Math.ceil(cy + ry * (1.15 + roughness)));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const angle = Math.atan2(dy, dx);
        const noise =
          Math.sin(angle * 2 + cx * 0.07) * 0.09 +
          Math.sin(angle * 3 + cy * 0.11) * 0.09 +
          Math.cos(angle * 5 - cx * 0.05 + cy * 0.04) * 0.06 +
          Math.sin(x * 0.16 + y * 0.12) * 0.04;

        const effectiveRadius = 1.0 + noise * (roughness / 0.22);
        if (dist <= effectiveRadius) {
          map[y][x] = tile;
        }
      }
    }
  };

  const fillOrganicDisc = (cx: number, cy: number, radius: number, tile: MapTile) => {
    fillOrganicLand(cx, cy, radius, radius, tile, 0.16);
  };

  // Draw a winding organic path/corridor between points (replaces blocky fillRect corridors)
  const carveCurvedPass = (
    points: { x: number; y: number }[],
    halfWidth: number,
    tile: MapTile,
    onlyReplace?: MapTile[]
  ) => {
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      const steps = Math.max(1, Math.max(Math.abs(p2.x - p1.x), Math.abs(p2.y - p1.y)) * 2);
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = p1.x + (p2.x - p1.x) * t;
        const py = p1.y + (p2.y - p1.y) * t;
        const rCeil = Math.ceil(halfWidth + 1);
        for (let dy = -rCeil; dy <= rCeil; dy++) {
          for (let dx = -rCeil; dx <= rCeil; dx++) {
            const d = Math.sqrt(dx * dx + dy * dy);
            const wobble = Math.sin((px + dx) * 0.35 + (py + dy) * 0.28) * 0.35;
            if (d <= halfWidth + wobble) {
              const tx = Math.round(px + dx);
              const ty = Math.round(py + dy);
              if (tx >= 1 && tx < OVERWORLD_WIDTH - 1 && ty >= 1 && ty < OVERWORLD_HEIGHT - 1) {
                if (!onlyReplace || onlyReplace.includes(map[ty][tx])) {
                  map[ty][tx] = tile;
                }
              }
            }
          }
        }
      }
    }
  };

  // =========================================================================
  // 1. CONTINENTE SUL - REINO DE CORNELIA & VALES DO PRELUDIO
  // =========================================================================
  fillOrganicLand(42, 93, 28, 17, '.', 0.26); // Central Cornelia core
  fillOrganicLand(22, 94, 15, 13, '.', 0.26); // Western Cape & Peninsula
  fillOrganicLand(74, 91, 21, 17, '.', 0.25); // Eastern Preludio plains & hills
  fillOrganicLand(56, 102, 20, 10, '.', 0.24); // Southern coastal bays
  fillOrganicLand(40, 80, 19, 10, '.', 0.24); // Northern Cornelia pastures & foothills

  // Continuous Cornelia northern mountain range from western sea (10,87) to river bank (58,77)
  carveCurvedPass(
    [
      { x: 11, y: 88.5 },
      { x: 15, y: 84 },
      { x: 20, y: 80 },
      { x: 28, y: 76.5 },
      { x: 40, y: 76.5 },
      { x: 52, y: 76.5 },
      { x: 57, y: 76.5 },
    ],
    3.5,
    'M',
    ['.', 'D', 'T', '~']
  );

  // River flowing from central strait to southern sea, winding organically
  const riverPoints = [
    { x: 59, y: 71 },
    { x: 59, y: 77 },
    { x: 58, y: 83 },
    { x: 58, y: 88 },
    { x: 59, y: 94 },
    { x: 58, y: 100 },
    { x: 56, y: 106 },
    { x: 56, y: 113 },
  ];
  carveCurvedPass(riverPoints, 1.35, '~');

  // Rich forest groves scattered naturally across Cornelia realm
  fillOrganicLand(28, 88, 6, 5, 'T', 0.30);
  fillOrganicLand(44, 98, 7, 5, 'T', 0.28);
  fillOrganicLand(68, 98, 6, 5, 'T', 0.28);
  fillOrganicLand(66, 82, 5, 4, 'T', 0.25);
  fillOrganicLand(20, 96, 4.5, 3.5, 'T', 0.25);

  // Foothills and crags surrounding Caverna do Preludio (78, 88) - connected south & east arc
  fillOrganicLand(78, 83.5, 7.5, 2.8, 'M', 0.22);
  fillOrganicLand(84, 88, 3, 4.8, 'M', 0.22);
  carveCurvedPass(
    [
      { x: 84, y: 89 },
      { x: 81, y: 92 },
      { x: 74, y: 92.5 },
    ],
    1.8,
    'M',
    ['.', 'T']
  );

  // Causeway & curved coastal headlands connecting Cornelia realm to Eastern Continent
  fillOrganicLand(84, 80, 6.5, 5, '.', 0.24);
  fillOrganicLand(93, 78, 7.5, 6, '.', 0.24);

  // =========================================================================
  // 2. CONTINENTE LESTE - PRAVOCA, ILHA VULCANICA DE GULG & SANTUARIO SUBMERSO
  // =========================================================================
  fillOrganicLand(115, 76, 20, 15, '.', 0.23); // Central East maritime plains
  fillOrganicLand(116, 90, 6.5, 6.5, '.', 0.21); // Southeast Pravoca peninsula facing volcano bridge
  fillOrganicLand(112, 60, 17, 13, '.', 0.24); // North East coastal hills
  fillOrganicLand(100, 76, 12, 10, '.', 0.22); // Bridgehead plains

  // Curved strait & Eastern Archipelago for Santuario Submerso (144, 46)
  // Rounded eastern coastal headland meeting the Shrine Causeway
  fillOrganicLand(119, 48, 6.2, 5.2, '.', 0.22);
  // Carve curved bay separating eastern mainland from Shrine island (no rectangle!)
  carveCurvedPass(
    [
      { x: 130, y: 34 },
      { x: 129, y: 41 },
      { x: 130, y: 47 },
      { x: 131, y: 53 },
      { x: 134, y: 58 },
      { x: 140, y: 60 },
    ],
    4.6,
    '~'
  );
  fillOrganicLand(144, 46, 9.5, 8, '.', 0.22); // Organic rounded Shrine island
  // Tapered coral/sand bay along western shore of Shrine island
  fillOrganicLand(148, 43, 5, 4, 'D', 0.22);
  // Scenic outer islets in eastern sea
  fillOrganicDisc(151, 65, 3.0, '.');
  fillOrganicDisc(139, 32, 2.8, 'D');

  // Carve continuous sea strait separating Monte Gulg Volcanic Island from Pravoca mainland
  carveCurvedPass(
    [
      { x: 130, y: 76 },
      { x: 126, y: 83 },
      { x: 124.5, y: 91 },
      { x: 124.5, y: 98 },
      { x: 126.5, y: 105 },
      { x: 131, y: 113 },
    ],
    3.2,
    '~'
  );
  carveCurvedPass(
    [
      { x: 128, y: 80 },
      { x: 140, y: 80 },
      { x: 153, y: 81 },
      { x: 159, y: 88 },
      { x: 159, y: 101 },
      { x: 155, y: 109 },
      { x: 146, y: 114 },
      { x: 133, y: 114 },
    ],
    3.6,
    '~'
  );

  // Monte Gulg Volcanic Island (138, 98) - large dark basalt rock island completely ringed by sea
  fillOrganicLand(140, 97, 16.5, 13.5, 'S', 0.18); // Vast dark basalt foundation
  fillOrganicLand(139, 96.5, 13.5, 10.5, 'M', 0.16); // Imposing volcanic mountain massif

  // Pravoca forest surroundings
  fillOrganicLand(106, 82, 6, 5, 'T', 0.28);
  fillOrganicLand(122, 70, 7, 5, 'T', 0.28);

  // =========================================================================
  // 3. TERRAS ALTAS CENTRAIS - CIDADELA DOS DESAFIOS & ROTAS NAO-LINEARES
  // =========================================================================
  fillOrganicLand(80, 52, 22, 16, '.', 0.24); // Highland plateau
  carveCurvedPass(
    [
      { x: 69, y: 43 },
      { x: 67, y: 50 },
      { x: 68, y: 58 },
      { x: 72, y: 63 },
    ],
    2.2,
    'M',
    ['.', 'T']
  ); // Curved west mountain flank
  carveCurvedPass(
    [
      { x: 93, y: 44 },
      { x: 95, y: 51 },
      { x: 93, y: 59 },
      { x: 88, y: 64 },
    ],
    2.4,
    'M',
    ['.', 'T']
  ); // Curved east mountain flank
  carveCurvedPass(
    [
      { x: 73, y: 64 },
      { x: 80, y: 65 },
      { x: 87, y: 64 },
    ],
    2.0,
    'M',
    ['.', 'T']
  ); // Curved south ridge

  // Estreito Central curvado separando Planalto Central do Continente Ocidental e Cornelia
  carveCurvedPass(
    [
      { x: 54, y: 55 },
      { x: 55, y: 59 },
      { x: 58, y: 63 },
      { x: 60, y: 67 },
      { x: 59, y: 72 },
    ],
    2.2,
    '~'
  );

  // Passagem direta fechada por cadeia dupla de montanhas; acesso por Pravoca agora exige atravessar a Caverna dos Renegados

  // Pine forests in highland plateau
  fillOrganicLand(74, 56, 4.5, 3.2, 'T', 0.25);
  fillOrganicLand(86, 48, 5, 3.5, 'T', 0.25);

  // Northern Highland Ridge with organic mountain spurs & wide central pass
  fillOrganicLand(62, 42, 6, 3.2, 'M', 0.22);
  fillOrganicLand(96, 42, 6, 3.2, 'M', 0.22);

  // =========================================================================
  // 4. CONTINENTE NORTE - ALDEIA DE GAIA & TORRE DA MIRAGEM
  // =========================================================================
  fillOrganicLand(82, 24, 45, 16, '.', 0.26); // Vast northern landmass
  fillOrganicLand(96, 24, 21, 14, '.', 0.24); // Gaia alpine valley
  fillOrganicLand(53, 22, 19, 13, 'D', 0.26); // Miragem curved desert plateau

  // Conexao Nao-Linear 3: Planicie Costeira Nordeste (ao norte da Parede 2) ligando Vale dos Sabios / Gaia ao Santuario Submerso
  fillOrganicLand(110, 41, 10, 7.5, '.', 0.22);
  carveCurvedPass(
    [
      { x: 105, y: 49 },
      { x: 110, y: 42 },
      { x: 107, y: 34 },
    ],
    3.0,
    '.',
    ['~', 'M']
  );

  // Winding great northern alpine mountain range (organic curve instead of straight wall!)
  const northWallPoints: { x: number; y: number }[] = [];
  for (let x = 33; x <= 125; x += 4) {
    if (x >= 47 && x <= 57) continue; // natural desert pass gap north of Miragem
    const curveY = 9.5 + Math.sin(x * 0.13) * 2.1 + Math.cos(x * 0.27) * 0.9;
    northWallPoints.push({ x, y: curveY });
  }
  const westSegment = northWallPoints.filter((p) => p.x < 47);
  const eastSegment = northWallPoints.filter((p) => p.x > 57);
  if (westSegment.length > 1) carveCurvedPass(westSegment, 1.8, 'M');
  if (eastSegment.length > 1) carveCurvedPass(eastSegment, 1.8, 'M');

  // North-central alpine reinforcement matching ridge silhouette
  carveCurvedPass(
    [
      { x: 61, y: 8.5 },
      { x: 67, y: 8 },
      { x: 73, y: 7.5 },
    ],
    1.6,
    'M',
    ['.', 'D', 'T']
  );

  fillOrganicLand(88, 16, 7.5, 3.8, 'M', 0.24);
  fillOrganicLand(114, 26, 5.5, 7.5, 'M', 0.24);

  // Gaia alpine pines
  fillOrganicLand(86, 24, 7, 5, 'T', 0.28);
  fillOrganicLand(108, 22, 7, 5, 'T', 0.28);
  fillOrganicLand(68, 22, 5, 4, 'T', 0.25);

  // =========================================================================
  // 5. CONTINENTE OCIDENTAL - FLORESTAS DENSAS & SANTUARIO DA TERRA
  // =========================================================================
  // Expansive lush western landmass & southern plains north of Cornelia mountain wall
  fillOrganicLand(33, 69, 18, 4.2, '.', 0.18); // Grass corridor north of Cornelia mountains
  fillOrganicLand(27, 53, 21, 13.5, '.', 0.20); // Western continent core plains
  fillOrganicLand(39, 53, 11.5, 13.5, 'T', 0.20); // Massive eastern-half dense forest reaching bridge
  fillOrganicLand(40, 62, 8.5, 6.2, 'T', 0.20); // Southern forest bulge toward y=68
  fillOrganicLand(28, 56, 7.5, 5.5, 'T', 0.20); // Central-west forest bridge into Santuario da Terra
  fillOrganicLand(6, 52, 5.2, 11.5, 'T', 0.18); // Expanded western outer forest coastline (x:1..11)
  fillOrganicLand(6, 56, 5.5, 4.2, 'T', 0.15); // Westernmost forest cape (x:0..11)
  fillOrganicLand(9.5, 61, 4.5, 3.8, 'T', 0.18); // Southwest forest bend
  fillOrganicLand(9.5, 52, 2.2, 6.5, '.', 0.14); // Scenic grass valley between west coast woods and mountains
  fillOrganicLand(9.5, 61.5, 2.2, 2.2, '.', 0.14); // Small grassy glade inside southwest forest
  fillOrganicLand(23, 49, 6.2, 6.2, '.', 0.16); // Lush inner clearing around Santuario da Terra

  // Carve narrow curved bay separating Western Forest (x<=52) from Cidadela plateau (x>=58)
  carveCurvedPass(
    [
      { x: 54.5, y: 49 },
      { x: 54.5, y: 53 },
      { x: 54.5, y: 58 },
      { x: 57, y: 63 },
      { x: 59, y: 68 },
    ],
    2.1,
    '~'
  );

  // Small southern cove/inlet along southeast forest border
  carveCurvedPass(
    [
      { x: 45, y: 66.5 },
      { x: 44.5, y: 69 },
    ],
    1.1,
    '~'
  );

  // Conexao Nao-Linear 5: Desfiladeiro Ocidental curvado ligando Floresta Ocidental ao Deserto da Miragem
  fillOrganicLand(33, 30, 10, 8.8, 'D', 0.24);
  carveCurvedPass(
    [
      { x: 29, y: 37 },
      { x: 34, y: 31 },
      { x: 41, y: 25 },
    ],
    3.2,
    'D',
    ['~', 'M', '.']
  );

  // Mountain crescent curved around west and north of Santuario da Terra
  carveCurvedPass(
    [
      { x: 16, y: 57 },
      { x: 14, y: 49 },
      { x: 15, y: 41.5 },
      { x: 24, y: 39.5 },
      { x: 31, y: 41 },
    ],
    2.4,
    'M',
    ['.', 'D', 'T', '~']
  );

  // Western Causeway coastal headland rounding
  fillOrganicLand(47, 52, 4.5, 4.5, 'T', 0.20);
  fillOrganicLand(64, 52, 4.5, 4.5, '.', 0.20);

  // =========================================================================
  // 6. ILHA SAGRADA DE CHAOS & CANAL CURVADO (Noroeste)
  // =========================================================================
  fillOrganicLand(16, 14, 10.5, 8.2, '.', 0.24); // Island base
  fillOrganicLand(16, 14, 8.8, 6.8, 'M', 0.24); // Mountain rim
  fillOrganicLand(16, 14, 5.2, 4.2, '.', 0.20); // Inner temple clearing

  // Curved ocean bay/strait separating Chaos Island from mainland (keeps east rim x=20..21 intact!)
  carveCurvedPass(
    [
      { x: 30, y: 4 },
      { x: 28, y: 10 },
      { x: 27, y: 15 },
      { x: 28, y: 21 },
      { x: 30, y: 27 },
    ],
    4.6,
    '~'
  );

  // Organic rounded mainland headland facing Chaos Bridge
  fillOrganicLand(38, 15, 6.5, 4.8, '.', 0.24);
  fillOrganicLand(43, 15, 5, 4.5, 'D', 0.24);

  // Scenic outer ocean islets for natural archipelago silhouette
  fillOrganicDisc(70, 110, 2.8, 'D');
  fillOrganicDisc(98, 97, 3.0, '.');
  fillOrganicDisc(148, 72, 2.6, 'D');

  // =========================================================================
  // 7. NATURAL COASTLINE & CELLULAR ROUNDING PASSES (Medium Organic Strength)
  // =========================================================================
  const smoothGrid = (
    passes: number,
    isMatch: (t: MapTile) => boolean,
    onFill: (x: number, y: number) => MapTile,
    onErode: (x: number, y: number) => MapTile,
    fillThresh: number,
    erodeThresh: number
  ) => {
    for (let pass = 0; pass < passes; pass++) {
      const updates: { x: number; y: number; tile: MapTile }[] = [];
      for (let y = 2; y < OVERWORLD_HEIGHT - 2; y++) {
        for (let x = 2; x < OVERWORLD_WIDTH - 2; x++) {
          let count8 = 0;
          let count4 = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              if (isMatch(map[y + dy][x + dx])) {
                count8++;
                if (dx === 0 || dy === 0) count4++;
              }
            }
          }
          const cur = isMatch(map[y][x]);
          if (!cur && (count8 >= fillThresh || count4 >= 3)) {
            updates.push({ x, y, tile: onFill(x, y) });
          } else if (cur && (count8 <= erodeThresh || count4 <= 1)) {
            updates.push({ x, y, tile: onErode(x, y) });
          }
        }
      }
      for (const u of updates) {
        map[u.y][u.x] = u.tile;
      }
    }
  };

  // Pass A: Smooth coastlines (land vs water) to round 90-degree corners & jagged staircases
  // Preserve inland winding river cells (y 70..112, x 53..63) by only rounding ocean-scale regions
  for (let pass = 0; pass < 2; pass++) {
    const updates: { x: number; y: number; tile: MapTile }[] = [];
    for (let y = 2; y < OVERWORLD_HEIGHT - 2; y++) {
      for (let x = 2; x < OVERWORLD_WIDTH - 2; x++) {
        // Keep Cornelia winding river crisp
        if (x >= 53 && x <= 64 && y >= 70 && y <= 113) continue;
        // Keep oasis pond crisp
        if (x >= 30 && x <= 37 && y >= 42 && y <= 47) continue;

        let land8 = 0;
        let land4 = 0;
        let dominantLand: MapTile = '.';
        let dCount = 0;
        let sCount = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nt = map[y + dy][x + dx];
            if (nt !== '~') {
              land8++;
              if (dx === 0 || dy === 0) land4++;
              if (nt === 'D') dCount++;
              else if (nt === 'S') sCount++;
            }
          }
        }
        if (dCount >= 3) dominantLand = 'D';
        else if (sCount >= 3) dominantLand = 'S';

        const isLand = map[y][x] !== '~';
        if (!isLand && (land8 >= 5 || land4 >= 3)) {
          updates.push({ x, y, tile: dominantLand });
        } else if (isLand && (land8 <= 2 || land4 <= 1)) {
          updates.push({ x, y, tile: '~' });
        }
      }
    }
    for (const u of updates) {
      map[u.y][u.x] = u.tile;
    }
  }

  // Pass B: Smooth mountain ranges & forests so ridges and groves have rounded silhouettes
  smoothGrid(1, (t) => t === 'M', () => 'M', () => '.', 6, 1);
  smoothGrid(1, (t) => t === 'T', () => 'T', () => '.', 6, 1);

  // Pass C: Natural curved coastal beaches along southern & eastern bays
  const beachTiles: { x: number; y: number }[] = [];
  for (let y = 35; y < OVERWORLD_HEIGHT - 2; y++) {
    for (let x = 8; x < OVERWORLD_WIDTH - 2; x++) {
      if (map[y][x] !== '.') continue;
      // Only add natural beaches along southern Cornelia/Cape coast & eastern Pravoca/Shrine shores
      const isSouthCoast = y >= 100 && x >= 10 && x <= 90;
      const isEastCoast = x >= 115 && y >= 40 && y <= 92;
      if (!isSouthCoast && !isEastCoast) continue;

      const beachWidth = 1.6 + Math.sin(x * 0.21 + y * 0.17) * 0.9;
      const checkR = Math.ceil(beachWidth);
      let nearOcean = false;
      for (let dy = -checkR; dy <= checkR && !nearOcean; dy++) {
        for (let dx = -checkR; dx <= checkR; dx++) {
          if (Math.sqrt(dx * dx + dy * dy) <= beachWidth && getTile(x + dx, y + dy) === '~') {
            nearOcean = true;
            break;
          }
        }
      }
      if (nearOcean) beachTiles.push({ x, y });
    }
  }
  for (const b of beachTiles) {
    map[b.y][b.x] = 'D';
  }

  // =========================================================================
  // 8. LANDMARK LOCKS, BRIDGES, CHESTS & GUARANTEED WALKABLE ROUTES
  // =========================================================================
  const clearCircle = (cx: number, cy: number, r: number, tile: MapTile = '.') => {
    const cr = Math.ceil(r);
    for (let dy = -cr; dy <= cr; dy++) {
      for (let dx = -cr; dx <= cr; dx++) {
        if (dx * dx + dy * dy <= r * r) {
          setTile(cx + dx, cy + dy, tile);
        }
      }
    }
  };

  // Cornelia plain & spawn safety (36, 96) + Cornelia Castle (36, 84)
  fillOrganicLand(37, 90, 6.2, 7.2, '.', 0.18);
  clearCircle(36, 96, 2.2, '.');
  clearCircle(36, 84, 2.2, '.');
  setTile(36, 84, 'C');

  // Reinforce continuous Cornelia northern mountain seal (ocean 10,87 to river 57,76)
  carveCurvedPass(
    [
      { x: 11, y: 88.5 },
      { x: 15, y: 84 },
      { x: 20, y: 80 },
      { x: 28, y: 76.5 },
      { x: 40, y: 76.5 },
      { x: 52, y: 76.5 },
      { x: 56, y: 76.5 },
    ],
    3.2,
    'M',
    ['.', 'D', 'T']
  );
  // Ensure river stays crisp and unbroken north and south of y=88 bridge
  for (let ry = 72; ry <= 86; ry++) {
    setTile(58, ry, '~');
    setTile(59, ry, '~');
  }

  // Single river bridge in Cornelia realm at y=88 (northern bridge removed)
  for (let bx = 55; bx <= 62; bx++) {
    if (getTile(bx, 88) === '~') setTile(bx, 88, 'B');
  }

  // Royal Bridge connecting Cornelia to Pravoca continent: carve complete sea strait first, then span with horizontal bridge
  carveCurvedPass(
    [
      { x: 83, y: 65 },
      { x: 84, y: 69 },
      { x: 85, y: 73 },
      { x: 86, y: 77.5 },
      { x: 88, y: 82 },
      { x: 91, y: 87 },
      { x: 95, y: 92 },
      { x: 98, y: 97 },
    ],
    1.85,
    '~'
  );
  clearCircle(83, 77.5, 1.4, '.');
  clearCircle(89, 77.5, 1.2, '.');
  setTile(88, 77, '~');
  setTile(88, 78, '~');
  for (let bx = 84; bx <= 88; bx++) {
    if (getTile(bx, 77) === '~') setTile(bx, 77, 'B');
    if (getTile(bx, 78) === '~') setTile(bx, 78, 'B');
  }

  // Caverna do Preludio (78, 88)
  clearCircle(78, 88, 1.8, '.');
  setTile(78, 88, '0');

  // Pravoca City (110, 76)
  clearCircle(110, 76, 2.0, '.');
  setTile(110, 76, 'C');

  // Submerged Shrine Causeway & Portal (144, 46)
  clearCircle(124, 46.5, 2.0, '.');
  clearCircle(136, 46.5, 2.0, '.');
  for (let bx = 124; bx <= 136; bx++) {
    if (getTile(bx, 46) === '~') setTile(bx, 46, 'B');
    if (getTile(bx, 47) === '~') setTile(bx, 47, 'B');
  }
  clearCircle(144, 46, 2.6, '.');
  setTile(144, 46, '3');

  // Monte Gulg Volcanic Island Bridge, Ocean Moat & Caldera Ascent (138, 98)
  // =========================================================================
  // MONTE GULG: GRANDE ILHA VULCANICA & TRILHA EM ESPIRAL ATE O TOPO (138, 98)
  // =========================================================================
  // 1. Strait isolation so the volcanic island is strictly surrounded by ocean
  for (let sy = 82; sy <= 110; sy++) {
    for (let sx = 122; sx <= 127; sx++) {
      setTile(sx, sy, '~');
    }
  }

  // 2. Mainland bridgehead & Bridge across ocean strait (123..128, 95)
  clearCircle(119.5, 95, 2.6, '.'); // Smooth mainland bridgehead peninsula
  clearCircle(129.5, 95, 2.0, 'S'); // Volcanic island bridge landing shore
  for (let bx = 123; bx <= 128; bx++) {
    setTile(bx, 94, '~');
    setTile(bx, 95, 'B');
    setTile(bx, 96, '~');
  }
  // North of bridge landing (y <= 94) is solid mountain cliff (x = 128..130)
  for (let y = 91; y <= 94; y++) {
    setTile(128, y, '~');
    setTile(129, y, 'M');
    setTile(130, y, 'M');
  }

  // 3. Grand Volcanic Massif base (fill solid mountain core first, then carve the spiral trail)
  for (let my = 88; my <= 104; my++) {
    for (let mx = 130; mx <= 149; mx++) {
      const dx = (mx - 139.5) / 9.8;
      const dy = (my - 96.5) / 7.8;
      if (dx * dx + dy * dy <= 1.08) {
        setTile(mx, my, 'M');
      }
    }
  }

  // 4. Carve the Grand Ascending Spiral Trail ('S' basalt ledges winding around the volcano)
  // Coil 1: West outer flank going South (from bridge landing down along the western cliff)
  for (let y = 95; y <= 104; y++) {
    setTile(129, y, 'S');
    setTile(130, y, 'S');
  }
  setTile(131, 104, 'S');
  setTile(132, 104, 'S');

  // Coil 2: South outer ridge going East (ascending across south slopes)
  for (let x = 131; x <= 147; x++) {
    setTile(x, 103, 'S');
    setTile(x, 104, 'S');
  }

  // Coil 3: East outer ridge going North (climbing along eastern volcanic edge)
  for (let y = 90; y <= 103; y++) {
    setTile(146, y, 'S');
    setTile(147, y, 'S');
  }
  setTile(145, 90, 'S');
  setTile(146, 90, 'S');
  setTile(145, 91, 'S');

  // Coil 4: North high crest going West (high alpine ridge overlooking northern sea)
  for (let x = 133; x <= 145; x++) {
    setTile(x, 89, 'S');
    setTile(x, 90, 'S');
  }
  setTile(133, 91, 'S');
  setTile(134, 91, 'S');

  // Coil 5: Inner west ledge going South (along inner volcanic mountain bowl)
  for (let y = 91; y <= 100; y++) {
    setTile(133, y, 'S');
    setTile(134, y, 'S');
  }
  setTile(134, 100, 'S');
  setTile(135, 100, 'S');

  // Coil 6: Summit Caldera Approach going East up into the volcano crater (138, 98)
  for (let x = 135; x <= 138; x++) {
    setTile(x, 99, 'S');
    setTile(x, 100, 'S');
  }
  setTile(137, 98, 'S');
  setTile(138, 98, '2');

  // 5. Ensure the separating mountain walls between coils are solid 'M'
  // Wall 1: Separates Outer West (129..130) from Inner West Ledge (133..134)
  for (let y = 93; y <= 102; y++) {
    setTile(131, y, 'M');
    setTile(132, y, 'M');
  }
  // Wall 2: Separates South Outer Ridge (y=103..104) from Summit Caldera & Approach (y=98..100)
  for (let x = 135; x <= 144; x++) {
    setTile(x, 101, 'M');
    setTile(x, 102, 'M');
  }
  // Wall 3: Separates East Outer Ridge (x=146..147) from Caldera & Northern Spur
  for (let y = 92; y <= 101; y++) {
    setTile(143, y, 'M');
    setTile(144, y, 'M');
    setTile(145, y, 'M');
  }
  // Wall 4: High back caldera rim separating North Crest (y=89..90) from Caldera Crater (y=98)
  for (let y = 92; y <= 96; y++) {
    for (let x = 135; x <= 143; x++) {
      setTile(x, y, 'M');
    }
  }
  // High crater crown enclosing top and right of tile '2' (138, 98)
  setTile(136, 97, 'M');
  setTile(137, 97, 'M');
  setTile(138, 97, 'M');
  setTile(139, 97, 'M');
  setTile(140, 97, 'M');
  setTile(136, 98, 'M');
  setTile(139, 98, 'M');
  setTile(140, 98, 'M');
  setTile(139, 99, 'M');

  // Cidadela dos Desafios (80, 52) & Watchpost Garden (80, 42)
  clearCircle(80, 52, 2.0, '.');
  setTile(80, 52, '6');
  carveCurvedPass(
    [
      { x: 74, y: 42 },
      { x: 80, y: 41.5 },
      { x: 86, y: 42 },
    ],
    1.8,
    '.'
  );
  setTile(80, 42, 'G');

  // =========================================================================
  // PAREDE 1 & PAREDE 2: BARREIRA DUPLA ATE A CAVERNA DOS RENEGADOS
  // =========================================================================
  // Parede 1: Sela totalmente a borda leste e sul da Cidadela dos Desafios (bloqueando passagem direta a pe)
  carveCurvedPass(
    [
      { x: 93, y: 44 },
      { x: 94, y: 51 },
      { x: 93, y: 58 },
      { x: 91, y: 64 },
    ],
    2.6,
    'M',
    ['.', 'T', 'D', '~']
  );
  carveCurvedPass(
    [
      { x: 71, y: 65 },
      { x: 79, y: 65.5 },
      { x: 87, y: 65 },
      { x: 93, y: 64.5 },
    ],
    2.1,
    'M',
    ['.', 'T', 'D', '~']
  );
  // Clareira e saida oeste da caverna dentro do planalto da Cidadela (78, 63)
  clearCircle(78, 62, 1.5, '.');
  setTile(78, 63, '7');
  setTile(77, 63, '.');
  setTile(79, 63, '.');
  setTile(78, 64, 'M');
  setTile(77, 64, 'M');
  setTile(79, 64, 'M');

  // Parede 2: Segunda cordilheira longa a leste indo ate o oceano oriental, formando bolso de entrada norte de Pravoca
  for (let py = 53; py <= 57; py++) {
    for (let px = 94; px <= 128; px++) {
      const distFromSpine = Math.abs(py - 55);
      if (distFromSpine <= 1 || (px >= 95 && px <= 125 && py >= 53 && py <= 57)) {
        if (getTile(px, py) !== '~' || px <= 127) {
          setTile(px, py, 'M');
        }
      }
    }
  }
  // Esporoes sul da Parede 2 emoldurando a entrada leste da caverna (122, 60)
  for (let py = 57; py <= 61; py++) {
    for (let px = 94; px <= 115; px++) {
      if (py <= 60 || (px >= 96 && px <= 113)) {
        if (getTile(px, py) !== '~') setTile(px, py, 'M');
      }
    }
    for (let px = 124; px <= 127; px++) {
      if (getTile(px, py) !== '~') setTile(px, py, 'M');
    }
  }
  // Abertura de acesso sul (Pravoca -> entrada leste 122, 60)
  clearCircle(120, 62, 3.2, '.');
  setTile(122, 60, '7');
  setTile(122, 61, '.');
  setTile(121, 61, '.');
  setTile(121, 60, '.');
  setTile(122, 59, 'M');
  setTile(123, 59, 'M');
  setTile(123, 60, 'M');

  // Aldeia de Gaia (96, 24) & Torre da Miragem (52, 22)
  clearCircle(96, 24, 2.2, '.');
  setTile(96, 24, 'C');
  clearCircle(52, 22, 2.2, 'D');
  setTile(52, 22, '4');

  // Santuario da Terra (22, 50) & Western Causeway
  clearCircle(22, 50, 2.2, '.');
  setTile(22, 50, '1');
  clearCircle(51, 52.5, 1.6, 'T');
  clearCircle(59, 52.5, 1.8, '.');
  for (let bx = 53; bx <= 57; bx++) {
    setTile(bx, 52, 'B');
    setTile(bx, 53, 'B');
  }

  // Chaos Island Portal (16, 14) - Closed mountain rim (accessed by sea vessel, no bridge)
  clearCircle(16, 14, 2.5, '.');
  clearCircle(18, 14, 1.2, '.');
  for (let ry = 12; ry <= 16; ry++) {
    setTile(20, ry, 'M');
    setTile(21, ry, 'M');
    setTile(22, ry, '~');
  }
  clearCircle(33, 14.5, 2.0, '.');
  setTile(16, 14, '5');

  // Overworld Treasure Chests (rounded accessible clearings)
  // 1. Cabo Ocidental de Cornelia (18, 92)
  clearCircle(18, 92, 1.6, '.');
  setTile(18, 92, 'X');

  // 2. Colinas do Preludio (84, 96)
  clearCircle(84, 96, 1.6, '.');
  setTile(84, 96, 'X');

  // 3. Costa dos Naufragos (122, 84)
  clearCircle(122, 84, 1.6, '.');
  setTile(122, 84, 'X');

  // 4. Fenda Vulcanica de Gulg (148, 104) & Cais do Vulcao (145, 107)
  carveCurvedPass(
    [
      { x: 144, y: 104 },
      { x: 146, y: 104 },
      { x: 148, y: 104 },
    ],
    1.4,
    'S',
    ['M', '~', 'S']
  );
  clearCircle(148, 104, 1.5, 'S');
  // Southern volcanic pier shelf at (144..146, 106..107) for CAIS_VULCAO boat landing
  clearCircle(145, 106.5, 1.5, 'S');
  setTile(145, 107, 'S');
  for (let wy = 108; wy <= 112; wy++) {
    for (let wx = 142; wx <= 149; wx++) {
      setTile(wx, wy, '~');
    }
  }
  setTile(148, 104, 'X');

  // 5. Bosque Alpino de Gaia (116, 20)
  carveCurvedPass(
    [
      { x: 108, y: 22 },
      { x: 112, y: 21 },
      { x: 116, y: 20 },
    ],
    1.8,
    '.',
    ['M', '.']
  );
  clearCircle(116, 20, 1.6, '.');
  setTile(116, 20, 'X');

  // 6. Bosque Perdido do Oeste (32, 44)
  clearCircle(32, 44, 1.6, 'T');
  setTile(35, 44, '~');
  setTile(36, 44, '~');
  setTile(35, 45, '~');
  setTile(32, 44, 'X');

  return map;
}
