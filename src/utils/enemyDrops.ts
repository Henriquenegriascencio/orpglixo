import { EquipmentItem, EnemyType, EquipmentSlot } from '../types';

export const ENEMY_EXCLUSIVE_EQUIPMENT: Record<string, EquipmentItem[]> = {
  slime: [
    {
      id: 'drop_slime_head',
      name: 'Mascara de Gosma',
      slot: 'head',
      defense: 10,
      magDef: 8,
      mBlock: 12,
      vigor: 2,
      icon: 'head',
      desc: 'Mascara elastica de geleia viva que amortece impactos e magias'
    },
    {
      id: 'drop_slime_body',
      name: 'Manto Viscoso',
      slot: 'body',
      defense: 22,
      magDef: 16,
      mBlock: 10,
      speed: -1,
      icon: 'body',
      desc: 'Tecido impregnado com resina viscosa que absorve golpes'
    }
  ],
  goblin: [
    {
      id: 'drop_goblin_wep',
      name: 'Adaga Serrilhada Goblin',
      slot: 'rHand',
      batPwr: 26,
      speed: 6,
      vigor: 3,
      evade: 5,
      icon: 'weapon',
      desc: 'Lamina curva e irregular que desfere golpes velozes'
    },
    {
      id: 'drop_goblin_shd',
      name: 'Broquel Runico de Aprendiz',
      slot: 'lHand',
      defense: 14,
      magPwr: 7,
      magDef: 14,
      mBlock: 10,
      speed: 3,
      evade: 6,
      icon: 'shield',
      desc: 'Pequeno escudo gravado com runas que potencializa feiticos de magos'
    }
  ],
  lobo: [
    {
      id: 'drop_lobo_head',
      name: 'Capuz de Lobo Feroz',
      slot: 'head',
      defense: 12,
      speed: 5,
      vigor: 4,
      icon: 'head',
      desc: 'Couro de predador que aguca os sentidos de combate'
    },
    {
      id: 'drop_lobo_body',
      name: 'Casaco da Alcateia',
      slot: 'body',
      defense: 26,
      speed: 6,
      vigor: 4,
      evade: 5,
      icon: 'body',
      desc: 'Pele grossa de fera da floresta resistente ao frio'
    }
  ],
  orc: [
    {
      id: 'drop_orc_wep',
      name: 'Cutelo Pesado Orc',
      slot: 'rHand',
      batPwr: 34,
      vigor: 7,
      stamina: 4,
      icon: 'weapon',
      desc: 'Lamina brutal forjada nas forjas de ferro dos orcs'
    },
    {
      id: 'drop_orc_shd',
      name: 'Escudo de Presas',
      slot: 'lHand',
      defense: 24,
      vigor: 4,
      stamina: 3,
      icon: 'shield',
      desc: 'Escudo reforcado com presas afiadas de bestas'
    }
  ],
  bandido: [
    {
      id: 'drop_bandido_wep',
      name: 'Adaga dos Salteadores',
      slot: 'rHand',
      batPwr: 31,
      speed: 8,
      vigor: 5,
      evade: 7,
      icon: 'weapon',
      desc: 'Lamina leve usada por bandidos das cavernas para golpes traicoeiros'
    },
    {
      id: 'drop_bandido_head',
      name: 'Capuz Sombrio de Bandido',
      slot: 'head',
      defense: 15,
      speed: 6,
      evade: 8,
      vigor: 3,
      icon: 'head',
      desc: 'Capuz de couro escuro que oculta o rosto nas emboscadas'
    }
  ],
  esqueleto: [
    {
      id: 'drop_esqueleto_head',
      name: 'Cranio Espectral',
      slot: 'head',
      defense: 16,
      magDef: 10,
      mBlock: 8,
      vigor: 3,
      icon: 'head',
      desc: 'Elmo macabro esculpido em osso antigo banhado em necromancia'
    },
    {
      id: 'drop_esqueleto_shd',
      name: 'Barreira de Costelas',
      slot: 'lHand',
      defense: 20,
      magDef: 12,
      mBlock: 10,
      icon: 'shield',
      desc: 'Escudo feito de ossos entrelacados imbuido de protecao ancestral'
    }
  ],
  fantasma: [
    {
      id: 'drop_fantasma_body',
      name: 'Manto Fantasmagorico',
      slot: 'body',
      defense: 18,
      magDef: 34,
      mBlock: 20,
      magPwr: 7,
      speed: 3,
      icon: 'body',
      desc: 'Tecido incorporeo que dissipa feiticos arcanos com facilidade'
    },
    {
      id: 'drop_fantasma_wep',
      name: 'Bastao das Sombras',
      slot: 'rHand',
      batPwr: 20,
      magPwr: 14,
      magDef: 10,
      icon: 'weapon',
      desc: 'Cajado frio como a tumba emanando sussurros espirituais'
    }
  ],
  cavaleiro_renegado: [
    {
      id: 'drop_renegado_body',
      name: 'Peitoral Negro Renegado',
      slot: 'body',
      defense: 44,
      vigor: 6,
      stamina: 5,
      magDef: 14,
      icon: 'body',
      desc: 'Armadura pesada de um cavaleiro que abandonou seu juramento'
    },
    {
      id: 'drop_renegado_shd',
      name: 'Escudo do Brasao Partido',
      slot: 'lHand',
      defense: 26,
      vigor: 4,
      mBlock: 6,
      icon: 'shield',
      desc: 'Escudo de ferro negro com o emblema antigo riscado'
    }
  ],
  golem_pedra: [
    {
      id: 'drop_golem_shd',
      name: 'Escudo Monolitico',
      slot: 'lHand',
      defense: 32,
      stamina: 8,
      vigor: 5,
      speed: -2,
      icon: 'shield',
      desc: 'Fatia densa de granito macico capaz de suportar impactos colossais'
    },
    {
      id: 'drop_golem_head',
      name: 'Casco de Pedra Viva',
      slot: 'head',
      defense: 22,
      stamina: 6,
      vigor: 4,
      icon: 'head',
      desc: 'Protecao lapidada em rocha pura da montanha'
    }
  ],
  escorpiao: [
    {
      id: 'drop_escorpiao_wep',
      name: 'Agulhao Peconhento',
      slot: 'rHand',
      batPwr: 30,
      speed: 5,
      magPwr: 4,
      icon: 'weapon',
      desc: 'Arma perfurante extraida da cauda venenosa de escorpiao'
    },
    {
      id: 'drop_escorpiao_body',
      name: 'Tunica de Quitina Arcana',
      slot: 'body',
      defense: 28,
      magDef: 24,
      magPwr: 11,
      mBlock: 8,
      evade: 4,
      icon: 'body',
      desc: 'Veste leve e resistente impregnada com energia mistica para magos'
    }
  ],
  dragao_lava: [
    {
      id: 'drop_dragao_wep',
      name: 'Garra do Dragao Igneo',
      slot: 'rHand',
      batPwr: 38,
      vigor: 6,
      magPwr: 6,
      icon: 'weapon',
      desc: 'Lamina forjada a partir da garra endurecida do dragao de lava'
    },
    {
      id: 'drop_dragao_head',
      name: 'Visor Draconico',
      slot: 'head',
      defense: 20,
      magDef: 16,
      vigor: 5,
      magPwr: 4,
      icon: 'head',
      desc: 'Elmo de escamas vermelhas que arde com calor ancestral'
    }
  ],
  elemental_fogo: [
    {
      id: 'drop_elem_fogo_body',
      name: 'Tunica da Labareda',
      slot: 'body',
      defense: 24,
      magDef: 30,
      magPwr: 10,
      speed: 3,
      icon: 'body',
      desc: 'Tecido incandescente tecido a partir de chamas elementais'
    },
    {
      id: 'drop_elem_fogo_shd',
      name: 'Broquel de Magma',
      slot: 'lHand',
      defense: 20,
      magDef: 18,
      magPwr: 5,
      mBlock: 8,
      icon: 'shield',
      desc: 'Escudo moldado em lava resfriada que dissipa magias'
    }
  ],
  salamandra: [
    {
      id: 'drop_salamandra_body',
      name: 'Manto das Cinzas Rubras',
      slot: 'body',
      defense: 28,
      magDef: 28,
      magPwr: 14,
      mBlock: 10,
      speed: 4,
      icon: 'body',
      desc: 'Manto resistente ao fogo tecido especialmente para magos de combate'
    },
    {
      id: 'drop_salamandra_head',
      name: 'Tiara de Brasas',
      slot: 'head',
      defense: 14,
      magDef: 18,
      magPwr: 8,
      mBlock: 6,
      icon: 'head',
      desc: 'Coroa de pedra aquecida que potencializa feiticos'
    }
  ],
  serpente_mar: [
    {
      id: 'drop_serpente_shd',
      name: 'Escudo de Conchas e Coral',
      slot: 'lHand',
      defense: 24,
      magDef: 22,
      mBlock: 12,
      icon: 'shield',
      desc: 'Escudo feito de corais oceanicos que desvia ataques fisicos e magicos'
    },
    {
      id: 'drop_serpente_body',
      name: 'Armadura de Escamas Azuis',
      slot: 'body',
      defense: 36,
      magDef: 24,
      mBlock: 8,
      speed: 2,
      icon: 'body',
      desc: 'Escamas cintilantes dos mares que protegem contra maremotos'
    }
  ],
  pirata_fantasma: [
    {
      id: 'drop_pirata_wep',
      name: 'Sabre do Navio Fantasma',
      slot: 'rHand',
      batPwr: 36,
      speed: 7,
      vigor: 4,
      icon: 'weapon',
      desc: 'Espada curva afiada banhada em brumas do oceano'
    },
    {
      id: 'drop_pirata_head',
      name: 'Chapeu Arcano dos Mares',
      slot: 'head',
      defense: 16,
      speed: 5,
      magPwr: 10,
      magDef: 20,
      mBlock: 12,
      icon: 'head',
      desc: 'Chapeu de conjurador banhado em nevoa espiritual para magos'
    }
  ],
  medusa: [
    {
      id: 'drop_medusa_head',
      name: 'Tiara da Gorgona',
      slot: 'head',
      defense: 16,
      magPwr: 11,
      magDef: 22,
      mBlock: 14,
      icon: 'head',
      desc: 'Ornamento de serpentes petrificadas que amplia foco arcano'
    },
    {
      id: 'drop_medusa_shd',
      name: 'Broquel Espelhado',
      slot: 'lHand',
      defense: 22,
      magDef: 24,
      mBlock: 18,
      icon: 'shield',
      desc: 'Superficie polida que reflete feiticos e encantos hostis'
    }
  ],
  harpa: [
    {
      id: 'drop_harpa_body',
      name: 'Manto de Penas Arcanas',
      slot: 'body',
      defense: 28,
      speed: 8,
      magPwr: 15,
      magDef: 28,
      mBlock: 14,
      evade: 8,
      icon: 'body',
      desc: 'Manto de plumas celestiais que acelera e fortalece magias dos ventos'
    },
    {
      id: 'drop_harpa_head',
      name: 'Diadema da Tempestade',
      slot: 'head',
      defense: 14,
      speed: 6,
      magDef: 18,
      magPwr: 6,
      icon: 'head',
      desc: 'Diadema que canaliza o sopro dos furacoes'
    }
  ],
  mago_arcano: [
    {
      id: 'drop_mago_arcano_wep',
      name: 'Cajado do Conhecimento Oculto',
      slot: 'rHand',
      batPwr: 24,
      magPwr: 16,
      magDef: 14,
      mBlock: 10,
      icon: 'weapon',
      desc: 'Madeira sagrada gravada com runas proibidas do vento'
    },
    {
      id: 'drop_mago_arcano_body',
      name: 'Toga dos Ventos Ancestrais',
      slot: 'body',
      defense: 22,
      magDef: 36,
      magPwr: 12,
      mBlock: 16,
      icon: 'body',
      desc: 'Manto cerimonial que sintoniza a mente com a magia do ar'
    }
  ],
  elemental: [
    {
      id: 'drop_elem_shd',
      name: 'Aegis Eletrica',
      slot: 'lHand',
      defense: 26,
      magDef: 26,
      mBlock: 16,
      speed: 4,
      icon: 'shield',
      desc: 'Barreira rodopiante de centelhas que repele investidas'
    },
    {
      id: 'drop_elem_head',
      name: 'Aureola do Relampago',
      slot: 'head',
      defense: 18,
      magPwr: 10,
      magDef: 20,
      speed: 5,
      icon: 'head',
      desc: 'Arco de pura energia que acelera as reacoes em batalha'
    }
  ],
  quimera: [
    {
      id: 'drop_quimera_wep',
      name: 'Lamina Trifasica da Quimera',
      slot: 'rHand',
      batPwr: 44,
      vigor: 7,
      magPwr: 7,
      speed: 3,
      icon: 'weapon',
      desc: 'Espada combinando o poder do leao da cabra e da serpente'
    },
    {
      id: 'drop_quimera_body',
      name: 'Peitoral Triplo da Quimera',
      slot: 'body',
      defense: 46,
      magDef: 26,
      vigor: 6,
      stamina: 6,
      icon: 'body',
      desc: 'Placas reforcadas forjadas a partir dos couros das tres feras'
    }
  ],
  demonio_vazio: [
    {
      id: 'drop_demonio_head',
      name: 'Mascara Abissal do Caos',
      slot: 'head',
      defense: 24,
      magDef: 30,
      magPwr: 12,
      mBlock: 18,
      icon: 'head',
      desc: 'Mascara esculpida no tecido do vazio dimensional'
    },
    {
      id: 'drop_demonio_wep',
      name: 'Foice da Singularidade',
      slot: 'rHand',
      batPwr: 48,
      magPwr: 12,
      vigor: 8,
      speed: 4,
      icon: 'weapon',
      desc: 'Lamina curva que fende a propria estrutura do espaco'
    }
  ],
  cavaleiro_apocalipse: [
    {
      id: 'drop_apocalipse_body',
      name: 'Armadura do Juizo Final',
      slot: 'body',
      defense: 54,
      magDef: 28,
      vigor: 9,
      stamina: 8,
      icon: 'body',
      desc: 'Armadura negra titanica usada pelos arautos do apocalipse'
    },
    {
      id: 'drop_apocalipse_shd',
      name: 'Pavise do Destino',
      slot: 'lHand',
      defense: 36,
      magDef: 24,
      vigor: 5,
      stamina: 6,
      mBlock: 14,
      icon: 'shield',
      desc: 'Muralha de aco forjada no calor das batalhas celestiais'
    }
  ],

  // CHEFES E MINICHEFES EXCLUSIVOS
  boss_preludio: [
    {
      id: 'drop_boss_preludio_shd',
      name: 'Escudo de Pedra Viva',
      slot: 'lHand',
      defense: 28,
      magDef: 16,
      vigor: 4,
      stamina: 4,
      mBlock: 8,
      icon: 'shield',
      desc: 'Escudo esculpido na rocha viva da caverna do preludio'
    }
  ],
  boss_desafio: [
    {
      id: 'drop_boss_desafio_body',
      name: 'Peitoral do Duelista Ancestral',
      slot: 'body',
      defense: 48,
      vigor: 8,
      speed: 6,
      magDef: 20,
      icon: 'body',
      desc: 'Armadura cerimonial dos lendarios vencedores da cidadela'
    }
  ],
  boss_terra: [
    {
      id: 'drop_boss_terra_head',
      name: 'Diadema do Soberano Lich',
      slot: 'head',
      defense: 20,
      magDef: 32,
      magPwr: 14,
      mBlock: 20,
      icon: 'head',
      desc: 'Coroa ossea pulsando com a essencia telurica ancestral'
    }
  ],
  boss_fogo: [
    {
      id: 'drop_boss_fogo_wep',
      name: 'Cimitarra das Seis Labaredas',
      slot: 'rHand',
      batPwr: 46,
      vigor: 9,
      speed: 7,
      magPwr: 8,
      icon: 'weapon',
      desc: 'Lamina serpentina em brasa empunhada pela rainha do fogo'
    }
  ],
  boss_agua: [
    {
      id: 'drop_boss_agua_shd',
      name: 'Broquel dos Abismos Oceanicos',
      slot: 'lHand',
      defense: 34,
      magDef: 28,
      mBlock: 18,
      stamina: 7,
      icon: 'shield',
      desc: 'Concha macica impermeavel aos mais violentos turbilhoes'
    }
  ],
  boss_ar: [
    {
      id: 'drop_boss_ar_body',
      name: 'Manto Draconico dos Quatro Ventos',
      slot: 'body',
      defense: 50,
      magDef: 34,
      speed: 9,
      magPwr: 10,
      vigor: 6,
      icon: 'body',
      desc: 'Vestimenta sagrada tecida com as escamas reluzentes do dragao'
    }
  ],
  boss_final: [
    {
      id: 'drop_boss_chaos_wep',
      name: 'Lamina da Entropia Final',
      slot: 'rHand',
      batPwr: 60,
      vigor: 14,
      magPwr: 14,
      defense: 12,
      magDef: 12,
      speed: 10,
      icon: 'weapon',
      desc: 'Arma lendaria capaz de rasgar o continuum do tempo e espaco'
    }
  ],
  boss_chaos: [
    {
      id: 'drop_boss_chaos_armor',
      name: 'Armadura Real do Eclipse Eterno',
      slot: 'body',
      defense: 64,
      magDef: 48,
      vigor: 14,
      magPwr: 14,
      speed: 12,
      mBlock: 24,
      icon: 'body',
      desc: 'Vestimenta real purificada apos libertar o Rei de Cornelia da posse de Chaos'
    }
  ],
  mimico_bau: [
    {
      id: 'drop_mimico_head',
      name: 'Coroa Dourada do Avaro',
      slot: 'head',
      defense: 22,
      magDef: 22,
      vigor: 6,
      magPwr: 6,
      mBlock: 12,
      icon: 'head',
      desc: 'Ornamento roubado de incontaveis aventureiros descuidados'
    }
  ],

  // MINI-CHEFES EXCLUSIVOS DE CADA CALABOUCO
  mini_boss_preludio: [
    {
      id: 'drop_mini_preludio_wep',
      name: 'Clava de Granito Solido',
      slot: 'rHand',
      batPwr: 28,
      vigor: 5,
      icon: 'weapon',
      desc: 'Clava pesada de pedra esculpida na caverna do preludio'
    },
    {
      id: 'drop_mini_preludio_shd',
      name: 'Baluarte de Pedra Ancestral',
      slot: 'lHand',
      defense: 22,
      stamina: 4,
      mBlock: 8,
      icon: 'shield',
      desc: 'Escudo monolitico que amortece impactos severos'
    }
  ],
  mini_boss_desafio: [
    {
      id: 'drop_mini_desafio_wep',
      name: 'Florete Espectral do Duelista',
      slot: 'rHand',
      batPwr: 38,
      speed: 7,
      evade: 6,
      icon: 'weapon',
      desc: 'Espada de estocada lendaria dos campeoes da cidadela'
    },
    {
      id: 'drop_mini_desafio_body',
      name: 'Veste Mistica do Desafio',
      slot: 'body',
      defense: 36,
      speed: 5,
      magDef: 26,
      magPwr: 13,
      mBlock: 12,
      icon: 'body',
      desc: 'Veste encantada da arena que eleva a potencia dos feiticos dos magos'
    }
  ],
  mini_boss_terra: [
    {
      id: 'drop_mini_terra_head',
      name: 'Casco do Golem Ancestral',
      slot: 'head',
      defense: 24,
      stamina: 6,
      vigor: 4,
      icon: 'head',
      desc: 'Elmo solido forjado na rocha pura do santuario da terra'
    },
    {
      id: 'drop_mini_terra_shd',
      name: 'Escudo Telurico Milenar',
      slot: 'lHand',
      defense: 30,
      stamina: 6,
      mBlock: 12,
      icon: 'shield',
      desc: 'Grande barreira de pedra imbuida com forca da terra'
    }
  ],
  mini_boss_fogo: [
    {
      id: 'drop_mini_fogo_wep',
      name: 'Machado de Magma Ardente',
      slot: 'rHand',
      batPwr: 42,
      vigor: 8,
      magPwr: 6,
      icon: 'weapon',
      desc: 'Machado incandescente banhado na lava do vulcao'
    },
    {
      id: 'drop_mini_fogo_body',
      name: 'Peitoral das Chamas Eternas',
      slot: 'body',
      defense: 44,
      magDef: 24,
      vigor: 6,
      icon: 'body',
      desc: 'Armadura temperada no magma que resiste ao calor extremo'
    }
  ],
  mini_boss_agua: [
    {
      id: 'drop_mini_agua_wep',
      name: 'Tridente das Profundezas',
      slot: 'rHand',
      batPwr: 40,
      magPwr: 10,
      speed: 4,
      icon: 'weapon',
      desc: 'Tridente afiado esculpido em coral oceanico sagrado'
    },
    {
      id: 'drop_mini_agua_head',
      name: 'Coroa das Mares',
      slot: 'head',
      defense: 18,
      magDef: 28,
      magPwr: 10,
      mBlock: 16,
      icon: 'head',
      desc: 'Tiara ornamentada com perolas marinhas que amplifica magia'
    }
  ],
  mini_boss_ar: [
    {
      id: 'drop_mini_ar_head',
      name: 'Diadema dos Furacoes',
      slot: 'head',
      defense: 20,
      speed: 8,
      magDef: 22,
      mBlock: 14,
      icon: 'head',
      desc: 'Adorno dos ceus que confere velocidade fulminante'
    },
    {
      id: 'drop_mini_ar_body',
      name: 'Manto das Correntes Celestes',
      slot: 'body',
      defense: 42,
      speed: 9,
      magDef: 28,
      evade: 8,
      icon: 'body',
      desc: 'Tunica leve que flutua como uma rajada de vento'
    }
  ],
  mini_boss_final: [
    {
      id: 'drop_mini_final_wep',
      name: 'Espada do Juizo Sombrio',
      slot: 'rHand',
      batPwr: 54,
      vigor: 10,
      magPwr: 10,
      speed: 6,
      icon: 'weapon',
      desc: 'Lamina nefasta empunhada pelo arauto de Chaos'
    },
    {
      id: 'drop_mini_final_body',
      name: 'Cota do Juizo Final',
      slot: 'body',
      defense: 50,
      magDef: 30,
      vigor: 8,
      stamina: 8,
      icon: 'body',
      desc: 'Armadura pesada forjada nas forjas do santuario supremo'
    }
  ]
};

