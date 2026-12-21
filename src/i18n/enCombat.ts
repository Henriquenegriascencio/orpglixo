// English adaptations for dynamic class-aware combat intros, forest companion jokes, and recruit messages.
// Rules: No emojis. Avoid brackets, percent signs, parentheses, and double quotes in visible strings.

import type { HeroArchetype } from '../utils/dialogueAdapter';

type ClassLineMap = Record<HeroArchetype, string>;

export interface EnBossIntro {
  defaultName: string;
  role: string;
  bossLine: string;
  s1: ClassLineMap;
  s2?: ClassLineMap;
}

export const EN_BOSS_INTROS: Record<string, EnBossIntro> = {
  mini_boss_preludio: {
    defaultName: 'Prelude Sentinel',
    role: 'Ancient Stone Guardian',
    bossLine: 'Intruders! No mortal shall cross the inner halls of Prelude Cave! Feel the fury of the earth!',
    s1: {
      GUERREIRO: 'A talking boulder is not stopping my blade. Cover the rear!',
      MONGE: 'Solid rock only tests my knuckles. Keep your guard up!',
      LADRAO: 'Big, heavy, and slow... perfect for flanking untouched!',
      MAGO_BRANCO: 'May the light guide us past this ancient sentinel. Stay firm!',
      MAGO_NEGRO: 'A statue powered by bargain-bin magic... time to crack this rock open!',
      MAGO_VERMELHO: 'Classy even for a pile of gravel. Time to test steel and sorcery!',
    },
    s2: {
      GUERREIRO: 'I will smash right through that rock shell from the front!',
      MONGE: 'Aiming straight for the cracks with bare fists!',
      LADRAO: 'I will slip into the gaps in that stone armor with quick strikes!',
      MAGO_BRANCO: 'I will keep everyone standing while we topple this sentinel!',
      MAGO_NEGRO: 'Hold the line and let my spells melt that granite!',
      MAGO_VERMELHO: 'Mixing elemental blasts and precise thrusts right at the seams!',
    },
  },
  mini_boss_desafio: {
    defaultName: 'Challenge Champion',
    role: 'Spectral Arena Champion',
    bossLine: 'For centuries I have guarded this fighting arena. Only the worthy earn permission to challenge the throne!',
    s1: {
      GUERREIRO: 'A warrior spirit of old! Raise your blade and prove our mettle!',
      MONGE: 'A true duel of discipline and spirit! I will not take one step back!',
      LADRAO: 'Honorable duels are cute, yet inside the arena anything goes!',
      MAGO_BRANCO: 'Souls bound to duty deserve rest. Our light will purify this arena!',
      MAGO_NEGRO: 'Armed ghosts love a magical test. Let us see if you handle the heat!',
      MAGO_VERMELHO: 'Finally a foe with duelist flair. Let the bout begin!',
    },
    s2: {
      GUERREIRO: 'Keep shields up, this one clearly trained for real!',
      MONGE: 'I will match his tempo up close without blinking!',
      LADRAO: 'Watch those counters, I will open lanes from the sides!',
      MAGO_BRANCO: 'Watch your HP, I am ready to heal whoever drops low!',
      MAGO_NEGRO: 'Spectral armor folds fast to pure arcane power!',
      MAGO_VERMELHO: 'Steel plus magic is the trick to outplaying this champion!',
    },
  },
  mini_boss_terra: {
    defaultName: 'Ancient Golem',
    role: 'Ancient Telluric Colossus',
    bossLine: 'Ancient stones awaken! The very ground beneath your feet shall swallow your frail bodies!',
    s1: {
      GUERREIRO: 'This granite brick thinks it is scary. Ready heavy strikes to crack that shell!',
      MONGE: 'Solid granite makes the best punching bag. Let us split this colossus!',
      LADRAO: 'Huge and slow as a mountain. Good luck landing a hit on me!',
      MAGO_BRANCO: 'The earth trembles before this giant, yet our faith stands firm!',
      MAGO_NEGRO: 'Brute stone stands zero chance against an elemental spellstorm!',
      MAGO_VERMELHO: 'Plain sword swings barely scratch bedrock, better mix in magic!',
    },
    s2: {
      GUERREIRO: 'Aiming straight for the stone joints on its chest!',
      MONGE: 'My fists are punching right through that emerald core!',
      LADRAO: 'Eyeing those glowing emerald cracks for a juicy crit!',
      MAGO_BRANCO: 'Hold the front line while I shield the squad!',
      MAGO_NEGRO: 'Targeting my spells dead center on that shiny chest crystal!',
      MAGO_VERMELHO: 'Striking the core crystal with enchanted steel!',
    },
  },
  mini_boss_fogo: {
    defaultName: 'Magma Lord',
    role: 'Commander of the Caldera',
    bossLine: 'Ashes and eternal flame! No trespasser survives the scorching heat of Mount Gulg!',
    s1: {
      GUERREIRO: 'It is boiling inside this volcano and this lava lord will not stop lecturing!',
      MONGE: 'Sweating in a volcano and still stuck listening to a magma monster monologue!',
      LADRAO: 'Watch your step! Bad enough it is scorching, this floor literally melts boots!',
      MAGO_BRANCO: 'The caldera heat is brutal, yet soothing light will keep us steady!',
      MAGO_NEGRO: 'Somebody with an overheated ego inside a volcano... time to cool things down!',
      MAGO_VERMELHO: 'Even my crimson cloak looks subtle next to this much lava!',
    },
    s2: {
      GUERREIRO: 'Skip fire skills and hit hard before the heat wears us down!',
      MONGE: 'Zero fire against him! I will punch these embers right out!',
      LADRAO: 'If anyone packed ice skills or potions, now is the moment!',
      MAGO_BRANCO: 'Watch the burns! I will keep our HP bars afloat!',
      MAGO_NEGRO: 'Blast him with ice! Time to freeze this furnace solid!',
      MAGO_VERMELHO: 'Blizzard spells on the tip of my blade to douse that magma!',
    },
  },
  mini_boss_agua: {
    defaultName: 'Abyssal Siren',
    role: 'Enchantress of the Deep',
    bossLine: 'Heed the song of the ocean abyss... Your souls shall drift forever on the eternal tide!',
    s1: {
      GUERREIRO: 'Plug your ears against that hypnotic song and lock those shields!',
      MONGE: 'Total mental focus! No spooky singing breaks a fighter stance!',
      LADRAO: 'Cover your ears before we get hypnotized and ready your blades!',
      MAGO_BRANCO: 'May clarity and light shield our minds from the abyssal melody!',
      MAGO_NEGRO: 'Dramatic vocals do not scare someone who commands the elements!',
      MAGO_VERMELHO: 'Lovely tune, though I prefer the sound of steel and thunder!',
    },
    s2: {
      GUERREIRO: 'Close the gap fast and do not let her dictate the pace!',
      MONGE: 'I will rush in before she finishes the next verse!',
      LADRAO: 'Anybody packing lightning? Saltwater is her absolute worst nightmare!',
      MAGO_BRANCO: 'If anyone gets confused or hurt, I will cleanse it immediately!',
      MAGO_NEGRO: 'Lightning straight into saltwater! She is about to fry!',
      MAGO_VERMELHO: 'Thunder on steel over conductive water... textbook perfection!',
    },
  },
  mini_boss_ar: {
    defaultName: 'Tempest Wind',
    role: 'Guardian of the Gales',
    bossLine: 'The sacred gale shreds the flesh of all who defy Mirage Tower! Tumble into the abyss!',
    s1: {
      GUERREIRO: 'Grip those shields and plant your boots on the stone! No stepping back!',
      MONGE: 'Feet planted in total balance! No gust of wind is tossing me around!',
      LADRAO: 'Brutal winds up here! Keep low and do not slip off the ledge!',
      MAGO_BRANCO: 'Hold a tight formation! Do not let the storm split the team!',
      MAGO_NEGRO: 'This whirlwind is trying to yeet us off the tower! Dig in and fire back!',
      MAGO_VERMELHO: 'Hard enough keeping my hat on in this gale, yet we stand firm!',
    },
    s2: {
      GUERREIRO: 'We will carve right through the eye of this hurricane!',
      MONGE: 'My fists punch straight through the sharpest gale pressure!',
      LADRAO: 'Gusts cannot stop fast blades from finding the mark!',
      MAGO_BRANCO: 'My sacred light cuts straight through any storm to heal allies!',
      MAGO_NEGRO: 'Wind cannot deflect pure arcane blasts or lightning bolts!',
      MAGO_VERMELHO: 'Nothing stops the combo of bladework and sorcery!',
    },
  },
  boss_preludio: {
    defaultName: 'Prelude Gargoyle',
    role: 'Winged Cave Boss',
    bossLine: 'Who dares disturb the slumber of the Prelude Gargoyle? Feel the weight of my stone claws!',
    s1: {
      GUERREIRO: 'Look at that, the first dungeon boss has giant wings yet stands on the ground waiting to get stabbed!',
      MONGE: 'Huge wings, still chose to stay grounded and trade punches. Awful call!',
      LADRAO: 'A winged gargoyle perched politely on a pedestal waiting to get surrounded. Classic!',
      MAGO_BRANCO: 'What a menacing statue! Still, it will not block our road!',
      MAGO_NEGRO: 'A stone gargoyle that never even flies... easy target for a nice fireball!',
      MAGO_VERMELHO: 'Impressive wings for someone standing still waiting for a duel!',
    },
    s2: {
      GUERREIRO: 'Let us crack this statue and open the Cornelia bridge. Blades up!',
      MONGE: 'Punching this rock open so we get our Cornelia bridge pass!',
      LADRAO: 'Let us dismantle this statue quick and unlock Cornelia road!',
      MAGO_BRANCO: 'Stick together and keep HP topped off. Onward to Cornelia!',
      MAGO_NEGRO: 'Time to toast this stone statue and open the Cornelia bridge!',
      MAGO_VERMELHO: 'Steel and magic! Let us unlock the Cornelia bridge right now!',
    },
  },
  boss_desafio: {
    defaultName: 'Ancient Dark Knight',
    role: 'Guardian of Champions',
    bossLine: 'You seek the trial of champions? My ancient steel armor has never been scratched by amateur adventurers!',
    s1: {
      GUERREIRO: 'Armor that heavy and he still talks like a soap opera villain. Think it comes with a rust warranty?',
      MONGE: 'All that tin cannot protect you from a clean martial arts punch!',
      LADRAO: 'Ten gold says he clangs like a bag of old pots every time he takes a step!',
      MAGO_BRANCO: 'Dark steel cannot hide centuries of waiting inside this citadel!',
      MAGO_NEGRO: 'Ancient steel conducts fire and lightning beautifully... let us test it!',
      MAGO_VERMELHO: 'Solid dark aesthetic, yet my arcane blade pierces any plate!',
    },
    s2: {
      GUERREIRO: 'Ready your heaviest blows! Time to dent that armor into scrap!',
      MONGE: 'Lock your stance! Let us crack this tin can wide open!',
      LADRAO: 'Prep your sharpest skills! Finding every gap in that armor!',
      MAGO_BRANCO: 'Hold the front line! My light backs you all in this trial!',
      MAGO_NEGRO: 'Queue up your best spells! Time to melt that tin can!',
      MAGO_VERMELHO: 'Steel and spells until that plate gives way!',
    },
  },
  boss_terra: {
    defaultName: 'Lich of Earth',
    role: 'Lord of the Dead',
    bossLine: 'Foolish mortals... The power of the Earth Crystal belongs to me! Your souls shall be buried in eternal mud!',
    s1: {
      GUERREIRO: 'A skeleton in a bathrobe thinking it scares real warriors. Let us rattle those bones!',
      MONGE: 'Old bones snap cleanly with one solid punch. Who needs the speech?!',
      LADRAO: 'A skeleton talking tough inside a mud cave. Zero subtlety!',
      MAGO_BRANCO: 'Death and necromancy defile the Earth Crystal! Our light will purify you!',
      MAGO_NEGRO: 'A robed skeleton giving a doomsday monologue. Somebody seriously needs Vitamin D!',
      MAGO_VERMELHO: 'Fancy robe for a guy who is basically dust and ribs. Time for style!',
    },
    s2: {
      GUERREIRO: 'Stay sharp! Heavy swings and fire will turn this bone pile to ash!',
      MONGE: 'Reducing this skeleton to chalk dust on first contact!',
      LADRAO: 'Watch his dark magic! Flank fast and hit hard!',
      MAGO_BRANCO: 'Undead hate fire and holy light! Purify this altar!',
      MAGO_NEGRO: 'Pure arcane fire! Undead turn to ash super fast!',
      MAGO_VERMELHO: 'Fire-enchanted blade and cures prepped. The Earth Crystal is ours!',
    },
  },
  boss_fogo: {
    defaultName: 'Marilith of Fire',
    role: 'Mistress of Magma',
    bossLine: 'Feel the searing wrath of molten magma? My six blades shall turn your bodies into glowing ash!',
    s1: {
      GUERREIRO: 'Six swords at once... even I admit coordinating that sounds like pure misery!',
      MONGE: 'Six arms gripping swords? Let us see her block six angles when I close in!',
      LADRAO: 'Six swords and six arms... buying gloves at the shop must be a nightmare!',
      MAGO_BRANCO: 'All that fiery rage cannot shake our resolve. Protect yourselves!',
      MAGO_NEGRO: 'Six swords mean nothing if you freeze solid before swinging one!',
      MAGO_VERMELHO: 'Six blades and a dramatic pose... okay I respect the swordsmanship!',
    },
    s2: {
      GUERREIRO: 'Keep shields raised against the slashes and use ice if you have it!',
      MONGE: 'Chill her with ice and leave the rest to my fists!',
      LADRAO: 'Dodge the slashes and punish every opening with ice!',
      MAGO_BRANCO: 'I will patch up cuts and burns! Keep the ice coming!',
      MAGO_NEGRO: 'Blizzard spells right at her! Let us put out this bonfire now!',
      MAGO_VERMELHO: 'Blade and ice spells together against the magma queen!',
    },
  },
  boss_agua: {
    defaultName: 'Kraken of the Deep',
    role: 'Terror of the Seas',
    bossLine: 'The deep ocean is my domain! Nobody escapes my ravenous tentacles beneath the waves!',
    s1: {
      GUERREIRO: 'A giant octopus claiming it runs the sea. I am slicing those tentacles one by one!',
      MONGE: 'Eight giant tentacles? Just means eight bigger targets to punch!',
      LADRAO: 'A giant octopus acting like boss of the ocean. Already picturing tonight seafood feast!',
      MAGO_BRANCO: 'What a colossal deep-sea beast! Watch those tidal swings!',
      MAGO_NEGRO: 'A sea monster soaking in conductive saltwater... it basically defeated itself!',
      MAGO_VERMELHO: 'Thrashing tentacles inside a giant puddle... time for an electric show!',
    },
    s2: {
      GUERREIRO: 'Mind those heavy tentacles! Stick close and strike together!',
      MONGE: 'I will snap those arms before they grab us!',
      LADRAO: 'Aim for weak spots and zap it with lightning if you have any!',
      MAGO_BRANCO: 'Hold firm against the waves! Ready to heal the entire team!',
      MAGO_NEGRO: 'Blast it with thunder! Saltwater plus lightning equals fried calamari!',
      MAGO_VERMELHO: 'Steel and thunder in saltwater. Let us wrap this up fast!',
    },
  },
  boss_ar: {
    defaultName: 'Tiamat - Storm Dragon',
    role: 'Empress of the Winds',
    bossLine: 'I rule the infinite winds and tempests! Crawling worms shall never reach the heavenly heights!',
    s1: {
      GUERREIRO: 'You literally just stand atop the tower waiting for challengers instead of flying. Pure boss pose!',
      MONGE: 'A whole dragon perched nicely within punching range. Appreciate the courtesy!',
      LADRAO: 'Standing on top of the tower instead of using those giant wings. Classic ego!',
      MAGO_BRANCO: 'Even before the empress of winds, we will not bow to fear!',
      MAGO_NEGRO: 'All that draconic pride parked on a pedestal... let us test those scales against magic!',
      MAGO_VERMELHO: 'Multiple heads talking smack and still refusing to leave the pedestal!',
    },
    s2: {
      GUERREIRO: 'Our blades will clip those heavenly wings! Battle formation!',
      MONGE: 'I am cracking right through those scales head-on! Charge!',
      LADRAO: 'Piercing strikes and max speed to drop this dragon!',
      MAGO_BRANCO: 'Watch the elemental breath! I will keep steady healing up!',
      MAGO_NEGRO: 'Ice and arcane fire straight through those sky scales! Let us roll!',
      MAGO_VERMELHO: 'Ice, poison, and sharp steel against Tiamat! Last crystal time!',
    },
  },
  rematch_boss_terra: {
    defaultName: 'Lich - Echo of Earth',
    role: 'Telluric Reincarnation of Chaos',
    bossLine: 'The cracked earth never forgets its dead! The power of Chaos raises me once more to stop you!',
    s1: {
      GUERREIRO: 'This mud skeleton again?! Fell once to fire and steel, going down faster this time!',
      MONGE: 'This mud skeleton again?! Fell once already, falling even faster now!',
      LADRAO: 'This mud skeleton again?! Time for round two of bone-cracking!',
      MAGO_BRANCO: 'This mud skeleton again?! Our light will put it back to sleep!',
      MAGO_NEGRO: 'This mud skeleton again?! One more round of roast bones!',
      MAGO_VERMELHO: 'This mud skeleton again?! Fire and steel will handle the encore!',
    },
  },
  rematch_boss_fogo: {
    defaultName: 'Marilith - Echo of Fire',
    role: 'Risen Flame of the Void',
    bossLine: 'My six blades are reborn inside the eternal embers of Chaos! This time not even dust will remain!',
    s1: {
      GUERREIRO: 'Six-sword rematch! Ice and shields up to snuff this bonfire for good!',
      MONGE: 'Six-sword rematch! Time to chill her out permanently!',
      LADRAO: 'Six-sword rematch! Ready the ice and dodge the sharp ends!',
      MAGO_BRANCO: 'Six-sword rematch! Keep guards high and cool her flames!',
      MAGO_NEGRO: 'Six-sword rematch! More blizzard spells on the way!',
      MAGO_VERMELHO: 'Six-sword rematch! Steel and frost to settle this for good!',
    },
  },
  rematch_boss_agua: {
    defaultName: 'Kraken - Echo of Water',
    role: 'Corrupted Tide of Chaos',
    bossLine: 'Abyssal waters flood the final sanctuary! My tentacles shall crush you before you ever reach Chaos!',
    s1: {
      GUERREIRO: 'A giant octopus thinking a rematch changes the menu! Time for thunder-fried calamari!',
      MONGE: 'A giant octopus wanting round two! Let us fry those tentacles again!',
      LADRAO: 'A giant octopus wanting round two! Zap it back into the sea!',
      MAGO_BRANCO: 'A giant octopus wanting round two! Thunder will settle this quickly!',
      MAGO_NEGRO: 'A giant octopus wanting round two! Saltwater plus lightning round two!',
      MAGO_VERMELHO: 'A giant octopus wanting round two! Thunder and steel on deck!',
    },
  },
  rematch_boss_ar: {
    defaultName: 'Tiamat - Echo of Wind',
    role: 'Eternal Tempest of Chaos',
    bossLine: 'Winds of the void echo my draconic wrath! You shall never pass the tempest heads!',
    s1: {
      GUERREIRO: 'Four recycled bosses lined up right before the final fight... peak final dungeon energy! Charge!',
      MONGE: 'Four recycled bosses lined up before the final fight... textbook finale! Move out!',
      LADRAO: 'Four recycled bosses lined up before the final fight... classic RPG padding! Let us go!',
      MAGO_BRANCO: 'Four recycled bosses lined up before the final fight... stay strong and push through!',
      MAGO_NEGRO: 'Four recycled bosses lined up before the final fight... time to clear the boss rush!',
      MAGO_VERMELHO: 'Four recycled bosses lined up before the final fight... let us wrap this up in style!',
    },
  },
  boss_final: {
    defaultName: 'Chaos - God of Destruction',
    role: 'Lord of the Time Loop',
    bossLine: 'Enough mocking my master plan! You will pay dearly for yawning during my grand finale speech!',
    s1: {
      GUERREIRO: 'Less goofy villain speech, more fighting, Chaos! My sword ends your time loop!',
      MONGE: 'Your convoluted plan impressed zero people. Catch these hands!',
      LADRAO: 'Spilled the entire plot during stoppage time and got mad at the review score. Let us go!',
      MAGO_BRANCO: 'Your plan makes no sense, yet the danger is real. The light of Eldoria stops you here!',
      MAGO_NEGRO: 'Two thousand years just to pitch a potion tax? Let us wrap this up already!',
      MAGO_VERMELHO: 'We heard enough of the monologue. Steel, magic, and resolve against Chaos itself!',
    },
    s2: {
      GUERREIRO: 'No mercy now! Strike with everything for the peace of Eldoria!',
      MONGE: 'Full power unlocked! Dropping Chaos once and for all!',
      LADRAO: 'Pop every elixir and skill! Time to end this tale right now!',
      MAGO_BRANCO: 'May every blessing carry this party to victory!',
      MAGO_NEGRO: 'Unleash every ultimate spell! Today we save Eldoria!',
      MAGO_VERMELHO: 'Hold nothing back! Breaking the cycle of Chaos!',
    },
  },
  boss_secret_rift: {
    defaultName: 'Mysterious Woman',
    role: 'Anomaly Beyond Reality',
    bossLine: 'Since you insisted on crossing the rift to get here, sharpen your reflexes. Once anomaly lightning awakens my overclock, you will see why this place should never exist.',
    s1: {
      GUERREIRO: 'Great, dramatic speech AND an SMG pointed right at us... Direct hits barely land, focus debuffs!',
      MONGE: 'One minute fighting fantasy dragons, the next a dimension hopper with automatic fire. Break her guard with tactics!',
      LADRAO: 'Insane evasion, total magic block, and only 1000 HP... Feels like a creator inside joke, yet status effects still stick!',
      MAGO_BRANCO: 'Normal damage spells bounce off an invisible wall! Status magic, poison, and frost still pierce straight through!',
      MAGO_NEGRO: 'Gorgeous special effects, shame my blast spells ricochet off her! Time to spam debuffs mercilessly!',
      MAGO_VERMELHO: 'Between swords, staves, and a lightning-charged SMG, logic left the building. Let us freeze or poison this anomaly!',
    },
    s2: {
      GUERREIRO: 'Lock down defense! Once she speeds up with lightning, one slip wipes us!',
      MONGE: 'Crazy speed cannot save anyone from sleep, frost, or poison! Keep pressure up!',
      LADRAO: 'Ten gold says there is not even a secret chest after this... Still, poison and frost her!',
      MAGO_BRANCO: 'Keep heals and shields ready! That electric aura around her is no joke!',
      MAGO_NEGRO: 'Poison, Frost, Sleep, Silence... Everything non-direct goes in right now!',
      MAGO_VERMELHO: 'We walked absurd hallways out of pure stubbornness, might as well finish it!',
    },
  },
  boss_chaos: {
    defaultName: 'Supreme Chaos - Possessed King',
    role: 'Sovereign Corrupted by Chaos',
    bossLine: 'Wretched fools! The King of Cornelia is my new vessel! Gaia is already dust, and now all of reality burns!',
    s1: {
      GUERREIRO: 'Your Majesty?! Hang in there! We are ripping that chaos parasite straight out of you!',
      MONGE: 'Using a king as a meat shield is pure cowardice! My fists will break that possession!',
      LADRAO: 'I knew that felt too easy! Of course the final boss had a second phase possessing the king!',
      MAGO_BRANCO: 'How awful! We must free the King soul before Chaos destroys what is left of Eldoria!',
      MAGO_NEGRO: 'Possessed the king at the last possible second... Desperate twist! Time to end this for real!',
      MAGO_VERMELHO: 'For Gaia and the honor of Cornelia, we expel Chaos once and for all!',
    },
    s2: {
      GUERREIRO: 'Blade steady, heart firm! The final stand for the entire realm!',
      MONGE: 'Everything we learned leads to this final blow! Save the King!',
      LADRAO: 'No backing down! If we live, we are demanding a huge royal raise after!',
      MAGO_BRANCO: 'Sacred light at maximum! Protect the squad and banish this darkness!',
      MAGO_NEGRO: 'Drain every ounce of arcane might! Eldoria fate ends this turn!',
      MAGO_VERMELHO: 'Steel, sorcery, and pure nerve! End Chaos forever!',
    },
  },
  generic: {
    defaultName: 'Boss Enemy',
    role: 'Enemy Leader',
    bossLine: 'You made a fatal mistake stepping into my territory. You will not leave this grid alive!',
    s1: {
      GUERREIRO: 'Another monster talking way too much before the fight. Let us test its edge!',
      MONGE: 'Less yapping, more punching! Let us see if you survive a real hook!',
      LADRAO: 'Every boss loves giving a speech before getting folded. Attack!',
      MAGO_BRANCO: 'Stay calm and stick close. We will overcome this guardian together!',
      MAGO_NEGRO: 'Another loudmouth lining up to become spell practice. Wrap it up quick!',
      MAGO_VERMELHO: 'Classic boss monologue. Answer with steel and sorcery!',
    },
    s2: {
      GUERREIRO: 'Battle positions! Shields up and hit hard!',
      MONGE: 'Firm stance! Bringing this giant down together!',
      LADRAO: 'Flank from the sides and give it zero breathing room!',
      MAGO_BRANCO: 'Stay grouped! I will keep heals rolling while we push!',
      MAGO_NEGRO: 'Battle positions! Focus up and unleash those spells!',
      MAGO_VERMELHO: 'Formation locked! Strike cleanly with no openings!',
    },
  },
};

