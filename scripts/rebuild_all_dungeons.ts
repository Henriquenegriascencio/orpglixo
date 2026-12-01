import * as fs from 'fs';
import * as path from 'path';

interface StairConfig {
  tile: '>' | '<';
  fromX?: number;
  fromY?: number;
  targetMapId: string;
  targetX: number;
  targetY: number;
  sound?: 'stairs' | 'door';
}

interface ChestConfig {
  type: 'item' | 'weapon' | 'gold';
  itemId?: string;
  weaponId?: string;
  gold?: number;
  name: string;
}

interface FloorDef {
  id: string;
  floorNumber: number;
  name: string;
  subtitle: string;
  rawMap: string[];
  stairs: StairConfig[];
  chests: Record<string, ChestConfig>;
  encounters: {
    expMult: number;
    goldMult: number;
    minEnemies: number;
    maxEnemies: number;
    allowedTypes: string[];
  };
  isMiniBossFloor?: boolean;
  miniBoss?: any;
  isBossFloor?: boolean;
  boss?: any;
}

interface DungeonDef {
  id: string;
  name: string;
  subtitle: string;
  theme: string;
  entranceFloorId: string;
  entranceSpawn: { x: number; y: number };
  floors: FloorDef[];
}

function validateFloor(id: string, rawMap: string[], startX: number, startY: number, chests: Record<string, any>, stairs: StairConfig[], bossCoord?: {x: number, y: number}) {
  const h = rawMap.length;
  const w = rawMap[0].length;
  for (let r = 0; r < h; r++) {
    if (rawMap[r].length !== w) throw new Error(`${id}: Row ${r} width mismatch. Expected ${w}, got ${rawMap[r].length}`);
    if (rawMap[r][0] !== 'W' && rawMap[r][0] !== 'M') throw new Error(`${id}: Left border at row ${r} not solid wall`);
    if (rawMap[r][w - 1] !== 'W' && rawMap[r][w - 1] !== 'M') throw new Error(`${id}: Right border at row ${r} not solid wall`);
  }
  for (let c = 0; c < w; c++) {
    if (rawMap[0][c] !== 'W' && rawMap[0][c] !== 'M') throw new Error(`${id}: Top border at col ${c} not solid wall`);
    if (rawMap[h - 1][c] !== 'W' && rawMap[h - 1][c] !== 'M') throw new Error(`${id}: Bottom border at col ${c} not solid wall`);
  }

  const visited = Array.from({length: h}, () => Array(w).fill(false));
  const queue: [number, number][] = [[startX, startY]];
  visited[startY][startX] = true;

  while (queue.length > 0) {
    const [x, y] = queue.shift()!;
    const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
    for (const [dx, dy] of dirs) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < w && ny >= 0 && ny < h && !visited[ny][nx]) {
        const tile = rawMap[ny][nx];
        if (tile !== 'W' && tile !== 'M' && tile !== '~') {
          visited[ny][nx] = true;
          queue.push([nx, ny]);
        }
      }
    }
  }

  // Verify all chests on map
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (rawMap[r][c] === 'X') {
        if (!visited[r][c]) throw new Error(`${id}: Chest at (${c}, ${r}) is unreachable from (${startX}, ${startY})!`);
        const key = `${id}_${c}_${r}`;
        if (!chests[key]) {
          throw new Error(`${id}: Chest at (${c}, ${r}) missing in chests dict with key "${key}"`);
        }
      }
    }
  }

  // Verify all stairs
  for (const s of stairs) {
    if (s.fromX !== undefined && s.fromY !== undefined) {
      if (rawMap[s.fromY][s.fromX] !== s.tile) throw new Error(`${id}: Expected stair ${s.tile} at (${s.fromX}, ${s.fromY}), found ${rawMap[s.fromY][s.fromX]}`);
      if (!visited[s.fromY][s.fromX]) throw new Error(`${id}: Stair ${s.tile} at (${s.fromX}, ${s.fromY}) is unreachable from (${startX}, ${startY})!`);
    }
  }

  // Verify boss
  if (bossCoord) {
    if (rawMap[bossCoord.y][bossCoord.x] !== '@') throw new Error(`${id}: Expected boss @ at (${bossCoord.x}, ${bossCoord.y}), found ${rawMap[bossCoord.y][bossCoord.x]}`);
    if (!visited[bossCoord.y][bossCoord.x]) throw new Error(`${id}: Boss at (${bossCoord.x}, ${bossCoord.y}) is unreachable from (${startX}, ${startY})!`);
  }

  console.log(`✓ ${id} passed validation (${w}x${h})`);
}

