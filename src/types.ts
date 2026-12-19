export type GameState = 'LOADING' | 'DEVICE_SELECT' | 'START_MENU' | 'CHARACTER_CREATION' | 'STORY_CRAWL' | 'FOREST_PROLOGUE' | 'EXPLORATION' | 'COMBAT' | 'SHOP' | 'GAME_OVER' | 'VICTORY' | 'ENCOUNTER_TRANSITION';

export type GamePhase = 
  | 'LOADING'
  | 'TITLE_SCREEN'
  | 'CHARACTER_CREATION'
  | 'PROLOGUE'
  | 'EXPLORATION'
  | 'DIALOGUE'
  | 'MENU'
  | 'SHOP'
  | 'COMBAT'
  | 'GAME_OVER'
  | 'VICTORY';

export type MapId = 
  | 'OVERWORLD'
  | 'FOREST_PROLOGUE'
  | 'TOWN_CORNELIA' | 'TOWN_PRAVOCA' | 'TOWN_GAIA'
  | 'INTERIOR_CORNELIA_CASTLE' | 'INTERIOR_CORNELIA_HOUSE' | 'INTERIOR_CORNELIA_SHOP' | 'INTERIOR_CORNELIA_TOOLSMITH' | 'INTERIOR_CORNELIA_INN'
  | 'INTERIOR_PRAVOCA_HOUSE' | 'INTERIOR_PRAVOCA_SHOP' | 'INTERIOR_PRAVOCA_TOOLSMITH' | 'INTERIOR_PRAVOCA_INN'
  | 'INTERIOR_GAIA_HOUSE' | 'INTERIOR_GAIA_SHOP' | 'INTERIOR_GAIA_TOOLSMITH' | 'INTERIOR_GAIA_INN'
  | 'DUNGEON_PRELUDIO_1' | 'DUNGEON_PRELUDIO_2' | 'DUNGEON_PRELUDIO_3'
  | 'DUNGEON_PASSAGEM_1' | 'DUNGEON_PASSAGEM_2'
  | 'DUNGEON_DESAFIO_1' | 'DUNGEON_DESAFIO_2' | 'DUNGEON_DESAFIO_3'
  | 'DUNGEON_TERRA_1' | 'DUNGEON_TERRA_2' | 'DUNGEON_TERRA_3'
  | 'DUNGEON_FOGO_1' | 'DUNGEON_FOGO_2' | 'DUNGEON_FOGO_3' | 'DUNGEON_FOGO_4'
  | 'DUNGEON_AGUA_1' | 'DUNGEON_AGUA_2' | 'DUNGEON_AGUA_3' | 'DUNGEON_AGUA_4' | 'DUNGEON_AGUA_5' | 'DUNGEON_AGUA_6'
  | 'DUNGEON_AR_1' | 'DUNGEON_AR_2' | 'DUNGEON_AR_3' | 'DUNGEON_AR_4' | 'DUNGEON_AR_5' | 'DUNGEON_AR_6'
  | 'DUNGEON_FINAL_1' | 'DUNGEON_FINAL_2' | 'DUNGEON_FINAL_3' | 'DUNGEON_FINAL_4' | 'DUNGEON_FINAL_5'
  | 'SECRET_RIFT'
  | 'DUNGEON_FOGO' | 'DUNGEON_AGUA' | 'DUNGEON_AR' | 'DUNGEON_TERRA';

export type CombatSceneId =
  | 'grass_plain'
  | 'dense_forest'
  | 'desert_sand'
  | 'rocky_plain'
  | 'bridge_coast'
  | 'town_courtyard'
  | 'castle_interior'
  | 'dungeon_preludio'
  | 'dungeon_passagem'
  | 'dungeon_desafio'
  | 'dungeon_terra'
  | 'dungeon_fogo'
  | 'dungeon_agua'
  | 'dungeon_ar'
  | 'dungeon_final'
  | 'secret_rift';

export type CombatTerrainContext = {
  tileType?: MapTile;
  nearTrees?: number;
  nearMountains?: number;
  nearRocks?: number;
  nearSand?: number;
  nearWater?: number;
  mapX?: number;
  mapY?: number;
};

