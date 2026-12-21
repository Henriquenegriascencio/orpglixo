// English localization for all Town NPCs (Cornelia, Pravoca, Gaia).
// Keyed by NPC id for rock-solid exact mapping without touching town data files.

export interface LocalizedNpcData {
  name?: string;
  role?: string;
  dialogue: string[];
}

export const EN_TOWN_NPCS: Record<string, LocalizedNpcData> = {
  // === CORNELIA ===
  cornelia_king: {
    name: 'King of Cornelia',
    role: 'Generic Monarch of the Realm',
    dialogue: [
      'Oh, brave adventurers! I am the King of Cornelia, entirely generic ruler of these lands!',
      'As stated before, the Royal Bridge beyond Prelude Cave can only be lowered once the Prelude Gargoyle is defeated.',
      'Cross the eastern river bridge, enter Prelude Cave, and return here victorious!',
    ],
  },
  cornelia_castle_guard_l: {
    name: 'Royal Guard Alistair',
    role: 'Throne Sentry',
    dialogue: [
      'Maintain proper posture before His Majesty!',
      'He rehearsed that dramatic speech about the Prelude Gargoyle all week long!',
    ],
  },
  cornelia_castle_guard_r: {
    name: 'Royal Guard Bertram',
    role: 'Throne Sentry',
    dialogue: [
      'Nobody crosses the Royal Bridge past Prelude Cave without express throne authorization!',
      'The second the Prelude Gargoyle falls, His Majesty promised to lower the bridge and hand over an old kingdom map.',
    ],
  },
  cornelia_castle_chancellor: {
    name: 'Chancellor Genildo',
    role: 'Royal Advisor',
    dialogue: [
      'Cornelian bureaucracy strictly follows the Classic RPG Handbook.',
      'First you talk to the King, then you beat up the first cave boss, and only then do you earn a lowered bridge and a map!',
    ],
  },
  cornelia_castle_noble_f: {
    name: 'Lady Beatriz',
    role: 'Court Noble',
    dialogue: [
      'These castle halls welcome bards and travelers from every corner of Eldoria.',
      'How lovely to see fresh faces strolling through the royal court!',
    ],
  },
  cornelia_castle_monk: {
    name: 'Friar Aurelio',
    role: 'Royal Chaplain',
    dialogue: [
      'I pray every day for the safety of travelers and the harmony of the four crystals.',
    ],
  },
  cornelia_castle_page: {
    name: 'Page Theo',
    role: 'Crown Messenger',
    dialogue: [
      'I run royal scrolls to the guards without dropping a single one!',
      'One day I am going to become a knight just like Sir Ronald!',
    ],
  },
  cornelia_house_marta: {
    name: 'Lady Marta',
    role: 'Noble Matriarch',
    dialogue: [
      'Welcome to our royal manor!',
      'The stone hearth keeps the hall cozy, our west library holds old records, and the east suite is ready for rest.',
      'Feel free to poke around every room of the house!',
    ],
  },
  cornelia_house_scholar: {
    name: 'Tutor Ernesto',
    role: 'Family Archivist',
    dialogue: [
      'This library stores ancient records of every bridge, castle, and village in the kingdom.',
    ],
  },
  cornelia_house_maid: {
    name: 'Housekeeper Clara',
    role: 'Manor Caretaker',
    dialogue: [
      'I just brewed hot tea and fluffed all the pillows for guests.',
    ],
  },
  cornelia_house_cat: {
    name: 'Mingau the Cat',
    role: 'Manor Mascot',
    dialogue: [
      'Meow! Looks very happy soaking up the fireplace heat!',
    ],
  },
  cornelia_shop_merchant: {
    name: 'Master Barnabe',
    role: 'Shopkeeper and Alchemist',
    dialogue: [
      'Hello noble adventurers! Welcome to the Royal Emporium potion counter.',
      'We stock healing potions, phoenix downs, and the exclusive Royal Banner of Cornelia, great for leading dungeon pushes!',
      'Talk to me at the U-shaped counter to pick your items!',
    ],
  },
  cornelia_shop_customer_1: {
    name: 'Customer Sofia',
    role: 'Cornelia Resident',
    dialogue: [
      'Came to grab a few tonics and potions before visiting my relatives.',
    ],
  },
  cornelia_shop_scholar: {
    name: 'Alchemist Ivo',
    role: 'Regular Customer',
    dialogue: [
      'Master Barnabe always sets aside the finest ether vials in the capital.',
    ],
  },
  cornelia_shop_dog: {
    name: 'Duke the Dog',
    role: 'Shop Guardian',
    dialogue: [
      'Woof woof! Wagging his tail right beside the counter!',
    ],
  },
  cornelia_toolsmith_vorn: {
    name: 'Blacksmith Vorn',
    role: 'Master Armorer',
    dialogue: [
      'Greetings warriors! Welcome to the Cornelia Royal Forge.',
      'Our twin furnaces temper cast iron, shields, armor, and steel for the knights of the realm.',
      'Step up to the counter to gear up with sturdy blades and armor!',
    ],
  },
  cornelia_forge_apprentice: {
    name: 'Apprentice Pedro',
    role: 'Forge Helper',
    dialogue: [
      'I keep the fires roaring while Master Vorn works the steel.',
    ],
  },
  cornelia_forge_guard: {
    name: 'Corporal Renato',
    role: 'Guard Customer',
    dialogue: [
      'Nothing beats the shine of a freshly polished shield from the Royal Forge!',
    ],
  },
  cornelia_inn_cedric: {
    name: 'Innkeeper Cedric',
    role: 'Inn Host',
    dialogue: [
      'Welcome to the Royal Inn!',
      'We have two private rooms plus the tavern hall for your whole squad.',
      'Speak with me at the side counter or hop in the beds to restore full HP and MP!',
    ],
  },
  cornelia_inn_bard: {
    name: 'Minstrel Hugo',
    role: 'Tavern Musician',
    dialogue: [
      'Every town in Eldoria has a great story just begging to become a song!',
    ],
  },
  cornelia_inn_traveler: {
    name: 'Traveler Arthur',
    role: 'Visiting Merchant',
    dialogue: [
      'The beds at the Royal Inn are the comfiest along the entire road!',
    ],
  },
  cornelia_inn_guest: {
    name: 'Guest Livia',
    role: 'Traveling Lady',
    dialogue: [
      'This back room is so quiet and cozy.',
    ],
  },
  cornelia_inn_cat: {
    name: 'Luna the Cat',
    role: 'Inn Mascot',
    dialogue: [
      'Meow! Purring softly right next to the pillows!',
    ],
  },
  cornelia_gate_guard_1: {
    name: 'Gate Guard Marcos',
    role: 'South Gate Sentry',
    dialogue: [
      'Greetings, brave travelers! Welcome to the City of Cornelia!',
      'Head up the main avenue over the canal bridge to the grand Castle of Cornelia. His Majesty awaits heroes!',
    ],
  },
  cornelia_gate_guard_2: {
    name: 'Gate Guard Bruno',
    role: 'South Gate Sentry',
    dialogue: [
      'Halt! Oh, you folks totally look like adventure protagonists!',
      'Report to Cornelia Castle up north before heading out toward Prelude Cave in the east!',
    ],
  },
  cornelia_castle_guard_ext_1: {
    name: 'Royal Sentry Hector',
    role: 'Castle Guard',
    dialogue: [
      'Here is the entrance to Cornelia Castle! Head through the main door to speak with the King.',
    ],
  },
  cornelia_castle_guard_ext_2: {
    name: 'Royal Sentry Lucas',
    role: 'Castle Guard',
    dialogue: [
      'His Majesty is on the throne right inside. He has not stopped talking about the Prelude Gargoyle.',
    ],
  },
  cornelia_elder: {
    name: 'Lord Aldus',
    role: 'Governor of the Realm',
    dialogue: [
      'Greetings, heroes of Eldoria! The King awaits you right up north inside the Castle!',
      'The river bridge to Prelude Cave is open, yet the Royal Bridge beyond it stays raised until the Prelude Gargoyle falls!',
      'Gear up at the local shops and speak with His Majesty before departing!',
    ],
  },
  cornelia_guard: {
    name: 'Sir Ronald',
    role: 'Guard Captain',
    dialogue: [
      'I patrol the main walkway keeping citizens and merchants safe.',
      'Our northeast shop sells the Royal Banner of Cornelia, a battle item that boosts attack and defense for the whole party!',
      'Pick up steel gear at the southwest forge before facing the Prelude Gargoyle!',
    ],
  },
  cornelia_scholar: {
    name: 'Master Elena',
    role: 'Royal Historian',
    dialogue: [
      'Cornelia is the heart of the continent. The north castle stores old maps the King only hands out to helpers of the crown.',
      'Rumor says Pravoca stocks unique combat tools you cannot find in any other town.',
      'Explore every town carefully to uncover exclusive gear for your trip!',
    ],
  },
  cornelia_citizen: {
    name: 'Tobias',
    role: 'Traveling Merchant',
    dialogue: [
      'I traveled from faraway lands just to admire Cornelia Castle and its grand canal.',
      'The Royal Energy Tonic sold here restores HP and special points right in the middle of combat.',
      'Take advantage of the free rest at the southeast inn to recover all your strength!',
    ],
  },
  cornelia_girl: {
    name: 'Little Clara',
    role: 'Dreamy Kid',
    dialogue: [
      'The square fountain is so refreshing and the castle behind it is gigantic!',
      'When I grow up I want to be a great mage and learn every spell in Eldoria!',
    ],
  },

  // === PRAVOCA ===
  pravoca_house_engineer: {
    name: 'Foreman Edgar',
    role: 'Mine Engineer',
    dialogue: [
      'Welcome to the miners lodge!',
      'I chart ore tunnels at the engineering table while the crew rests in the dorm next door.',
      'Feel free to check the pantry supplies in the southeast corner!',
    ],
  },
  pravoca_house_miner_1: {
    name: 'Miner Borin',
    role: 'Mine Worker',
    dialogue: [
      'After a long shift down in the caves, nothing beats kicking back in the cabin.',
    ],
  },
  pravoca_house_wife: {
    name: 'Mrs. Nair',
    role: 'Lodge Cook',
    dialogue: [
      'I always keep hot soup simmering by the hearth for the whole crew!',
    ],
  },
  pravoca_house_dog: {
    name: 'Sparky the Dog',
    role: 'Miners Mascot',
    dialogue: [
      'Woof woof! Definitely caught a whiff of roast meat!',
    ],
  },
  pravoca_shop_silas: {
    name: 'Merchant Silas',
    role: 'Reagent Clerk',
    dialogue: [
      'Welcome to the Pravoca Explosives and Minerals Emporium!',
      'We carry genuine Volcanic Powder Bombs that blast every monster at once, plus Ember Elixirs!',
      'Step up to the L-counter in the northeast corner to restock your pack!',
    ],
  },
  pravoca_shop_pirate: {
    name: 'Sailor Jack',
    role: 'Harbor Regular',
    dialogue: [
      'Silas supplies are famous all along the southern coast!',
    ],
  },
  pravoca_shop_customer: {
    name: 'Customer Tito',
    role: 'Excavator',
    dialogue: [
      'I always pack extra antidotes and potions before heading down into the shafts.',
    ],
  },
  pravoca_shop_bird: {
    name: 'Pico the Parrot',
    role: 'Emporium Mascot',
    dialogue: [
      'Squawk! Happy shopping, travelers!',
    ],
  },
  pravoca_toolsmith_thorne: {
    name: 'Blacksmith Thorne',
    role: 'Master Smith',
    dialogue: [
      'Welcome to the Pravoca Volcanic Forge!',
      'I work tempered alloys in twin furnaces: flame swords, steel armor, shields, and tridents.',
      'Step up to the center bench to check out fire-forged weaponry!',
    ],
  },
  pravoca_forge_apprentice: {
    name: 'Apprentice Caio',
    role: 'Young Smith',
    dialogue: [
      'The heat never dies here! Every blade gets a special temper!',
    ],
  },
  pravoca_forge_guard: {
    name: 'Guard Bento',
    role: 'Workshop Visitor',
    dialogue: [
      'Dropped by to inspect Master Thorne brand new tempered steel armor.',
    ],
  },
  pravoca_inn_wendy: {
    name: 'Innkeeper Wendy',
    role: 'Head Innkeeper',
    dialogue: [
      'Welcome to the Pravoca Ember Inn!',
      'Our central hearth and heated west dorm guarantee deep rest after long treks.',
      'Chat with me at the east bar or hop into the beds to recover fully!',
    ],
  },
  pravoca_inn_pirate: {
    name: 'Captain Duda',
    role: 'Old Sea Dog',
    dialogue: [
      'After crossing the channel, the ember hearth warms you straight to the bone!',
    ],
  },
  pravoca_inn_monk: {
    name: 'Monk Kenji',
    role: 'Road Pilgrim',
    dialogue: [
      'I found rare quiet and solid rest inside this cozy lodge.',
    ],
  },
  pravoca_inn_kid: {
    name: 'Young Leo',
    role: 'Inn Helper',
    dialogue: [
      'I help Innkeeper Wendy deliver warm snacks to every table!',
    ],
  },
  pravoca_inn_dog: {
    name: 'Ember the Dog',
    role: 'Inn Mascot',
    dialogue: [
      'Woof! Happily guarding the inn doorway.',
    ],
  },
  pravoca_overseer: {
    name: 'Master Garrick',
    role: 'Mine Inspector',
    dialogue: [
      'Greetings, adventurers! Our sulfur and iron mines supply all of Eldoria.',
      'Over at the northeast explosives emporium we stock the mighty Volcanic Powder Bomb!',
      'Grab an Ember Elixir too to restore HP and bravery points!',
    ],
  },
  pravoca_sage: {
    name: 'Scholar Valerius',
    role: 'Mountain Geologist',
    dialogue: [
      'The peaks northwest of Pravoca hide ancient secrets and fearsome beast lairs.',
      'To the south stands the famed Citadel of Challenges, testing the boldest warriors.',
      'Visit the Great Volcanic Forge on the upper terrace before heading out!',
    ],
  },
  pravoca_merchant: {
    name: 'Bartholomew',
    role: 'Metal Trader',
    dialogue: [
      'Our volcanic forge crafts blades tempered in raw mountain heat.',
      'The Flame Sword sold here slices right through the air with roaring fire.',
      'Outfit your whole squad with Pravoca steel to stay ahead!',
    ],
  },
  pravoca_miner: {
    name: 'Thorin the Miner',
    role: 'Underground Worker',
    dialogue: [
      'Mining is brutal work, yet it brings up the ore keeping every town alive.',
      'After a rough shift in the coal shafts, the Ember Inn to the southeast is pure heaven.',
      'Enjoy your stay and chat with all the local masters!',
    ],
  },
  pravoca_girl: {
    name: 'Lia of the Mines',
    role: 'Young Explorer',
    dialogue: [
      'Runoff from the forges turns the pond outside the inn into a warm thermal spring!',
      'One day I want to climb up to the Elven Sanctuary of Gaia and see the world from above!',
    ],
  },

  // === GAIA ===
  gaia_house_sage: {
    name: 'Starwatcher Sage',
    role: 'Observatory Keeper',
    dialogue: [
      'Greetings, wanderers of the stars!',
      'This observatory studies constellations, our west library, and the four sacred temples of Eldoria.',
      'May the wisdom of the celestial peaks guide your climb!',
    ],
  },
  gaia_house_elf: {
    name: 'Archivist Mira',
    role: 'Keeper of Books',
    dialogue: [
      'I catalog ancient star maps drafted by the very first elves of Gaia.',
    ],
  },
  gaia_house_monk: {
    name: 'Sage Kael',
    role: 'Highland Disciple',
    dialogue: [
      'The crisp mountain wind clears the mind for studying the cosmos.',
    ],
  },
  gaia_house_bird: {
    name: 'Celestial Owl',
    role: 'Retreat Messenger',
    dialogue: [
      'Hoo! The owl blinks its shining eyes serenely.',
    ],
  },
  gaia_shop_orion: {
    name: 'Sage Orion',
    role: 'Arcane Alchemist',
    dialogue: [
      'Celestial greetings! Welcome to the Highland Arcane Apothecary.',
      'We stock the legendary Celestial Gravity Orb, able to crush enemy hordes with astral force, and Starlight Nectar!',
      'Check the raised center counter to claim these divine relics!',
    ],
  },
  gaia_shop_elf: {
    name: 'Healer Ira',
    role: 'Celestial Herbalist',
    dialogue: [
      'Every herb here is picked beneath the purest mountain dew.',
    ],
  },
  gaia_shop_noble: {
    name: 'Lady Selena',
    role: 'Highland Customer',
    dialogue: [
      'I hiked all the way to Gaia solely to pack some Starlight Nectar.',
    ],
  },
  gaia_shop_cat: {
    name: 'Star the Cat',
    role: 'Apothecary Mascot',
    dialogue: [
      'Meow! Sparkles like a speck of stardust!',
    ],
  },
  gaia_toolsmith_hephaestus: {
    name: 'Master Hephaestus',
    role: 'Mythic Armorer',
    dialogue: [
      'Welcome to the Highland Sacred Forge!',
      'At the altar behind me we temper Excalibur, mythril armor, divine shields, and the legendary Masamune.',
      'Speak with me at the ceremonial counter for the realm supreme gear!',
    ],
  },
  gaia_forge_apprentice: {
    name: 'Forger Elen',
    role: 'Mythril Apprentice',
    dialogue: [
      'Shaping mythril takes patience, a light hand, and the exact shade of blue flame.',
    ],
  },
  gaia_forge_guard: {
    name: 'Sentry Aron',
    role: 'Temple Guard',
    dialogue: [
      'No workshop anywhere in Eldoria forges blades as pure as these.',
    ],
  },
  gaia_inn_alistair: {
    name: 'Guardian Alistair',
    role: 'Priest of Rest',
    dialogue: [
      'Welcome to the Gaia Sanctuary of Rest.',
      'Our twin meditation wings fully restore body vitality and arcane power.',
      'Talk with me at the ceremonial counter or use the beds to refresh your whole squad!',
    ],
  },
  gaia_inn_monk: {
    name: 'Priest Dori',
    role: 'Meditating Guest',
    dialogue: [
      'In this west wing, the silence of the clouds restores both body and spirit.',
    ],
  },
  gaia_inn_elf_f: {
    name: 'Traveler Luma',
    role: 'Elven Pilgrim',
    dialogue: [
      'I always rest here before taking the mountain trails back down.',
    ],
  },
  gaia_inn_bird: {
    name: 'Breeze the Bird',
    role: 'Sanctuary Friend',
    dialogue: [
      'Chirp! Sings a calm, crystalline melody!',
    ],
  },
  gaia_high_priestess: {
    name: 'High Priestess Lunaria',
    role: 'Crystal Guardian',
    dialogue: [
      'Greetings, Children of Light! The heights of Gaia bridge the mortal realm to Mirage Tower.',
      'Our celestial apothecary in the southeast stocks the mythic Celestial Gravity Orb!',
      'Far to the north rises the wind pinnacle where the dragon Tiamat guards the fourth crystal!',
    ],
  },
  gaia_elder: {
    name: 'Patriarch Sylas',
    role: 'Elven Elder',
    dialogue: [
      'Eldoria fate is sealed if the four crystals remain dark.',
      'Visit our sacred mythril forge on the northeast terrace for the most legendary gear on the continent.',
      'Rest at the Sanctuary of Rest to purify body and mind before the final battle!',
    ],
  },
  gaia_archer: {
    name: 'Elven Legolas',
    role: 'Arcane Lookout',
    dialogue: [
      'From the high cliffs of Gaia we overlook all four corners of the world across the sky lake.',
      'The Celestial Grimoire forged here channels spells steeped in pure starlight.',
      'Be sure to outfit your mages with the finest gear the peaks have to offer!',
    ],
  },
  gaia_herbalist: {
    name: 'Dryad Melissa',
    role: 'Celestial Botanist',
    dialogue: [
      'I tend sacred flowers that bloom under comet dew beside the mirror lake.',
      'The Starlight Nectar sold at our apothecary heals wounds and grants miraculous blessings.',
      'Pack plenty of celestial supplies before marching into the darkness of Chaos!',
    ],
  },
  gaia_child: {
    name: 'Little Elf Pip',
    role: 'Winged Apprentice',
    dialogue: [
      'Soaring between the clouds and the lake bridges of Gaia feels like daydreaming!',
      'You are going to beat all the bad guys and bring peace back to Eldoria, right?',
    ],
  },
};