export const getEquipmentSlotLabel = (slot: EquipmentSlot): string => {
  switch (slot) {
    case 'rHand': return 'Arma';
    case 'lHand': return 'Escudo';
    case 'head': return 'Elmo';
    case 'body': return 'Armadura';
    default: return 'Equipamento';
  }
};

export interface DefeatedEnemyInfo {
  id?: string;
  type?: EnemyType;
  enemyType?: EnemyType;
  name?: string;
  isBoss?: boolean;
  isMiniBoss?: boolean;
  equipmentDrops?: EquipmentItem[];
  equipment?: {
    rHand?: EquipmentItem | null;
    lHand?: EquipmentItem | null;
    head?: EquipmentItem | null;
    body?: EquipmentItem | null;
  };
  shield?: EquipmentItem | null;
  armor?: EquipmentItem | null;
  helmet?: EquipmentItem | null;
  heldItems?: { id: string; itemId?: string; name: string; count: number }[];
  weapon?: { id: string; name: string; damage: number; type?: string; effect?: string };
}

export interface RolledLoot {
  items: string[];
  equipment: EquipmentItem[];
}

export const rollCombatLoot = (enemies: DefeatedEnemyInfo[]): RolledLoot => {
  const droppedItemNames: string[] = [];
  const droppedEquipment: EquipmentItem[] = [];

  const isOnlySecretRiftBoss =
    enemies.length > 0 &&
    enemies.every(e => e.id === 'boss_secret_rift' || e.type === 'boss_secret_rift' || e.enemyType === 'boss_secret_rift');
  if (isOnlySecretRiftBoss) {
    return { items: [], equipment: [] };
  }

  let hasAnyExplicitHeldTracker = false;

  // 1. Consumiveis restantes que os inimigos nao gastaram em batalha + chance geral
  for (const enemy of enemies) {
    const isBoss = !!(enemy.isBoss || enemy.id?.startsWith('boss_') || enemy.id === 'boss');
    const isMiniBoss = !!(enemy.isMiniBoss || enemy.id?.startsWith('mini_boss_'));
    if (enemy.heldItems !== undefined) {
      hasAnyExplicitHeldTracker = true;
      for (const item of enemy.heldItems) {
        if (item.count > 0) {
          const dropChance = (isBoss || isMiniBoss) ? 1.0 : 0.65;
          for (let c = 0; c < item.count; c++) {
            if (Math.random() <= dropChance) {
              droppedItemNames.push(item.name);
            }
          }
        }
      }
    }
  }

  if (!hasAnyExplicitHeldTracker) {
    if (Math.random() < 0.70) droppedItemNames.push('Pocao');
    if (Math.random() < 0.40) droppedItemNames.push('Hi-Pocao');
    if (Math.random() < 0.30) droppedItemNames.push('Eter');
    if (Math.random() < 0.15) droppedItemNames.push('Elixir');
  } else if (droppedItemNames.length === 0 && Math.random() < 0.35) {
    // Caso todos os inimigos tenham consumido ou nao tivessem itens, pequena chance residual de Pocao
    droppedItemNames.push('Pocao');
  }

  // 2. Para cada inimigo derrotado, checar equipamentos reais usados e tabelas exclusivas
  for (const enemy of enemies) {
    const rawType = (enemy.enemyType || enemy.type || '') as string;
    const enemyId = enemy.id || '';

    // Identificar chave de loot
    let lookupKey = rawType;
    if (enemyId.startsWith('rematch_boss_')) {
      lookupKey = enemyId.replace('rematch_', '');
    } else if (enemyId.startsWith('mini_boss_')) {
      lookupKey = enemyId;
    } else if (enemyId.startsWith('boss_') || enemyId === 'boss') {
      lookupKey = enemyId;
    } else if (rawType.startsWith('mini_boss_') || rawType.startsWith('boss_')) {
      lookupKey = rawType;
    }

    const availableEquips = ENEMY_EXCLUSIVE_EQUIPMENT[lookupKey] || ENEMY_EXCLUSIVE_EQUIPMENT[rawType];

    // Determinar se e Chefe ou Mini-Chefe
    const isBoss = lookupKey.startsWith('boss_') || lookupKey === 'boss' || enemyId.startsWith('boss_') || enemyId === 'boss' || enemy.isBoss;
    const isMiniBoss = lookupKey.startsWith('mini_boss_') || enemyId.startsWith('mini_boss_') || enemy.isMiniBoss;
    const isGuardian = enemy.name?.includes('Guardiao') || enemy.name?.includes('Sentinela');

    const dropRate = (isBoss || isMiniBoss) ? 1.0 : isGuardian ? 0.50 : 0.35;

    if (availableEquips && availableEquips.length > 0 && Math.random() <= dropRate) {
      const chosenEquip = availableEquips[Math.floor(Math.random() * availableEquips.length)];
      if (!droppedEquipment.some(e => e.name === chosenEquip.name)) {
        const itemInstance: EquipmentItem = {
          ...chosenEquip,
          id: `${chosenEquip.id}_${Date.now()}_${Math.floor(Math.random() * 1000)}`
        };
        droppedEquipment.push(itemInstance);
      }
    }

    // Chance de derrubar os equipamentos que o inimigo estava realmente usando (arma, escudo, armadura)
    const activeDrops = (enemy as any).equipmentDrops as EquipmentItem[] | undefined;
    if (activeDrops && activeDrops.length > 0) {
      for (const eq of activeDrops) {
        if ((isBoss || isMiniBoss || Math.random() < 0.35) && !droppedEquipment.some(e => e.name === eq.name)) {
          droppedEquipment.push({
            ...eq,
            slot: eq.slot || 'body',
            icon: eq.icon || (eq.slot === 'rHand' ? 'weapon' : eq.slot === 'lHand' ? 'shield' : eq.slot === 'head' ? 'head' : 'body'),
            id: `${eq.id}_${Date.now()}_${Math.floor(Math.random() * 1000)}`
          });
        }
      }
    }
  }

  return {
    items: droppedItemNames,
    equipment: droppedEquipment
  };
};