export type BaseHeroClass = 'Guerreiro' | 'Ladrao' | 'Monge' | 'Mago Branco' | 'Mago Negro' | 'Mago Vermelho';
export type AdvancedHeroClass = 'Cavaleiro' | 'Ninja' | 'Mestre' | 'Mago Branco Superior' | 'Mago Negro Superior' | 'Mago Vermelho Superior' | 'Lifye Despertada';
export type HeroClass = BaseHeroClass | AdvancedHeroClass | 'Cavalheiro' | 'Mago' | 'Alquimista' | 'Arqueiro' | 'Lutador' | 'Inventor' | 'Lifye';

export type EntityStats = {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  sp: number; // Special Points
  maxSp: number;
  // Os 7 status canonicos do jogo:
  batPwr: number; // Poder de Batalha
  def: number; // Defesa
  magDef: number; // Defesa Magica
  mBlock: number; // Bloqueio Magico (em porcentagem)
  vel: number; // Velocidade
  vigor: number; // Vigor
  magPwr: number; // Poder de Magia
  mov: number; // Mobilidade no grid
  evasion?: number; // Esquiva fisica percentual
  // Campos legados para compatibilidade:
  for?: number; // Compatibilidade com vigor
  int?: number; // Compatibilidade com magPwr
};

export type WeaponType = 'espada' | 'arco' | 'cajado' | 'lanca' | 'punho' | 'ferramenta' | 'ranged' | 'magic';

export type Weapon = {
  id: string;
  name: string;
  type: WeaponType;
  range: number;
  damage: number;
  magPwr?: number;
  magDef?: number;
  mBlock?: number;
  desc?: string;
  aoe?: boolean; // area of effect (for staff)
  effect?: 'poison' | 'burn' | 'freeze' | 'slow' | 'blind' | 'silence' | 'break_def' | string;
};

export type EncounterType = 'NORMAL' | 'AMBUSH' | 'PREEMPTIVE';

export type Item = {
  id: string;
  name: string;
  heal: number;
  mpHeal?: number;
  healPercent?: number;
  mpHealPercent?: number;
  spHeal?: number;
  damageAll?: number;
  buffAtk?: number;
  buffDef?: number;
  isBattleTool?: boolean;
  cityOrigin?: string;
  revive?: boolean;
  cureAllDebuffs?: boolean;
  curesDebuffs?: ('poison' | 'blind' | 'freeze' | 'silence' | 'slow' | 'burn')[];
  count: number;
  price: number;
  desc?: string;
};

export type EquipmentSlot = 'rHand' | 'lHand' | 'head' | 'body';

export type EquipmentItem = {
  id: string;
  name: string;
  slot: EquipmentSlot;
  price?: number;
  vigor?: number;
  speed?: number;
  stamina?: number;
  magPwr?: number;
  batPwr?: number;
  defense?: number;
  evade?: number;
  magDef?: number;
  mBlock?: number;
  icon?: string;
  desc?: string;
};

export type HeroEquipment = {
  rHand?: EquipmentItem | null;
  lHand?: EquipmentItem | null;
  head?: EquipmentItem | null;
  body?: EquipmentItem | null;
};

export type Hero = {
  id: string;
  name: string;
  secondName?: string;
  heroClass: HeroClass;
  level: number;
  exp: number;
  baseStats?: EntityStats;
  stats: EntityStats;
  weapon: Weapon;
  equipment?: HeroEquipment;
  emoji: string;
  skills?: string[]; // Inventario de skills aprendidas ou compradas pelo heroi
  magics: string[]; // Magias atualmente equipadas para uso em combate e campo
  debuffs?: { type: string, duration: number, value?: number, extraValue?: number }[];
};

export type Chest = {
  id: string;
  mapId: MapId;
  x: number;
  y: number;
  type: 'item' | 'weapon' | 'gold';
  itemId?: string;
  weaponId?: string;
  gold?: number;
  name: string;
  opened?: boolean;
};

