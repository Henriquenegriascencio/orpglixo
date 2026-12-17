import { CombatUnit, Hero } from '../types';

/**
 * Utilitario para adaptar dialogos, cutscenes e falas de combate dinamicamente
 * de acordo com os nomes e classes da equipe escolhida pelo jogador.
 *
 * Regras estritas:
 * - Sem acentuacao (compatibilidade com a fonte pixelada de Final Fantasy VI)
 * - Sem colchetes, porcentagem, parenteses ou aspas em textos visiveis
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
  const c = heroClass.toLowerCase();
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

  const name0 = p0?.name || 'Heroi 1';
  const class0 = p0?.heroClass || 'Guerreiro';
  const name1 = p1?.name || 'Heroi 2';
  const class1 = p1?.heroClass || 'Mago Negro';
  const name2 = p2?.name || 'Heroi 3';
  const class2 = p2?.heroClass || 'Ladrao';
  const name3 = p3?.name || 'Heroi 4';
  const class3 = p3?.heroClass || 'Mago Branco';

  // 1. Resolve Speaker Name & Title
  let speaker = speakerKey;
  const lowerSpeaker = speakerKey.toLowerCase();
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
  text = text.replace(/Caelen Guardiao/gi, name0);
  text = text.replace(/Caelen/gi, name0);
  text = text.replace(/Lyra Arcanista/gi, name1);
  text = text.replace(/Lyra/gi, name1);
  text = text.replace(/Rowan Arqueiro/gi, name2);
  text = text.replace(/Rowan/gi, name2);
  text = text.replace(/Elira Alquimista/gi, name3);
  text = text.replace(/Elira/gi, name3);

  // 3. Class specific adaptation based on who is in each slot
  const arch1 = getHeroClassArchetype(class1);
  const arch2 = getHeroClassArchetype(class2);
  const arch3 = getHeroClassArchetype(class3);

  // Slot 1 adaptations:
  if (text.includes('chapeu pontudo de maga')) {
    if (arch1 === 'GUERREIRO') {
      text = text.replace('nem desmanchou o chapeu pontudo de maga.', 'nem entortou o elmo de combate.');
    } else if (arch1 === 'MONGE') {
      text = text.replace('nem desmanchou o chapeu pontudo de maga.', 'nem desamarrou a faixa de treino.');
    } else if (arch1 === 'LADRAO') {
      text = text.replace('nem desmanchou o chapeu pontudo de maga.', 'nem rasgou o capuz de couro batido.');
    } else if (arch1 === 'MAGO_BRANCO') {
      text = text.replace('nem desmanchou o chapeu pontudo de maga.', 'nem desmanchou o capuz sagrado de linho.');
    } else if (arch1 === 'MAGO_VERMELHO') {
      text = text.replace('nem desmanchou o chapeu pontudo de maga.', 'nem amassou a pluma elegante do chapeu.');
    } else {
      text = text.replace('nem desmanchou o chapeu pontudo de maga.', 'nem desmanchou o chapeu pontudo arcano.');
    }
  }

  if (text.includes('Poder arcano dos anos noventa')) {
    if (arch1 === 'GUERREIRO') {
      text = text.replace('Poder arcano dos anos noventa', 'Treinamento de infantaria dos anos noventa');
    } else if (arch1 === 'MONGE') {
      text = text.replace('Poder arcano dos anos noventa', 'Disciplina marcial dos anos noventa');
    } else if (arch1 === 'LADRAO') {
      text = text.replace('Poder arcano dos anos noventa', 'Agilidade clandestina dos anos noventa');
    } else if (arch1 === 'MAGO_BRANCO') {
      text = text.replace('Poder arcano dos anos noventa', 'Bencao clerical dos anos noventa');
    } else if (arch1 === 'MAGO_VERMELHO') {
      text = text.replace('Poder arcano dos anos noventa', 'Esgrima arcana dos anos noventa');
    }
  }

  if (text.includes('foi fingir que colhe mato no noroeste')) {
    if (arch3 === 'GUERREIRO') {
      text = text.replace(/e a? .+? foi fingir que colhe mato no noroeste/i, `e ${name3} foi afiar a espada em pedregulho no noroeste`);
    } else if (arch3 === 'MONGE') {
      text = text.replace(/e a? .+? foi fingir que colhe mato no noroeste/i, `e ${name3} foi socar troncos de arvore no noroeste`);
    } else if (arch3 === 'LADRAO') {
      text = text.replace(/e a? .+? foi fingir que colhe mato no noroeste/i, `e ${name3} foi procurar passagens secretas no noroeste`);
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace(/e a? .+? foi fingir que colhe mato no noroeste/i, `e ${name3} foi canalizar brasas arcanas no noroeste`);
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace(/e a? .+? foi fingir que colhe mato no noroeste/i, `e ${name3} foi ensaiar floreios de esgrima no noroeste`);
    } else {
      text = text.replace(/e a? .+? foi fingir que colhe mato no noroeste/i, `e ${name3} foi colher ervas de cura no noroeste`);
    }
  }

  // Slot 2 adaptations:
  if (text.includes('vendendo flechas defeituosas')) {
    if (arch2 === 'MAGO_NEGRO') {
      text = text.replace('vendendo flechas defeituosas pra pagar o almoco', 'vendendo pergaminhos chamuscados pra pagar o almoco');
    } else if (arch2 === 'MAGO_BRANCO') {
      text = text.replace('vendendo flechas defeituosas pra pagar o almoco', 'vendendo amuletos benzidos pra pagar o almoco');
    } else if (arch2 === 'MAGO_VERMELHO') {
      text = text.replace('vendendo flechas defeituosas pra pagar o almoco', 'vendendo manuais de esgrima arcana pra pagar o almoco');
    } else if (arch2 === 'GUERREIRO') {
      text = text.replace('vendendo flechas defeituosas pra pagar o almoco', 'afiando laminas cegas pra pagar o almoco');
    } else if (arch2 === 'MONGE') {
      text = text.replace('vendendo flechas defeituosas pra pagar o almoco', 'dando aulas de soco no ar pra pagar o almoco');
    } else if (arch2 === 'LADRAO') {
      text = text.replace('vendendo flechas defeituosas pra pagar o almoco', 'vendendo gazuas tortas pra pagar o almoco');
    }
  }

  if (text.includes('drama sindical de arqueiro')) {
    if (arch2 === 'MAGO_NEGRO' || arch2 === 'MAGO_BRANCO' || arch2 === 'MAGO_VERMELHO') {
      text = text.replace('drama sindical de arqueiro', 'drama sindical de conjurador');
    } else if (arch2 === 'GUERREIRO') {
      text = text.replace('drama sindical de arqueiro', 'drama sindical de espadachim');
    } else if (arch2 === 'MONGE') {
      text = text.replace('drama sindical de arqueiro', 'drama sindical de faixa-preta');
    } else if (arch2 === 'LADRAO') {
      text = text.replace('drama sindical de arqueiro', 'drama sindical de ladino');
    }
  }

  if (text.includes('catando grama medicinal imaginaria')) {
    if (arch3 === 'GUERREIRO') {
      text = text.replace('catando grama medicinal imaginaria', 'testando peso de armadura imaginaria');
    } else if (arch3 === 'MONGE') {
      text = text.replace('catando grama medicinal imaginaria', 'treinando chutes no ar contra inimigos imaginarios');
    } else if (arch3 === 'LADRAO') {
      text = text.replace('catando grama medicinal imaginaria', 'revirando arbustos atras de tesouros imaginarios');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace('catando grama medicinal imaginaria', 'conjurando faiscas arcanas imaginarias');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace('catando grama medicinal imaginaria', 'calibrando florete e feiticos imaginarios');
    }
  }

  // Slot 3 adaptations:
  if (text.includes('precisam de um curandeiro pra nao morrerem de vergonha')) {
    if (arch3 === 'GUERREIRO') {
      text = text.replace('precisam de um curandeiro pra nao morrerem de vergonha', 'precisam de um guerreiro de armadura pesada pra nao morrerem de vergonha');
    } else if (arch3 === 'MONGE') {
      text = text.replace('precisam de um curandeiro pra nao morrerem de vergonha', 'precisam de punhos de ferro marciais pra nao morrerem de vergonha');
    } else if (arch3 === 'LADRAO') {
      text = text.replace('precisam de um curandeiro pra nao morrerem de vergonha', 'precisam de um batedor rapido pra nao morrerem de vergonha');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace('precisam de um curandeiro pra nao morrerem de vergonha', 'precisam de magias devastadoras pra nao morrerem de vergonha');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace('precisam de um curandeiro pra nao morrerem de vergonha', 'precisam de um espadachim arcano versatil pra nao morrerem de vergonha');
    }
  }

  if (text.includes('ingrediente alquimico de alta linhagem')) {
    if (arch3 === 'GUERREIRO') {
      text = text.replace('colhendo mato do cenario e jurando que e ingrediente alquimico de alta linhagem', 'empunhando pedregulho do cenario e jurando que e escudo de alta linhagem');
    } else if (arch3 === 'MONGE') {
      text = text.replace('colhendo mato do cenario e jurando que e ingrediente alquimico de alta linhagem', 'esmurrando arvores do cenario e jurando que e arte marcial de alta linhagem');
    } else if (arch3 === 'LADRAO') {
      text = text.replace('colhendo mato do cenario e jurando que e ingrediente alquimico de alta linhagem', 'fucando tocas do cenario e jurando que e cofre secreto de alta linhagem');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace('colhendo mato do cenario e jurando que e ingrediente alquimico de alta linhagem', 'sussurrando pra gravetos do cenario e jurando que e feitico de alta linhagem');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace('colhendo mato do cenario e jurando que e ingrediente alquimico de alta linhagem', 'desfilando com galhos do cenario e jurando que e esgrima de alta linhagem');
    } else {
      text = text.replace('colhendo mato do cenario e jurando que e ingrediente alquimico de alta linhagem', 'colhendo ervas do cenario e jurando que e reliquia sagrada de alta linhagem');
    }
  }

  if (text.includes('atirador de gravetos')) {
    let mockTarget = 'ladino de beco';
    if (arch2 === 'MAGO_NEGRO' || arch2 === 'MAGO_BRANCO' || arch2 === 'MAGO_VERMELHO') {
      mockTarget = 'lancador de faiscas';
    } else if (arch2 === 'GUERREIRO') {
      mockTarget = 'rebatedor de latao';
    } else if (arch2 === 'MONGE') {
      mockTarget = 'esmurrador de mosquito';
    }

    let classClaim = 'Essa oracao pixelada restaura ferimentos fatais em um segundo';
    if (arch3 === 'GUERREIRO') {
      classClaim = 'Essa couraca pixelada aguenta porrada fatal sem quebrar';
    } else if (arch3 === 'MONGE') {
      classClaim = 'Esse soco pixelado quebra armadura de monstro fatal';
    } else if (arch3 === 'LADRAO') {
      classClaim = 'Essa esquiva pixelada escapa de emboscadas fatais com estilo';
    } else if (arch3 === 'MAGO_NEGRO') {
      classClaim = 'Essa labareda pixelada incinera monstros fatais em um piscar de olhos';
    } else if (arch3 === 'MAGO_VERMELHO') {
      classClaim = 'Essa lamina encantada pixelada resolve qualquer combate fatal com graca';
    }

    text = `Fique quieto, ${mockTarget}! ${classClaim}, segundo a cartilha deste jogo!`;
  }

  // Dungeon Agua & Final lines adapted neutrally to Slot 3 class
  if (text.includes('Estou enjoada de comer rabanete de cura') || text.includes('Estou enjoado de comer rabanete de cura')) {
    if (arch3 === 'GUERREIRO') {
      text = text.replace(/Estou enjoada? de comer rabanete de cura/i, 'Estou farto de mastigar racao militar');
    } else if (arch3 === 'MONGE') {
      text = text.replace(/Estou enjoada? de comer rabanete de cura/i, 'Cansei de dieta de treino a base de raiz');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace(/Estou enjoada? de comer rabanete de cura/i, 'Cansei de comida sem graca de estalagem');
    } else if (arch3 === 'LADRAO') {
      text = text.replace(/Estou enjoada? de comer rabanete de cura/i, 'Cansei de roer biscoito duro de viagem');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace(/Estou enjoada? de comer rabanete de cura/i, 'Meu paladar refinado nao aguenta mais racao seca');
    } else {
      text = text.replace(/Estou enjoada? de comer rabanete de cura/i, 'Cansei de viver a base de rabanete de cura');
    }
  }

  if (text.includes('Tomem todas as pocoes que sobraram na mochila')) {
    if (arch3 === 'GUERREIRO') {
      text = text.replace('Tomem todas as pocoes que sobraram na mochila', 'Apertem as fivelas da armadura');
    } else if (arch3 === 'MONGE') {
      text = text.replace('Tomem todas as pocoes que sobraram na mochila', 'Estalem os dedos e fechem os punhos');
    } else if (arch3 === 'MAGO_NEGRO') {
      text = text.replace('Tomem todas as pocoes que sobraram na mochila', 'Liberem todo o poder arcano acumulado');
    } else if (arch3 === 'MAGO_VERMELHO') {
      text = text.replace('Tomem todas as pocoes que sobraram na mochila', 'Equilibrem lamina e magia sem piedade');
    } else if (arch3 === 'LADRAO') {
      text = text.replace('Tomem todas as pocoes que sobraram na mochila', 'Preparem as adagas e os reflexos');
    }
  }

  return { speaker, text };
};

export const getCompanionForestDialogue = (hero: Hero, leaderName: string = 'Heroi'): string => {
  const arch = getHeroClassArchetype(hero.heroClass);
  const heroClass = hero.heroClass || 'Heroi';

  if (hero.id?.includes('1') || arch === 'MAGO_NEGRO' || arch === 'MAGO_BRANCO') {
    return `${leaderName}! Finalmente voce pisou no ladrilho correto! Eu ja estava criando raizes esperando aqui como ${heroClass}.`;
  }

  if (arch === 'MONGE') {
    return 'Eu poderia ter dado um salto mortal por cima do riacho, mas o jogo nao tem botao de pular!';
  }
  if (arch === 'GUERREIRO') {
    return 'Eu poderia ter quebrado uma tora com a lamina pra atravessar, mas o jogo nao tem botao de pular!';
  }
  if (arch === 'LADRAO') {
    return 'Eu poderia ter saltado sorrateiramente por cima das pedras, mas o jogo nao tem botao de pular!';
  }
  if (arch === 'MAGO_VERMELHO') {
    return 'Eu poderia ter cruzado o riacho com um passo arcano elegante, mas o jogo nao tem botao de pular!';
  }

  return 'Eu poderia ter pulado esse riacho, mas o jogo nao tem botao de pulo!';
};

export const getCompanionRecruitMessage = (hero: Hero, slotIndex: number): { title: string; message: string } => {
  const name = hero.name || `Heroi ${slotIndex + 1}`;
  const cls = hero.heroClass || 'Aventureiro';

  if (slotIndex === 1) {
    return {
      title: 'COMPANHEIRO RECRUTADO',
      message: `${name} entrou na fila indiana como ${cls}! Agora voces andam grudadinhos feito uma centopeia de pixels.`
    };
  }

  if (slotIndex === 2) {
    return {
      title: 'COMPANHEIRO RECRUTADO',
      message: `${name} juntou-se a comitiva empunhando seus talentos de ${cls}! Faltando apenas mais um desavisado para completar a cota de herois.`
    };
  }

  return {
    title: 'QUARTETO COMPLETO',
    message: `${name} integrou a tropa como ${cls}! Agora que os quatro herois estao reunidos, marchem para a clareira ao norte enfrentar o inevitavel chefe de saida!`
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
  speaker: hero.name || hero.heroClass || 'Heroi',
  role: hero.heroClass || 'Aventureiro',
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
            name: 'Heroi',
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

    // Mini-boss 1: Sentinela do Preludio
    if (bossId === 'mini_boss_preludio') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MONGE', 'LADRAO', 'MAGO_VERMELHO', 'MAGO_BRANCO', 'MAGO_NEGRO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'MAGO_VERMELHO', 'MAGO_BRANCO', 'LADRAO', 'MONGE', 'GUERREIRO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Sentinela do Preludio',
          'Guardiao de Pedra Ancestral',
          'Intrusos! Nenhum mortal cruzara os saloes interiores da Caverna do Preludio! Sentirao a furia da terra!',
          'mini_boss_preludio'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Um bloco de pedra falante nao vai deter minha espada. Protejam a retaguarda!',
            MONGE: 'Pedra dura apenas testa a forca dos meus punhos. Mantenham a guarda alta!',
            LADRAO: 'Grande, pesado e lento... perfeito para flanquear sem ser atingido!',
            MAGO_BRANCO: 'Que a luz guie nossos passos contra essa sentinela ancestral. Fiquem firmes!',
            MAGO_NEGRO: 'Uma estatua animada por magia barata... vamos estourar essa rocha em pedacos!',
            MAGO_VERMELHO: 'Elegante ate para uma pilha de pedregulhos. Hora de testar lamina e magia!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Vou quebrar a carapaca rochosa com golpes pesados pela frente!',
              MONGE: 'Vou acertar as rachaduras dessa pedra no soco direto!',
              LADRAO: 'Vou buscar as brechas na armadura de pedra com ataques rapidos!',
              MAGO_BRANCO: 'Manterei todos de pe com curas enquanto derrubamos essa sentinela!',
              MAGO_NEGRO: 'Concentrem os golpes e deixem minhas magias derreterem essa rocha!',
              MAGO_VERMELHO: 'Vou combinar feiticos elementais e estocadas precisas nas fendas!'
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
          'Campeao dos Desafios',
          'Campeao Espectral dos Desafios',
          'Ha seculos guardo esta arena de combate. Apenas os dignos receberao a permissao para desafiar o trono!',
          'mini_boss_desafio'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Um espirito de combate antigo! Erga sua lamina e vamos provar nosso valor!',
            MONGE: 'Um duelo verdadeiro de disciplina e espirito! Nao vou recuar um passo!',
            LADRAO: 'Duelo honrado e otimo, mas na arena vale tudo para vencer!',
            MAGO_BRANCO: 'Almas presas ao dever merecem descanso. Nossa luz vai purificar esta arena!',
            MAGO_NEGRO: 'Fantasmas armados adoram um desafio magico. Vamos ver se aguenta o calor!',
            MAGO_VERMELHO: 'Finalmente um oponente com estilo de duelista. Que comece o embate!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Nao baixem os escudos, ele parece muito bem treinado!',
              MONGE: 'Vou acompanhar o ritmo dele no corpo a corpo sem hesitar!',
              LADRAO: 'Cuidado com os contra-ataques, vou abrir espaco pelas laterais!',
              MAGO_BRANCO: 'Fiquem atentos aos ferimentos, estou pronto para curar quem precisar!',
              MAGO_NEGRO: 'Armaduras espectrais tem pouca resistencia contra poder arcano puro!',
              MAGO_VERMELHO: 'Mistura de aco e magia e o segredo para superar esse campeao!'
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
          'Colosso Telurico Ancestral',
          'Rochas ancestrais despertam! O solo sob seus passos ira engolir seus corpos fracos!',
          'mini_boss_terra'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Esse bloco de granito acha que assusta. Preparem golpes firmes para rachar a carapaca!',
            MONGE: 'Granito solido e o melhor saco de pancadas que existe. Vamos rachar esse colosso!',
            LADRAO: 'Enorme e lento feito uma montanha. Nao vai conseguir me acertar!',
            MAGO_BRANCO: 'A terra treme diante desse colosso, mas nossa fe nao vacila!',
            MAGO_NEGRO: 'Pedra bruta nao resiste a uma tempestade de feiticos elementais!',
            MAGO_VERMELHO: 'Golpes brutos de espada mal arranham rocha pura, melhor usar magia tambem!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Vou mirar direto nas juntas de pedra do torso dele!',
              MONGE: 'Meus punhos vao atravessar esse nucleo de esmeralda no peito!',
              LADRAO: 'Estou de olho nas fendas de esmeralda do peito para um golpe critico!',
              MAGO_BRANCO: 'Segurem a linha de frente enquanto mantenho o grupo protegido!',
              MAGO_NEGRO: 'Vou mirar minhas magias exatamente no nucleo brilhante no peito dele!',
              MAGO_VERMELHO: 'Vou atingir o cristal central dele com laminas encantadas!'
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
          'Cinzas e chamas eternas! Nenhum invasor passara pelo calor ardente do Monte Gulg!',
          'mini_boss_fogo'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Esta um calor infernal aqui dentro e esse lorde de magma nao para de falar!',
            MONGE: 'Suando no meio de um vulcao e ainda tendo que ouvir discurso de monstro de lava!',
            LADRAO: 'Cuidado onde pisam! Alem do calor, esse chao de magma queima as botas!',
            MAGO_BRANCO: 'O calor da caldeira e sufocante, mas a serenidade da cura vai nos sustentar!',
            MAGO_NEGRO: 'Alguem com ego inflamado dentro de um vulcao... hora de esfriar os animos!',
            MAGO_VERMELHO: 'Ate meu manto vermelho parece discreto perto de tanta lava!'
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
              LADRAO: 'Se alguem tiver pocoes ou ataques de gelo, essa e a hora perfeita!',
              MAGO_BRANCO: 'Protejam-se das queimaduras! Vou segurar a barra de vida do time!',
              MAGO_NEGRO: 'Disparem magias de gelo! Vamos congelar essa fornalha agora mesmo!',
              MAGO_VERMELHO: 'Hora de usar Nevasca e Gelo na ponta da lamina para apagar esse magma!'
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
          'Escutem a melodia das profundezas oceanicas... Suas almas serao levadas pela mare eterna!',
          'mini_boss_agua'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Tampem os ouvidos contra esse canto hipnotico e firmem os escudos!',
            MONGE: 'Foco mental absoluto! Canto nenhum quebra a concentracao de um lutador!',
            LADRAO: 'Tampem os ouvidos para nao cair no canto hipnotico e preparem as adagas!',
            MAGO_BRANCO: 'Que a clareza da luz proteja nossas mentes contra esse canto abissal!',
            MAGO_NEGRO: 'Canto dramatico nao intimida quem domina os elementos arcanos!',
            MAGO_VERMELHO: 'Linda melodia, mas prefiro o som de aco e trovao no combate!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Aproximem-se rapido e nao deixem ela controlar o ritmo da batalha!',
              MONGE: 'Vou encurtar a distancia antes que ela cante outra nota!',
              LADRAO: 'Se alguem tiver ataque eletrico, agua salgada e o pior pesadelo dela!',
              MAGO_BRANCO: 'Se alguem ficar confuso ou ferido, eu purifico na hora!',
              MAGO_NEGRO: 'Magia de raio na agua salgada! Ela vai levar uma descarga inesquecivel!',
              MAGO_VERMELHO: 'Trovao na ponta da lamina sobre agua conduzida... receita perfeita!'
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
          'Guardiao dos Vendavais',
          'O vendaval sagrado rasga a carne dos que desafiam a Torre da Miragem! Caiam no abismo!',
          'mini_boss_ar'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Segurem firme os escudos e finquem as botas no piso de pedra! Nao vamos recuar!',
            MONGE: 'Fincando os pes no chao com equilibrio total! Ventania nenhuma vai me derrubar!',
            LADRAO: 'Ventos fortes aqui no alto! Mantenham a guarda baixa no piso e nao escorreguem!',
            MAGO_BRANCO: 'Mantenham a formacao fechada! Nao deixem a tempestade separar o grupo!',
            MAGO_NEGRO: 'Esse turbilhao tenta nos jogar da torre! Segurem firme e contra-ataquem!',
            MAGO_VERMELHO: 'Dificil manter o chapeu na cabeca com tanto vento, mas nao vamos recuar!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Cortaremos o coracao desse furacao com golpes certeiros de aco!',
              MONGE: 'Meus punhos atravessam ate a pressao do vento mais violento!',
              LADRAO: 'Suas rajadas de vento nao vao desviar minhas laminas ageis!',
              MAGO_BRANCO: 'Minha luz sagrada atravessa qualquer vendaval para curar os aliados!',
              MAGO_NEGRO: 'Rajadas de vento nao desviam minhas explosoes arcanas nem meus raios!',
              MAGO_VERMELHO: 'Vento nenhum bloqueia o avanco combinado de esgrima e magia!'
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
          'Gargula do Preludio',
          'Chefe Alado da Caverna',
          'Quem ousa perturbar o sono da Gargula do Preludio? Sentirao o peso das minhas garras de pedra!',
          'boss_preludio'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Olha so, o chefe da primeira masmorra tem asas mas prefere ficar parado esperando levar golpe de espada!',
            MONGE: 'Tem asas enormes mas resolveu descer para trocar socos no chao. Pessima escolha!',
            LADRAO: 'Uma gargula alada que fica parada num pedestal esperando ser cercada. Classico!',
            MAGO_BRANCO: 'Que estatua ameacadora! Mesmo assim, ela nao vai impedir nossa passagem!',
            MAGO_NEGRO: 'Uma gargula com asas de pedra que nunca voa... alvo facil para um bom feitico!',
            MAGO_VERMELHO: 'Asas imponentes para quem prefere ficar parada no chao esperando o duelo!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Vamos derrubar essa estatua de pedra e abrir a ponte de Cornelia. Firmem as laminas!',
              MONGE: 'Vamos quebrar essa estatua de pedra no soco para abrir a ponte de Cornelia!',
              LADRAO: 'Vamos desmontar essa estatua rapido para liberar a passagem de Cornelia!',
              MAGO_BRANCO: 'Fiquem unidos e mantenham o HP alto. Vamos abrir o caminho de Cornelia!',
              MAGO_NEGRO: 'Vamos torrar essa estatua de pedra com magia para abrir a ponte de Cornelia!',
              MAGO_VERMELHO: 'Aco e magia nela! Vamos liberar a ponte de Cornelia agora mesmo!'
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
          'Guardiao dos Campeoes',
          'Voces buscam a prova dos campeoes? Minha armadura de aco antigo jamais foi arranhada por aventureiros amadores!',
          'boss_desafio'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Uma armadura tao pesada e ele ainda tenta falar em tom dramatico. Sera que da pra devolver se estiver enferrujada?',
            MONGE: 'Tanto metal assim nao protege contra o impacto de um golpe marcial bem encaixado!',
            LADRAO: 'Aposto que faz barulho de panela velha a cada passo que da nessa armadura!',
            MAGO_BRANCO: 'Sua armadura sombria nao esconde o peso de seculos esperando nessa cidadela!',
            MAGO_NEGRO: 'Aco antigo conduz muito bem fogo e relampago... vamos testar essa armadura!',
            MAGO_VERMELHO: 'Elegancia sombria de respeito, mas minha esgrima arcana atravessa qualquer placa!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Preparem os golpes mais pesados! Vamos amassar essa armadura em pedacos!',
              MONGE: 'Preparem a postura! Vamos rachar essa lata velha em pedacos!',
              LADRAO: 'Preparem suas melhores tecnicas! Vamos encontrar cada brecha dessa armadura!',
              MAGO_BRANCO: 'Fiquem firmes na vanguarda! Minha luz vai sustentar todos voces nessa prova!',
              MAGO_NEGRO: 'Preparem seus melhores feiticos! Vamos derreter essa lata velha!',
              MAGO_VERMELHO: 'Vamos combinar aco e feiticos ate essa armadura ceder!'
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
          'Tolos mortais... O poder do Cristal da Terra pertence a mim! Suas almas serao sepultadas no barro eterno!',
          'boss_terra'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Um esqueleto de manto achando que assusta guerreiros de verdade. Vamos quebrar esses ossos!',
            MONGE: 'Ossos antigos quebram bem facil com um soco certeiro. Quem precisa de discurso?!',
            LADRAO: 'Um esqueleto falando grosso dentro de uma caverna de barro. Zero sutileza!',
            MAGO_BRANCO: 'Morte e necromancia profanam o Cristal da Terra! Nossa luz sagrada vai purificar voce!',
            MAGO_NEGRO: 'Um esqueleto de manto com discurso de fim do mundo. Que falta faz um pouco de vitamina D!',
            MAGO_VERMELHO: 'Manto pomposo para quem e so osso e poeira. Vamos resolver isso com estilo!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Foco total! Ataques firmes e fogo vao transformar essa ossada em cinzas!',
              MONGE: 'Vou reduzir esse esqueleto a poeira de osso no primeiro contato!',
              LADRAO: 'Cuidado com as magias negras dele! Vamos flanquear rapido!',
              MAGO_BRANCO: 'Mortos-vivos sofrem com fogo e luz sagrada! Vamos purificar esse altar!',
              MAGO_NEGRO: 'Fogo arcano puro nele! Mortos-vivos viram cinza muito rapido!',
              MAGO_VERMELHO: 'Lamina encantada com fogo e curas prontas. O Cristal da Terra sera nosso!'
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
          'Sentem o calor do magma ardente? Minhas seis laminas vao transformar seus corpos em cinzas incandescentes!',
          'boss_fogo'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Seis espadas de uma vez... ate eu admito que seria um inferno coordenar tantos golpes!',
            MONGE: 'Seis bracos segurando espadas? Quero ver ela bloquear seis direcoes quando eu chegar perto!',
            LADRAO: 'Seis espadas e seis bracos... deve ser um pesadelo na hora de comprar luvas na loja!',
            MAGO_BRANCO: 'Tanta furia flamejante nao vai abalar nossa determinacao. Protejam-se!',
            MAGO_NEGRO: 'Seis espadas nao servem de nada se voce congelar antes de conseguir balancar uma!',
            MAGO_VERMELHO: 'Seis espadas e uma pose dramatica... confesso que a esgrima dela impressiona!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Mantenham os escudos erguidos contra os cortes e usem gelo se puderem!',
              MONGE: 'Esfriem ela com gelo e deixem o resto com meus punhos. Ela nao passa daqui!',
              LADRAO: 'Desviem das laminas e aproveitem cada abertura para contra-atacar com gelo!',
              MAGO_BRANCO: 'Cuidarei dos cortes e queimaduras! Usem gelo para conter as chamas dela!',
              MAGO_NEGRO: 'Magias de gelo e nevasca nela! Vamos apagar esse fogo todo agora!',
              MAGO_VERMELHO: 'Hora de misturar lamina e feiticos de gelo para derrotar a senhora do magma!'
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
          'O oceano profundo e a minha morada! Ninguem escapa dos meus tentaculos vorazes nas profundezas das aguas!',
          'boss_agua'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Um polvo gigante achando que manda no mar. Vou fatiar esses tentaculos um por um!',
            MONGE: 'Oito tentaculos enormes? So significa oito alvos maiores para meus golpes!',
            LADRAO: 'Um polvo gigante que acha que manda no mar. Ja estou imaginando o tamanho do banquete!',
            MAGO_BRANCO: 'Que criatura colossal das profundezas! Fiquem atentos aos golpes de mare!',
            MAGO_NEGRO: 'Um monstro marinho inteiro submerso em agua condutora... ele mesmo escolheu a derrota!',
            MAGO_VERMELHO: 'Tentaculos furiosos no meio da agua... hora de dar um show eletrico!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Cuidado com os tentaculos pesados! Fiquem perto e ataquem em conjunto!',
              MONGE: 'Vou partir esses tentaculos no meio antes que nos agarrem!',
              LADRAO: 'Acertem os pontos vitais e usem eletricidade se tiverem alguma magia pronta!',
              MAGO_BRANCO: 'Segurem as ondas de ataque! Estarei pronto para restaurar o grupo inteiro!',
              MAGO_NEGRO: 'Raios eletricos nele! A agua conduz eletricidade e esse polvo vai fritar!',
              MAGO_VERMELHO: 'Trovao e aco no meio da agua salgada. Vamos encerrar isso rapido!'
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
          'Tiamat - O Dragao das Tempestades',
          'Draco-Imperatriz dos Ventos',
          'Eu governo os ventos e tempestades do infinito! Vermes rastejantes jamais alcancarao as alturas celestes!',
          'boss_ar'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Voce fica parada no topo da torre esperando desafiantes em vez de voar. Pura pose de chefe!',
            MONGE: 'Um dragao inteiro esperando em pe no pedestal. Otimo, assim meus punhos alcancam!',
            LADRAO: 'Voce fica parada no topo da torre esperando desafiantes em vez de usar as asas. Pura pose!',
            MAGO_BRANCO: 'Mesmo diante da imperatriz dos ventos, nao vamos nos curvar ao medo!',
            MAGO_NEGRO: 'Tanta arrogancia draconica num pedestal... vamos testar suas escamas contra magia pura!',
            MAGO_VERMELHO: 'Cinco cabecas falando ao mesmo tempo e ainda sim parada no topo da torre!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Nossas laminas vao cortar essas asas celestes! Formacao de combate!',
              MONGE: 'Vou quebrar a defesa dessas escamas no impacto direto! Avancar!',
              LADRAO: 'Ataques perfurantes e velocidade maxima vao derrubar esse dragao!',
              MAGO_BRANCO: 'Cuidado com os sopros elementais! Manterei a cura constante para todos!',
              MAGO_NEGRO: 'Gelo e magias arcanas vao atravessar essas escamas celestes! Para a batalha!',
              MAGO_VERMELHO: 'Gelo, veneno e aco afiado contra Tiamat! Vamos conquistar o ultimo cristal!'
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
          'Reencarnacao Telurica do Caos',
          'A terra rachada jamais esquece seus mortos! O poder do Caos me ergueu novamente para deter voces!',
          'boss_terra'
        ),
        makeHeroLine(s1, 'De novo esse esqueleto de barro?! Se caiu uma vez com fogo e aco, vai cair ainda mais rapido agora!')
      ];
    }

    if (bossId === 'rematch_boss_fogo') {
      const s1 = pickSpeaker(safeParty, ['LADRAO', 'MAGO_NEGRO', 'MAGO_VERMELHO', 'GUERREIRO', 'MONGE', 'MAGO_BRANCO'], usedIds)!;
      return [
        makeBossSpeakerLine(
          'Marilith - Eco do Fogo',
          'Chama Ressurgida do Vazio',
          'Minhas seis laminas renasceram nas brasas eternas de Chaos! Desta vez nao sobrara sequer poeira de voces!',
          'boss_fogo'
        ),
        makeHeroLine(s1, 'Revanche em dobro das seis espadas! Preparem gelo e guardas altas para apagar essa fogueira de vez!')
      ];
    }

    if (bossId === 'rematch_boss_agua') {
      const s1 = pickSpeaker(safeParty, ['MAGO_NEGRO', 'GUERREIRO', 'LADRAO', 'MONGE', 'MAGO_BRANCO', 'MAGO_VERMELHO'], usedIds)!;
      return [
        makeBossSpeakerLine(
          'Kraken - Eco da Agua',
          'Mare Corrompida do Caos',
          'As aguas abissais invadem o santuario final! Meus tentaculos esmagarao sua ousadia antes que alcancem Chaos!',
          'boss_agua'
        ),
        makeHeroLine(s1, 'Um polvo gigante achando que uma revanche muda o resultado! Hora de fritar esses tentaculos com trovao!')
      ];
    }

    if (bossId === 'rematch_boss_ar') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MAGO_VERMELHO', 'LADRAO', 'MONGE', 'MAGO_NEGRO', 'MAGO_BRANCO'], usedIds)!;
      return [
        makeBossSpeakerLine(
          'Tiamat - Eco do Ar',
          'Tempestade Eterna do Caos',
          'Os ventos do vazio ecoam minha furia draconica! Jamais passarao pelas tres cabecas da tempestade!',
          'boss_ar'
        ),
        makeHeroLine(s1, 'Quatro chefes ressuscitados em fila antes do chefe final... tipico de masmorra final! Avancar com tudo!')
      ];
    }

    // 7A. Chaos - Primeira Forma
    if (bossId === 'boss_final' || bossId === 'boss') {
      const s1 = pickSpeaker(safeParty, ['GUERREIRO', 'MONGE', 'MAGO_VERMELHO', 'LADRAO', 'MAGO_NEGRO', 'MAGO_BRANCO'], usedIds)!;
      usedIds.add(s1.id);
      const s2 = pickSpeaker(safeParty, ['MAGO_BRANCO', 'MAGO_NEGRO', 'MAGO_VERMELHO', 'LADRAO', 'MONGE', 'GUERREIRO'], usedIds);

      const lines: CombatIntroLine[] = [
        makeBossSpeakerLine(
          'Chaos - O Deus da Destruicao',
          'Lorde do Ciclo Temporal',
          'Chega de criticas ao meu plano mestre! Voces vao pagar por terem bocejado no meio do meu discurso final!',
          'boss_final'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Menos discurso mirabolante e mais combate, Chaos! Minha espada vai encerrar seu ciclo temporal!',
            MONGE: 'Seus planos complicados nao impressionaram ninguem. Prepare-se para enfrentar nossos punhos!',
            LADRAO: 'Contou o plano todo nos 45 minutos do segundo tempo e ainda ficou bravo com a nota. Vamos nessa!',
            MAGO_BRANCO: 'Seu plano nao faz sentido, mas o perigo e real. A luz de Eldoria vai deter voce agora!',
            MAGO_NEGRO: 'Dois mil anos para bolar um plano com imposto sobre pocao? Vamos acabar logo com isso!',
            MAGO_VERMELHO: 'Ja ouvimos o bastante do seu monologo. Lamina, magia e determinacao contra o proprio Chaos!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Sem piedade agora! Ataquem com toda a forca pela paz de Eldoria!',
              MONGE: 'Energia no limite maximo! Vamos derrubar Chaos de uma vez por todas!',
              LADRAO: 'Usem todos os elixires e tecnicas! Vamos encerrar essa historia agora!',
              MAGO_BRANCO: 'Que todas as nossas bencaos sustentem o grupo ate a vitoria!',
              MAGO_NEGRO: 'Lancem tudo que temos de magia suprema! Hoje nos salvamos Eldoria!',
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
          'Anomalia Alem da Realidade',
          'Ja que insistiram em cruzar a fenda ate aqui, preparem os reflexos. Quando os raios da anomalia despertarem minha sobrevelocidade, vao entender por que este lugar nunca deveria existir.',
          'boss_secret_rift'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Otimo, discurso bonito e uma submetralhadora apontada pra gente... e pelo brilho eletrico ela nao e pouca coisa. Ataques diretos quase nao pegam, foco em debuffs!',
            MONGE: 'Num minuto estamos enfrentando dragoes de fantasia, no outro uma viajante dimensional com arma automatica e raios. Vamos quebrar a guarda dela na tatica!',
            LADRAO: 'Esquiva absurda, bloqueio magico total e apenas 1000 de HP... Parece ate piada interna do criador desse mundo, mas efeitos negativos ainda acertam!',
            MAGO_BRANCO: 'Feiticos comuns de dano batem numa parede invisivel ao redor dela! Mas magias de estado, veneno e geada ainda atravessam a barreira!',
            MAGO_NEGRO: 'Efeitos especiais impecaveis, pena que minhas magias de explosao ricocheteiam nela! Hora de apelar para status negativos sem do!',
            MAGO_VERMELHO: 'Entre espadas, cajados e uma metralhadora cheia de raios, a logica ja foi pro espaco. Vamos congelar ou envenenar logo essa anomalia!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Segurem firme na defesa! Se ela acelerar na base do raio, qualquer descuido derruba o grupo!',
              MONGE: 'Velocidade absurda nao salva ninguem de sono, gelo ou veneno! Concentrem a pressao!',
              LADRAO: 'Aposto dez moedas que nem tem bau secreto depois dessa luta... Mas ja que comecou, veneno e geada nela!',
              MAGO_BRANCO: 'Mantenham curas e escudos prontos! A energia eletrica ao redor dela nao e nada comum!',
              MAGO_NEGRO: 'Veneno, Geada, Sono, Silencio... Tudo que nao for dano magico direto entra em cena agora!',
              MAGO_VERMELHO: 'Andamos corredores impossiveis so por pura teimosia mesmo, entao agora vamos ate o fim!'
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
          'Chaos Supremo - Rei Possuido',
          'Soberano Corrompido pelo Caos',
          'Miseraveis tolos! O corpo do Rei de Cornelia e meu novo receptaculo! Gaia ja virou poeira e agora toda a realidade vai queimar!',
          'boss_chaos'
        ),
        makeHeroLine(
          s1,
          pickClassLine(s1, {
            GUERREIRO: 'Majestade?! Aguente firme! Vamos arrancar esse parasita do caos do seu corpo sem hesitar!',
            MONGE: 'Usar um rei como escudo e pura covardia! Meus punhos vao purificar essa posse sombria!',
            LADRAO: 'Eu sabia que estava facil demais! E claro que o chefe final tinha uma segunda forma possuindo o rei!',
            MAGO_BRANCO: 'Que horror! Precisamos libertar a alma do Rei de Cornelia antes que Chaos destrua o que restou de Eldoria!',
            MAGO_NEGRO: 'Possuiu o proprio rei no ultimo segundo... Que reviravolta desesperada! Hora de encerrar isso de verdade!',
            MAGO_VERMELHO: 'Pela memoria de Gaia e pela honra de Cornelia, vamos expulsar Chaos de uma vez por todas!'
          })
        )
      ];

      if (s2 && s2.id !== s1.id) {
        lines.push(
          makeHeroLine(
            s2,
            pickClassLine(s2, {
              GUERREIRO: 'Lamina em punho, coracao firme! Esta e a ultima batalha por todo o reino!',
              MONGE: 'Tudo que aprendemos nos levou a este golpe final! Vamos salvar o Rei!',
              LADRAO: 'Sem recuar agora! Se sobrevivermos a essa, vamos exigir aumento real do Rei depois!',
              MAGO_BRANCO: 'Luz sagrada no maximo! Vamos proteger o grupo e exorcizar essa escuridao!',
              MAGO_NEGRO: 'Liberem todo poder arcano restante! O destino de Eldoria termina neste turno!',
              MAGO_VERMELHO: 'Aco, magia e coragem absoluta! Pelo fim definitivo de Chaos!'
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
        'Lider dos Inimigos',
        'Voces cometeram um erro fatal ao pisar no meu territorio. Nao sairao vivos deste tabuleiro!',
        'boss'
      ),
      makeHeroLine(
        g1,
        pickClassLine(g1, {
          GUERREIRO: 'Mais um monstro que fala demais antes da luta. Vamos ver se aguenta o fio da espada!',
          MONGE: 'Menos conversa e mais combate! Quero ver se aguenta um soco de verdade!',
          LADRAO: 'Todo chefe adora fazer discurso antes de ser derrotado. Hora de atacar!',
          MAGO_BRANCO: 'Mantenham a calma e fiquem perto. Vamos superar esse guardiao juntos!',
          MAGO_NEGRO: 'Outro falastrao esperando virar alvo de magia. Vamos acabar com isso rapido!',
          MAGO_VERMELHO: 'Discurso classico de chefe. Vamos responder com aco e magia!'
        })
      )
    ];

    if (g2 && g2.id !== g1.id) {
      genericLines.push(
        makeHeroLine(
          g2,
          pickClassLine(g2, {
            GUERREIRO: 'Posicao de combate! Levantem os escudos e ataquem com tudo!',
            MONGE: 'Postura firme! Vamos derrubar esse gigante juntos!',
            LADRAO: 'Cerquem pelos flancos e nao deixem ele respirar!',
            MAGO_BRANCO: 'Fiquem unidos! Cuidarei das curas enquanto avancamos!',
            MAGO_NEGRO: 'Posicao de batalha! Mantenham o foco e liberem as magias!',
            MAGO_VERMELHO: 'Formacao pronta! Vamos atacar sem dar brechas!'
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

  const tutorialLines: CombatIntroLine[] = [
    makeHeroLine(
      h0,
      pickClassLine(h0, {
        GUERREIRO: 'Monstros bloquearam nosso caminho! Empunhem suas armas e preparem-se para a luta!',
        MONGE: 'Monstros bloquearam nosso caminho! Cerrem os punhos e preparem-se para o combate!',
        LADRAO: 'Monstros bloquearam nosso caminho! Saquem suas laminas e fiquem atentos!',
        MAGO_BRANCO: 'Monstros bloquearam nosso caminho! Mantenham a calma e preparem-se para defender o grupo!',
        MAGO_NEGRO: 'Monstros bloquearam nosso caminho! Canalizem sua magia e preparem-se para a luta!',
        MAGO_VERMELHO: 'Monstros bloquearam nosso caminho! Preparem suas laminas e feiticos para a luta!'
      })
    )
  ];

  if (safeParty.length > 1) {
    tutorialLines.push(
      makeHeroLine(
        h1,
        'Espera ai... por que todo mundo congelou? Por que a gente nao corre e ataca todo mundo de uma vez?'
      )
    );
  }
  if (safeParty.length > 2) {
    tutorialLines.push(
      makeHeroLine(
        h2,
        'Sao as leis sagradas do combate por turnos! Voce anda no grid, escolhe Atacar, Tecnica ou Magia, e depois espera o monstro agir!'
      )
    );
  }
  if (safeParty.length > 3) {
    tutorialLines.push(
      makeHeroLine(
        h3,
        'Que cavalheirismo absurdo... Entao quem tiver mais Velocidade VEL comeca primeiro?'
      )
    );
  }

  tutorialLines.push(
    makeHeroLine(
      h0,
      'Exato! Olhem a ordem na barra superior. E prestem atencao: subir em Terreno Alto em plataformas elevadas reduz em 35 de dano recebido!'
    )
  );

  if (safeParty.length > 1) {
    tutorialLines.push(
      makeHeroLine(
        h1,
        'E se a coisa apertar, o comando Fugir esta no menu... sem vergonha, apenas retirada tatica! Vamos a vitoria!'
      )
    );
  }

  return tutorialLines;
};
