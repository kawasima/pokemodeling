import type { Species, Move, Individual, Form } from "./schema.js";

// ── デフォルトフォルム（フォルム変化のない種族に使う） ─────────────────────

const DEFAULT_FORM: Form = {
  formId: "default",
  name: "Normal",
  isGenderVisualDiff: false,
  changeConditions: [],
  persistence: "Persistent",
};

// ── 技の定義 ─────────────────────────────────────────────────────────────

export const TACKLE: Move = {
  name: "Tackle",
  type: "Normal", power: 35, accuracy: 95, pp: 35,
  effectType: "Damage", additionalEffect: null,
  target: "Single",
  damageCategory: "Physical",
  modifiers: [],
};

export const GROWL: Move = {
  name: "Growl",
  type: "Normal", power: null, accuracy: 100, pp: 40,
  effectType: "StatChange", additionalEffect: null,
  target: "AllOpponents",
  damageCategory: "Status",
  modifiers: [{ tag: "StatChange", magnitude: -1, condition: "Attack" }],
};

export const VINE_WHIP: Move = {
  name: "Vine Whip",
  type: "Grass", power: 35, accuracy: 100, pp: 10,
  effectType: "Damage", additionalEffect: null,
  target: "Single",
  damageCategory: "Physical",
  modifiers: [],
};

export const RAZOR_LEAF: Move = {
  name: "Razor Leaf",
  type: "Grass", power: 55, accuracy: 95, pp: 25,
  effectType: "Damage", additionalEffect: null,
  target: "AllOpponents",
  damageCategory: "Physical",
  modifiers: [{ tag: "CritBoost" }],
};

export const EMBER: Move = {
  name: "Ember",
  type: "Fire", power: 40, accuracy: 100, pp: 25,
  effectType: "DamageStatus",
  additionalEffect: { description: "10% chance to burn", chance: 10 },
  target: "Single",
  damageCategory: "Special",
  modifiers: [{ tag: "StatusInflict", magnitude: 10, condition: "Burn" }],
};

export const FLAMETHROWER: Move = {
  name: "Flamethrower",
  type: "Fire", power: 95, accuracy: 100, pp: 15,
  effectType: "DamageStatus",
  additionalEffect: { description: "10% chance to burn", chance: 10 },
  target: "Single",
  damageCategory: "Special",
  modifiers: [{ tag: "StatusInflict", magnitude: 10, condition: "Burn" }],
};

export const WATER_GUN: Move = {
  name: "Water Gun",
  type: "Water", power: 40, accuracy: 100, pp: 25,
  effectType: "Damage", additionalEffect: null,
  target: "Single",
  damageCategory: "Special",
  modifiers: [],
};

export const THUNDERBOLT: Move = {
  name: "Thunderbolt",
  type: "Electric", power: 95, accuracy: 100, pp: 15,
  effectType: "DamageStatus",
  additionalEffect: { description: "10% chance to paralyze", chance: 10 },
  target: "Single",
  damageCategory: "Special",
  modifiers: [{ tag: "StatusInflict", magnitude: 10, condition: "Paralysis" }],
};

export const THUNDER_WAVE: Move = {
  name: "Thunder Wave",
  type: "Electric", power: null, accuracy: 100, pp: 20,
  effectType: "Status", additionalEffect: null,
  target: "Single",
  damageCategory: "Status",
  modifiers: [{ tag: "StatusInflict", magnitude: 100, condition: "Paralysis" }],
};

export const SWORDS_DANCE: Move = {
  name: "Swords Dance",
  type: "Normal", power: null, accuracy: null, pp: 30,
  effectType: "StatChange", additionalEffect: null,
  target: "Self",
  damageCategory: "Status",
  modifiers: [{ tag: "StatChange", magnitude: 2, condition: "Attack" }],
};

export const SHADOW_FORCE: Move = {
  name: "Shadow Force",
  type: "Ghost", power: 120, accuracy: 100, pp: 5,
  effectType: "Damage", additionalEffect: null,
  target: "Single",
  damageCategory: "Physical",
  modifiers: [{ tag: "IgnoreAbility" }],
};

export const MOONBLAST: Move = {
  name: "Moonblast",
  type: "Fairy", power: 95, accuracy: 100, pp: 15,
  effectType: "DamageStatChange",
  additionalEffect: { description: "30% chance to lower Special Attack", chance: 30 },
  target: "Single",
  damageCategory: "Special",
  modifiers: [{ tag: "StatChange", magnitude: -1, condition: "SpecialAttack" }],
};

// ── 種族の定義 ────────────────────────────────────────────────────────────

export const BULBASAUR: Species = {
  dexNumber: 1, name: "Bulbasaur",
  types: ["Grass", "Poison"],
  baseStats: { hp: 45, attack: 49, defense: 49, speed: 45, specialAttack: 65, specialDefense: 65 },
  growthRate: "MediumSlow", catchRate: 45,
  levelUpMoves: [
    { level: 1, moveName: "Tackle" }, { level: 1, moveName: "Growl" },
    { level: 7, moveName: "Leech Seed" }, { level: 13, moveName: "Vine Whip" },
    { level: 22, moveName: "Poisonpowder" }, { level: 29, moveName: "Razor Leaf" },
    { level: 38, moveName: "Growth" }, { level: 46, moveName: "Sleep Powder" },
    { level: 55, moveName: "Solar Beam" },
  ],
  tmMoves: ["Swords Dance", "Toxic", "Body Slam", "Take Down", "Double-Edge"],
  eggMoves: ["Petal Dance", "Light Screen", "Safeguard"],
  evolutions: [{ trigger: "Level", level: 16, targetDexNumber: 2 }],
  genderRatio: { kind: "Ratio", maleEighths: 7 },
  eggGroups: ["Monster", "Plant"],
  abilities: [
    { name: "Overgrow", description: "Boosts Grass-type moves when HP is low.", timings: ["OnAttack"],
      modifiers: [{ tag: "DamageBoost", magnitude: 1.5, condition: "HPBelowThird" }] },
  ],
  hiddenAbility: null,
  forms: [DEFAULT_FORM],
};