export type CutsceneMessage = {
  speaker: string;
  text: string;
  avatar?: string;
  speakerClass?: HeroClass;
};

export type CutsceneVfxKind =
  | 'boss_explode'
  | 'boss_explode_loop_start'
  | 'boss_explode_loop_stop'
  | 'cosmic_dust_dissolve'
  | 'evolution_stone_drop'
  | 'evolution_flash'
  | 'hide_boss_actor'
  | 'king_purple_shadow_on'
  | 'king_purple_shadow_off';

export type CutsceneStep =
  | { type: 'CAMERA_PAN'; targetX: number; targetY: number; durationMs: number }
  | { type: 'CAMERA_RESET'; durationMs: number }
  | { type: 'CAMERA_SHAKE'; intensity: number; durationMs: number }
  | { type: 'MOVE_ACTOR'; actorId: 'player' | string; path: { x: number; y: number }[]; stepMs?: number; dir?: number }
  | { type: 'FACE_ACTOR'; actorId: 'player' | string; dir: number }
  | { type: 'EMOTE'; actorId: 'player' | string; emote: '!' | '?' | '...' | 'heart' | 'sweat'; durationMs: number }
  | { type: 'WAIT'; durationMs: number }
  | { type: 'SFX'; sfx: 'step' | 'door' | 'alert' | 'fanfare' | 'magic' | 'confirm' | 'explosion' | 'holy' | 'levelup' }
  | { type: 'FORMATION'; pattern: 'cross' | 'line_h' | 'circle' | 'spread'; centerX: number; centerY: number; radius?: number; dir?: number; durationMs?: number }
  | { type: 'VFX_EFFECT'; kind: CutsceneVfxKind; x?: number; y?: number; durationMs?: number }
  | { type: 'CUTSCENE_EVENT'; event: 'evolve_party' | 'play_lockes_theme' }
  | { type: 'DIALOGUE'; speaker: string; text: string; avatar?: string; speakerClass?: HeroClass };

export type Cutscene = {
  id: string;
  title?: string;
  messages: CutsceneMessage[];
  steps?: CutsceneStep[];
  onComplete?: () => void;
};

export type Player = {
  x: number;
  y: number;
  party: Hero[];
  reserveParty?: Hero[];
  artifacts: string[]; // 'Fogo', 'Agua', 'Ar', 'Terra'
  inventory: { items: Item[]; equipment?: EquipmentItem[]; magicTomos?: string[] };
  gold: number;
  openedChests?: string[];
  storyFlags?: Record<string, boolean>;
  weapon?: Weapon; // Safe fallback
  winCondition?: boolean;
  clearedAt?: string;
  lifyeMode?: boolean;
};

export type EnemyType = 
  | 'slime' 
  | 'goblin' 
  | 'lobo' 
  | 'orc' 
  | 'bandido'
  | 'esqueleto' 
  | 'fantasma' 
  | 'cavaleiro_renegado'
  | 'golem_pedra' 
  | 'escorpiao'
  | 'dragao_lava' 
  | 'elemental_fogo' 
  | 'salamandra'
  | 'serpente_mar' 
  | 'pirata_fantasma' 
  | 'medusa'
  | 'harpa' 
  | 'mago_arcano' 
  | 'elemental'
  | 'quimera' 
  | 'demonio_vazio' 
  | 'cavaleiro_apocalipse'
  | 'boss' 
  | 'boss_preludio' 
  | 'boss_desafio' 
  | 'boss_terra' 
  | 'boss_fogo' 
  | 'boss_agua' 
  | 'boss_ar' 
  | 'boss_final'
  | 'boss_chaos'
  | 'boss_secret_rift'
  | 'mini_boss_preludio'
  | 'mini_boss_desafio'
  | 'mini_boss_terra'
  | 'mini_boss_fogo'
  | 'mini_boss_agua'
  | 'mini_boss_ar'
  | 'mini_boss_final'
  | 'mimico_bau'
  | 'cactuar_fugitivo'
  | 'tonberry_cozinha';