export const EN_TUTORIAL_INTRO = {
  leadByClass: {
    GUERREIRO: 'Monsters blocked the path! Draw your blades and get ready to fight!',
    MONGE: 'Monsters blocked the path! Clench your fists and get ready to brawl!',
    LADRAO: 'Monsters blocked the path! Blades out and stay sharp!',
    MAGO_BRANCO: 'Monsters blocked the path! Stay calm and get ready to protect the squad!',
    MAGO_NEGRO: 'Monsters blocked the path! Channel your magic and get ready!',
    MAGO_VERMELHO: 'Monsters blocked the path! Blades and spells ready!',
  } as ClassLineMap,
  freezeJoke: 'Wait a second... why did everyone just freeze? Why do we not just rush them all at once?',
  turnBasedLaw: 'Sacred laws of turn-based combat! You step on the grid, pick Attack, Skill, or Magic, then politely wait for the monster to swing back!',
  speedQuestion: 'That is absurdly polite... So whoever has the highest Speed goes first?',
  highGroundTip: 'Exactly! Check the turn order bar up top. And remember: standing on High Ground reduces incoming damage by 35 percent!',
  fleeTip: 'And if things get spicy, Flee sits right in the menu... zero shame, strictly a tactical retreat! Onward to victory!',
};

export const EN_COMPANION_FOREST_LINES: Record<string, string> = {
  slot1: '{leader}! You finally stepped on the right tile! I was practically growing roots waiting here as a {cls}.',
  MONGE: 'I could have backflipped right over that creek, yet this game has no jump button!',
  GUERREIRO: 'I could have chopped a log across the stream, yet this game has no jump button!',
  LADRAO: 'I could have vaulted stealthily over those rocks, yet this game has no jump button!',
  MAGO_VERMELHO: 'I could have blinked gracefully across the stream, yet this game has no jump button!',
  DEFAULT: 'I could have hopped right over that creek, yet this game has no jump button!',
};