// ----------------------------------------------------
// 1. PRELUDIO (3 floors - 32x22)
// ----------------------------------------------------
const preludioF1Raw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W..............................W",
  "W..WWWWWWWW......WWWWWWWW....>.W",
  "W..W....X.W......W......W......W",
  "W..W.WWWW.W......W.WWWW.W...WW.W",
  "W..W.W....W......W.W..W.W...W..W",
  "W..W.W.WWWW......W.W..W.WWWWW..W",
  "W..W.W...........W.W...........W",
  "W..W.WWWWWWWW.WWWW.WWWWWWWWWW..W",
  "W..W........W.W.............W..W",
  "W..WWWWWW.W.W.W.WWWWWWWWW...W..W",
  "W.......W.W.W.X.W.......W...W..W",
  "W.~~~~B.W.W.WWWWW.WWWW..W...W..W",
  "W.~~~~B.W.W.......W..W..W...W..W",
  "W.~~~~B.W.WWWWWWWWW..W..WWWWW..W",
  "W.~~~~B.W............W.........W",
  "W.WWWWWWW.WWWWWW.WWWWWWWWWWWW..W",
  "W.........W....W............W..W",
  "W.WWWWWWWWW....WWWWWWWWWWW..W..W",
  "W.W............W.X.......W..X..W",
  "W...<<<<.......W.........W.....W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

// Cleaned up Floor 1 with connected corridors
const preludioF1Clean: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W..............................W",
  "W..WWWWWWWW......WWWWWWWW....>.W",
  "W..W....X.W......W......W......W",
  "W..W.WWWW.W......W.WWWW.W...WW.W",
  "W..W.W....W......W.W..W.W...W..W",
  "W..W.W.WWWW......W.W..W.WWWWW..W",
  "W..W.W...........W.W...........W",
  "W..W.WWWWWWWW.WWWW.WWWWWWWWWW..W",
  "W..W........W.W.............W..W",
  "W..WWWWWW.W.W.W.WWWWWWWWW...W..W",
  "W.......W.W.W.X.W.......W...W..W",
  "W.~~~~B.W.W.WWWWW.WWWW..W...W..W",
  "W.~~~~B.W.W.......W..W..W...W..W",
  "W.~~~~B.W.WWWWWWWWW..W..WWWWW..W",
  "W.~~~~B.W............W.........W",
  "W.WWWWWWW.WWWWWW.WWWWWWWWWWWW..W",
  "W.........W....W............W..W",
  "W.WWWWWWWWW....WWWWWWWWWWW..W..W",
  "W.W............W.X.......W..X..W",
  "W...<<<<.......................W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

const preludioF2Clean: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W..............................W",
  "W.WWWWWWWWWWWWWWWWWWWWWWWW...<.W",
  "W.W....X...............W.W.....W",
  "W.W.WWWWWWWWWWWWWWWWWW.W.WWWW..W",
  "W.W.W................W.W....W..W",
  "W.W.W.WWWWWW..WWWWWW.W.WWWW.W..W",
  "W.W.W.W....W..W....W.W.W....W..W",
  "W.W.W.W.WW.W..W.WW.W.W.W.WWWW..W",
  "W.W.W.W..W.W..W..W.W.W.W......W",
  "W.W.W.WWWW.W..W.WWWW.W.WWWWWW.W",
  "W.W.W......W..W......W........W",
  "W.W.WWWWWWWW..WWWWWWWWWWWWWWW.W",
  "W.W.........................W.W",
  "W.WWWWWWWWWWWWWWWWWWWWWWWW..W.W",
  "W........................W..W.W",
  "W.WWWWWWWWWWWWWWWWWWWW.W.W..W.W",
  "W.W..................W.W.W..W.W",
  "W.W.WWWWWWWWWWWWWWWW.W.W.W..W.W",
  "W.X.W..............W.W.W.X..W.W",
  "W.>................W...W.......W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

const preludioF3Clean: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W..............................W",
  "W.WWWWWWWWWW..WWWWWWWWWWWWWWWW.W",
  "W.W..X.....W..W..............W.W",
  "W.W.WWWWWW.W..W.WWWWWWWWWWWW.W.W",
  "W.W.W....W.W..W.W..........W.W.W",
  "W.W.W.WW.W.W..W.W.WWWWWWWW.W.W.W",
  "W.W.W..W.W.W..W.W.W......W.W.W.W",
  "W.W.WWWW.W.W..W.W.W.WWWW.W.W.W.W",
  "W.W......W.W..W.W.W.W..W.W.W.W.W",
  "W.WWWWWWWW.W..W.W.W.W..W.W.W.W.W",
  "W..........W..W.W.W.W..W.W.W.W.W",
  "W.WWWWWWWWWW..W.W.W.WWWW.W.W.W.W",
  "W.W...........W.W.W......W.W.W.W",
  "W.W.WWWWWWWWWWW.W.WWWWWWWW.W.W.W",
  "W.W.W...........W..........W.W.W",
  "W.W.W.WWWWWWWWWWWWWWWWWWWWWW.W.W",
  "W.W.W.W....................W.W.W",
  "W.W.W.W.WWWWWWWWWWWWWWWWWW.W.W.W",
  "W.X.W.W.W........@.......W.W.X.W",
  "W.<...W..................W...W.W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