export const IVYSAUR: Species = {
  dexNumber: 2, name: "Ivysaur",
  types: ["Grass", "Poison"],
  baseStats: { hp: 60, attack: 62, defense: 63, speed: 60, specialAttack: 80, specialDefense: 80 },
  growthRate: "MediumSlow", catchRate: 45,
  levelUpMoves: [
    { level: 1, moveName: "Tackle" }, { level: 1, moveName: "Growl" },
    { level: 7, moveName: "Leech Seed" }, { level: 13, moveName: "Vine Whip" },
    { level: 22, moveName: "Poisonpowder" }, { level: 30, moveName: "Razor Leaf" },
    { level: 43, moveName: "Growth" }, { level: 55, moveName: "Sleep Powder" },
    { level: 65, moveName: "Solar Beam" },
  ],
  tmMoves: ["Swords Dance", "Toxic", "Body Slam", "Take Down", "Double-Edge"],
  eggMoves: [],
  evolutions: [{ trigger: "Level", level: 32, targetDexNumber: 3 }],
  genderRatio: { kind: "Ratio", maleEighths: 7 },
  eggGroups: ["Monster", "Plant"],
  abilities: [
    { name: "Overgrow", description: "Boosts Grass-type moves when HP is low.", timings: ["OnAttack"],
      modifiers: [{ tag: "DamageBoost", magnitude: 1.5, condition: "HPBelowThird" }] },
  ],
  hiddenAbility: null,
  forms: [DEFAULT_FORM],
};

export const CHARMANDER: Species = {
  dexNumber: 4, name: "Charmander",
  types: ["Fire"],
  baseStats: { hp: 39, attack: 52, defense: 43, speed: 65, specialAttack: 60, specialDefense: 50 },
  growthRate: "MediumSlow", catchRate: 45,
  levelUpMoves: [
    { level: 1, moveName: "Scratch" }, { level: 1, moveName: "Growl" },
    { level: 9, moveName: "Ember" }, { level: 15, moveName: "Leer" },
    { level: 22, moveName: "Rage" }, { level: 30, moveName: "Slash" },
    { level: 38, moveName: "Flamethrower" }, { level: 46, moveName: "Fire Spin" },
  ],
  tmMoves: ["Mega Punch", "Swords Dance", "Toxic", "Body Slam", "Flamethrower", "Fire Blast"],
  eggMoves: ["Bite", "Outrage", "Belly Drum", "Ancientpower"],
  evolutions: [{ trigger: "Level", level: 16, targetDexNumber: 5 }],
  genderRatio: { kind: "Ratio", maleEighths: 7 },
  eggGroups: ["Monster", "Dragon"],
  abilities: [
    { name: "Blaze", description: "Boosts Fire-type moves when HP is low.", timings: ["OnAttack"],
      modifiers: [{ tag: "DamageBoost", magnitude: 1.5, condition: "HPBelowThird" }] },
  ],
  hiddenAbility: null,
  forms: [DEFAULT_FORM],
};

// gen5: ライトニングロッドが隠れ特性に移行
export const PIKACHU: Species = {
  dexNumber: 25, name: "Pikachu",
  types: ["Electric"],
  baseStats: { hp: 35, attack: 55, defense: 30, speed: 90, specialAttack: 50, specialDefense: 40 },
  growthRate: "MediumFast", catchRate: 190,
  levelUpMoves: [
    { level: 1, moveName: "Thunder Shock" }, { level: 1, moveName: "Growl" },
    { level: 9, moveName: "Thunder Wave" }, { level: 16, moveName: "Quick Attack" },
    { level: 26, moveName: "Swift" }, { level: 33, moveName: "Agility" },
    { level: 43, moveName: "Thunder" },
  ],
  tmMoves: ["Mega Punch", "Swords Dance", "Toxic", "Body Slam", "Thunderbolt", "Thunder", "Flash"],
  eggMoves: ["Reversal", "Baton Pass", "Sweet Kiss"],
  evolutions: [{ trigger: "Item", item: "Thunder Stone", targetDexNumber: 26 }],
  genderRatio: { kind: "Ratio", maleEighths: 4 },
  eggGroups: ["Field", "Fairy"],
  hatchSpeciesDexNumber: 172,
  abilities: [
    { name: "Static", description: "Contact may cause paralysis.", timings: ["OnDefend"],
      modifiers: [{ tag: "StatusInflict", magnitude: 30, condition: "OnContact" }] },
  ],
  // gen5: Lightning Rod は隠れ特性に
  hiddenAbility: {
    name: "Lightning Rod", description: "Draws Electric-type moves.", timings: ["BattleStart", "Passive"],
    modifiers: [{ tag: "TypeImmunity", condition: "Electric" }],
  },
  forms: [
    DEFAULT_FORM,
    { formId: "female", name: "Female", isGenderVisualDiff: true, changeConditions: [], persistence: "Persistent" },
  ],
};