export const EN_RECRUIT_MESSAGES = {
  slot1: {
    title: 'COMPANION RECRUITED',
    message: '{name} joined the conga line as {cls}! Now you walk glued together like a pixelated centipede.',
  },
  slot2: {
    title: 'COMPANION RECRUITED',
    message: '{name} joined the crew packing {cls} skills! Only one more unsuspecting victim needed to fill the hero quota.',
  },
  slot3: {
    title: 'QUARTET COMPLETE',
    message: '{name} joined the squad as {cls}! With all four heroes assembled, march north toward the inevitable exit boss!',
  },
};

export const EN_COMBAT_TAGS: Record<string, string> = {
  PERF: 'PIERCE',
  ESCUDO: 'SHIELD',
  CURA: 'HEAL',
  GRUPO: 'PARTY',
  DRENO: 'DRAIN',
  'HÍBRIDO': 'HYBRID',
  HIBRIDO: 'HYBRID',
  VENENO: 'POISON',
  RIFLE: 'RIFLE',
  DRONE: 'DRONE',
  SMG: 'SMG',
  RAIO: 'SHOCK',
  VELOZ: 'HASTE',
};

export const EN_MAGIC_CATEGORIES: Record<string, string> = {
  Cura: 'Heal',
  Ataque: 'Attack',
  Efeito: 'Effect',
};