// ----------------------------------------------------
// 2. DESAFIO (3 floors - 32x22)
// Ancient Citadel of Trials - Fortress and Colosseum
// ----------------------------------------------------
const desafioF1: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W..............................W",
  "W.WWWWWW.WWWWWW.WWWWWW.WWWWWW..W",
  "W.W....W.W....W.W....W.W....W..W",
  "W.W.X..W.W....W.W....W.W..X.W..W",
  "W.W....W.W....W.W....W.W....W..W",
  "W.WW.WWW.WW.WWW.WW.WWW.WW.WWW..W",
  "W....W......W......W......W....W",
  "WWWW.W.WWWW.W.WWWW.W.WWWW.W.WWWW",
  "W....W.W....W.W....W.W....W....W",
  "W.WWWW.W.WWWW.W.WWWW.W.WWWW.WW.W",
  "W.W..........................W.W",
  "W.W.WWWWWWWWWWWWWWWWWWWWWWWW.W.W",
  "W.W.W......................W.W.W",
  "W.W.W.WWWWWWWWWWWWWWWWWWWW.W.W.W",
  "W.W.W.W..................W.W.W.W",
  "W.W.W.W.WWWWWWWWWWWWWWWW.W.W.W.W",
  "W.W.W.W.W..............W.W.W.W.W",
  "W.W.W.W.W.WWWWWWWWWWWW.W.W.W.W.W",
  "W.W...W.W.W..........W.W...W.W.W",
  "W.<<<<..W...>........W.......W.W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

const desafioF2: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W............................<.W",
  "W.WWWWWWWWWWWWWWWWWWWWWWWWWWWW.W",
  "W.W..........................W.W",
  "W.W.WWWWWW.WWWWWWWW.WWWWWW.W.W.W",
  "W.W.W....W.W......W.W....W.W.W.W",
  "W.W.W.X..W.W......W.W..X.W.W.W.W",
  "W.W.W....W.W......W.W....W.W.W.W",
  "W.W.WWWWWW.W......W.WWWWWW.W.W.W",
  "W.W........W......W........W.W.W",
  "W.WWWWWWWW.W......W.WWWWWWWW.W.W",
  "W........W.W......W.W........W.W",
  "WWWWWWWW.W.WWWWWWWW.W.WWWWWWWW.W",
  "W........W..........W........W.W",
  "W.WWWWWWWWWWWWWWWWWWWWWWWWWW.W.W",
  "W.W........................W.W.W",
  "W.W.WWWWWWWWWWWWWWWWWWWWWW.W.W.W",
  "W.W.W....................W.W.W.W",
  "W.W.W.WWWWWWWWWWWWWWWWWW.W.W.W.W",
  "W.W.W.W....X...........W.W.W.W.W",
  "W.>...W................W...W...W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

const desafioF3: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W..............................W",
  "W.WWWWWWWWWWWWWWWWWWWWWWWWWWWW.W",
  "W.W..........................W.W",
  "W.W.WWWWWWWWWWWWWWWWWWWWWWWW.W.W",
  "W.W.W......................W.W.W",
  "W.W.W.WWWWWWWWWWWWWWWWWWWW.W.W.W",
  "W.W.W.W....X....X........W.W.W.W",
  "W.W.W.W..................W.W.W.W",
  "W.W.W.W...WWWWWWWWWWWW...W.W.W.W",
  "W.W.W.W...W..........W...W.W.W.W",
  "W.W.W.W...W....@@....W...W.W.W.W",
  "W.W.W.W...W..........W...W.W.W.W",
  "W.W.W.W...WWWWWWWWWWWW...W.W.W.W",
  "W.W.W.W..................W.W.W.W",
  "W.W.W.W....X....X........W.W.W.W",
  "W.W.W.WWWWWWWWWWWWWWWWWWWW.W.W.W",
  "W.W.W......................W.W.W",
  "W.W.WWWWWWWWWWWWWWWWWWWWWWWW.W.W",
  "W.W..........................W.W",
  "W.<............................W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

console.log("Defining all 7 dungeons...");