export const EEVEE: Species = {
  dexNumber: 133, name: "Eevee",
  types: ["Normal"],
  baseStats: { hp: 55, attack: 55, defense: 50, speed: 55, specialAttack: 45, specialDefense: 65 },
  growthRate: "MediumFast", catchRate: 45,
  levelUpMoves: [
    { level: 1, moveName: "Tackle" }, { level: 1, moveName: "Tail Whip" },
    { level: 23, moveName: "Sand Attack" }, { level: 30, moveName: "Growl" },
    { level: 36, moveName: "Quick Attack" }, { level: 42, moveName: "Bite" },
    { level: 52, moveName: "Focus Energy" }, { level: 60, moveName: "Swift" },
  ],
  tmMoves: ["Toxic", "Body Slam", "Take Down", "Double-Edge", "Hyper Beam"],
  eggMoves: ["Curse", "Wish", "Tickle", "Yawn"],
  evolutions: [
    { trigger: "Item", item: "Fire Stone", targetDexNumber: 136 },
    { trigger: "Item", item: "Water Stone", targetDexNumber: 134 },
    { trigger: "Item", item: "Thunder Stone", targetDexNumber: 135 },
    { trigger: "Friendship", timeOfDay: "Day", targetDexNumber: 196 },
    { trigger: "Friendship", timeOfDay: "Night", targetDexNumber: 197 },
    { trigger: "Location", locationName: "Moss Rock", targetDexNumber: 470 },
    { trigger: "Location", locationName: "Ice Rock", targetDexNumber: 471 },
    { trigger: "Affection", requiresMoveType: "Fairy", targetDexNumber: 700 }, // gen6: ニンフィア
  ],
  genderRatio: { kind: "Ratio", maleEighths: 7 },
  eggGroups: ["Field"],
  abilities: [
    { name: "Run Away", description: "Enables fleeing from wild battles.", timings: ["Passive"], modifiers: [] },
    { name: "Adaptability", description: "Boosts STAB multiplier.", timings: ["OnAttack"],
      modifiers: [{ tag: "DamageBoost", magnitude: 2.0, condition: "STAB" }] },
  ],
  hiddenAbility: {
    name: "Anticipation", description: "Senses the foe's dangerous moves.", timings: ["BattleStart"],
    modifiers: [],
  },
  forms: [DEFAULT_FORM],
};

export const HAUNTER: Species = {
  dexNumber: 93, name: "Haunter",
  types: ["Ghost", "Poison"],
  baseStats: { hp: 45, attack: 50, defense: 45, speed: 95, specialAttack: 115, specialDefense: 55 },
  growthRate: "MediumSlow", catchRate: 90,
  levelUpMoves: [
    { level: 1, moveName: "Lick" }, { level: 1, moveName: "Spite" },
    { level: 27, moveName: "Hypnosis" }, { level: 29, moveName: "Dream Eater" },
    { level: 38, moveName: "Night Shade" }, { level: 43, moveName: "Confuse Ray" },
  ],
  tmMoves: ["Toxic", "Psychic", "Thunderbolt"],
  eggMoves: [],
  evolutions: [{ trigger: "Trade", targetDexNumber: 94 }],
  genderRatio: { kind: "Ratio", maleEighths: 4 },
  eggGroups: ["Indeterminate"],
  abilities: [
    { name: "Levitate", description: "Immune to Ground-type moves.", timings: ["Passive"],
      modifiers: [{ tag: "TypeImmunity", condition: "Ground" }] },
  ],
  hiddenAbility: null,
  forms: [DEFAULT_FORM],
};

export const TOGEPI: Species = {
  dexNumber: 175, name: "Togepi",
  types: ["Normal"],
  baseStats: { hp: 35, attack: 20, defense: 65, speed: 20, specialAttack: 40, specialDefense: 65 },
  growthRate: "Fast", catchRate: 190,
  levelUpMoves: [
    { level: 1, moveName: "Growl" }, { level: 5, moveName: "Charm" },
    { level: 9, moveName: "Metronome" }, { level: 13, moveName: "Sweet Kiss" },
    { level: 17, moveName: "Encore" },
  ],
  tmMoves: ["Headbutt", "Toxic", "Psychic", "Shadow Ball", "Swagger"],
  eggMoves: [],
  evolutions: [{ trigger: "Friendship", timeOfDay: null, targetDexNumber: 176 }],
  genderRatio: { kind: "Ratio", maleEighths: 4 },
  eggGroups: ["Undiscovered"],
  abilities: [
    { name: "Hustle", description: "Raises Attack but lowers accuracy.", timings: ["OnAttack"], modifiers: [] },
    { name: "Serene Grace", description: "Boosts the likelihood of secondary effects.", timings: ["OnAttack"],
      modifiers: [{ tag: "StatusInflict", magnitude: 2.0, condition: "SecondaryEffectBoost" }] },
  ],
  hiddenAbility: null,
  forms: [DEFAULT_FORM],
};