export const EN_COMBAT_SKILLS: Record<string, { name: string; desc: string }> = {
  'Golpe Esmagador': { name: 'Crushing Blow', desc: 'Tactical 1.50x normal attack that pierces enemy defense.' },
  'Escudo Protetor': { name: 'Guard Strike', desc: 'Tactical 1.75x strike that raises Protect for 2 turns.' },
  'Corte Supremo': { name: 'Supreme Slash', desc: 'Heavy 2.00x slash that pierces enemy defense.' },
  'Golpe Real': { name: 'Royal Strike', desc: 'Honorable 1.50x attack that pierces enemy defense.' },
  'Baluarte Sagrado': { name: 'Sacred Bulwark', desc: 'Tactical 1.75x counter that raises Protect for 2 turns.' },
  'Lâmina Divina': { name: 'Divine Blade', desc: 'Sacred 2.00x slash that pierces enemy defense.' },
  'Golpe Furtivo': { name: 'Sneak Strike', desc: 'Agile 1.50x attack that pierces enemy defense.' },
  'Passo das Sombras': { name: 'Shadow Step', desc: 'Precise 1.75x lunge that ignores enemy defense.' },
  'Assalto Veloz': { name: 'Swift Assault', desc: 'Lightning-fast 2.00x combo that pierces defense.' },
  'Shuriken Letal': { name: 'Lethal Shuriken', desc: 'Ninja throw of 1.50x power that pierces defense.' },
  'Ninjutsu Sombrio': { name: 'Shadow Ninjutsu', desc: 'Shadow strike of 1.75x power that ignores defense.' },
  'Furacão Oculto': { name: 'Hidden Tempest', desc: 'Ninja art of 2.00x power that ignores defense.' },
  'Soco de Ferro': { name: 'Iron Punch', desc: 'Martial impact of 1.50x power that pierces defense.' },
  'Chute Voador': { name: 'Flying Kick', desc: 'Acrobatic 1.75x kick that pierces defense.' },
  'Explosão de Ki': { name: 'Ki Burst', desc: 'Spirit blast of 2.00x power that pierces defense.' },
  'Palma do Dragão': { name: 'Dragon Palm', desc: 'Martial strike of 1.50x power that pierces defense.' },
  'Combo do Tigre': { name: 'Tiger Combo', desc: 'Martial flurry of 1.75x power that pierces defense.' },
  'Punho dos Deuses': { name: 'Godfist', desc: 'Ultimate 2.00x martial blow with armor pierce.' },
  'Luz Sagrada': { name: 'Sacred Light', desc: 'Divine beam of 1.50x magic power that pierces defense.' },
  'Prece Curativa': { name: 'Healing Prayer', desc: 'Blessing that heals 1.75x HP and clears ally debuffs.' },
  'Julgamento Santo': { name: 'Holy Judgment', desc: 'Holy light of 2.00x magic power that pierces defense.' },
  'Luz Divina': { name: 'Divine Light', desc: 'Purity ray of 1.50x magic power that pierces defense.' },
  'Aura Celestial': { name: 'Celestial Aura', desc: 'Heals 1.75x HP and purifies the entire party.' },
  'Luz Suprema': { name: 'Supreme Light', desc: 'Sacred beam of 2.00x magic power that pierces defense.' },
  'Estouro Arcano': { name: 'Arcane Burst', desc: 'Arcane bolt of 1.50x magic power that pierces defense.' },
  'Dreno Caótico': { name: 'Chaos Drain', desc: 'Deals 1.75x magic damage and restores caster MP.' },
  'Meteoro Negro': { name: 'Dark Meteor', desc: 'Arcane blast of 2.00x magic power that pierces defense.' },
  'Explosão Astral': { name: 'Astral Blast', desc: 'Magic vortex of 1.50x power that pierces defense.' },
  'Singularidade': { name: 'Singularity', desc: 'Gravity collapse of 1.75x magic power with pierce.' },
  'Apocalipse': { name: 'Apocalypse', desc: 'Focused 2.00x spell that ignores enemy defense.' },
  'Estocada Arcana': { name: 'Arcane Thrust', desc: 'Spellblade 1.25x strike piercing 65 percent defense.' },
  'Lâmina Elemental': { name: 'Elemental Blade', desc: 'Enchanted 1.60x slash piercing 65 percent defense.' },
  'Magia Dupla': { name: 'Dualcast', desc: 'Hybrid 2.00x combo piercing 65 percent defense.' },
  'Corte Escarlate': { name: 'Scarlet Slash', desc: 'Master 1.25x blow piercing 65 percent defense.' },
  'Fusão Primordial': { name: 'Primal Fusion', desc: 'Deals 1.60x damage and heals the most wounded ally.' },
  'Mestre Rubro': { name: 'Crimson Master', desc: 'Hybrid 2.00x power piercing 65 percent defense.' },
  'Defesa Absoluta': { name: 'Absolute Guard', desc: 'Tactical 1.75x strike raising Protect for 2 turns.' },
  'Lâmina Sagrada': { name: 'Holy Blade', desc: 'Divine 2.00x strike with armor pierce.' },
  'Explosão Arcana': { name: 'Arcane Blast', desc: 'Arcane energy of 1.50x magic power piercing defense.' },
  'Dreno de Vida': { name: 'Life Drain', desc: 'Deals 1.75x magic damage and restores some HP.' },
  'Meteoro': { name: 'Meteor', desc: 'Arcane meteor of 2.00x magic power with pierce.' },
  'Chuva de Flechas': { name: 'Arrow Rain', desc: 'Precise 1.50x shot piercing enemy defense.' },
  'Flecha Perfurante': { name: 'Piercing Arrow', desc: '1.75x arrow that ignores enemy defense.' },
  'Tiro Fatal': { name: 'Fatal Shot', desc: 'Vital 2.00x shot with armor pierce.' },
  'Poção Explosiva': { name: 'Explosive Flask', desc: 'Volatile 1.25x flask piercing 65 percent defense.' },
  'Gás Tóxico': { name: 'Toxic Gas', desc: 'Chemical 1.55x cloud that applies Poison.' },
  'Elixir Místico': { name: 'Mystic Elixir', desc: 'Heals ally 2.20x, restores MP, and clears debuffs.' },
  'Soco Furacão': { name: 'Hurricane Punch', desc: 'Rapid 1.50x flurry piercing enemy defense.' },
  'Chute Relâmpago': { name: 'Lightning Kick', desc: 'Supersonic 1.75x kick piercing enemy defense.' },
  'Combo Infinito': { name: 'Infinite Combo', desc: 'Martial 2.00x chain with armor pierce.' },
  'Raio Laser': { name: 'Laser Beam', desc: 'Energy beam of 1.25x piercing 65 percent defense.' },
  'Torreta Móvel': { name: 'Mobile Turret', desc: 'Automated 1.60x shot piercing 65 percent defense.' },
  'Autodestruição': { name: 'Self-Destruct', desc: 'Experimental 2.00x warhead piercing 65 percent defense.' },
  'Disparo de Rifle': { name: 'Rifle Shot', desc: 'Free 1.75x sniper shot that generates 20 SP and pierces defense.' },
  'Drone Metralhador': { name: 'Gunner Drone', desc: 'Drone fires a 2.25x burst ignoring enemy defense.' },
  'Barreira de Drones': { name: 'Drone Barrier', desc: 'Drones heal 20 percent HP, boost SPD, Evasion, and Protect 2T.' },
  'Enxame de Drones': { name: 'Drone Swarm', desc: 'Drones strike every enemy on the arena for 2.35x power.' },
  'Tiro Carregado de Rifle': { name: 'Charged Rifle Shot', desc: 'Overcharged shot hitting all enemies for 2.85x power.' },
  'Rajada Dupla': { name: 'Dual Burst', desc: 'Free 1.95x burst that generates 20 SP and pierces defense.' },
  'Descarga Eletrica': { name: 'Shock Discharge', desc: 'Electrified 2.45x shot ignoring enemy defense.' },
  'Sobrevelocidade': { name: 'Overclock', desc: 'Boosts reflexes, heals 20 percent HP, SPD, MOV, Evasion, and Protect 2T.' },
  'Tempestade de Raios': { name: 'Lightning Storm', desc: 'Strikes all enemies with 2.55x shock blasts.' },
  'Chuva das Submetralhadoras': { name: 'SMG Rain', desc: 'Empties dual mags for 3.15x power against every enemy.' },
};