export type EnemyHeldItem = {
  id: string;
  itemId: string;
  name: string;
  count: number;
  heal?: number;
  mpHeal?: number;
  healPercent?: number;
  mpHealPercent?: number;
  cureDebuff?: boolean;
  cureDebuffTypes?: string[];
  buffAtk?: number;
  buffDef?: number;
};

export type Enemy = {
  id: string;
  name?: string;
  x: number;
  y: number;
  facingDir?: 0 | 1 | 2 | 3;
  type: EnemyType;
  stats: EntityStats;
  weapon: Weapon;
  emoji: string;
  goldReward: number;
  expReward?: number;
  isBoss?: boolean;
  isMiniBoss?: boolean;
  enemyType?: EnemyType;
  heroClass?: HeroClass;
  equipment?: HeroEquipment;
  shield?: EquipmentItem | null;
  armor?: EquipmentItem | null;
  helmet?: EquipmentItem | null;
  equippedWeaponName?: string;
  equippedArmorName?: string;
  equippedShieldName?: string;
  equipmentDrops?: EquipmentItem[];
  heldItems?: EnemyHeldItem[];
};

export type CombatUnit = {
  id: string;
  name?: string;
  isPlayer: boolean;
  x: number;
  y: number;
  stats: EntityStats;
  weapon: Weapon;
  emoji: string;
  hasMoved: boolean;
  hasActed: boolean;
  heroClass?: HeroClass;
  level?: number;
  magics?: string[];
  debuffs?: { type: string, duration: number, value?: number, extraValue?: number }[];
  expReward?: number;
  goldReward?: number;
  type?: EnemyType;
  enemyType?: EnemyType;
  isBoss?: boolean;
  isMiniBoss?: boolean;
  equipment?: HeroEquipment;
  shield?: EquipmentItem | null;
  armor?: EquipmentItem | null;
  helmet?: EquipmentItem | null;
  equipmentDrops?: EquipmentItem[];
  heldItems?: EnemyHeldItem[];
  specialMeter?: number;
};

export type NPCMovementType = 'ROAM_FREE' | 'WALK_HORIZONTAL' | 'WALK_VERTICAL' | 'TURN_ONLY' | 'STATIONARY';
export type NPCSpriteType = 
  | 'citizen_m' | 'citizen_f' | 'scholar' | 'guard' | 'elder' | 'merchant' | 'blacksmith' | 'innkeeper' | 'pirate' | 'kid' | 'elf'
  | 'CITIZEN' | 'ELDER' | 'GUARD' | 'MERCHANT' | 'BLACKSMITH' | 'INNKEEPER' | 'CHILD' | 'CAT' | 'DOG' | 'BIRD' | 'MONK' | 'NOBLE';

export type TownNPC = {
  id: string;
  name: string;
  role: string;
  avatar: string;
  x: number;
  y: number;
  dialogue: string[];
  movementType?: NPCMovementType;
  facingDir?: 0 | 1 | 2 | 3;
  spriteType?: NPCSpriteType;
  patrolRange?: number;
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
  hero?: Hero;
  heroIndex?: number;
};

export type MapTile = '.' | 'M' | '~' | 'W' | 'C' | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | 'F' | '<' | '>' | 'X' | 'G' | '@' | 'T' | 'D' | 'S' | 'B' | 'H' | 'P' | 'E' | 'I' | 'N' | 'L'; 
// . = Grass/Path, M = Mountain, ~ = Water, W = Wall, C = City, 0..7 = Dungeons & Caves, F = Final Portal, < = Stairs Up / Exit, > = Stairs Down, X = Chest, G = Gate / Guard / Garden, @ = Boss/Artifact, T = Forest / Table, D = Desert, S = Swamp, B = Bridge / Bookshelf, H = House / Hearth, P = Item Shop, E = Equipment/Toolsmith/Forge, I = Inn/Bed, N = NPC, L = Lantern

export type MoveStepResult = {
  status: 'moved' | 'blocked' | 'transitioned' | 'encounter' | 'cutscene';
  x: number;
  y: number;
};