export const ONIX: Species = {
  dexNumber: 95, name: "Onix",
  types: ["Rock", "Ground"],
  baseStats: { hp: 35, attack: 45, defense: 160, speed: 70, specialAttack: 30, specialDefense: 45 },
  growthRate: "MediumFast", catchRate: 45,
  levelUpMoves: [
    { level: 1, moveName: "Tackle" }, { level: 1, moveName: "Screech" },
    { level: 15, moveName: "Bind" }, { level: 19, moveName: "Rock Throw" },
    { level: 29, moveName: "Rage" }, { level: 33, moveName: "Slam" },
    { level: 43, moveName: "Rock Slide" },
  ],
  tmMoves: ["Toxic", "Body Slam", "Earthquake", "Rock Slide", "Headbutt"],
  eggMoves: ["Flail", "Block"],
  evolutions: [{ trigger: "TradeWithItem", item: "Metal Coat", targetDexNumber: 208 }],
  genderRatio: { kind: "Ratio", maleEighths: 4 },
  eggGroups: ["Monster", "Mineral"],
  abilities: [
    { name: "Rock Head", description: "Protects the Pokemon from recoil damage.", timings: ["OnAttack"], modifiers: [] },
    { name: "Sturdy", description: "The Pokemon is protected against 1-hit KO attacks.", timings: ["OnDefend"], modifiers: [] },
  ],
  hiddenAbility: null,
  forms: [DEFAULT_FORM],
};

export const BURMY: Species = {
  dexNumber: 412, name: "Burmy",
  types: ["Bug"],
  baseStats: { hp: 40, attack: 29, defense: 45, speed: 36, specialAttack: 29, specialDefense: 45 },
  growthRate: "MediumFast", catchRate: 120,
  levelUpMoves: [
    { level: 1, moveName: "Protect" }, { level: 1, moveName: "Hidden Power" },
  ],
  tmMoves: ["Hidden Power", "Protect"],
  eggMoves: [],
  evolutions: [
    { trigger: "Level", level: 20, targetDexNumber: 413, requiredGender: "Female" },
    { trigger: "Level", level: 20, targetDexNumber: 414, requiredGender: "Male" },
  ],
  genderRatio: { kind: "Ratio", maleEighths: 4 },
  eggGroups: ["Bug"],
  abilities: [
    { name: "Shed Skin", description: "Occasionally heals status conditions.", timings: ["EndOfTurn"], modifiers: [] },
  ],
  hiddenAbility: null,
  forms: [
    {
      formId: "plant",
      name: "Plant Cloak",
      isGenderVisualDiff: false,
      changeConditions: [{ kind: "Location", locationName: "Grassy area" }],
      persistence: "Persistent",
    },
    {
      formId: "sandy",
      name: "Sandy Cloak",
      isGenderVisualDiff: false,
      changeConditions: [{ kind: "Location", locationName: "Sandy area" }],
      persistence: "Persistent",
    },
    {
      formId: "trash",
      name: "Trash Cloak",
      isGenderVisualDiff: false,
      changeConditions: [{ kind: "BattleState" }],
      persistence: "Persistent",
    },
  ],
};

export const GIRATINA: Species = {
  dexNumber: 487, name: "Giratina",
  types: ["Ghost", "Dragon"],
  baseStats: { hp: 150, attack: 100, defense: 120, speed: 90, specialAttack: 100, specialDefense: 120 },
  growthRate: "Slow", catchRate: 3,
  levelUpMoves: [
    { level: 1, moveName: "Dragon Breath" }, { level: 1, moveName: "Shadow Sneak" },
    { level: 20, moveName: "Ancient Power" }, { level: 40, moveName: "Dragon Claw" },
    { level: 60, moveName: "Shadow Force" },
  ],
  tmMoves: ["Shadow Ball", "Dragon Claw", "Earthquake"],
  eggMoves: [],
  evolutions: [],
  genderRatio: { kind: "Genderless" },
  eggGroups: ["Undiscovered"],
  abilities: [
    { name: "Pressure", description: "Causes the foe to use more PP.", timings: ["BattleStart"], modifiers: [] },
  ],
  hiddenAbility: null,
  forms: [
    {
      formId: "altered",
      name: "Altered Forme",
      isGenderVisualDiff: false,
      changeConditions: [],
      persistence: "Persistent",
    },
    {
      formId: "origin",
      name: "Origin Forme",
      baseStats: { hp: 150, attack: 120, defense: 100, speed: 90, specialAttack: 120, specialDefense: 100 },
      isGenderVisualDiff: false,
      changeConditions: [{ kind: "Item", item: "Griseous Orb" }],
      persistence: "Persistent",
    },
  ],
};

