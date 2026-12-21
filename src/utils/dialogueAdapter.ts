import { CombatUnit, Hero } from '../types';
import { formatHeroClassLabel, normKey } from './textFormat';
import { isEnglish } from './languageSettings';
import { EN_BOSS_INTROS, EN_COMPANION_FOREST_LINES, EN_RECRUIT_MESSAGES, EN_TUTORIAL_INTRO } from '../i18n/enCombat';

/**
 * Utilitário para adaptar diálogos, cutscenes e falas de combate dinamicamente
 * de acordo com os nomes e classes da equipe escolhida pelo jogador.
 *
 * Regras estritas:
 * - Sem colchetes, porcentagem, parênteses ou aspas em textos visíveis
 * - Sem emojis
 */

export type HeroArchetype =
  | 'GUERREIRO'
  | 'LADRAO'
  | 'MONGE'
  | 'MAGO_BRANCO'
  | 'MAGO_NEGRO'
  | 'MAGO_VERMELHO';

export interface CombatIntroLine {
  speaker: string;
  role: string;
  text: string;
  isBoss: boolean;
  speakerUnitId?: string;
  speakerClass?: string;
  speakerEnemyType?: string;
}

export const getPartyHeroBySlot = (party: Hero[], slotIndex: number): Hero | undefined => {
  if (!party || party.length === 0) return undefined;
  return party[slotIndex];
};

export const getHeroClassArchetype = (heroClass?: string): HeroArchetype => {
  if (!heroClass) return 'GUERREIRO';
  const c = normKey(heroClass);
  if (c.includes('branco')) return 'MAGO_BRANCO';
  if (c.includes('negro')) return 'MAGO_NEGRO';
  if (c.includes('vermelho') || c.includes('alquimista')) return 'MAGO_VERMELHO';
  if (c.includes('monge') || c.includes('mestre') || c.includes('lutador')) return 'MONGE';
  if (c.includes('ladrao') || c.includes('ninja') || c.includes('arqueiro')) return 'LADRAO';
  return 'GUERREIRO';
};