export const EN_COMBAT_MAGIC_DESCS: Record<string, string> = {
  Cura: 'Sacred prayer that restores an ally HP.',
  'Cura 2': 'Restores a large amount of HP to one ally.',
  Curaga: 'Sacred prayer that restores the whole party HP.',
  Remedio: 'Cures poison, burn, and debuffs on an ally.',
  Milagre: 'Supreme prayer restoring max HP and cleansing the party.',
  Brasa: 'Scorching flames dealing fire damage to the target.',
  Incendio: 'Intense fire blast with massive flame damage.',
  Gelo: 'Sharp ice spikes dealing freezing damage.',
  Nevasca: 'Deep blizzard dealing heavy glacial damage.',
  Trovoada: 'Fast lightning bolt with instant impact.',
  Trovao: 'Storming high-voltage lightning discharge.',
  Sismo: 'Global quake hitting all foes and lowering Defense.',
  Cometa: 'Rain of 3 meteors with a 3x3 astral explosion.',
  Fade: 'Primal holy light purging every enemy.',
  Flare: 'Supreme thermonuclear blast with devastating fire damage.',
  Escudo: 'Wraps an ally in Protect for 2 turns, cutting damage 65 percent.',
  Furia: 'Energizes an ally, boosting Battle Power 25 percent for 3 turns.',
  Pressa: 'Boosts Speed 30 percent and Movement by 1 for 3 turns.',
  Lentidao: 'Cuts target Speed 30 percent and Movement by 1 for 3 turns.',
  Sono: 'Puts the target to sleep for 2 turns or until hit.',
  Veneno: 'Poisons the target, draining 5 percent HP per turn.',
  Geada: 'Freezes the target for 1 turn and applies Slow on thaw.',
  Cegueira: 'Blinds the target, giving a 40 percent miss chance.',
  Silencio: 'Blocks spells and techniques for 3 turns.',
  Desarmar: 'Breaks stance, lowering target Defense 25 percent for 3 turns.',
};