// gen5追加: シキジカ（季節によって外見が変わる）
export const DEERLING: Species = {
  dexNumber: 585, name: "Deerling",
  types: ["Normal", "Grass"],
  baseStats: { hp: 60, attack: 60, defense: 50, speed: 75, specialAttack: 40, specialDefense: 40 },
  growthRate: "MediumFast", catchRate: 190,
  levelUpMoves: [
    { level: 1, moveName: "Tackle" }, { level: 1, moveName: "Growl" },
    { level: 7, moveName: "Sand Attack" }, { level: 14, moveName: "DoubleSlap" },
    { level: 19, moveName: "Energy Ball" },
  ],
  tmMoves: ["Work Up", "Energy Ball", "Nature Power"],
  eggMoves: ["Agility", "Baton Pass"],
  evolutions: [{ trigger: "Level", level: 34, targetDexNumber: 586 }],
  genderRatio: { kind: "Ratio", maleEighths: 4 },
  eggGroups: ["Field"],
  abilities: [
    { name: "Chlorophyll", description: "Boosts Speed in sunshine.", timings: ["Passive"], modifiers: [] },
    { name: "Sap Sipper", description: "Absorbs Grass moves, boosting Attack.", timings: ["OnDefend"], modifiers: [] },
  ],
  hiddenAbility: {
    name: "Serene Grace", description: "Boosts the likelihood of secondary effects.", timings: ["OnAttack"],
    modifiers: [{ tag: "StatusInflict", magnitude: 2.0, condition: "SecondaryEffectBoost" }],
  },
  // 4つの季節フォルム（能力値は共通、見た目のみ異なる）
  forms: [
    {
      formId: "spring",
      name: "Spring Form",
      isGenderVisualDiff: false,
      changeConditions: [{ kind: "Season", season: "Spring" }],
      persistence: "Persistent",
    },
    {
      formId: "summer",
      name: "Summer Form",
      isGenderVisualDiff: false,
      changeConditions: [{ kind: "Season", season: "Summer" }],
      persistence: "Persistent",
    },
    {
      formId: "autumn",
      name: "Autumn Form",
      isGenderVisualDiff: false,
      changeConditions: [{ kind: "Season", season: "Autumn" }],
      persistence: "Persistent",
    },
    {
      formId: "winter",
      name: "Winter Form",
      isGenderVisualDiff: false,
      changeConditions: [{ kind: "Season", season: "Winter" }],
      persistence: "Persistent",
    },
  ],
};

// ── 個体の定義 ────────────────────────────────────────────────────────────

const DEFAULT_CONTEST: import("./schema.js").ContestCondition = {
  coolness: 0, beauty: 0, cuteness: 0, cleverness: 0, toughness: 0,
};

export const BULBASAUR_LV50: Individual = {
  species: BULBASAUR,
  level: 50, exp: 125000, currentHp: 120,
  status: null,
  knownMoves: [
    { move: TACKLE, currentPp: 35, learnRoute: { method: "LevelUp", level: 1 } },
    { move: GROWL, currentPp: 40, learnRoute: { method: "LevelUp", level: 1 } },
    { move: VINE_WHIP, currentPp: 10, learnRoute: { method: "LevelUp", level: 13 } },
    { move: RAZOR_LEAF, currentPp: 25, learnRoute: { method: "LevelUp", level: 29 } },
  ],
  iv: { hp: 31, attack: 31, defense: 31, speed: 31, specialAttack: 31, specialDefense: 31 },
  ev: { hp: 0, attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0 },
  gender: "Male", friendship: 70,
  heldItem: null, isShiny: false,
  originalTrainerId: 12345, originalTrainerName: "Red",
  pokerus: null,
  nature: "Hardy", abilitySlot: 0,
  contestCondition: DEFAULT_CONTEST, ribbons: [],
  pokeball: "PokeBall",
  origin: { kind: "Wild", gameVersion: "Ruby", locationName: "Route 101", gameGeneration: "Gen3" },
  formId: "default",
  hiddenAbilityRoute: null,
};

export const PIKACHU_LV1: Individual = {
  species: PIKACHU,
  level: 1, exp: 0, currentHp: 11,
  status: null,
  knownMoves: [
    { move: THUNDERBOLT, currentPp: 15, learnRoute: { method: "TM" } },
    { move: THUNDER_WAVE, currentPp: 20, learnRoute: { method: "LevelUp", level: 9 } },
  ],
  iv: { hp: 9, attack: 9, defense: 9, speed: 9, specialAttack: 9, specialDefense: 9 },
  ev: { hp: 0, attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0 },
  gender: "Female", friendship: 70,
  heldItem: null, isShiny: false,
  originalTrainerId: 12345, originalTrainerName: "Red",
  pokerus: null,
  nature: "Timid", abilitySlot: 0,
  contestCondition: DEFAULT_CONTEST, ribbons: [],
  pokeball: "PokeBall",
  origin: { kind: "Wild", gameVersion: "Sapphire", locationName: "Safari Zone", gameGeneration: "Gen3" },
  formId: "default",
  hiddenAbilityRoute: null,
};

export const HAUNTER_SLEEPING: Individual = {
  species: HAUNTER,
  level: 35, exp: 50000, currentHp: 60,
  status: "Sleep",
  knownMoves: [{ move: THUNDER_WAVE, currentPp: 15, learnRoute: null }],
  iv: { hp: 12, attack: 8, defense: 10, speed: 14, specialAttack: 31, specialDefense: 15 },
  ev: { hp: 0, attack: 0, defense: 0, speed: 100, specialAttack: 252, specialDefense: 0 },
  gender: "Male", friendship: 70,
  heldItem: null, isShiny: false,
  originalTrainerId: 32768, originalTrainerName: "Morty",
  pokerus: null,
  nature: "Timid", abilitySlot: 0,
  contestCondition: DEFAULT_CONTEST, ribbons: [],
  pokeball: "GreatBall",
  origin: { kind: "Wild", gameVersion: "Ruby", locationName: "Mt. Pyre", gameGeneration: "Gen3" },
  formId: "default",
  hiddenAbilityRoute: null,
};