export const adaptCutsceneDialogue = (
  speakerKey: string,
  rawText: string,
  party: Hero[]
): { speaker: string; text: string } => {
  const p0 = party[0];
  const p1 = party[1];
  const p2 = party[2];
  const p3 = party[3];

  const name0 = p0?.name || (isEnglish() ? 'Hero 1' : 'Herói 1');
  const class0 = formatHeroClassLabel(p0?.heroClass || 'Guerreiro');
  const name1 = p1?.name || (isEnglish() ? 'Hero 2' : 'Herói 2');
  const class1 = formatHeroClassLabel(p1?.heroClass || 'Mago Negro');
  const name2 = p2?.name || (isEnglish() ? 'Hero 3' : 'Herói 3');
  const class2 = formatHeroClassLabel(p2?.heroClass || 'Ladrão');
  const name3 = p3?.name || (isEnglish() ? 'Hero 4' : 'Herói 4');
  const class3 = formatHeroClassLabel(p3?.heroClass || 'Mago Branco');

  // 1. Resolve Speaker Name & Title
  let speaker = speakerKey;
  const lowerSpeaker = normKey(speakerKey);
  if (lowerSpeaker.includes('caelen')) {
    speaker = `${name0} - ${class0}`;
  } else if (lowerSpeaker.includes('lyra')) {
    speaker = `${name1} - ${class1}`;
  } else if (lowerSpeaker.includes('rowan')) {
    speaker = `${name2} - ${class2}`;
  } else if (lowerSpeaker.includes('elira')) {
    speaker = `${name3} - ${class3}`;
  }

  // 2. Replace Names in Text
  let text = rawText;
  text = text.replace(/Caelen Guardi[aã]o/gi, name0);
  text = text.replace(/Caelen/gi, name0);
  text = text.replace(/Lyra Arcanista/gi, name1);
  text = text.replace(/Lyra/gi, name1);
  text = text.replace(/Rowan Arqueiro/gi, name2);
  text = text.replace(/Rowan/gi, name2);
  text = text.replace(/Elira Alquimista/gi, name3);
  text = text.replace(/Elira/gi, name3);

  // 2b. English class-aware tweaks for forest companion jokes
  if (isEnglish()) {
    const a1 = getHeroClassArchetype(p1?.heroClass || class1);
    const a2 = getHeroClassArchetype(p2?.heroClass || class2);
    const a3 = getHeroClassArchetype(p3?.heroClass || class3);
    if (text.includes('pointy mage hat')) {
      const m: Record<HeroArchetype, string> = {
        GUERREIRO: 'your battle helm',
        MONGE: 'your training headband',
        LADRAO: 'your leather hood',
        MAGO_BRANCO: 'your sacred hood',
        MAGO_VERMELHO: 'your fancy feathered hat',
        MAGO_NEGRO: 'your pointy arcane hat',
      };
      text = text.replace(/your pointy mage hat/i, m[a1]);
    }
    if (text.includes('defective arrows')) {
      const m: Record<HeroArchetype, string> = {
        MAGO_NEGRO: 'singed scrolls',
        MAGO_BRANCO: 'blessed trinkets',
        MAGO_VERMELHO: 'fancy fencing guides',
        GUERREIRO: 'dull butter-knife swords',
        MONGE: 'shadowboxing lessons',
        LADRAO: 'bent lockpicks',
      };
      text = text.replace(/defective arrows/i, m[a2]);
    }
    if (text.includes('archer union drama')) {
      const m: Record<HeroArchetype, string> = {
        MAGO_NEGRO: 'wizard union drama',
        MAGO_BRANCO: 'healer union drama',
        MAGO_VERMELHO: 'duelist union drama',
        GUERREIRO: 'swordsman union drama',
        MONGE: 'black-belt union drama',
        LADRAO: 'rogue union drama',
      };
      text = text.replace(/archer union drama/i, m[a2]);
    }
    if (text.includes('imaginary medicinal grass')) {
      const m: Record<HeroArchetype, string> = {
        GUERREIRO: 'imaginary heavy armor',
        MONGE: 'imaginary flying kicks',
        LADRAO: 'imaginary treasure stashes',
        MAGO_NEGRO: 'imaginary arcane sparks',
        MAGO_VERMELHO: 'imaginary rapier flourishes',
        MAGO_BRANCO: 'imaginary medicinal grass',
      };
      text = text.replace(/imaginary medicinal grass/i, m[a3]);
    }
    return { speaker, text };
  }

  // 3. Class specific adaptation based on who is in each slot
  const arch1 = getHeroClassArchetype(p1?.heroClass || class1);
  const arch2 = getHeroClassArchetype(p2?.heroClass || class2);
  const arch3 = getHeroClassArchetype(p3?.heroClass || class3);

  // Slot 1 adaptations:
  if (normKey(text).includes('chapeu pontudo de maga')) {
    const targetRe = /nem desmanchou o chap[eé]u pontudo de maga\./i;
    if (arch1 === 'GUERREIRO') {
      text = text.replace(targetRe, 'nem entortou o elmo de combate.');
    } else if (arch1 === 'MONGE') {
      text = text.replace(targetRe, 'nem desamarrou a faixa de treino.');
    } else if (arch1 === 'LADRAO') {
      text = text.replace(targetRe, 'nem rasgou o capuz de couro batido.');
    } else if (arch1 === 'MAGO_BRANCO') {
      text = text.replace(targetRe, 'nem desmanchou o capuz sagrado de linho.');
    } else if (arch1 === 'MAGO_VERMELHO') {
      text = text.replace(targetRe, 'nem amassou a pluma elegante do chapéu.');
    } else {
      text = text.replace(targetRe, 'nem desmanchou o chapéu pontudo arcano.');
    }
  }

  if (normKey(text).includes('poder arcano dos anos noventa')) {
    const targetRe = /Poder arcano dos anos noventa/i;
    if (arch1 === 'GUERREIRO') {
      text = text.replace(targetRe, 'Treinamento de infantaria dos anos noventa');
    } else if (arch1 === 'MONGE') {
      text = text.replace(targetRe, 'Disciplina marcial dos anos noventa');
    } else if (arch1 === 'LADRAO') {
      text = text.replace(targetRe, 'Agilidade clandestina dos anos noventa');
    } else if (arch1 === 'MAGO_BRANCO') {
      text = text.replace(targetRe, 'Bênção clerical dos anos noventa');
    } else if (arch1 === 'MAGO_VERMELHO') {
      text = text.replace(targetRe, 'Esgrima arcana dos anos noventa');
    }
  }

  if (normKey(text).includes('foi fingir que colhe mato no noroeste')) {
    const targetRe = /e a? .+? foi fingir que colhe mato no noroeste/i;
    if (arch3 === 'GUERREIRO') {
      text = text.replace(targetRe, `e ${name3} foi afiar a espada em pedregulho no noroeste`);
    } else if (arch3 === 'MONGE') {
      text = text.replace(targetRe, `e ${name3} foi socar troncos de árvore no noroeste`);
    } else if (arch3 === 'LADRAO') {
      text = text.replace(targetRe, `e ${name3} foi procurar passagens secretas no noroeste`);
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace(targetRe, `e ${name3} foi canalizar brasas arcanas no noroeste`);
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace(targetRe, `e ${name3} foi ensaiar floreios de esgrima no noroeste`);
    } else {
      text = text.replace(targetRe, `e ${name3} foi colher ervas de cura no noroeste`);
    }
  }

  // Slot 2 adaptations:
  if (normKey(text).includes('vendendo flechas defeituosas')) {
    const targetRe = /vendendo flechas defeituosas pra pagar o almo[cç]o/i;
    if (arch2 === 'MAGO_NEGRO') {
      text = text.replace(targetRe, 'vendendo pergaminhos chamuscados pra pagar o almoço');
    } else if (arch2 === 'MAGO_BRANCO') {
      text = text.replace(targetRe, 'vendendo amuletos benzidos pra pagar o almoço');
    } else if (arch2 === 'MAGO_VERMELHO') {
      text = text.replace(targetRe, 'vendendo manuais de esgrima arcana pra pagar o almoço');
    } else if (arch2 === 'GUERREIRO') {
      text = text.replace(targetRe, 'afiando lâminas cegas pra pagar o almoço');
    } else if (arch2 === 'MONGE') {
      text = text.replace(targetRe, 'dando aulas de soco no ar pra pagar o almoço');
    } else if (arch2 === 'LADRAO') {
      text = text.replace(targetRe, 'vendendo gazuas tortas pra pagar o almoço');
    }
  }

  if (normKey(text).includes('drama sindical de arqueiro')) {
    const targetRe = /drama sindical de arqueiro/i;
    if (arch2 === 'MAGO_NEGRO' || arch2 === 'MAGO_BRANCO' || arch2 === 'MAGO_VERMELHO') {
      text = text.replace(targetRe, 'drama sindical de conjurador');
    } else if (arch2 === 'GUERREIRO') {
      text = text.replace(targetRe, 'drama sindical de espadachim');
    } else if (arch2 === 'MONGE') {
      text = text.replace(targetRe, 'drama sindical de faixa-preta');
    } else if (arch2 === 'LADRAO') {
      text = text.replace(targetRe, 'drama sindical de ladino');
    }
  }

  if (normKey(text).includes('catando grama medicinal imaginaria')) {
    const targetRe = /catando grama medicinal imagin[aá]ria/i;
    if (arch3 === 'GUERREIRO') {
      text = text.replace(targetRe, 'testando peso de armadura imaginária');
    } else if (arch3 === 'MONGE') {
      text = text.replace(targetRe, 'treinando chutes no ar contra inimigos imaginários');
    } else if (arch3 === 'LADRAO') {
      text = text.replace(targetRe, 'revirando arbustos atrás de tesouros imaginários');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace(targetRe, 'conjurando faíscas arcanas imaginárias');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace(targetRe, 'calibrando florete e feitiços imaginários');
    }
  }

  // Slot 3 adaptations:
  if (normKey(text).includes('precisam de um curandeiro pra nao morrerem de vergonha')) {
    const targetRe = /precisam de um curandeiro pra n[aã]o morrerem de vergonha/i;
    if (arch3 === 'GUERREIRO') {
      text = text.replace(targetRe, 'precisam de um guerreiro de armadura pesada pra não morrerem de vergonha');
    } else if (arch3 === 'MONGE') {
      text = text.replace(targetRe, 'precisam de punhos de ferro marciais pra não morrerem de vergonha');
    } else if (arch3 === 'LADRAO') {
      text = text.replace(targetRe, 'precisam de um batedor rápido pra não morrerem de vergonha');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace(targetRe, 'precisam de magias devastadoras pra não morrerem de vergonha');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace(targetRe, 'precisam de um espadachim arcano versátil pra não morrerem de vergonha');
    }
  }

  if (normKey(text).includes('ingrediente alquimico de alta linhagem')) {
    const targetRe = /colhendo mato do cen[aá]rio e jurando que [eé] ingrediente alqu[ií]mico de alta linhagem/i;
    if (arch3 === 'GUERREIRO') {
      text = text.replace(targetRe, 'empunhando pedregulho do cenário e jurando que é escudo de alta linhagem');
    } else if (arch3 === 'MONGE') {
      text = text.replace(targetRe, 'esmurrando árvores do cenário e jurando que é arte marcial de alta linhagem');
    } else if (arch3 === 'LADRAO') {
      text = text.replace(targetRe, 'fuçando tocas do cenário e jurando que é cofre secreto de alta linhagem');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace(targetRe, 'sussurrando pra gravetos do cenário e jurando que é feitiço de alta linhagem');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace(targetRe, 'desfilando com galhos do cenário e jurando que é esgrima de alta linhagem');
    } else {
      text = text.replace(targetRe, 'colhendo ervas do cenário e jurando que é relíquia sagrada de alta linhagem');
    }
  }

  if (normKey(text).includes('atirador de gravetos')) {
    let mockTarget = 'ladino de beco';
    if (arch2 === 'MAGO_NEGRO' || arch2 === 'MAGO_BRANCO' || arch2 === 'MAGO_VERMELHO') {
      mockTarget = 'lançador de faíscas';
    } else if (arch2 === 'GUERREIRO') {
      mockTarget = 'rebatedor de latão';
    } else if (arch2 === 'MONGE') {
      mockTarget = 'esmurrador de mosquito';
    }

    let classClaim = 'Essa oração pixelada restaura ferimentos fatais em um segundo';
    if (arch3 === 'GUERREIRO') {
      classClaim = 'Essa couraça pixelada aguenta porrada fatal sem quebrar';
    } else if (arch3 === 'MONGE') {
      classClaim = 'Esse soco pixelado quebra armadura de monstro fatal';
    } else if (arch3 === 'LADRAO') {
      classClaim = 'Essa esquiva pixelada escapa de emboscadas fatais com estilo';
    } else if (arch3 === 'MAGO_NEGRO') {
      classClaim = 'Essa labareda pixelada incinera monstros fatais em um piscar de olhos';
    } else if (arch3 === 'MAGO_VERMELHO') {
      classClaim = 'Essa lâmina encantada pixelada resolve qualquer combate fatal com graça';
    }

    text = `Fique quieto, ${mockTarget}! ${classClaim}, segundo a cartilha deste jogo!`;
  }

  // Dungeon Água & Final lines adapted neutrally to Slot 3 class
  if (normKey(text).includes('estou enjoada de comer rabanete de cura') || normKey(text).includes('estou enjoado de comer rabanete de cura')) {
    const targetRe = /Estou enjoad[ao] de comer rabanete de cura/i;
    if (arch3 === 'GUERREIRO') {
      text = text.replace(targetRe, 'Estou farto de mastigar ração militar');
    } else if (arch3 === 'MONGE') {
      text = text.replace(targetRe, 'Cansei de dieta de treino à base de raiz');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace(targetRe, 'Cansei de comida sem graça de estalagem');
    } else if (arch3 === 'LADRAO') {
      text = text.replace(targetRe, 'Cansei de roer biscoito duro de viagem');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace(targetRe, 'Meu paladar refinado não aguenta mais ração seca');
    } else {
      text = text.replace(targetRe, 'Cansei de viver à base de rabanete de cura');
    }
  }

  if (normKey(text).includes('tomem todas as pocoes que sobraram na mochila')) {
    const targetRe = /Tomem todas as po[cç][oõ]es que sobraram na mochila/i;
    if (arch3 === 'GUERREIRO') {
      text = text.replace(targetRe, 'Apertem as fivelas da armadura');
    } else if (arch3 === 'MONGE') {
      text = text.replace(targetRe, 'Estalem os dedos e fechem os punhos');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace(targetRe, 'Liberem todo o poder arcano acumulado');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace(targetRe, 'Equilibrem lâmina e magia sem piedade');
    } else if (arch3 === 'LADRAO') {
      text = text.replace(targetRe, 'Preparem as adagas e os reflexos');
    }
  }

  return { speaker, text };
};

