export type PersonaElement = 
  | 'Fisico' 
  | 'Fogo' 
  | 'Gelo' 
  | 'Raio' 
  | 'Vento' 
  | 'Sagrado' 
  | 'Trevas';

export type PersonaAffinity = 'WEAK' | 'RESIST' | 'NULL' | 'DRAIN' | 'NORMAL';

export interface PersonaSkill {
  id: string;
  name: string;
  element: PersonaElement;
  cost: number;
  costType: 'HP' | 'SP';
  power: number;
  target: 'single_enemy' | 'all_enemies' | 'single_ally' | 'all_allies';
  desc: string;
  critChance?: number;
}

export interface PersonaBattleUnit {
  id: string;
  name: string;
  isPlayer: boolean;
  heroClass?: string;
  enemyType?: string;
  level: number;
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  atk: number;
  def: number;
  mag: number;
  spd: number;
  isDown: boolean;
  isDefeated: boolean;
  guarding: boolean;
  oneMoreUsedThisTurn: boolean;
  affinities: Record<PersonaElement, PersonaAffinity>;
  skills: PersonaSkill[];
}

export interface AttackResult {
  damage: number;
  isCrit: boolean;
  isWeak: boolean;
  isBlocked: boolean;
  isDrain: boolean;
  targetDown: boolean;
  text: string;
}

export type BattlePhase =
  | 'INTRO'
  | 'PLAYER_INPUT'
  | 'SKILL_SELECT'
  | 'ITEM_SELECT'
  | 'TARGET_SELECT'
  | 'ACTION_PERFORM'
  | 'ONE_MORE'
  | 'ALL_OUT_PROMPT'
  | 'ALL_OUT_ATTACK'
  | 'ENEMY_AI'
  | 'BATON_PASS'
  | 'VICTORY'
  | 'DEFEAT';