export const EEVEE_HIGH_FRIENDSHIP: Individual = {
  species: EEVEE,
  level: 25, exp: 30000, currentHp: 70,
  status: null,
  knownMoves: [
    { move: TACKLE, currentPp: 35, learnRoute: { method: "LevelUp", level: 1 } },
    { move: GROWL, currentPp: 40, learnRoute: { method: "LevelUp", level: 30 } },
  ],
  iv: { hp: 10, attack: 10, defense: 10, speed: 10, specialAttack: 10, specialDefense: 10 },
  ev: { hp: 0, attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0 },
  gender: "Female", friendship: 230,
  heldItem: null, isShiny: false,
  originalTrainerId: 12345, originalTrainerName: "Red",
  pokerus: null,
  nature: "Modest", abilitySlot: 0,
  contestCondition: DEFAULT_CONTEST, ribbons: [],
  pokeball: "LuxuryBall",
  origin: { kind: "InGameTrade", traderName: "Bill", gameVersion: "Ruby", gameGeneration: "Gen3" },
  formId: "default",
  hiddenAbilityRoute: null,
};

export const ONIX_INFECTED: Individual = {
  species: ONIX,
  level: 40, exp: 80000, currentHp: 90,
  status: null,
  knownMoves: [{ move: TACKLE, currentPp: 35, learnRoute: { method: "LevelUp", level: 1 } }],
  iv: { hp: 12, attack: 10, defense: 14, speed: 10, specialAttack: 5, specialDefense: 8 },
  ev: { hp: 0, attack: 0, defense: 252, speed: 0, specialAttack: 0, specialDefense: 0 },
  gender: "Male", friendship: 70,
  heldItem: "Metal Coat", isShiny: false,
  originalTrainerId: 54321, originalTrainerName: "Jasmine",
  pokerus: { state: "Infected", daysRemaining: 3 },
  nature: "Impish", abilitySlot: 0,
  contestCondition: DEFAULT_CONTEST, ribbons: [],
  pokeball: "PokeBall",
  origin: { kind: "Wild", gameVersion: "Sapphire", locationName: "Granite Cave", gameGeneration: "Gen3" },
  formId: "default",
  hiddenAbilityRoute: null,
};

export const BULBASAUR_CONTEST: Individual = {
  ...BULBASAUR_LV50,
  nature: "Modest",
  contestCondition: { coolness: 20, beauty: 180, cuteness: 50, cleverness: 80, toughness: 30 },
  ribbons: [
    { name: "Cool Ribbon", description: "Won a Cool Contest." },
    { name: "Beauty Ribbon Normal", description: "Won the Normal Rank Beauty Contest." },
  ],
  pokeball: "PremierBall",
};

export const GIRATINA_ORIGIN: Individual = {
  species: GIRATINA,
  level: 70, exp: 0, currentHp: 280,
  status: null,
  knownMoves: [
    { move: SHADOW_FORCE, currentPp: 5, learnRoute: { method: "LevelUp", level: 60 } },
  ],
  iv: { hp: 31, attack: 31, defense: 31, speed: 31, specialAttack: 31, specialDefense: 31 },
  ev: { hp: 0, attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0 },
  gender: "Genderless", friendship: 0,
  heldItem: "Griseous Orb", isShiny: false,
  originalTrainerId: 54321, originalTrainerName: "Cynthia",
  pokerus: null,
  nature: "Modest", abilitySlot: 0,
  contestCondition: DEFAULT_CONTEST, ribbons: [],
  pokeball: "MasterBall",
  origin: { kind: "Wild", gameVersion: "Platinum", locationName: "Torn World", gameGeneration: "Gen4" },
  formId: "origin",
  hiddenAbilityRoute: null,
};

export const BURMY_FEMALE: Individual = {
  species: BURMY,
  level: 15, exp: 4000, currentHp: 35,
  status: null,
  knownMoves: [
    { move: TACKLE, currentPp: 35, learnRoute: { method: "LevelUp", level: 1 } },
  ],
  iv: { hp: 20, attack: 15, defense: 20, speed: 18, specialAttack: 12, specialDefense: 20 },
  ev: { hp: 0, attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0 },
  gender: "Female", friendship: 70,
  heldItem: null, isShiny: false,
  originalTrainerId: 11111, originalTrainerName: "Dawn",
  pokerus: null,
  nature: "Bold", abilitySlot: 0,
  contestCondition: DEFAULT_CONTEST, ribbons: [],
  pokeball: "PokeBall",
  origin: { kind: "Wild", gameVersion: "Diamond", locationName: "Eterna Forest", gameGeneration: "Gen4" },
  formId: "plant",
  hiddenAbilityRoute: null,
};

// gen5追加: 隠れ特性ピカチュウ（ドリームワールド経由のライトニングロッド）
export const PIKACHU_HA: Individual = {
  species: PIKACHU,
  level: 30, exp: 40000, currentHp: 60,
  status: null,
  knownMoves: [
    { move: THUNDERBOLT, currentPp: 15, learnRoute: { method: "TM" } },
  ],
  iv: { hp: 20, attack: 18, defense: 15, speed: 28, specialAttack: 22, specialDefense: 18 },
  ev: { hp: 0, attack: 0, defense: 0, speed: 252, specialAttack: 0, specialDefense: 0 },
  gender: "Male", friendship: 120,
  heldItem: null, isShiny: false,
  originalTrainerId: 22222, originalTrainerName: "Hilbert",
  pokerus: null,
  nature: "Timid", abilitySlot: 2, // 隠れ特性: Lightning Rod
  contestCondition: DEFAULT_CONTEST, ribbons: [],
  pokeball: "PokeBall",
  origin: { kind: "Wild", gameVersion: "Black", locationName: "Dream World", gameGeneration: "Gen5" },
  formId: "default",
  hiddenAbilityRoute: "DreamWorld",
};