export const getCompanionForestDialogue = (hero: Hero, leaderName: string = 'Herói'): string => {
  const arch = getHeroClassArchetype(hero.heroClass);
  const heroClass = formatHeroClassLabel(hero.heroClass || 'Herói');

  if (isEnglish()) {
    const safeLeader = leaderName === 'Herói' ? 'Hero' : leaderName;
    if (hero.id?.includes('1') || arch === 'MAGO_NEGRO' || arch === 'MAGO_BRANCO') {
      return EN_COMPANION_FOREST_LINES.slot1
        .replace('{leader}', safeLeader)
        .replace('{cls}', heroClass);
    }
    return EN_COMPANION_FOREST_LINES[arch] || EN_COMPANION_FOREST_LINES.DEFAULT;
  }

  if (hero.id?.includes('1') || arch === 'MAGO_NEGRO' || arch === 'MAGO_BRANCO') {
    return `${leaderName}! Finalmente você pisou no ladrilho correto! Eu já estava criando raízes esperando aqui como ${heroClass}.`;
  }

  if (arch === 'MONGE') {
    return 'Eu poderia ter dado um salto mortal por cima do riacho, mas o jogo não tem botão de pular!';
  }
  if (arch === 'GUERREIRO') {
    return 'Eu poderia ter quebrado uma tora com a lâmina pra atravessar, mas o jogo não tem botão de pular!';
  }
  if (arch === 'LADRAO') {
    return 'Eu poderia ter saltado sorrateiramente por cima das pedras, mas o jogo não tem botão de pular!';
  }
  if (arch === 'MAGO_VERMELHO') {
    return 'Eu poderia ter cruzado o riacho com um passo arcano elegante, mas o jogo não tem botão de pular!';
  }

  return 'Eu poderia ter pulado esse riacho, mas o jogo não tem botão de pulo!';
};

export const getCompanionRecruitMessage = (hero: Hero, slotIndex: number): { title: string; message: string } => {
  const en = isEnglish();
  const name = hero.name || (en ? `Hero ${slotIndex + 1}` : `Herói ${slotIndex + 1}`);
  const cls = formatHeroClassLabel(hero.heroClass || (en ? 'Adventurer' : 'Aventureiro'));

  if (en) {
    const key = slotIndex === 1 ? 'slot1' : slotIndex === 2 ? 'slot2' : 'slot3';
    const tpl = EN_RECRUIT_MESSAGES[key];
    return {
      title: tpl.title,
      message: tpl.message.replace('{name}', name).replace('{cls}', cls),
    };
  }

  if (slotIndex === 1) {
    return {
      title: 'COMPANHEIRO RECRUTADO',
      message: `${name} entrou na fila indiana como ${cls}! Agora vocês andam grudadinhos feito uma centopeia de pixels.`
    };
  }

  if (slotIndex === 2) {
    return {
      title: 'COMPANHEIRO RECRUTADO',
      message: `${name} juntou-se à comitiva empunhando seus talentos de ${cls}! Faltando apenas mais um desavisado para completar a cota de heróis.`
    };
  }

  return {
    title: 'QUARTETO COMPLETO',
    message: `${name} integrou a tropa como ${cls}! Agora que os quatro heróis estão reunidos, marchem para a clareira ao norte enfrentar o inevitável chefe de saída!`
  };
};

// --- CLASS-AWARE COMBAT INTRO DIALOGUE BUILDER ---

const pickSpeaker = (
  party: CombatUnit[],
  preferred: HeroArchetype[],
  excludeIds: Set<string> = new Set()
): CombatUnit | null => {
  if (!party || party.length === 0) return null;
  for (const targetArch of preferred) {
    const match = party.find(u => !excludeIds.has(u.id) && getHeroClassArchetype(u.heroClass) === targetArch);
    if (match) return match;
  }
  const anyRemaining = party.find(u => !excludeIds.has(u.id));
  return anyRemaining || party[0] || null;
};

const makeHeroLine = (hero: CombatUnit, text: string): CombatIntroLine => ({
  speaker: hero.name || formatHeroClassLabel(hero.heroClass || 'Herói'),
  role: formatHeroClassLabel(hero.heroClass || 'Aventureiro'),
  text,
  isBoss: false,
  speakerUnitId: hero.id,
  speakerClass: hero.heroClass,
  speakerEnemyType: undefined
});

type ClassLineMap = Record<HeroArchetype, string>;

const pickClassLine = (hero: CombatUnit, lines: ClassLineMap): string => {
  const arch = getHeroClassArchetype(hero.heroClass);
  return lines[arch];
};