export const EN_COMBAT_PHRASES: Record<string, string> = {
  'Colapso Sem Roteiro': 'Unscripted Collapse',
  'Rajada de Submetralhadora': 'SMG Burst',
  'Supernova do Apocalipse': 'Apocalypse Supernova',
  'Vórtice do Fim dos Tempos': 'End-of-Time Vortex',
  'Grito Primordial da Destruição': 'Primal Cry of Destruction',
  'Colapso do Cosmos': 'Cosmos Collapse',
  'Raio do Juízo Final': 'Doomsday Beam',
  'Julgamento Apocalíptico do Arauto': 'Herald Apocalyptic Judgment',
  'Cetro da Perdição': 'Scepter of Ruin',
  'Sopro Elétrico Primordial': 'Primal Shock Breath',
  'Presas Venenosas do Firmamento': 'Skyvenom Fangs',
  'Tempestade Elétrica Celestial': 'Celestial Shockstorm',
  'Bote Aéreo Eletrizante': 'Shocking Dive',
  'Maremoto Devastador do Abismo': 'Abyssal Tidal Wave',
  'Tentáculos Esmagadores': 'Crushing Tentacles',
  'Canto Hipnótico do Abismo': 'Abyssal Siren Song',
  'Chicote de Água Abissal': 'Abyssal Water Whip',
  'Inferno das Seis Lâminas de Fogo': 'Six-Blade Inferno',
  'Dança Magmática Incandescente': 'Molten Magma Dance',
  'Onda Calorífica Eruptiva': 'Eruptive Heat Wave',
  'Presas Incandescentes': 'Incandescent Fangs',
  'Necro-Pulso do Sepulcro': 'Sepulcher Necro-Pulse',
  'Ceifador de Almas': 'Soul Reaper',
  'Desmoronamento da Caverna': 'Cave-In Collapse',
  'Martelo de Obsidiana': 'Obsidian Hammer',
  'Julgamento das Sombras': 'Shadow Judgment',
  'Lâmina do Abismo Profano': 'Unholy Abyss Blade',
  'Dança Fantasmagórica das Lâminas': 'Phantom Blade Dance',
  'Estocada do Vazio Espectral': 'Spectral Void Thrust',
  'Vendaval Cortante da Gárgula': 'Gargoyle Gale Slash',
  'Garras Petrificantes': 'Petrifying Claws',
  'Impacto Sísmico de Rocha': 'Seismic Rock Slam',
  'Punho Demolidor de Granito': 'Granite Wrecker Fist',
  'Sopro Primordial Ancestral': 'Ancient Primal Breath',
  'LUTA SEM RECOMPENSA - TODO ESSE ESFORÇO PRA NADA': 'ZERO REWARD FIGHT - ALL THAT EFFORT FOR NOTHING',
  'Mulher Misteriosa ativa Sobrevelocidade!': 'Mysterious Woman activates Overclock!',
  'Sobrevelocidade! Raios dimensionais cercam a Mulher Misteriosa!': 'Overclock! Dimensional lightning surrounds Mysterious Woman!',
  'Escudo reduziu o impacto!': 'Protect softened the blow!',
  'Errou devido à Cegueira!': 'Missed due to Blind!',
  'Bloqueio Mágico total!': 'Total Magic Block!',
  'Bloqueio Mágico!': 'Magic Block!',
  'Bloqueio Magico!': 'Magic Block!',
  'Defesa dos inimigos quebrada!': 'Enemy defense shattered!',
  'Grupo curado e purificado!': 'Party healed and purified!',
  'Grupo purificado e restaurado!': 'Party purified and restored!',
  'Efeitos negativos purificados!': 'Negative effects cleared!',
  'Pressa e Escudo ativados!': 'Haste and Protect active!',
  'Escudo ativado!': 'Protect active!',
  'Fúria ativada!': 'Berserk active!',
  'Pressa ativada!': 'Haste active!',
  'Chamado SOS!': 'SOS Call!',
  'Cura Sombria!': 'Dark Heal!',
  'Grito de Guerra!': 'War Cry!',
  'Silêncio impede conjurar magias!': 'Silence blocks spellcasting!',
  'Afinidades Desconhecidas': 'Affinities Unknown',
  'Novas fraquezas descobertas!': 'New weaknesses discovered!',
};