// gen6追加: シャルモー（メガシンカX/Yフォルム）
export const CHARIZARD: Species = {
  dexNumber: 6, name: "Charizard",
  types: ["Fire", "Flying"],
  baseStats: { hp: 78, attack: 84, defense: 78, speed: 100, specialAttack: 109, specialDefense: 85 },
  growthRate: "MediumSlow", catchRate: 45,
  levelUpMoves: [
    { level: 1, moveName: "Scratch" }, { level: 1, moveName: "Growl" },
    { level: 9, moveName: "Ember" }, { level: 36, moveName: "Dragon Rage" },
    { level: 48, moveName: "Flamethrower" }, { level: 60, moveName: "Fire Spin" },
  ],
  tmMoves: ["Flamethrower", "Fire Blast", "Dragon Claw", "Air Slash"],
  eggMoves: ["Dragon Dance", "Outrage", "Belly Drum"],
  evolutions: [],
  genderRatio: { kind: "Ratio", maleEighths: 7 },
  eggGroups: ["Monster", "Dragon"],
  abilities: [
    { name: "Blaze", description: "Boosts Fire-type moves when HP is low.", timings: ["OnAttack"],
      modifiers: [{ tag: "DamageBoost", magnitude: 1.5, condition: "HPBelowThird" }] },
  ],
  hiddenAbility: {
    name: "Solar Power", description: "Boosts SpAtk in sunshine at the cost of HP.", timings: ["OnAttack", "EndOfTurn"],
    modifiers: [{ tag: "DamageBoost", magnitude: 1.5, condition: "SunshineSpa" }],
  },
  forms: [
    DEFAULT_FORM,
    {
      formId: "mega-x",
      name: "Mega Charizard X",
      types: ["Fire", "Dragon"], // ゴーストから竜に変わる
      baseStats: { hp: 78, attack: 130, defense: 111, speed: 100, specialAttack: 130, specialDefense: 85 },
      abilities: [
        { name: "Tough Claws", description: "Boosts moves that make direct contact.", timings: ["OnAttack"],
          modifiers: [{ tag: "DamageBoost", magnitude: 1.3, condition: "Contact" }] },
      ],
      isGenderVisualDiff: false,
      changeConditions: [{ kind: "MegaStone", item: "Charizardite X" }],
      persistence: "Temporary",
    },
    {
      formId: "mega-y",
      name: "Mega Charizard Y",
      // タイプは Fire/Flying のまま（ベース継承）
      baseStats: { hp: 78, attack: 104, defense: 78, speed: 100, specialAttack: 159, specialDefense: 115 },
      abilities: [
        { name: "Drought", description: "Summons harsh sunlight on entering battle.", timings: ["BattleStart"],
          modifiers: [{ tag: "WeatherSet", condition: "HarshSunshine" }] },
      ],
      isGenderVisualDiff: false,
      changeConditions: [{ kind: "MegaStone", item: "Charizardite Y" }],
      persistence: "Temporary",
    },
  ],
};

// gen6追加: クレッフィ（フェアリー・はがねタイプ）
export const KLEFKI: Species = {
  dexNumber: 707, name: "Klefki",
  types: ["Steel", "Fairy"],
  baseStats: { hp: 57, attack: 80, defense: 91, speed: 75, specialAttack: 80, specialDefense: 87 },
  growthRate: "Fast", catchRate: 75,
  levelUpMoves: [
    { level: 1, moveName: "Tackle" }, { level: 1, moveName: "Fairy Lock" },
    { level: 4, moveName: "Astonish" }, { level: 8, moveName: "Metal Sound" },
    { level: 12, moveName: "Spikes" },
  ],
  tmMoves: ["Dazzling Gleam", "Flash Cannon", "Swagger", "Foul Play"],
  eggMoves: ["Switcheroo", "Recycle"],
  evolutions: [],
  genderRatio: { kind: "Ratio", maleEighths: 4 },
  eggGroups: ["Mineral"],
  abilities: [
    { name: "Prankster", description: "Gives priority to status moves.", timings: ["Passive"],
      modifiers: [{ tag: "Priority", condition: "StatusMoves" }] },
    { name: "Magician", description: "Steals the held item when dealing damage.", timings: ["OnAttack"],
      modifiers: [{ tag: "ContactEffect", condition: "StealItem" }] },
  ],
  hiddenAbility: null,
  forms: [DEFAULT_FORM],
};

// gen6追加: ニンフィア（フェアリータイプのイーブイ進化形）
export const SYLVEON: Species = {
  dexNumber: 700, name: "Sylveon",
  types: ["Fairy"],
  baseStats: { hp: 95, attack: 65, defense: 65, speed: 60, specialAttack: 110, specialDefense: 130 },
  growthRate: "MediumFast", catchRate: 45,
  levelUpMoves: [
    { level: 1, moveName: "Tackle" }, { level: 1, moveName: "Tail Whip" },
    { level: 9, moveName: "Sand Attack" }, { level: 25, moveName: "Fairy Wind" },
    { level: 29, moveName: "Disarming Voice" }, { level: 37, moveName: "Moonblast" },
  ],
  tmMoves: ["Shadow Ball", "Hyper Voice", "Psych Up", "Dazzling Gleam"],
  eggMoves: ["Wish", "Yawn", "Stored Power"],
  evolutions: [],
  genderRatio: { kind: "Ratio", maleEighths: 7 },
  eggGroups: ["Field"],
  abilities: [
    { name: "Cute Charm", description: "May infatuate the attacker on contact.", timings: ["OnDefend"],
      modifiers: [{ tag: "StatusInflict", magnitude: 30, condition: "Infatuation" }] },
  ],
  hiddenAbility: {
    name: "Pixilate", description: "Normal-type moves become Fairy-type.", timings: ["OnAttack"],
    modifiers: [{ tag: "DamageBoost", magnitude: 1.3, condition: "NormalToFairy" }],
  },
  forms: [DEFAULT_FORM],
};

