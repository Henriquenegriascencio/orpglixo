import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import {
  PersonaBattleUnit,
  PersonaSkill,
  BattlePhase,
  PersonaElement,
  AttackResult,
} from '../utils/personaBattleTypes';
import {
  convertHeroToPersonaUnit,
  createPersonaEnemyUnit,
  calculatePersonaDamage,
  canTriggerAllOutAttack,
  PERSONA_SKILLS_CATALOG,
} from '../utils/personaBattleEngine';
import {
  createPolygonalHero,
  createPolygonalEnemy,
  updateCharacterAnimation,
  AnimatedCharacter,
} from '../utils/threeCharacterBuilder';
import { Hero, Item } from '../types';
import { soundFX } from '../utils/audio';
import { formatHeroClassLabel } from '../utils/textFormat';

const formatPersonaElement = (el: PersonaElement | string): string => (el === 'Fisico' ? 'Físico' : el);

interface Persona3DBattleProps {
  party: Hero[];
  enemyTypes?: string[];
  isBoss?: boolean;
  inventoryItems?: Item[];
  onVictory: (expGained: number, goldGained: number) => void;
  onDefeat: () => void;
  onEscape: () => void;
}

export const Persona3DBattle: React.FC<Persona3DBattleProps> = ({
  party,
  enemyTypes = ['goblin', 'wolf'],
  isBoss = false,
  inventoryItems = [],
  onVictory,
  onDefeat,
  onEscape,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize Units
  const [playerUnits, setPlayerUnits] = useState<PersonaBattleUnit[]>(() =>
    party.map(h => convertHeroToPersonaUnit(h))
  );

  const [enemyUnits, setEnemyUnits] = useState<PersonaBattleUnit[]>(() =>
    enemyTypes.map((type, idx) => createPersonaEnemyUnit(type, `enemy_${idx}`))
  );

  // Turn management
  const [activeUnitId, setActiveUnitId] = useState<string>('');
  const [phase, setPhase] = useState<BattlePhase>('INTRO');
  const [selectedTargetIndex, setSelectedTargetIndex] = useState<number>(0);
  const [selectedSkill, setSelectedSkill] = useState<PersonaSkill | null>(null);
  const [oneMoreActive, setOneMoreActive] = useState<boolean>(false);
  const [allOutPrompt, setAllOutPrompt] = useState<boolean>(false);
  const [allOutCinematic, setAllOutCinematic] = useState<boolean>(false);
  const [actionLog, setActionLog] = useState<string>('A batalha começou!');
  const [turnCount, setTurnCount] = useState<number>(1);

  // Discovered enemy affinities (for Persona 5 weakness reveal mechanic)
  const [discoveredAffinities, setDiscoveredAffinities] = useState<Record<string, Set<PersonaElement>>>({});

  // 3D Scene Refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const characters3DRef = useRef<Map<string, AnimatedCharacter>>(new Map());
  const cameraTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 1.5, 0));
  const cameraPosTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 5, 12));

  // Determine current active unit
  const activeUnit = useMemo(() => {
    const pUnit = playerUnits.find(u => u.id === activeUnitId);
    if (pUnit) return pUnit;
    return enemyUnits.find(u => u.id === activeUnitId) || playerUnits[0];
  }, [playerUnits, enemyUnits, activeUnitId]);

  // Turn Order (Sorted by speed)
  const turnOrder = useMemo(() => {
    const all = [...playerUnits, ...enemyUnits].filter(u => !u.isDefeated && u.hp > 0);
    return all.sort((a, b) => b.spd - a.spd);
  }, [playerUnits, enemyUnits]);

  // Battle Rewards
  const totalExpReward = useMemo(() => {
    return enemyUnits.length * 65 + (isBoss ? 300 : 0);
  }, [enemyUnits, isBoss]);

  const totalGoldReward = useMemo(() => {
    return enemyUnits.length * 50 + (isBoss ? 250 : 0);
  }, [enemyUnits, isBoss]);

  // ================= 3D SCENE INITIALIZATION =================
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050512);
    scene.fog = new THREE.FogExp2(0x050512, 0.028);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(-2, 4.5, 9.5);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x384260, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff1dc, 2.0);
    dirLight.position.set(6, 12, 8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const redRimLight = new THREE.PointLight(0xdc2626, 3.5, 25);
    redRimLight.position.set(-6, 4, -4);
    scene.add(redRimLight);

    const blueRimLight = new THREE.PointLight(0x0284c7, 3.5, 25);
    blueRimLight.position.set(6, 4, -4);
    scene.add(blueRimLight);

    // 3D Battle Arena Floor (Octagonal Low-Poly Platform)
    const arenaGeo = new THREE.CylinderGeometry(14, 15, 0.8, 12);
    const arenaMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.6,
      metalness: 0.3,
      flatShading: true,
    });
    const arena = new THREE.Mesh(arenaGeo, arenaMat);
    arena.position.y = -0.4;
    arena.receiveShadow = true;
    scene.add(arena);

    // Glowing Arena Border Ring
    const ringGeo = new THREE.TorusGeometry(13.8, 0.18, 6, 24);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.05;
    scene.add(ring);

    // Outer Floating Monoliths / Debris
    const monolithGeo = new THREE.BoxGeometry(0.8, 4.5, 0.8);
    const monolithMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8, flatShading: true });
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const x = Math.cos(angle) * 16;
      const z = Math.sin(angle) * 16;
      const mono = new THREE.Mesh(monolithGeo, monolithMat);
      mono.position.set(x, 1.5 + (i % 2) * 0.8, z);
      mono.rotation.y = angle;
      mono.rotation.z = (Math.random() - 0.5) * 0.2;
      scene.add(mono);
    }

    // Populate 3D Characters
    const charMap = new Map<string, AnimatedCharacter>();

    // Heroes on the Left side (-X)
    playerUnits.forEach((hero, idx) => {
      const char = createPolygonalHero(hero.heroClass || 'Guerreiro', hero.name);
      const posX = -3.8 - idx * 0.8;
      const posZ = (idx - 1.5) * 1.8;
      char.root.position.set(posX, 0, posZ);
      char.root.rotation.y = Math.PI * 0.35; // Looking toward enemies
      scene.add(char.root);
      charMap.set(hero.id, char);
    });

    // Enemies on the Right side (+X)
    enemyUnits.forEach((enemy, idx) => {
      const char = enemy.heroClass
        ? createPolygonalHero(enemy.heroClass, enemy.name)
        : (enemy.enemyType === 'boss_secret_rift' || enemy.id === 'boss_secret_rift')
        ? createPolygonalHero('Lifye Despertada', enemy.name)
        : createPolygonalEnemy(enemy.enemyType || 'shadow', enemy.name);
      const posX = 3.8 + idx * 0.8;
      const posZ = (idx - (enemyUnits.length - 1) / 2) * 2.2;
      char.root.position.set(posX, 0, posZ);
      char.root.rotation.y = -Math.PI * 0.35; // Looking toward heroes
      scene.add(char.root);
      charMap.set(enemy.id, char);
    });

    characters3DRef.current = charMap;

    // Animation Loop
    let lastTime = performance.now();
    let animId: number;

    const animate = (time: number) => {
      animId = requestAnimationFrame(animate);
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      // Update Character Skeletal Animations
      charMap.forEach(char => {
        updateCharacterAnimation(char, delta);
      });

      // Smooth Camera Interpolation
      if (cameraRef.current) {
        cameraRef.current.position.lerp(cameraPosTargetRef.current, delta * 3.5);
        cameraTargetRef.current.lerp(
          new THREE.Vector3(
            cameraPosTargetRef.current.x > 0 ? 3 : -2,
            1.2,
            0
          ),
          delta * 3.5
        );
        cameraRef.current.lookAt(cameraTargetRef.current);
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // Initial Turn Start
    setTimeout(() => {
      startNextTurn(playerUnits, enemyUnits);
    }, 800);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync Down States with 3D Character Poses
  useEffect(() => {
    playerUnits.forEach(u => {
      const char = characters3DRef.current.get(u.id);
      if (char) {
        if (u.isDefeated) {
          char.animType = 'down';
        } else if (u.isDown) {
          char.animType = 'down';
        } else if (char.animType === 'down') {
          char.animType = 'idle';
        }
      }
    });

    enemyUnits.forEach(u => {
      const char = characters3DRef.current.get(u.id);
      if (char) {
        if (u.isDefeated) {
          char.root.visible = false;
        } else if (u.isDown) {
          char.animType = 'down';
        } else if (char.animType === 'down') {
          char.animType = 'idle';
        }
      }
    });
  }, [playerUnits, enemyUnits]);

  // ================= TURN LOGIC & FLOW =================
  const startNextTurn = (currentPlayers: PersonaBattleUnit[], currentEnemies: PersonaBattleUnit[]) => {
    // Check Victory
    const aliveEnemies = currentEnemies.filter(e => !e.isDefeated && e.hp > 0);
    if (aliveEnemies.length === 0) {
      soundFX.playFanfare();
      setPhase('VICTORY');
      setActionLog('VITÓRIA TOTAL! Todos os oponentes foram aniquilados!');
      characters3DRef.current.forEach(c => {
        if (!c.isEnemy) c.animType = 'victory';
      });
      return;
    }

    // Check Defeat
    const alivePlayers = currentPlayers.filter(p => !p.isDefeated && p.hp > 0);
    if (alivePlayers.length === 0) {
      soundFX.playCancel();
      setPhase('DEFEAT');
      setActionLog('O grupo sucumbiu em combate...');
      return;
    }

    // Get Active Queue
    const activePool = [...currentPlayers, ...currentEnemies].filter(u => !u.isDefeated && u.hp > 0);
    const sorted = [...activePool].sort((a, b) => b.spd - a.spd);
    const nextUnit = sorted[0];

    setActiveUnitId(nextUnit.id);
    setOneMoreActive(false);

    // Reset Guard state at start of unit's own turn
    if (nextUnit.guarding) {
      if (nextUnit.isPlayer) {
        setPlayerUnits(prev => prev.map(p => p.id === nextUnit.id ? { ...p, guarding: false } : p));
      } else {
        setEnemyUnits(prev => prev.map(e => e.id === nextUnit.id ? { ...e, guarding: false } : e));
      }
    }

    // Stand up from Down state if beginning turn
    if (nextUnit.isDown) {
      if (nextUnit.isPlayer) {
        setPlayerUnits(prev => prev.map(p => p.id === nextUnit.id ? { ...p, isDown: false } : p));
      } else {
        setEnemyUnits(prev => prev.map(e => e.id === nextUnit.id ? { ...e, isDown: false } : e));
      }
      setActionLog(`${nextUnit.name} levantou-se e recuperou a postura de combate!`);
    }

    if (nextUnit.isPlayer) {
      setPhase('PLAYER_INPUT');
      setSelectedSkill(null);
      // Camera dramatic over-shoulder view behind active hero
      const char = characters3DRef.current.get(nextUnit.id);
      if (char) {
        cameraPosTargetRef.current.set(char.root.position.x - 2.8, 3.2, char.root.position.z + 3.8);
      }
    } else {
      setPhase('ENEMY_AI');
      const char = characters3DRef.current.get(nextUnit.id);
      if (char) {
        cameraPosTargetRef.current.set(char.root.position.x + 3.2, 3.5, char.root.position.z + 3.5);
      }
      setTimeout(() => {
        executeEnemyTurn(nextUnit, currentPlayers, currentEnemies);
      }, 900);
    }
  };

  // ================= PLAYER ACTIONS =================
  const handleSelectAttack = () => {
    soundFX.playSelect();
    const basicAttack = PERSONA_SKILLS_CATALOG.golpe_forte;
    setSelectedSkill(basicAttack);
    setPhase('TARGET_SELECT');
    // First alive enemy index
    const firstAliveIdx = enemyUnits.findIndex(e => !e.isDefeated && e.hp > 0);
    setSelectedTargetIndex(firstAliveIdx >= 0 ? firstAliveIdx : 0);
  };

  const handleSelectSkillMenu = () => {
    soundFX.playSelect();
    setPhase('SKILL_SELECT');
  };

  const handleChooseSkill = (skill: PersonaSkill) => {
    soundFX.playSelect();
    setSelectedSkill(skill);
    if (skill.target === 'all_enemies' || skill.target === 'all_allies') {
      // Direct execution on whole group
      executeSkillAction(skill, -1);
    } else if (skill.target === 'single_ally') {
      setPhase('TARGET_SELECT');
      setSelectedTargetIndex(0);
    } else {
      setPhase('TARGET_SELECT');
      const firstAliveIdx = enemyUnits.findIndex(e => !e.isDefeated && e.hp > 0);
      setSelectedTargetIndex(firstAliveIdx >= 0 ? firstAliveIdx : 0);
    }
  };

  const handleSelectGuard = () => {
    soundFX.playSelect();
    setPlayerUnits(prev =>
      prev.map(p => p.id === activeUnit.id ? { ...p, guarding: true } : p)
    );
    setActionLog(`${activeUnit.name} assumiu postura defensiva contra fraquezas!`);
    setPhase('ACTION_PERFORM');
    setTimeout(() => {
      startNextTurn(playerUnits, enemyUnits);
    }, 800);
  };

  const handleExecuteTargetSelection = (targetIdx: number) => {
    if (!selectedSkill) return;
    executeSkillAction(selectedSkill, targetIdx);
  };

  // ================= EXECUTE ATTACK / SKILL =================
  const executeSkillAction = (skill: PersonaSkill, targetIdx: number) => {
    soundFX.playAttack();
    setPhase('ACTION_PERFORM');

    // Animate Attacker in 3D
    const attackerChar = characters3DRef.current.get(activeUnit.id);
    if (attackerChar) {
      attackerChar.animType = skill.element === 'Fisico' ? 'attack' : 'cast';
      setTimeout(() => {
        if (attackerChar) attackerChar.animType = 'idle';
      }, 800);
    }

    // Deduct Cost
    if (skill.costType === 'HP') {
      setPlayerUnits(prev =>
        prev.map(p => p.id === activeUnit.id ? { ...p, hp: Math.max(1, p.hp - skill.cost) } : p)
      );
    } else {
      setPlayerUnits(prev =>
        prev.map(p => p.id === activeUnit.id ? { ...p, sp: Math.max(0, p.sp - skill.cost) } : p)
      );
    }

    let triggeredOneMore = false;
    let newEnemyUnits = [...enemyUnits];
    let newPlayerUnits = [...playerUnits];

    // Single Target Enemy Attack
    if (skill.target === 'single_enemy' && targetIdx >= 0) {
      const target = newEnemyUnits[targetIdx];
      if (target && !target.isDefeated) {
        const res = calculatePersonaDamage(activeUnit, target, skill);
        soundFX.playHit();

        // Reveal discovered weakness
        if (res.isWeak) {
          setDiscoveredAffinities(prev => {
            const currentSet = prev[target.name] || new Set();
            currentSet.add(skill.element);
            return { ...prev, [target.name]: currentSet };
          });
        }

        const newHp = Math.max(0, target.hp - res.damage);
        const isDefeated = newHp <= 0;
        const becomesDown = res.targetDown && !isDefeated;

        newEnemyUnits[targetIdx] = {
          ...target,
          hp: newHp,
          isDefeated,
          isDown: becomesDown || (target.isDown && !isDefeated),
        };

        // Recoil 3D animation
        const targetChar = characters3DRef.current.get(target.id);
        if (targetChar) {
          targetChar.animType = becomesDown ? 'down' : 'hit';
          setTimeout(() => {
            if (targetChar && !becomesDown && !isDefeated) targetChar.animType = 'idle';
          }, 600);
        }

        setActionLog(`${activeUnit.name} usou ${skill.name} em ${target.name}: ${res.text}!`);

        if ((res.isWeak || res.isCrit) && !activeUnit.oneMoreUsedThisTurn) {
          triggeredOneMore = true;
        }
      }
    } else if (skill.target === 'all_enemies') {
      // All Enemies Group Attack
      let anyWeakOrCrit = false;
      newEnemyUnits = newEnemyUnits.map((target, eIdx) => {
        if (target.isDefeated || target.hp <= 0) return target;
        const res = calculatePersonaDamage(activeUnit, target, skill);

        if (res.isWeak) {
          setDiscoveredAffinities(prev => {
            const currentSet = prev[target.name] || new Set();
            currentSet.add(skill.element);
            return { ...prev, [target.name]: currentSet };
          });
        }

        const newHp = Math.max(0, target.hp - res.damage);
        const isDefeated = newHp <= 0;
        const becomesDown = res.targetDown && !isDefeated;

        if (res.isWeak || res.isCrit) anyWeakOrCrit = true;

        const targetChar = characters3DRef.current.get(target.id);
        if (targetChar) {
          targetChar.animType = becomesDown ? 'down' : 'hit';
          setTimeout(() => {
            if (targetChar && !becomesDown && !isDefeated) targetChar.animType = 'idle';
          }, 600);
        }

        return {
          ...target,
          hp: newHp,
          isDefeated,
          isDown: becomesDown || (target.isDown && !isDefeated),
        };
      });

      setActionLog(`${activeUnit.name} disparou ${skill.name} em toda a tropa inimiga!`);
      if (anyWeakOrCrit && !activeUnit.oneMoreUsedThisTurn) {
        triggeredOneMore = true;
      }
    } else if (skill.target === 'single_ally') {
      // Healing single ally
      const ally = newPlayerUnits[targetIdx] || newPlayerUnits[0];
      const res = calculatePersonaDamage(activeUnit, ally, skill);
      const healedHp = Math.min(ally.maxHp, ally.hp + res.damage);
      newPlayerUnits[targetIdx] = { ...ally, hp: healedHp };
      setActionLog(`${activeUnit.name} usou ${skill.name}: ${ally.name} recuperou +${res.damage} HP!`);
    } else if (skill.target === 'all_allies') {
      // Healing all allies
      newPlayerUnits = newPlayerUnits.map(ally => {
        if (ally.isDefeated) return ally;
        const res = calculatePersonaDamage(activeUnit, ally, skill);
        return { ...ally, hp: Math.min(ally.maxHp, ally.hp + res.damage) };
      });
      setActionLog(`${activeUnit.name} conjurou ${skill.name} restaurando o HP do grupo!`);
    }

    setPlayerUnits(newPlayerUnits);
    setEnemyUnits(newEnemyUnits);

    // Check All-Out Attack condition (All alive enemies are Down!)
    const allDown = canTriggerAllOutAttack(newEnemyUnits);

    setTimeout(() => {
      if (allDown) {
        soundFX.playFanfare();
        setPhase('ALL_OUT_PROMPT');
        setAllOutPrompt(true);
        setActionLog('TODOS OS INIMIGOS ESTÃO DERRUBADOS! OPORTUNIDADE DE ATAQUE TOTAL!');
      } else if (triggeredOneMore) {
        soundFX.playLevelUp();
        setOneMoreActive(true);
        setPhase('PLAYER_INPUT');
        setActionLog('1 MORE! Fraqueza explorada! Você ganhou mais uma ação!');
        setPlayerUnits(prev =>
          prev.map(p => p.id === activeUnit.id ? { ...p, oneMoreUsedThisTurn: true } : p)
        );
      } else {
        startNextTurn(newPlayerUnits, newEnemyUnits);
      }
    }, 1000);
  };

  // ================= ALL-OUT ATTACK (ATAQUE TOTAL) =================
  const handleExecuteAllOutAttack = () => {
    soundFX.playExplosion();
    setAllOutPrompt(false);
    setAllOutCinematic(true);
    setPhase('ALL_OUT_ATTACK');

    // Camera zooms into center
    cameraPosTargetRef.current.set(0, 3, 6);

    // All Heroes dash forward in 3D
    characters3DRef.current.forEach((char, id) => {
      if (!char.isEnemy) {
        char.animType = 'attack';
      }
    });

    // Inflict Catastrophic Damage to all downed enemies
    setTimeout(() => {
      soundFX.playExplosion();
      const updatedEnemies = enemyUnits.map(e => {
        if (e.isDefeated) return e;
        const allOutDamage = Math.round(e.maxHp * 0.95 + 80);
        return {
          ...e,
          hp: Math.max(0, e.hp - allOutDamage),
          isDefeated: true,
          isDown: true,
        };
      });

      setEnemyUnits(updatedEnemies);
      setAllOutCinematic(false);

      // Finish with Victory
      setTimeout(() => {
        onVictory(140 * updatedEnemies.length, 180 * updatedEnemies.length);
      }, 1200);
    }, 2200);
  };

  // ================= ENEMY AI TURN =================
  const executeEnemyTurn = (
    enemy: PersonaBattleUnit,
    currentPlayers: PersonaBattleUnit[],
    currentEnemies: PersonaBattleUnit[]
  ) => {
    const aliveTargets = currentPlayers.filter(p => !p.isDefeated && p.hp > 0);
    if (aliveTargets.length === 0) return;

    // Pick target: Try to target known player weakness, else random
    let chosenTarget = aliveTargets[Math.floor(Math.random() * aliveTargets.length)];
    let chosenSkill = enemy.skills[0] || PERSONA_SKILLS_CATALOG.golpe_forte;

    // Smart Enemy: Check if enemy has a skill matching a player's weakness!
    for (const t of aliveTargets) {
      for (const s of enemy.skills) {
        if (t.affinities[s.element] === 'WEAK' && !t.guarding) {
          chosenTarget = t;
          chosenSkill = s;
          break;
        }
      }
    }

    // Animate Enemy in 3D
    const enemyChar = characters3DRef.current.get(enemy.id);
    if (enemyChar) {
      enemyChar.animType = 'attack';
      setTimeout(() => {
        if (enemyChar) enemyChar.animType = 'idle';
      }, 700);
    }

    soundFX.playAttack();

    setTimeout(() => {
      const res = calculatePersonaDamage(enemy, chosenTarget, chosenSkill);
      soundFX.playHit();

      const newHp = Math.max(0, chosenTarget.hp - res.damage);
      const isDefeated = newHp <= 0;
      const becomesDown = res.targetDown && !isDefeated;

      const targetChar = characters3DRef.current.get(chosenTarget.id);
      if (targetChar) {
        targetChar.animType = becomesDown ? 'down' : 'hit';
        setTimeout(() => {
          if (targetChar && !becomesDown && !isDefeated) targetChar.animType = 'idle';
        }, 600);
      }

      const updatedPlayers = currentPlayers.map(p =>
        p.id === chosenTarget.id
          ? { ...p, hp: newHp, isDefeated, isDown: becomesDown || (p.isDown && !isDefeated) }
          : p
      );

      setPlayerUnits(updatedPlayers);
      setActionLog(`${enemy.name} desferiu ${chosenSkill.name} em ${chosenTarget.name}: ${res.text}!`);

      // If enemy hits hero weakness: Enemy gains 1 More!
      if (res.isWeak && !enemy.oneMoreUsedThisTurn && !isDefeated) {
        soundFX.playCancel();
        setActionLog(`PERIGO! ${enemy.name} acertou a fraqueza de ${chosenTarget.name} e obteve 1 MORE!`);
        setTimeout(() => {
          executeEnemyTurn(
            { ...enemy, oneMoreUsedThisTurn: true },
            updatedPlayers,
            currentEnemies
          );
        }, 1200);
      } else {
        setTimeout(() => {
          startNextTurn(updatedPlayers, currentEnemies);
        }, 1100);
      }
    }, 700);
  };

  return (
    <div
      id="persona_battle_container"
      className="relative w-full h-full select-none overflow-hidden bg-black font-mono"
    >
      {/* 3D WebGL Canvas Viewport */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full z-0" />

      {/* Atmospheric Vignette & Red Persona Accent Gradient */}
      <div className="absolute inset-0 pointer-events-none z-10 bg-radial-vignette opacity-70" />

      {/* Top Banner: Turn Queue & Action Log */}
      <div className="absolute top-3 left-4 right-4 z-20 flex justify-between items-start pointer-events-none">
        {/* Turn Order Badges */}
        <div className="flex items-center gap-1.5 bg-black/80 border-2 border-red-600 px-3 py-1.5 rounded-lg shadow-lg">
          <span className="text-yellow-400 font-black text-xs mr-1">TURNO:</span>
          {turnOrder.slice(0, 6).map((u, i) => (
            <div
              key={`turn_${u.id}_${i}`}
              className={`px-2 py-0.5 rounded text-[11px] font-black border uppercase ${
                u.id === activeUnit.id
                  ? 'bg-red-600 text-white border-yellow-300 scale-105 shadow-md'
                  : u.isPlayer
                  ? 'bg-blue-900/80 text-cyan-200 border-blue-400'
                  : 'bg-stone-900/80 text-stone-300 border-stone-600'
              }`}
            >
              {u.name.split(' ')[0]}
            </div>
          ))}
        </div>

        {/* Action Message Ticker */}
        <div className="bg-black/85 border border-red-500/80 px-4 py-2 rounded-lg text-white font-bold text-xs md:text-sm tracking-wide max-w-md shadow-xl text-right animate-pulse">
          {actionLog}
        </div>
      </div>

      {/* 1 MORE Dramatic Flash Banner */}
      {oneMoreActive && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center animate-bounce">
          <div className="bg-red-600 text-yellow-300 font-black text-2xl md:text-3xl px-8 py-2 border-3 border-yellow-400 -skew-x-12 shadow-[0_0_30px_rgba(239,68,68,0.9)] tracking-widest uppercase">
            1 MORE !
          </div>
          <span className="text-white font-bold text-xs bg-black/90 px-3 py-0.5 mt-1 rounded uppercase tracking-wider">
            Ação adicional conquistada
          </span>
        </div>
      )}

      {/* ALL-OUT ATTACK Prompt (Ataque Total) */}
      {allOutPrompt && (
        <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-red-950 via-black to-red-950 border-4 border-yellow-400 p-6 md:p-8 rounded-2xl max-w-lg w-full flex flex-col items-center text-center shadow-[0_0_50px_rgba(239,68,68,0.9)] -skew-x-3">
            <span className="text-yellow-400 font-black text-sm md:text-base tracking-widest uppercase">
              OPORTUNIDADE DE EMBOSCADA TOTAL
            </span>
            <h2 className="text-white text-3xl md:text-4xl font-black mt-1 mb-2 tracking-wider drop-shadow-[3px_3px_0_#991b1b]">
              ATAQUE TOTAL !
            </h2>
            <p className="text-slate-200 text-xs md:text-sm mb-6 font-bold leading-relaxed">
              Todos os inimigos estão caídos e vulneráveis. Convoque toda a equipe para desferir o golpe fulminante em conjunto!
            </p>

            <div className="flex gap-4 w-full">
              <button
                id="persona_allout_confirm_btn"
                onClick={handleExecuteAllOutAttack}
                className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-yellow-200 font-black text-base md:text-lg rounded-xl border-2 border-yellow-300 uppercase tracking-widest shadow-xl cursor-pointer active:scale-95 transition-all"
              >
                EXECUTAR GOLPE
              </button>
              <button
                onClick={() => {
                  setAllOutPrompt(false);
                  startNextTurn(playerUnits, enemyUnits);
                }}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs md:text-sm rounded-xl border border-slate-500 uppercase tracking-wider cursor-pointer"
              >
                PASSAR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ALL-OUT ATTACK Dynamic Fullscreen Cinematic Overlay */}
      {allOutCinematic && (
        <div className="absolute inset-0 z-50 bg-red-600 flex flex-col items-center justify-center overflow-hidden animate-pulse">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-yellow-300 via-red-600 to-black opacity-90" />
          <div className="relative z-10 flex flex-col items-center text-center -skew-x-12">
            <h1 className="text-6xl md:text-8xl font-black text-yellow-300 drop-shadow-[6px_6px_0_#000] tracking-tighter uppercase italic">
              ALL-OUT ATTACK !
            </h1>
            <span className="text-white text-xl md:text-2xl font-black tracking-widest bg-black px-6 py-1 mt-2 uppercase border-2 border-yellow-400">
              GOLPE DEVASTADOR EM EQUIPE
            </span>
          </div>
        </div>
      )}

      {/* VICTORY Overlay */}
      {phase === 'VICTORY' && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-red-950 via-black to-red-950 border-4 border-yellow-400 p-8 rounded-2xl max-w-lg w-full flex flex-col items-center text-center shadow-[0_0_60px_rgba(239,68,68,0.9)] -skew-x-3">
            <span className="text-yellow-400 font-black text-sm tracking-widest uppercase">
              BATALHA CONCLUÍDA
            </span>
            <h2 className="text-white text-4xl md:text-5xl font-black mt-1 mb-4 tracking-wider drop-shadow-[3px_3px_0_#991b1b] italic uppercase">
              VITÓRIA TOTAL !
            </h2>
            <div className="w-full bg-black/70 border border-red-800 p-4 rounded-xl flex justify-around items-center mb-6">
              <div className="text-center">
                <span className="text-stone-400 text-xs font-bold uppercase block">EXPERIÊNCIA</span>
                <span className="text-yellow-300 font-black text-2xl font-mono">+{totalExpReward} EXP</span>
              </div>
              <div className="h-10 w-px bg-stone-700" />
              <div className="text-center">
                <span className="text-stone-400 text-xs font-bold uppercase block">OURO OBTIDO</span>
                <span className="text-yellow-400 font-black text-2xl font-mono">+{totalGoldReward} G</span>
              </div>
            </div>
            <button
              id="persona_victory_continue_btn"
              onClick={() => onVictory(totalExpReward, totalGoldReward)}
              className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-yellow-200 font-black text-base md:text-lg rounded-xl border-2 border-yellow-300 uppercase tracking-widest shadow-xl cursor-pointer active:scale-95 transition-all"
            >
              CONTINUAR AVENTURA
            </button>
          </div>
        </div>
      )}

      {/* DEFEAT Overlay */}
      {phase === 'DEFEAT' && (
        <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-stone-950 via-black to-stone-950 border-4 border-red-800 p-8 rounded-2xl max-w-lg w-full flex flex-col items-center text-center shadow-[0_0_50px_rgba(220,38,38,0.7)] -skew-x-3">
            <span className="text-red-500 font-black text-sm tracking-widest uppercase">
              FIM DA BATALHA
            </span>
            <h2 className="text-white text-4xl md:text-5xl font-black mt-1 mb-3 tracking-wider drop-shadow-[3px_3px_0_#450a0a] italic uppercase">
              DERROTA
            </h2>
            <p className="text-stone-300 text-sm mb-6 leading-relaxed">
              O grupo sucumbiu aos ferimentos diante dos inimigos.
            </p>
            <button
              id="persona_defeat_retry_btn"
              onClick={onDefeat}
              className="w-full py-3 bg-red-900 hover:bg-red-800 text-stone-200 font-black text-sm md:text-base rounded-xl border border-red-500 uppercase tracking-wider cursor-pointer active:scale-95 transition-all"
            >
              RETROCEDER
            </button>
          </div>
        </div>
      )}

      {/* Enemy Status Gauges (Right Side of Screen) */}
      <div className="absolute top-20 right-4 z-20 flex flex-col gap-2 max-w-xs pointer-events-none">
        {enemyUnits.map((enemy, idx) => {
          const isSelected = phase === 'TARGET_SELECT' && selectedTargetIndex === idx;
          const hpRatio = enemy.maxHp > 0 ? enemy.hp / enemy.maxHp : 0;
          const discovered = discoveredAffinities[enemy.name] || new Set<PersonaElement>();

          return (
            <div
              key={`enemy_hud_${enemy.id}`}
              className={`p-2 rounded-lg border-2 transition-all ${
                enemy.isDefeated
                  ? 'opacity-30 bg-black/40 border-stone-800'
                  : isSelected
                  ? 'bg-red-950/90 border-yellow-400 scale-105 shadow-[0_0_15px_rgba(250,204,21,0.8)]'
                  : 'bg-black/75 border-red-900/60'
              }`}
            >
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-white font-black truncate">{enemy.name}</span>
                {enemy.isDown && (
                  <span className="text-[10px] bg-yellow-400 text-black font-black px-1.5 rounded animate-pulse">
                    DOWN
                  </span>
                )}
              </div>

              {/* HP Bar */}
              <div className="w-full bg-stone-900 h-2 rounded-full overflow-hidden mt-1 border border-stone-700">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-300"
                  style={{ width: `${Math.max(0, Math.min(100, hpRatio * 100))}%` }}
                />
              </div>

              {/* Discovered Weaknesses */}
              <div className="flex items-center gap-1 mt-1 text-[10px]">
                <span className="text-stone-400">FRAQUEZAS:</span>
                {Array.from(discovered).length > 0 ? (
                  (Array.from(discovered) as PersonaElement[]).map(elem => (
                    <span key={elem} className="text-cyan-300 font-bold">
                      {formatPersonaElement(elem)}
                    </span>
                  ))
                ) : (
                  <span className="text-stone-500 italic">Desconhecidas</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Area: Stylized Persona 5 Command Wheel & Party Gauges */}
      <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-col md:flex-row items-end justify-between gap-4">
        {/* Left: Active Hero Persona 5 Action Menu */}
        {phase === 'PLAYER_INPUT' && activeUnit.isPlayer && (
          <div className="bg-black/90 border-3 border-red-600 p-3 rounded-2xl shadow-2xl flex flex-wrap gap-2 max-w-lg -skew-x-6">
            <button
              id="persona_cmd_attack"
              onClick={handleSelectAttack}
              className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-black text-xs md:text-sm rounded-lg border border-yellow-400 uppercase tracking-wider cursor-pointer shadow-md active:scale-95 transition-all"
            >
              ATAQUE
            </button>
            <button
              id="persona_cmd_skills"
              onClick={handleSelectSkillMenu}
              className="px-4 py-2.5 bg-cyan-700 hover:bg-cyan-600 text-white font-black text-xs md:text-sm rounded-lg border border-cyan-300 uppercase tracking-wider cursor-pointer shadow-md active:scale-95 transition-all"
            >
              MAGIA / HABILIDADES
            </button>
            <button
              id="persona_cmd_guard"
              onClick={handleSelectGuard}
              className="px-4 py-2.5 bg-blue-900 hover:bg-blue-800 text-cyan-200 font-black text-xs md:text-sm rounded-lg border border-blue-400 uppercase tracking-wider cursor-pointer shadow-md active:scale-95 transition-all"
            >
              GUARDA
            </button>
            <button
              id="persona_cmd_escape"
              onClick={() => {
                soundFX.playSelect();
                onEscape();
              }}
              className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold text-xs rounded-lg border border-stone-600 uppercase tracking-wider cursor-pointer"
            >
              FUGIR
            </button>
          </div>
        )}

        {/* Sub-Menu: Skill Selection */}
        {phase === 'SKILL_SELECT' && (
          <div className="bg-black/95 border-3 border-cyan-500 p-3 rounded-2xl shadow-2xl w-full max-w-md -skew-x-3">
            <div className="flex justify-between items-center pb-1.5 border-b border-cyan-800 mb-2">
              <span className="text-cyan-300 font-black text-xs md:text-sm uppercase tracking-wider">
                HABILIDADES DE {activeUnit.name}
              </span>
              <button
                onClick={() => setPhase('PLAYER_INPUT')}
                className="text-stone-400 hover:text-white text-xs font-bold cursor-pointer"
              >
                VOLTAR
              </button>
            </div>

            <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto custom-scrollbar pr-1">
              {activeUnit.skills.map((skill) => {
                const canAfford = skill.costType === 'HP' ? activeUnit.hp > skill.cost : activeUnit.sp >= skill.cost;
                return (
                  <button
                    key={skill.id}
                    onClick={() => canAfford && handleChooseSkill(skill)}
                    disabled={!canAfford}
                    className={`flex items-center justify-between p-2 rounded border text-left text-xs transition-colors cursor-pointer ${
                      canAfford
                        ? 'bg-stone-900 hover:bg-cyan-950 border-cyan-900/60 text-white'
                        : 'bg-black/50 border-stone-800 text-stone-500 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="font-black text-cyan-200">{skill.name}</div>
                      <div className="text-[10px] text-stone-400">{skill.desc}</div>
                    </div>
                    <div className="text-right shrink-0 font-mono font-bold ml-2">
                      <span className="text-yellow-400">{skill.cost} {skill.costType}</span>
                      <div className="text-[10px] text-cyan-400">{formatPersonaElement(skill.element)}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Sub-Menu: Target Selection */}
        {phase === 'TARGET_SELECT' && (
          <div className="bg-black/95 border-3 border-yellow-400 p-3 rounded-2xl shadow-2xl w-full max-w-md -skew-x-3">
            <div className="flex justify-between items-center pb-1.5 border-b border-yellow-800 mb-2">
              <span className="text-yellow-300 font-black text-xs md:text-sm uppercase tracking-wider">
                ESCOLHA O ALVO: {selectedSkill?.name}
              </span>
              <button
                onClick={() => setPhase('PLAYER_INPUT')}
                className="text-stone-400 hover:text-white text-xs font-bold cursor-pointer"
              >
                CANCELAR
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              {selectedSkill?.target === 'single_ally' ? (
                playerUnits.map((ally, idx) => (
                  <button
                    key={ally.id}
                    onClick={() => handleExecuteTargetSelection(idx)}
                    className="flex justify-between items-center p-2 rounded bg-stone-900 hover:bg-blue-950 border border-blue-700 text-white font-bold text-xs cursor-pointer"
                  >
                    <span>{ally.name}</span>
                    <span className="text-cyan-300 font-mono">{ally.hp} / {ally.maxHp} HP</span>
                  </button>
                ))
              ) : (
                enemyUnits.map((enemy, idx) => {
                  if (enemy.isDefeated) return null;
                  const isWeak = selectedSkill && enemy.affinities[selectedSkill.element] === 'WEAK';
                  return (
                    <button
                      key={enemy.id}
                      onClick={() => handleExecuteTargetSelection(idx)}
                      className="flex justify-between items-center p-2 rounded bg-stone-900 hover:bg-red-950 border border-red-700 text-white font-bold text-xs cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span>{enemy.name}</span>
                        {isWeak && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-yellow-400 text-black font-black">
                            FRACO!
                          </span>
                        )}
                      </div>
                      <span className="text-red-400 font-mono">{enemy.hp} / {enemy.maxHp} HP</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Right: Party Status Gauges (Persona 5 Angular HUD) */}
        <div className="flex flex-col gap-2 min-w-[280px]">
          {playerUnits.map((hero) => {
            const isTurn = hero.id === activeUnit.id;
            const hpRatio = hero.maxHp > 0 ? hero.hp / hero.maxHp : 0;
            const spRatio = hero.maxSp > 0 ? hero.sp / hero.maxSp : 0;

            return (
              <div
                key={`hero_hud_${hero.id}`}
                className={`p-2.5 rounded-xl border-2 transition-all -skew-x-6 ${
                  hero.isDefeated
                    ? 'opacity-40 bg-stone-950 border-stone-800'
                    : isTurn
                    ? 'bg-gradient-to-r from-red-950 to-black border-yellow-400 shadow-[0_0_20px_rgba(239,68,68,0.8)] scale-105'
                    : 'bg-black/85 border-blue-900/60'
                }`}
              >
                <div className="flex justify-between items-center text-xs font-bold">
                  <div className="flex items-center gap-1.5">
                    <span className="text-white font-black">{hero.name}</span>
                    <span className="text-[10px] text-cyan-300">{formatHeroClassLabel(hero.heroClass || '')}</span>
                  </div>
                  {hero.guarding && (
                    <span className="text-[10px] bg-blue-600 text-white px-1.5 rounded font-black">
                      GUARDA
                    </span>
                  )}
                  {hero.isDown && (
                    <span className="text-[10px] bg-yellow-400 text-black px-1.5 rounded font-black animate-pulse">
                      DOWN
                    </span>
                  )}
                </div>

                {/* HP Gauge */}
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-black text-cyan-300 w-5">HP</span>
                  <div className="flex-1 bg-stone-900 h-2.5 rounded-sm overflow-hidden border border-stone-700">
                    <div
                      className="h-full bg-gradient-to-r from-red-600 to-green-500 transition-all duration-300"
                      style={{ width: `${Math.max(0, Math.min(100, hpRatio * 100))}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-mono text-white font-bold w-14 text-right">
                    {hero.hp}/{hero.maxHp}
                  </span>
                </div>

                {/* SP Gauge */}
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] font-black text-yellow-300 w-5">SP</span>
                  <div className="flex-1 bg-stone-900 h-2 rounded-sm overflow-hidden border border-stone-700">
                    <div
                      className="h-full bg-gradient-to-r from-amber-600 to-cyan-400 transition-all duration-300"
                      style={{ width: `${Math.max(0, Math.min(100, spRatio * 100))}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-cyan-300 font-bold w-14 text-right">
                    {hero.sp}/{hero.maxSp}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