export const buildCombatIntroDialogueLines = (
  isBossFight: boolean,
  currentBossUnit: CombatUnit | null,
  playerUnits: CombatUnit[]
): CombatIntroLine[] => {
  const safeParty: CombatUnit[] =
    playerUnits.length > 0
      ? playerUnits
      : [
          {
            id: 'fallback_1',
            name: 'Herói',
            heroClass: 'Guerreiro',
            isPlayer: true,
            x: 0,
            y: 0,
            stats: { hp: 100, maxHp: 100, mp: 20, maxMp: 20, sp: 0, maxSp: 100, batPwr: 20, def: 12, magDef: 10, mBlock: 10, vel: 10, vigor: 16, magPwr: 10, mov: 3, for: 16, int: 10 },
            weapon: { id: 'espada_ferro', name: 'Espada de Ferro', type: 'espada', range: 1, damage: 15 },
            emoji: '',
            hasMoved: false,
            hasActed: false
          }
        ];

  if (isBossFight && currentBossUnit) {
    const bossId = (currentBossUnit.id || '').toLowerCase();
    const usedIds = new Set<string>();

    const makeBossSpeakerLine = (defaultName: string, role: string, text: string, fallbackType: string): CombatIntroLine => ({
      speaker: currentBossUnit.name || defaultName,
      role,
      text,
      isBoss: true,
      speakerUnitId: currentBossUnit.id,
      speakerClass: undefined,
      speakerEnemyType: bossId.startsWith('mini_boss_') ? fallbackType : (currentBossUnit.enemyType || fallbackType)
    });

    if (isEnglish()) {
      const key = bossId === 'boss' ? 'boss_final' : bossId;
      const enBoss = EN_BOSS_INTROS[key] || EN_BOSS_INTROS.generic;
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MONGE', 'LADRAO', 'MAGO_VERMELHO', 'MAGO_BRANCO', 'MAGO_NEGRO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'MAGO_BRANCO', 'MAGO_VERMELHO', 'LADRAO', 'MONGE', 'GUERREIRO'], usedIds);
      const enLines: CombatIntroLine[] = [
        {
          speaker: enBoss.defaultName,
          role: enBoss.role,
          text: enBoss.bossLine,
          isBoss: true,
          speakerUnitId: currentBossUnit.id,
          speakerClass: undefined,
          speakerEnemyType: bossId.startsWith('mini_boss_') ? bossId : (currentBossUnit.enemyType || 'boss'),
        },
        makeHeroLine(s1, pickClassLine(s1, enBoss.s1)),
      ];
      if (enBoss.s2 && s2 && s2.id !== s1.id) {
        enLines.push(makeHeroLine(s2, pickClassLine(s2, enBoss.s2)));
      }
      return enLines;
    }

    // Mini-boss 1: Sentinela do Preludio
    if (bossId === 'mini_boss_preludio') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MONGE', 'LADRAO', 'MAGO_VERMELHO', 'MAGO_BRANCO', 'MAGO_NEGRO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'MAGO_VERMELHO', 'MAGO_BRANCO', 'LADRAO', 'MONGE', 'GUERREIRO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Sentinela do Prelúdio',
          'Guardião de Pedra Ancestral',
          'Intrusos! Nenhum mortal cruzará os salões interiores da Caverna do Prelúdio! Sentirão a fúria da terra!',
          'mini_boss_preludio'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Um bloco de pedra falante não vai deter minha espada. Protejam a retaguarda!',
            MONGE: 'Pedra dura apenas testa a força dos meus punhos. Mantenham a guarda alta!',
            LADRAO: 'Grande, pesado e lento... perfeito para flanquear sem ser atingido!',
            MAGO_BRANCO: 'Que a luz guie nossos passos contra essa sentinela ancestral. Fiquem firmes!',
            MAGO_NEGRO: 'Uma estátua animada por magia barata... vamos estourar essa rocha em pedaços!',
            MAGO_VERMELHO: 'Elegante até para uma pilha de pedregulhos. Hora de testar lâmina e magia!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Vou quebrar a carapaça rochosa com golpes pesados pela frente!',
              MONGE: 'Vou acertar as rachaduras dessa pedra no soco direto!',
              LADRAO: 'Vou buscar as brechas na armadura de pedra com ataques rápidos!',
              MAGO_BRANCO: 'Manterei todos de pé com curas enquanto derrubamos essa sentinela!',
              MAGO_NEGRO: 'Concentrem os golpes e deixem minhas magias derreterem essa rocha!',
              MAGO_VERMELHO: 'Vou combinar feitiços elementais e estocadas precisas nas fendas!'
            })
          )
        );
      }
      return lines;
    }

    // Mini-boss 2: Duelista Fantasma / Campeao dos Desafios
    if (bossId === 'mini_boss_desafio') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MONGE', 'MAGO_VERMELHO', 'LADRAO', 'MAGO_BRANCO', 'MAGO_NEGRO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MAGO_BRANCO', 'MAGO_NEGRO', 'LADRAO', 'MONGE', 'GUERREIRO', 'MAGO_VERMELHO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Campeão dos Desafios',
          'Campeão Espectral dos Desafios',
          'Há séculos guardo esta arena de combate. Apenas os dignos receberão a permissão para desafiar o trono!',
          'mini_boss_desafio'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Um espírito de combate antigo! Erga sua lâmina e vamos provar nosso valor!',
            MONGE: 'Um duelo verdadeiro de disciplina e espírito! Não vou recuar um passo!',
            LADRAO: 'Duelo honrado é ótimo, mas na arena vale tudo para vencer!',
            MAGO_BRANCO: 'Almas presas ao dever merecem descanso. Nossa luz vai purificar esta arena!',
            MAGO_NEGRO: 'Fantasmas armados adoram um desafio mágico. Vamos ver se aguenta o calor!',
            MAGO_VERMELHO: 'Finalmente um oponente com estilo de duelista. Que comece o embate!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Não baixem os escudos, ele parece muito bem treinado!',
              MONGE: 'Vou acompanhar o ritmo dele no corpo a corpo sem hesitar!',
              LADRAO: 'Cuidado com os contra-ataques, vou abrir espaço pelas laterais!',
              MAGO_BRANCO: 'Fiquem atentos aos ferimentos, estou pronto para curar quem precisar!',
              MAGO_NEGRO: 'Armaduras espectrais têm pouca resistência contra poder arcano puro!',
              MAGO_VERMELHO: 'Mistura de aço e magia é o segredo para superar esse campeão!'
            })
          )
        );
      }
      return lines;
    }

    // Mini-boss 3: Golem Ancestral (Terra)
    if (bossId === 'mini_boss_terra') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MONGE', 'MAGO_VERMELHO', 'LADRAO', 'MAGO_NEGRO', 'MAGO_BRANCO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['LADRAO', 'MAGO_NEGRO', 'MAGO_BRANCO', 'MONGE', 'MAGO_VERMELHO', 'GUERREIRO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Golem Ancestral',
          'Colosso Telúrico Ancestral',
          'Rochas ancestrais despertam! O solo sob seus passos irá engolir seus corpos fracos!',
          'mini_boss_terra'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Esse bloco de granito acha que assusta. Preparem golpes firmes para rachar a carapaça!',
            MONGE: 'Granito sólido é o melhor saco de pancadas que existe. Vamos rachar esse colosso!',
            LADRAO: 'Enorme e lento feito uma montanha. Não vai conseguir me acertar!',
            MAGO_BRANCO: 'A terra treme diante desse colosso, mas nossa fé não vacila!',
            MAGO_NEGRO: 'Pedra bruta não resiste a uma tempestade de feitiços elementais!',
            MAGO_VERMELHO: 'Golpes brutos de espada mal arranham rocha pura, melhor usar magia também!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Vou mirar direto nas juntas de pedra do torso dele!',
              MONGE: 'Meus punhos vão atravessar esse núcleo de esmeralda no peito!',
              LADRAO: 'Estou de olho nas fendas de esmeralda do peito para um golpe crítico!',
              MAGO_BRANCO: 'Segurem a linha de frente enquanto mantenho o grupo protegido!',
              MAGO_NEGRO: 'Vou mirar minhas magias exatamente no núcleo brilhante no peito dele!',
              MAGO_VERMELHO: 'Vou atingir o cristal central dele com lâminas encantadas!'
            })
          )
        );
      }
      return lines;
    }

    // Mini-boss 4: Lorde do Magma (Fogo)
    if (bossId === 'mini_boss_fogo') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MONGE', 'LADRAO', 'MAGO_VERMELHO', 'MAGO_BRANCO', 'MAGO_NEGRO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'MAGO_VERMELHO', 'MAGO_BRANCO', 'LADRAO', 'MONGE', 'GUERREIRO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Lorde do Magma',
          'Comandante da Caldeira',
          'Cinzas e chamas eternas! Nenhum invasor passará pelo calor ardente do Monte Gulg!',
          'mini_boss_fogo'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Está um calor infernal aqui dentro e esse lorde de magma não para de falar!',
            MONGE: 'Suando no meio de um vulcão e ainda tendo que ouvir discurso de monstro de lava!',
            LADRAO: 'Cuidado onde pisam! Além do calor, esse chão de magma queima as botas!',
            MAGO_BRANCO: 'O calor da caldeira é sufocante, mas a serenidade da cura vai nos sustentar!',
            MAGO_NEGRO: 'Alguém com ego inflamado dentro de um vulcão... hora de esfriar os ânimos!',
            MAGO_VERMELHO: 'Até meu manto vermelho parece discreto perto de tanta lava!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Evitem ataques de fogo e golpeiem forte antes que o calor nos derrube!',
              MONGE: 'Nada de fogo contra ele! Vou apagar essas brasas na base da porrada!',
              LADRAO: 'Se alguém tiver poções ou ataques de gelo, essa é a hora perfeita!',
              MAGO_BRANCO: 'Protejam-se das queimaduras! Vou segurar a barra de vida do time!',
              MAGO_NEGRO: 'Disparem magias de gelo! Vamos congelar essa fornalha agora mesmo!',
              MAGO_VERMELHO: 'Hora de usar Nevasca e Gelo na ponta da lâmina para apagar esse magma!'
            })
          )
        );
      }
      return lines;
    }

    // Mini-boss 5: Sirene do Abismo (Agua)
    if (bossId === 'mini_boss_agua') {
      const s1 = pickSpeaker(safeParty, ['LADRAO', 'MONGE', 'GUERREIRO', 'MAGO_VERMELHO', 'MAGO_BRANCO', 'MAGO_NEGRO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'MAGO_VERMELHO', 'MAGO_BRANCO', 'GUERREIRO', 'LADRAO', 'MONGE'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Sirene do Abismo',
          'Encantadora das Profundezas',
          'Escutem a melodia das profundezas oceânicas... Suas almas serão levadas pela maré eterna!',
          'mini_boss_agua'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Tampem os ouvidos contra esse canto hipnótico e firmem os escudos!',
            MONGE: 'Foco mental absoluto! Canto nenhum quebra a concentração de um lutador!',
            LADRAO: 'Tampem os ouvidos para não cair no canto hipnótico e preparem as adagas!',
            MAGO_BRANCO: 'Que a clareza da luz proteja nossas mentes contra esse canto abissal!',
            MAGO_NEGRO: 'Canto dramático não intimida quem domina os elementos arcanos!',
            MAGO_VERMELHO: 'Linda melodia, mas prefiro o som de aço e trovão no combate!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Aproximem-se rápido e não deixem ela controlar o ritmo da batalha!',
              MONGE: 'Vou encurtar a distância antes que ela cante outra nota!',
              LADRAO: 'Se alguém tiver ataque elétrico, água salgada é o pior pesadelo dela!',
              MAGO_BRANCO: 'Se alguém ficar confuso ou ferido, eu purifico na hora!',
              MAGO_NEGRO: 'Magia de raio na água salgada! Ela vai levar uma descarga inesquecível!',
              MAGO_VERMELHO: 'Trovão na ponta da lâmina sobre água conduzida... receita perfeita!'
            })
          )
        );
      }
      return lines;
    }

    // Mini-boss 6: Vento Tempestuoso (Ar)
    if (bossId === 'mini_boss_ar') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MONGE', 'MAGO_BRANCO', 'LADRAO', 'MAGO_VERMELHO', 'MAGO_NEGRO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['LADRAO', 'MAGO_NEGRO', 'MAGO_VERMELHO', 'MONGE', 'MAGO_BRANCO', 'GUERREIRO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Vento Tempestuoso',
          'Guardião dos Vendavais',
          'O vendaval sagrado rasga a carne dos que desafiam a Torre da Miragem! Caiam no abismo!',
          'mini_boss_ar'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Segurem firme os escudos e finquem as botas no piso de pedra! Não vamos recuar!',
            MONGE: 'Fincando os pés no chão com equilíbrio total! Ventania nenhuma vai me derrubar!',
            LADRAO: 'Ventos fortes aqui no alto! Mantenham a guarda baixa no piso e não escorreguem!',
            MAGO_BRANCO: 'Mantenham a formação fechada! Não deixem a tempestade separar o grupo!',
            MAGO_NEGRO: 'Esse turbilhão tenta nos jogar da torre! Segurem firme e contra-ataquem!',
            MAGO_VERMELHO: 'Difícil manter o chapéu na cabeça com tanto vento, mas não vamos recuar!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Cortaremos o coração desse furacão com golpes certeiros de aço!',
              MONGE: 'Meus punhos atravessam até a pressão do vento mais violento!',
              LADRAO: 'Suas rajadas de vento não vão desviar minhas lâminas ágeis!',
              MAGO_BRANCO: 'Minha luz sagrada atravessa qualquer vendaval para curar os aliados!',
              MAGO_NEGRO: 'Rajadas de vento não desviam minhas explosões arcanas nem meus raios!',
              MAGO_VERMELHO: 'Vento nenhum bloqueia o avanço combinado de esgrima e magia!'
            })
          )
        );
      }
      return lines;
    }

    // 1. Gargula do Preludio
    if (bossId === 'boss_preludio') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MONGE', 'LADRAO', 'MAGO_VERMELHO', 'MAGO_BRANCO', 'MAGO_NEGRO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'MAGO_BRANCO', 'MAGO_VERMELHO', 'LADRAO', 'MONGE', 'GUERREIRO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Gárgula do Prelúdio',
          'Chefe Alado da Caverna',
          'Quem ousa perturbar o sono da Gárgula do Prelúdio? Sentirão o peso das minhas garras de pedra!',
          'boss_preludio'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Olha só, o chefe da primeira masmorra tem asas mas prefere ficar parado esperando levar golpe de espada!',
            MONGE: 'Tem asas enormes mas resolveu descer para trocar socos no chão. Péssima escolha!',
            LADRAO: 'Uma gárgula alada que fica parada num pedestal esperando ser cercada. Clássico!',
            MAGO_BRANCO: 'Que estátua ameaçadora! Mesmo assim, ela não vai impedir nossa passagem!',
            MAGO_NEGRO: 'Uma gárgula com asas de pedra que nunca voa... alvo fácil para um bom feitiço!',
            MAGO_VERMELHO: 'Asas imponentes para quem prefere ficar parada no chão esperando o duelo!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Vamos derrubar essa estátua de pedra e abrir a ponte de Cornélia. Firmem as lâminas!',
              MONGE: 'Vamos quebrar essa estátua de pedra no soco para abrir a ponte de Cornélia!',
              LADRAO: 'Vamos desmontar essa estátua rápido para liberar a passagem de Cornélia!',
              MAGO_BRANCO: 'Fiquem unidos e mantenham o HP alto. Vamos abrir o caminho de Cornélia!',
              MAGO_NEGRO: 'Vamos torrar essa estátua de pedra com magia para abrir a ponte de Cornélia!',
              MAGO_VERMELHO: 'Aço e magia nela! Vamos liberar a ponte de Cornélia agora mesmo!'
            })
          )
        );
      }
      return lines;
    }

    // 2. Cavaleiro Sombrio (Cidadela dos Desafios)
    if (bossId === 'boss_desafio') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MONGE', 'MAGO_VERMELHO', 'LADRAO', 'MAGO_BRANCO', 'MAGO_NEGRO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['LADRAO', 'MAGO_NEGRO', 'MAGO_BRANCO', 'MONGE', 'MAGO_VERMELHO', 'GUERREIRO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Cavaleiro Sombrio Ancestral',
          'Guardião dos Campeões',
          'Vocês buscam a prova dos campeões? Minha armadura de aço antigo jamais foi arranhada por aventureiros amadores!',
          'boss_desafio'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Uma armadura tão pesada e ele ainda tenta falar em tom dramático. Será que dá pra devolver se estiver enferrujada?',
            MONGE: 'Tanto metal assim não protege contra o impacto de um golpe marcial bem encaixado!',
            LADRAO: 'Aposto que faz barulho de panela velha a cada passo que dá nessa armadura!',
            MAGO_BRANCO: 'Sua armadura sombria não esconde o peso de séculos esperando nessa cidadela!',
            MAGO_NEGRO: 'Aço antigo conduz muito bem fogo e relâmpago... vamos testar essa armadura!',
            MAGO_VERMELHO: 'Elegância sombria de respeito, mas minha esgrima arcana atravessa qualquer placa!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Preparem os golpes mais pesados! Vamos amassar essa armadura em pedaços!',
              MONGE: 'Preparem a postura! Vamos rachar essa lata velha em pedaços!',
              LADRAO: 'Preparem suas melhores técnicas! Vamos encontrar cada brecha dessa armadura!',
              MAGO_BRANCO: 'Fiquem firmes na vanguarda! Minha luz vai sustentar todos vocês nessa prova!',
              MAGO_NEGRO: 'Preparem seus melhores feitiços! Vamos derreter essa lata velha!',
              MAGO_VERMELHO: 'Vamos combinar aço e feitiços até essa armadura ceder!'
            })
          )
        );
      }
      return lines;
    }

    // 3. Lich da Terra
    if (bossId === 'boss_terra') {
      const s1 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'MAGO_BRANCO', 'MAGO_VERMELHO', 'GUERREIRO', 'LADRAO', 'MONGE'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['GUERREIRO', 'MAGO_BRANCO', 'MONGE', 'LADRAO', 'MAGO_VERMELHO', 'MAGO_NEGRO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Lich da Terra',
          'Lorde dos Mortos',
          'Tolos mortais... O poder do Cristal da Terra pertence a mim! Suas almas serão sepultadas no barro eterno!',
          'boss_terra'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Um esqueleto de manto achando que assusta guerreiros de verdade. Vamos quebrar esses ossos!',
            MONGE: 'Ossos antigos quebram bem fácil com um soco certeiro. Quem precisa de discurso?!',
            LADRAO: 'Um esqueleto falando grosso dentro de uma caverna de barro. Zero sutileza!',
            MAGO_BRANCO: 'Morte e necromancia profanam o Cristal da Terra! Nossa luz sagrada vai purificar você!',
            MAGO_NEGRO: 'Um esqueleto de manto com discurso de fim do mundo. Que falta faz um pouco de vitamina D!',
            MAGO_VERMELHO: 'Manto pomposo para quem é só osso e poeira. Vamos resolver isso com estilo!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Foco total! Ataques firmes e fogo vão transformar essa ossada em cinzas!',
              MONGE: 'Vou reduzir esse esqueleto a poeira de osso no primeiro contato!',
              LADRAO: 'Cuidado com as magias negras dele! Vamos flanquear rápido!',
              MAGO_BRANCO: 'Mortos-vivos sofrem com fogo e luz sagrada! Vamos purificar esse altar!',
              MAGO_NEGRO: 'Fogo arcano puro nele! Mortos-vivos viram cinza muito rápido!',
              MAGO_VERMELHO: 'Lâmina encantada com fogo e curas prontas. O Cristal da Terra será nosso!'
            })
          )
        );
      }
      return lines;
    }

    // 4. Marilith de Fogo
    if (bossId === 'boss_fogo') {
      const s1 = pickSpeaker(safeParty, ['LADRAO', 'MAGO_VERMELHO', 'GUERREIRO', 'MONGE', 'MAGO_NEGRO', 'MAGO_BRANCO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MONGE', 'MAGO_NEGRO', 'MAGO_BRANCO', 'GUERREIRO', 'LADRAO', 'MAGO_VERMELHO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Marilith de Fogo',
          'Senhora do Magma',
          'Sentem o calor do magma ardente? Minhas seis lâminas vão transformar seus corpos em cinzas incandescentes!',
          'boss_fogo'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Seis espadas de uma vez... até eu admito que seria um inferno coordenar tantos golpes!',
            MONGE: 'Seis braços segurando espadas? Quero ver ela bloquear seis direções quando eu chegar perto!',
            LADRAO: 'Seis espadas e seis braços... deve ser um pesadelo na hora de comprar luvas na loja!',
            MAGO_BRANCO: 'Tanta fúria flamejante não vai abalar nossa determinação. Protejam-se!',
            MAGO_NEGRO: 'Seis espadas não servem de nada se você congelar antes de conseguir balançar uma!',
            MAGO_VERMELHO: 'Seis espadas e uma pose dramática... confesso que a esgrima dela impressiona!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Mantenham os escudos erguidos contra os cortes e usem gelo se puderem!',
              MONGE: 'Esfriem ela com gelo e deixem o resto com meus punhos. Ela não passa daqui!',
              LADRAO: 'Desviem das lâminas e aproveitem cada abertura para contra-atacar com gelo!',
              MAGO_BRANCO: 'Cuidarei dos cortes e queimaduras! Usem gelo para conter as chamas dela!',
              MAGO_NEGRO: 'Magias de gelo e nevasca nela! Vamos apagar esse fogo todo agora!',
              MAGO_VERMELHO: 'Hora de misturar lâmina e feitiços de gelo para derrotar a senhora do magma!'
            })
          )
        );
      }
      return lines;
    }

    // 5. Kraken das Profundezas
    if (bossId === 'boss_agua') {
      const s1 = pickSpeaker(safeParty, ['LADRAO', 'GUERREIRO', 'MONGE', 'MAGO_VERMELHO', 'MAGO_NEGRO', 'MAGO_BRANCO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'MAGO_VERMELHO', 'MAGO_BRANCO', 'GUERREIRO', 'MONGE', 'LADRAO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Kraken das Profundezas',
          'Terror dos Mares',
          'O oceano profundo é a minha morada! Ninguém escapa dos meus tentáculos vorazes nas profundezas das águas!',
          'boss_agua'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Um polvo gigante achando que manda no mar. Vou fatiar esses tentáculos um por um!',
            MONGE: 'Oito tentáculos enormes? Só significa oito alvos maiores para meus golpes!',
            LADRAO: 'Um polvo gigante que acha que manda no mar. Já estou imaginando o tamanho do banquete!',
            MAGO_BRANCO: 'Que criatura colossal das profundezas! Fiquem atentos aos golpes de maré!',
            MAGO_NEGRO: 'Um monstro marinho inteiro submerso em água condutora... ele mesmo escolheu a derrota!',
            MAGO_VERMELHO: 'Tentáculos furiosos no meio da água... hora de dar um show elétrico!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Cuidado com os tentáculos pesados! Fiquem perto e ataquem em conjunto!',
              MONGE: 'Vou partir esses tentáculos no meio antes que nos agarrem!',
              LADRAO: 'Acertem os pontos vitais e usem eletricidade se tiverem alguma magia pronta!',
              MAGO_BRANCO: 'Segurem as ondas de ataque! Estarei pronto para restaurar o grupo inteiro!',
              MAGO_NEGRO: 'Raios elétricos nele! A água conduz eletricidade e esse polvo vai fritar!',
              MAGO_VERMELHO: 'Trovão e aço no meio da água salgada. Vamos encerrar isso rápido!'
            })
          )
        );
      }
      return lines;
    }

    // 6. Tiamat - O Dragao das Tempestades
    if (bossId === 'boss_ar') {
      const s1 = pickSpeaker(safeParty, ['LADRAO', 'MAGO_NEGRO', 'MAGO_VERMELHO', 'GUERREIRO', 'MONGE', 'MAGO_BRANCO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['GUERREIRO', 'MAGO_BRANCO', 'MONGE', 'MAGO_NEGRO', 'MAGO_VERMELHO', 'LADRAO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Tiamat - O Dragão das Tempestades',
          'Draco-Imperatriz dos Ventos',
          'Eu governo os ventos e tempestades do infinito! Vermes rastejantes jamais alcançarão as alturas celestes!',
          'boss_ar'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Você fica parada no topo da torre esperando desafiantes em vez de voar. Pura pose de chefe!',
            MONGE: 'Um dragão inteiro esperando em pé no pedestal. Ótimo, assim meus punhos alcançam!',
            LADRAO: 'Você fica parada no topo da torre esperando desafiantes em vez de usar as asas. Pura pose!',
            MAGO_BRANCO: 'Mesmo diante da imperatriz dos ventos, não vamos nos curvar ao medo!',
            MAGO_NEGRO: 'Tanta arrogância dracônica num pedestal... vamos testar suas escamas contra magia pura!',
            MAGO_VERMELHO: 'Cinco cabeças falando ao mesmo tempo e ainda assim parada no topo da torre!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Nossas lâminas vão cortar essas asas celestes! Formação de combate!',
              MONGE: 'Vou quebrar a defesa dessas escamas no impacto direto! Avançar!',
              LADRAO: 'Ataques perfurantes e velocidade máxima vão derrubar esse dragão!',
              MAGO_BRANCO: 'Cuidado com os sopros elementais! Manterei a cura constante para todos!',
              MAGO_NEGRO: 'Gelo e magias arcanas vão atravessar essas escamas celestes! Para a batalha!',
              MAGO_VERMELHO: 'Gelo, veneno e aço afiado contra Tiamat! Vamos conquistar o último cristal!'
            })
          )
        );
      }
      return lines;
    }

    // 6.5. Revanches Elementais no Templo do Caos
    if (bossId === 'rematch_boss_terra') {
      const s1 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'GUERREIRO', 'MONGE', 'LADRAO', 'MAGO_BRANCO', 'MAGO_VERMELHO'], usedIds)!;
      return [
        makeBossSpeakerLine(
          'Lich - Eco da Terra',
          'Reencarnação Telúrica do Caos',
          'A terra rachada jamais esquece seus mortos! O poder do Caos me ergueu novamente para deter vocês!',
          'boss_terra'
        ),
        makeHeroLine(s1, 'De novo esse esqueleto de barro?! Se caiu uma vez com fogo e aço, vai cair ainda mais rápido agora!')
      ];
    }

    if (bossId === 'rematch_boss_fogo') {
      const s1 = pickSpeaker(safeParty, ['LADRAO', 'MAGO_NEGRO', 'MAGO_VERMELHO', 'GUERREIRO', 'MONGE', 'MAGO_BRANCO'], usedIds)!;
      return [
        makeBossSpeakerLine(
          'Marilith - Eco do Fogo',
          'Chama Ressurgida do Vazio',
          'Minhas seis lâminas renasceram nas brasas eternas de Chaos! Desta vez não sobrará sequer poeira de vocês!',
          'boss_fogo'
        ),
        makeHeroLine(s1, 'Revanche em dobro das seis espadas! Preparem gelo e guardas altas para apagar essa fogueira de vez!')
      ];
    }

    if (bossId === 'rematch_boss_agua') {
      const s1 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'GUERREIRO', 'LADRAO', 'MONGE', 'MAGO_BRANCO', 'MAGO_VERMELHO'], usedIds)!;
      return [
        makeBossSpeakerLine(
          'Kraken - Eco da Água',
          'Maré Corrompida do Caos',
          'As águas abissais invadem o santuário final! Meus tentáculos esmagarão sua ousadia antes que alcancem Chaos!',
          'boss_agua'
        ),
        makeHeroLine(s1, 'Um polvo gigante achando que uma revanche muda o resultado! Hora de fritar esses tentáculos com trovão!')
      ];
    }

    if (bossId === 'rematch_boss_ar') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MAGO_VERMELHO', 'LADRAO', 'MONGE', 'MAGO_NEGRO', 'MAGO_BRANCO'], usedIds)!;
      return [
        makeBossSpeakerLine(
          'Tiamat - Eco do Ar',
          'Tempestade Eterna do Caos',
          'Os ventos do vazio ecoam minha fúria dracônica! Jamais passarão pelas três cabeças da tempestade!',
          'boss_ar'
        ),
        makeHeroLine(s1, 'Quatro chefes ressuscitados em fila antes do chefe final... típico de masmorra final! Avançar com tudo!')
      ];
    }

    // 7A. Chaos - Primeira Forma
    if (bossId === 'boss_final' || bossId === 'boss') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MONGE', 'MAGO_VERMELHO', 'LADRAO', 'MAGO_NEGRO', 'MAGO_BRANCO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MAGO_BRANCO', 'MAGO_NEGRO', 'MAGO_VERMELHO', 'LADRAO', 'MONGE', 'GUERREIRO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Chaos - O Deus da Destruição',
          'Lorde do Ciclo Temporal',
          'Chega de críticas ao meu plano mestre! Vocês vão pagar por terem bocejado no meio do meu discurso final!',
          'boss_final'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Menos discurso mirabolante e mais combate, Chaos! Minha espada vai encerrar seu ciclo temporal!',
            MONGE: 'Seus planos complicados não impressionaram ninguém. Prepare-se para enfrentar nossos punhos!',
            LADRAO: 'Contou o plano todo nos 45 minutos do segundo tempo e ainda ficou bravo com a nota. Vamos nessa!',
            MAGO_BRANCO: 'Seu plano não faz sentido, mas o perigo é real. A luz de Eldoria vai deter você agora!',
            MAGO_NEGRO: 'Dois mil anos para bolar um plano com imposto sobre poção? Vamos acabar logo com isso!',
            MAGO_VERMELHO: 'Já ouvimos o bastante do seu monólogo. Lâmina, magia e determinação contra o próprio Chaos!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Sem piedade agora! Ataquem com toda a força pela paz de Eldoria!',
              MONGE: 'Energia no limite máximo! Vamos derrubar Chaos de uma vez por todas!',
              LADRAO: 'Usem todos os elixires e técnicas! Vamos encerrar essa história agora!',
              MAGO_BRANCO: 'Que todas as nossas bênçãos sustentem o grupo até a vitória!',
              MAGO_NEGRO: 'Lancem tudo que temos de magia suprema! Hoje nós salvamos Eldoria!',
              MAGO_VERMELHO: 'Sem economia de recursos agora! Vamos encerrar o ciclo de Chaos!'
            })
          )
        );
      }
      return lines;
    }

    // 7B. Mulher Misteriosa (Boss Secreto End-Game)
    if (bossId === 'boss_secret_rift') {
      const s1 = pickSpeaker(safeParty, ['LADRAO', 'MAGO_NEGRO', 'GUERREIRO', 'MONGE', 'MAGO_BRANCO', 'MAGO_VERMELHO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MAGO_BRANCO', 'MAGO_VERMELHO', 'GUERREIRO', 'MONGE', 'LADRAO', 'MAGO_NEGRO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Mulher Misteriosa',
          'Anomalia Além da Realidade',
          'Já que insistiram em cruzar a fenda até aqui, preparem os reflexos. Quando os raios da anomalia despertarem minha sobrevelocidade, vão entender por que este lugar nunca deveria existir.',
          'boss_secret_rift'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Ótimo, discurso bonito e uma submetralhadora apontada pra gente... e pelo brilho elétrico ela não é pouca coisa. Ataques diretos quase não pegam, foco em debuffs!',
            MONGE: 'Num minuto estamos enfrentando dragões de fantasia, no outro uma viajante dimensional com arma automática e raios. Vamos quebrar a guarda dela na tática!',
            LADRAO: 'Esquiva absurda, bloqueio mágico total e apenas 1000 de HP... Parece até piada interna do criador desse mundo, mas efeitos negativos ainda acertam!',
            MAGO_BRANCO: 'Feitiços comuns de dano batem numa parede invisível ao redor dela! Mas magias de estado, veneno e geada ainda atravessam a barreira!',
            MAGO_NEGRO: 'Efeitos especiais impecáveis, pena que minhas magias de explosão ricocheteiam nela! Hora de apelar para status negativos sem dó!',
            MAGO_VERMELHO: 'Entre espadas, cajados e uma metralhadora cheia de raios, a lógica já foi pro espaço. Vamos congelar ou envenenar logo essa anomalia!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Segurem firme na defesa! Se ela acelerar na base do raio, qualquer descuido derruba o grupo!',
              MONGE: 'Velocidade absurda não salva ninguém de sono, gelo ou veneno! Concentrem a pressão!',
              LADRAO: 'Aposto dez moedas que nem tem baú secreto depois dessa luta... Mas já que começou, veneno e geada nela!',
              MAGO_BRANCO: 'Mantenham curas e escudos prontos! A energia elétrica ao redor dela não é nada comum!',
              MAGO_NEGRO: 'Veneno, Geada, Sono, Silêncio... Tudo que não for dano mágico direto entra em cena agora!',
              MAGO_VERMELHO: 'Andamos corredores impossíveis só por pura teimosia mesmo, então agora vamos até o fim!'
            })
          )
        );
      }
      return lines;
    }

    // 7C. Chaos Supremo - Rei de Cornelia Possuido (Fase Final)
    if (bossId === 'boss_chaos') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MAGO_BRANCO', 'MONGE', 'LADRAO', 'MAGO_NEGRO', 'MAGO_VERMELHO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'MAGO_VERMELHO', 'LADRAO', 'MONGE', 'MAGO_BRANCO', 'GUERREIRO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Chaos Supremo - Rei Possuído',
          'Soberano Corrompido pelo Caos',
          'Miseráveis tolos! O corpo do Rei de Cornélia é meu novo receptáculo! Gaia já virou poeira e agora toda a realidade vai queimar!',
          'boss_chaos'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Majestade?! Aguente firme! Vamos arrancar esse parasita do caos do seu corpo sem hesitar!',
            MONGE: 'Usar um rei como escudo é pura covardia! Meus punhos vão purificar essa posse sombria!',
            LADRAO: 'Eu sabia que estava fácil demais! É claro que o chefe final tinha uma segunda forma possuindo o rei!',
            MAGO_BRANCO: 'Que horror! Precisamos libertar a alma do Rei de Cornélia antes que Chaos destrua o que restou de Eldoria!',
            MAGO_NEGRO: 'Possuiu o próprio rei no último segundo... Que reviravolta desesperada! Hora de encerrar isso de verdade!',
            MAGO_VERMELHO: 'Pela memória de Gaia e pela honra de Cornélia, vamos expulsar Chaos de uma vez por todas!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Lâmina em punho, coração firme! Esta é a última batalha por todo o reino!',
              MONGE: 'Tudo que aprendemos nos levou a este golpe final! Vamos salvar o Rei!',
              LADRAO: 'Sem recuar agora! Se sobrevivermos a essa, vamos exigir aumento real do Rei depois!',
              MAGO_BRANCO: 'Luz sagrada no máximo! Vamos proteger o grupo e exorcizar essa escuridão!',
              MAGO_NEGRO: 'Liberem todo poder arcano restante! O destino de Eldoria termina neste turno!',
              MAGO_VERMELHO: 'Aço, magia e coragem absoluta! Pelo fim definitivo de Chaos!'
            })
          )
        );
      }
      return lines;
    }

    // Chefe Generico / Mini-Chefe
    const g1 = pickSpeaker(safeParty, ['GUERREIRO', 'MONGE', 'LADRAO', 'MAGO_VERMELHO', 'MAGO_NEGRO', 'MAGO_BRANCO'], usedIds)!;
    usedIds.add(g1.id);
    const g2 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'MAGO_BRANCO', 'MAGO_VERMELHO', 'LADRAO', 'MONGE', 'GUERREIRO'], usedIds);

    const genericLines: CombatIntroLine[] = [
      makeBossSpeakerLine(
        'Chefe Inimigo',
        'Líder dos Inimigos',
        'Vocês cometeram um erro fatal ao pisar no meu território. Não sairão vivos deste tabuleiro!',
        'boss'
      ),
      makeHeroLine(
        g1,
        pickClassLine(g1, {
          GUERREIRO: 'Mais um monstro que fala demais antes da luta. Vamos ver se aguenta o fio da espada!',
          MONGE: 'Menos conversa e mais combate! Quero ver se aguenta um soco de verdade!',
          LADRAO: 'Todo chefe adora fazer discurso antes de ser derrotado. Hora de atacar!',
          MAGO_BRANCO: 'Mantenham a calma e fiquem perto. Vamos superar esse guardião juntos!',
          MAGO_NEGRO: 'Outro falastrão esperando virar alvo de magia. Vamos acabar com isso rápido!',
          MAGO_VERMELHO: 'Discurso clássico de chefe. Vamos responder com aço e magia!'
        })
      )
    ];

    if (g2 && g2.id !== g1.id) {
      genericLines.push(
        makeHeroLine(
          g2,
          pickClassLine(g2, {
            GUERREIRO: 'Posição de combate! Levantem os escudos e ataquem com tudo!',
            MONGE: 'Postura firme! Vamos derrubar esse gigante juntos!',
            LADRAO: 'Cerquem pelos flancos e não deixem ele respirar!',
            MAGO_BRANCO: 'Fiquem unidos! Cuidarei das curas enquanto avançamos!',
            MAGO_NEGRO: 'Posição de batalha! Mantenham o foco e liberem as magias!',
            MAGO_VERMELHO: 'Formação pronta! Vamos atacar sem dar brechas!'
          })
        )
      );
    }
    return genericLines;
  }

  // Primeira Batalha (Tutorial / Humor dos Protagonistas adaptado por classe real)
  const h0 = safeParty[0];
  const h1 = safeParty[1] || safeParty[0];
  const h2 = safeParty[2] || safeParty[0];
  const h3 = safeParty[3] || safeParty[0];

  if (isEnglish()) {
    const enTutorial: CombatIntroLine[] = [
      makeHeroLine(h0, pickClassLine(h0, EN_TUTORIAL_INTRO.leadByClass)),
    ];
    if (safeParty.length > 1) enTutorial.push(makeHeroLine(h1, EN_TUTORIAL_INTRO.freezeJoke));
    if (safeParty.length > 2) enTutorial.push(makeHeroLine(h2, EN_TUTORIAL_INTRO.turnBasedLaw));
    if (safeParty.length > 3) enTutorial.push(makeHeroLine(h3, EN_TUTORIAL_INTRO.speedQuestion));
    enTutorial.push(makeHeroLine(h0, EN_TUTORIAL_INTRO.highGroundTip));
    if (safeParty.length > 1) enTutorial.push(makeHeroLine(h1, EN_TUTORIAL_INTRO.fleeTip));
    return enTutorial;
  }

  const tutorialLines: CombatIntroLine[] = [
    makeHeroLine(
      h0,
      pickClassLine(h0, {
        GUERREIRO: 'Monstros bloquearam nosso caminho! Empunhem suas armas e preparem-se para a luta!',
        MONGE: 'Monstros bloquearam nosso caminho! Cerrem os punhos e preparem-se para o combate!',
        LADRAO: 'Monstros bloquearam nosso caminho! Saquem suas lâminas e fiquem atentos!',
        MAGO_BRANCO: 'Monstros bloquearam nosso caminho! Mantenham a calma e preparem-se para defender o grupo!',
        MAGO_NEGRO: 'Monstros bloquearam nosso caminho! Canalizem sua magia e preparem-se para a luta!',
        MAGO_VERMELHO: 'Monstros bloquearam nosso caminho! Preparem suas lâminas e feitiços para a luta!'
      })
    )
  ];

  if (safeParty.length > 1) {
    tutorialLines.push(
      makeHeroLine(
        h1,
        'Espera aí... por que todo mundo congelou? Por que a gente não corre e ataca todo mundo de uma vez?'
      )
    );
  }
  if (safeParty.length > 2) {
    tutorialLines.push(
      makeHeroLine(
        h2,
        'São as leis sagradas do combate por turnos! Você anda no grid, escolhe Atacar, Técnica ou Magia, e depois espera o monstro agir!'
      )
    );
  }
  if (safeParty.length > 3) {
    tutorialLines.push(
      makeHeroLine(
        h3,
        'Que cavalheirismo absurdo... Então quem tiver mais Velocidade (VEL) começa primeiro?'
      )
    );
  }

  tutorialLines.push(
    makeHeroLine(
      h0,
      'Exato! Olhem a ordem na barra superior. E prestem atenção: subir em Terreno Alto em plataformas elevadas reduz em 35% o dano recebido!'
    )
  );

  if (safeParty.length > 1) {
    tutorialLines.push(
      makeHeroLine(
        h1,
        'E se a coisa apertar, o comando Fugir está no menu... sem vergonha, apenas retirada tática! Vamos à vitória!'
      )
    );
  }

  return tutorialLines;
};