export const EN_DEBUFF_LABELS: Record<string, { icon: string; label: string; expire: (n: string) => string }> = {
  burn: { icon: 'BURN', label: 'BURN', expire: (n) => `Burn on ${n} faded!` },
  poison: { icon: 'PSN', label: 'POISON', expire: (n) => `Poison on ${n} wore off!` },
  freeze: { icon: 'FRZ', label: 'FROZEN', expire: (n) => `The ice on ${n} melted!` },
  sleep: { icon: 'SLP', label: 'SLEEP', expire: (n) => `${n} woke up!` },
  slow: { icon: 'SLW', label: 'SLOW', expire: (n) => `Slow on ${n} wore off!` },
  blind: { icon: 'BLD', label: 'BLIND', expire: (n) => `${n} can see again!` },
  silence: { icon: 'SIL', label: 'SILENCE', expire: (n) => `Silence on ${n} faded!` },
  break_def: { icon: 'BRK', label: 'DISARMED', expire: (n) => `${n} recovered stance!` },
  shield: { icon: 'SHD', label: 'PROTECT', expire: (n) => `Protect on ${n} faded!` },
  buff_atk: { icon: 'ATK+', label: 'BERSERK', expire: (n) => `Berserk on ${n} faded!` },
  buff_def: { icon: 'DEF+', label: 'GUARD', expire: (n) => `Defense boost on ${n} faded!` },
  haste: { icon: 'SPD+', label: 'HASTE', expire: (n) => `Haste on ${n} faded!` },
};

export function translateCombatTag(tag: string, lang: 'pt' | 'en'): string {
  if (lang !== 'en' || !tag) return tag;
  return EN_COMBAT_TAGS[tag] || EN_COMBAT_TAGS[tag.toUpperCase()] || tag;
}

export function translateCombatSkillName(name: string, lang: 'pt' | 'en'): string {
  if (lang !== 'en' || !name) return name;
  return EN_COMBAT_SKILLS[name]?.name || name;
}

export function translateCombatSkillDesc(name: string, desc: string, lang: 'pt' | 'en'): string {
  if (lang !== 'en') return desc;
  return EN_COMBAT_SKILLS[name]?.desc || desc;
}

export function translateCombatMagicDesc(id: string, desc: string, lang: 'pt' | 'en'): string {
  if (lang !== 'en') return desc;
  return EN_COMBAT_MAGIC_DESCS[id] || desc;
}

export function translateCombatMagicCategory(cat: string, lang: 'pt' | 'en'): string {
  if (lang !== 'en') return cat;
  return EN_MAGIC_CATEGORIES[cat] || cat;
}

export function translateCombatPopup(val: string, lang: 'pt' | 'en'): string {
  if (lang !== 'en' || !val) return val;
  let out = String(val);

  // Exact standalone status / feedback popups
  const exactMap: Record<string, string> = {
    'ESCUDO!': 'PROTECT!',
    'BLOQ!': 'BLOCK!',
    'BLOQ 100!': 'BLOCK 100!',
    'IMUNE!': 'IMMUNE!',
    'ESQUIVOU!': 'EVADE!',
    'ERROU!': 'MISS!',
    'DEBUFF!': 'DEBUFF!',
    'BUFF!': 'BUFF!',
    'FALHOU!': 'FAILED!',
    'LENTO!': 'SLOW!',
    'SONO!': 'SLEEP!',
    'VENENO!': 'POISON!',
    'CONGELADO!': 'FROZEN!',
    'CEGO!': 'BLIND!',
    'SILÊNCIO!': 'SILENCE!',
    'SILENCIO!': 'SILENCE!',
    'DESARMADO!': 'DISARMED!',
    'SEM EFEITO': 'NO EFFECT',
    'CURADO!': 'CURED!',
    'PURIFICADO': 'PURIFIED',
    'HP MÁX!': 'MAX HP!',
    'HP MAXIMO!': 'MAX HP!',
    'MP MAXIMO!': 'MAX MP!',
    'HP E MP MAXIMOS!': 'MAX HP & MP!',
    'ESCUDO 2T': 'PROTECT 2T',
    'FÚRIA ATK+': 'BERSERK ATK+',
    'FURIA ATK+': 'BERSERK ATK+',
    'PRESSA VEL+': 'HASTE SPD+',
    'VENENO CURADO': 'POISON CURED',
    'CEGUEIRA CURADA': 'BLIND CURED',
    'DESCONGELADO': 'THAWED',
    'SILENCIO CURADO': 'SILENCE CURED',
    'LENTIDAO REMOVIDA': 'SLOW REMOVED',
    'QUEIMADURA CURADA': 'BURN CURED',
  };
  if (exactMap[out]) return exactMap[out];

  // Compound item/heal/damage popup replacements
  out = out
    .replace(/\bREVIVEU\b/g, 'REVIVED')
    .replace(/\bHP E MP MAXIMOS!/g, 'MAX HP & MP!')
    .replace(/\bHP MAXIMO!/g, 'MAX HP!')
    .replace(/\bMP MAXIMO!/g, 'MAX MP!')
    .replace(/\bHP MÁX!/g, 'MAX HP!')
    .replace(/\bHP PRESSA ESCUDO\b/g, 'HP HASTE SHIELD')
    .replace(/\bHP CURADO\b/g, 'HP CURED')
    .replace(/\bHP BUFF\b/g, 'HP BUFF')
    .replace(/\bVENENO CURADO\b/g, 'POISON CURED')
    .replace(/\bCEGUEIRA CURADA\b/g, 'BLIND CURED')
    .replace(/\bDESCONGELADO\b/g, 'THAWED')
    .replace(/\bSILENCIO CURADO\b/g, 'SILENCE CURED')
    .replace(/\bLENTIDAO REMOVIDA\b/g, 'SLOW REMOVED')
    .replace(/\bQUEIMADURA CURADA\b/g, 'BURN CURED')
    .replace(/\bPURIFICADO\b/g, 'PURIFIED')
    .replace(/\bCRIT FRAQ!/g, 'CRIT WEAK!')
    .replace(/\bCRIT ÁREA!/g, 'CRIT AOE!')
    .replace(/\bCRIT AREA!/g, 'CRIT AOE!')
    .replace(/\bQUEBRA DEF!/g, 'DEF BREAK!')
    .replace(/\bBLOQ 100!/g, 'BLOCK 100!')
    .replace(/\bIMUNE!/g, 'IMMUNE!')
    .replace(/\bABSORVE!/g, 'ABSORB!')
    .replace(/\bESCUDO!/g, 'PROTECT!')
    .replace(/\bBLOQ!/g, 'BLOCK!')
    .replace(/\bFRAQ!/g, 'WEAK!')
    .replace(/\bRESIST!/g, 'RESIST!')
    .replace(/\bÁREA!/g, 'AOE!')
    .replace(/\bAREA!/g, 'AOE!')
    .replace(/\bVEL\b/g, 'SPD')
    .replace(/ e \+(\d+ SP)/g, ' & +$1')
    .replace(/ e \+(\d+ MP)/g, ' & +$1');

  return out;
}