// gen5追加: シキジカ（春フォルム）
export const DEERLING_SPRING: Individual = {
  species: DEERLING,
  level: 10, exp: 1200, currentHp: 28,
  status: null,
  knownMoves: [
    { move: TACKLE, currentPp: 35, learnRoute: { method: "LevelUp", level: 1 } },
  ],
  iv: { hp: 15, attack: 20, defense: 12, speed: 25, specialAttack: 10, specialDefense: 14 },
  ev: { hp: 0, attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0 },
  gender: "Female", friendship: 70,
  heldItem: null, isShiny: false,
  originalTrainerId: 22222, originalTrainerName: "Hilda",
  pokerus: null,
  nature: "Jolly", abilitySlot: 0,
  contestCondition: DEFAULT_CONTEST, ribbons: [],
  pokeball: "PokeBall",
  origin: { kind: "Wild", gameVersion: "Black", locationName: "Pinwheel Forest", gameGeneration: "Gen5" },
  formId: "spring",
  hiddenAbilityRoute: null,
};

// gen6追加: なかよし度が高くフェアリー技を覚えたイーブイ（ニンフィアに進化可能）
export const EEVEE_HIGH_AMIE: Individual = {
  species: EEVEE,
  level: 25, exp: 30000, currentHp: 70,
  status: null,
  knownMoves: [
    { move: TACKLE, currentPp: 35, learnRoute: { method: "LevelUp", level: 1 } },
    { move: MOONBLAST, currentPp: 15, learnRoute: { method: "TM" } },
  ],
  iv: { hp: 15, attack: 12, defense: 14, speed: 10, specialAttack: 20, specialDefense: 22 },
  ev: { hp: 0, attack: 0, defense: 0, speed: 0, specialAttack: 252, specialDefense: 0 },
  gender: "Female", friendship: 200,
  heldItem: null, isShiny: false,
  originalTrainerId: 33333, originalTrainerName: "Serena",
  pokerus: null,
  nature: "Timid", abilitySlot: 0,
  contestCondition: DEFAULT_CONTEST, ribbons: [],
  pokeball: "PokeBall",
  origin: { kind: "Egg", gameGeneration: "Gen6" },
  formId: "default",
  hiddenAbilityRoute: null,
  amieAffection: 200, // gen6追加: 2ハート以上でニンフィアに進化
};

// gen6追加: ニンフィア個体
export const SYLVEON_LV30: Individual = {
  species: SYLVEON,
  level: 30, exp: 50000, currentHp: 115,
  status: null,
  knownMoves: [
    { move: MOONBLAST, currentPp: 15, learnRoute: { method: "LevelUp", level: 37 } },
    { move: TACKLE, currentPp: 35, learnRoute: { method: "LevelUp", level: 1 } },
  ],
  iv: { hp: 25, attack: 10, defense: 18, speed: 8, specialAttack: 28, specialDefense: 30 },
  ev: { hp: 0, attack: 0, defense: 0, speed: 0, specialAttack: 252, specialDefense: 252 },
  gender: "Female", friendship: 200,
  heldItem: null, isShiny: false,
  originalTrainerId: 33333, originalTrainerName: "Serena",
  pokerus: null,
  nature: "Calm", abilitySlot: 0,
  contestCondition: DEFAULT_CONTEST, ribbons: [],
  pokeball: "DreamBall",
  origin: { kind: "Egg", gameGeneration: "Gen6" },
  formId: "default",
  hiddenAbilityRoute: null,
  amieAffection: 255,
};

// gen6追加: メガシンカ可能なシャルモー個体（メガストーンを持たせている）
export const CHARIZARD_LV50: Individual = {
  species: CHARIZARD,
  level: 50, exp: 125000, currentHp: 158,
  status: null,
  knownMoves: [
    { move: FLAMETHROWER, currentPp: 15, learnRoute: { method: "LevelUp", level: 48 } },
    { move: SHADOW_FORCE, currentPp: 5, learnRoute: { method: "TM" } },
  ],
  iv: { hp: 31, attack: 31, defense: 31, speed: 31, specialAttack: 31, specialDefense: 31 },
  ev: { hp: 0, attack: 0, defense: 0, speed: 252, specialAttack: 252, specialDefense: 0 },
  gender: "Male", friendship: 70,
  heldItem: "Charizardite X", isShiny: false,
  originalTrainerId: 33333, originalTrainerName: "Calem",
  pokerus: null,
  nature: "Jolly", abilitySlot: 0,
  contestCondition: DEFAULT_CONTEST, ribbons: [],
  pokeball: "PokeBall",
  origin: { kind: "Wild", gameVersion: "X", locationName: "Victory Road", gameGeneration: "Gen6" },
  formId: "default",
  hiddenAbilityRoute: null,
};

// gen6追加: ポケモンバンクで転送してきた個体
export const BULBASAUR_FROM_BANK: Individual = {
  ...BULBASAUR_LV50,
  origin: {
    kind: "PokeBank",
    sourceGameVersion: "FireRed",
    sourceGeneration: "Gen3",
    gameGeneration: "Gen6",
  },
};