export interface EnemyTacticalTraits {
  hasWeapon: boolean;
  hasItem: boolean;
  hasElementalBlock: boolean;
  blockPercent: number;
  weaponNames: string[];
  armorNames: string[];
  itemNames: string[];
  tooltipText: string;
}

export interface EnemyTraitInput extends DefeatedEnemyInfo {
  stats?: { mBlock?: number };
}

export const getEnemyTacticalTraits = (
  enemy: EnemyTraitInput,
  templateDrops?: { itemId?: string; name: string; chance: number }[]
): EnemyTacticalTraits => {
  const rawType = (enemy.enemyType || enemy.type || '') as string;
  const enemyId = enemy.id || '';

  if (enemyId === 'boss_secret_rift' || rawType === 'boss_secret_rift') {
    return {
      hasWeapon: false,
      hasItem: false,
      hasElementalBlock: true,
      blockPercent: 100,
      weaponNames: [],
      armorNames: [],
      itemNames: [],
      tooltipText: 'Esquiva 99.999 por cento - Bloqueio Magico 100 por cento - Recompensa: Nenhuma',
    };
  }

  // Armas realmente equipadas e usadas em batalha
  const weaponNamesSet = new Set<string>();
  const equippedWeaponItem = enemy.equipment?.rHand;
  if (equippedWeaponItem?.name) {
    weaponNamesSet.add(equippedWeaponItem.name);
  } else if (enemy.weapon?.name && enemy.weapon.id !== 'w_slime_hit') {
    weaponNamesSet.add(enemy.weapon.name);
  }

  // Armaduras, escudos e elmos realmente equipados em batalha
  const armorNamesSet = new Set<string>();
  const armorPieces = [
    enemy.equipment?.body || enemy.armor,
    enemy.equipment?.lHand || enemy.shield,
    enemy.equipment?.head || enemy.helmet,
  ].filter(Boolean) as EquipmentItem[];
  for (const piece of armorPieces) {
    if (piece?.name) armorNamesSet.add(piece.name);
  }

  // Itens consumiveis ativos que o inimigo realmente possui para usar em combate
  const itemNamesSet = new Set<string>();
  if (enemy.heldItems !== undefined) {
    for (const hi of enemy.heldItems) {
      if (hi.count > 0) {
        itemNamesSet.add(hi.count > 1 ? `${hi.name} x${hi.count}` : hi.name);
      }
    }
  } else if (templateDrops && templateDrops.length > 0) {
    for (const d of templateDrops) {
      if (
        d.chance >= 0.45 ||
        d.itemId === 'elixir' ||
        d.itemId === 'super_pocao' ||
        d.itemId === 'nectar_estrelas'
      ) {
        itemNamesSet.add(d.name);
      }
    }
  }

  const blockPercent = Math.max(0, Math.round(enemy.stats?.mBlock || 0));
  const hasWeapon = weaponNamesSet.size > 0;
  const hasItem = itemNamesSet.size > 0;
  const hasElementalBlock = blockPercent >= 15;

  const parts: string[] = [];
  if (hasWeapon) {
    parts.push(`Arma: ${Array.from(weaponNamesSet).join(', ')}`);
  }
  if (armorNamesSet.size > 0) {
    parts.push(`Armadura: ${Array.from(armorNamesSet).join(', ')}`);
  }
  if (hasItem) {
    parts.push(`Itens: ${Array.from(itemNamesSet).join(', ')}`);
  }
  if (hasElementalBlock) {
    parts.push(`Bloqueio Magico: ${blockPercent} por cento`);
  }

  return {
    hasWeapon,
    hasItem,
    hasElementalBlock,
    blockPercent,
    weaponNames: Array.from(weaponNamesSet),
    armorNames: Array.from(armorNamesSet),
    itemNames: Array.from(itemNamesSet),
    tooltipText: parts.join(' - ')
  };
};