const translateBattleName = (name: string): string => {
  const n = name.trim();
  const spellMap: Record<string, string> = {
    'Cura': 'Cure',
    'Cura 2': 'Cura',
    'Curaga': 'Curaga',
    'Vida': 'Life',
    'Remédio': 'Esuna',
    'Remedio': 'Esuna',
    'Milagre': 'Miracle',
    'Brasa': 'Fire',
    'Incêndio': 'Fira',
    'Incendio': 'Fira',
    'Gelo': 'Blizzard',
    'Nevasca': 'Blizzara',
    'Trovoada': 'Thunder',
    'Trovão': 'Thundara',
    'Trovao': 'Thundara',
    'Sismo': 'Quake',
    'Cometa': 'Comet',
    'Fade': 'Holy',
    'Flare': 'Flare',
    'Escudo': 'Protect',
    'Bio Veneno': 'Bio Poison',
    'Cegueira': 'Blind',
    'Fúria': 'Berserk',
    'Furia': 'Berserk',
    'Sono': 'Sleep',
    'Lentidão': 'Slow',
    'Lentidao': 'Slow',
    'Desarmar': 'Disarm',
    'Pressa': 'Haste',
    'Geada': 'Frost',
    'Silêncio': 'Silence',
    'Silencio': 'Silence',
    'Fogo': 'Fire',
    'Terra': 'Earth',
    'Luz': 'Holy',
    'Veneno': 'Poison',
    'VENENO': 'POISON',
    'CONGELADO': 'FROZEN',
    'QUEIMADURA': 'BURN',
    'CEGUEIRA': 'BLIND',
    'LENTIDÃO': 'SLOW',
    'LENTIDAO': 'SLOW',
    'SILÊNCIO': 'SILENCE',
    'SILENCIO': 'SILENCE',
    'DESARMADO': 'DISARMED',
    'SONO': 'SLEEP',
    'ESCUDO': 'PROTECT',
    'FÚRIA': 'BERSERK',
    'FURIA': 'BERSERK',
    'PRESSA': 'HASTE',
  };
  return spellMap[n] || EN_COMBAT_SKILLS[n]?.name || EN_COMBAT_PHRASES[n] || n;
};

const translateElementName = (el: string): string => {
  const n = el.trim();
  const elemMap: Record<string, string> = {
    Fogo: 'Fire',
    Gelo: 'Ice',
    'Trovão': 'Lightning',
    Trovao: 'Lightning',
    Terra: 'Earth',
    Luz: 'Holy',
    Veneno: 'Poison',
  };
  return elemMap[n] || n;
};

export function translateCombatText(text: string, lang: 'pt' | 'en'): string {
  if (lang !== 'en' || !text) return text;
  if (EN_COMBAT_PHRASES[text]) return EN_COMBAT_PHRASES[text];
  const exMatch = text.match(/^(.+)!$/);
  if (exMatch) {
    const inner = exMatch[1];
    if (EN_COMBAT_SKILLS[inner]) return `${EN_COMBAT_SKILLS[inner].name}!`;
    if (EN_COMBAT_PHRASES[inner]) return `${EN_COMBAT_PHRASES[inner]}!`;
    const mapped = translateBattleName(inner);
    if (mapped !== inner) return `${mapped}!`;
  }
  const absorbedHeal = text.match(/^(.+?) absorveu (.+?) e recuperou (\d+) HP!$/);
  if (absorbedHeal) return `${absorbedHeal[1]} absorbed ${translateBattleName(absorbedHeal[2])} and recovered ${absorbedHeal[3]} HP!`;
  const absorbedSingle = text.match(/^(.+?) absorveu (.+?)!$/);
  if (absorbedSingle) return `${absorbedSingle[1]} absorbed ${translateBattleName(absorbedSingle[2])}!`;
  const absorbedMany = text.match(/^(\d+) inimigos absorveram (.+?)!$/);
  if (absorbedMany) return `${absorbedMany[1]} enemies absorbed ${translateBattleName(absorbedMany[2])}!`;
  const immuneSingle = text.match(/^(.+?) tem imunidade total a (.+?)!$/);
  if (immuneSingle) return `${immuneSingle[1]} is completely immune to ${translateElementName(immuneSingle[2])}!`;
  const immuneMany = text.match(/^Inimigos imunes a (.+?)!$/);
  if (immuneMany) return `Enemies immune to ${translateElementName(immuneMany[1])}!`;
  const discWeakElem = text.match(/^Fraqueza descoberta: (.+?) - (.+?)!$/);
  if (discWeakElem) return `Weakness discovered: ${translateBattleName(discWeakElem[1])} - ${translateElementName(discWeakElem[2])}!`;
  const discWeakOnly = text.match(/^Fraqueza descoberta: (.+?)!$/);
  if (discWeakOnly) return `Weakness discovered: ${translateBattleName(discWeakOnly[1])}!`;
  const burn = text.match(/^(.+?) sofreu Queimadura!$/);
  if (burn) return `${burn[1]} took Burn damage!`;
  const psn = text.match(/^(.+?) sofreu Veneno!$/);
  if (psn) return `${psn[1]} took Poison damage!`;
  const thaw = text.match(/^O gelo sobre (.+?) derreteu, mas deixou Lentidão!$/);
  if (thaw) return `Ice on ${thaw[1]} melted, leaving Slow!`;
  const succ = text.match(/^(.+?) sucumbiu ao debuff!$/);
  if (succ) return `${succ[1]} succumbed to a debuff!`;
  const stun = text.match(/^(.+?) está (congelado no gelo|dormindo profundamente) e não pode agir!$/);
  if (stun) return `${stun[1]} is ${stun[2].includes('congelado') ? 'frozen solid' : 'fast asleep'} and cannot act!`;
  const defBrk = text.match(/^Defesa de (.+?) quebrada!$/);
  if (defBrk) return `${defBrk[1]} defense shattered!`;
  const woke = text.match(/^(.+?) acordou do sono!$/);
  if (woke) return `${woke[1]} woke up!`;
  const act = text.match(/^(.+?) ativado!$/);
  if (act) return `${translateBattleName(act[1])} active!`;
  const res = text.match(/^(.+?) resistida!$/);
  if (res) return `${translateBattleName(res[1])} resisted!`;
  const appShort = text.match(/^(.+?) aplicado!$/);
  if (appShort) return `${translateBattleName(appShort[1])} applied!`;
  const app = text.match(/^(.+?) aplicado em (.+?)!$/);
  if (app) return `${translateBattleName(app[1])} applied to ${app[2]}!`;
  const aff = text.match(/^(.+?) sofreu (.+?)!$/);
  if (aff) return `${aff[1]} was hit with ${translateBattleName(aff[2])}!`;
  const poi = text.match(/^(.+?) foi envenenado!$/);
  if (poi) return `${poi[1]} was poisoned!`;
  const frz = text.match(/^(.+?) foi congelado!$/);
  if (frz) return `${frz[1]} was frozen!`;
  const slp = text.match(/^(.+?) adormeceu!$/);
  if (slp) return `${slp[1]} fell asleep!`;
  const bld = text.match(/^(.+?) ficou cego!$/);
  if (bld) return `${bld[1]} was blinded!`;
  const sil = text.match(/^(.+?) foi silenciado!$/);
  if (sil) return `${sil[1]} was silenced!`;
  const expBurn = text.match(/^O efeito de Queimadura em (.+?) apagou!$/);
  if (expBurn) return `Burn on ${expBurn[1]} faded!`;
  const expPsn = text.match(/^O efeito de Veneno em (.+?) passou!$/);
  if (expPsn) return `Poison on ${expPsn[1]} wore off!`;
  const expIce = text.match(/^O gelo sobre (.+?) derreteu!$/);
  if (expIce) return `The ice on ${expIce[1]} melted!`;
  const expSlw = text.match(/^O efeito de Lentidão em (.+?) passou!$/);
  if (expSlw) return `Slow on ${expSlw[1]} wore off!`;
  const expBld = text.match(/^A visão de (.+?) foi restaurada!$/);
  if (expBld) return `${expBld[1]} can see again!`;
  const expSil = text.match(/^O efeito de Silêncio em (.+?) dissipou!$/);
  if (expSil) return `Silence on ${expSil[1]} faded!`;
  const expBrk = text.match(/^A postura de (.+?) se recuperou!$/);
  if (expBrk) return `${expBrk[1]} recovered stance!`;
  return text;
}

