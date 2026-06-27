import type {
  Move,
  Species,
  Form,
  Individual,
  MegaStone,
  MegaEvolutionCondition,
  TypeEffectiveness,
} from "./schema";

// gen06: メガシンカ用の代表データ（リザードンX）
export const charizarditeX: MegaStone = { name: "リザードナイトX", targetDexNumber: 6 };
export const charizardMegaXCondition: MegaEvolutionCondition = {
  requiredStoneName: "リザードナイトX",
  requiredMoveName: null, // 通常はストーンのみ（技条件なし）
};

// 代表データ。schema.test.ts の検証に使う。

// ── 技 ───────────────────────────────────────────────────────────────────

export const tackle: Move = {
  name: "たいあたり",
  type: "Normal",
  power: 35,
  accuracy: 95,
  pp: 35,
  effectType: "Damage",
  additionalEffect: null,
  target: "Single",
  damageCategory: "Physical",
  modifiers: [],
};

export const vineWhip: Move = {
  name: "つるのムチ",
  type: "Grass",
  power: 45,
  accuracy: 100,
  pp: 25,
  effectType: "Damage",
  additionalEffect: null,
  target: "Single",
  damageCategory: "Physical",
  modifiers: [],
};

export const growl: Move = {
  name: "なきごえ",
  type: "Normal",
  power: null,
  accuracy: 100,
  pp: 40,
  effectType: "StatChange",
  additionalEffect: null,
  target: "AllOpponents",
  damageCategory: "Status",
  modifiers: [{ tag: "StatChange", magnitude: -1 }],
};

// 既定フォルム（フォルム固有値なし＝種族デフォルトを使う）
const defaultForm = (name: string): Form => ({
  formId: "default",
  name,
  isGenderVisualDiff: false,
  changeConditions: [],
  persistence: "Persistent",
});

// ── 種族 ─────────────────────────────────────────────────────────────────

export const bulbasaur: Species = {
  dexNumber: 1,
  name: "フシギダネ",
  types: ["Grass", "Poison"],
  baseStats: { hp: 45, attack: 49, defense: 49, speed: 45, specialAttack: 65, specialDefense: 65 },
  growthRate: "MediumSlow",
  catchRate: 45,
  levelUpMoves: [
    { level: 1, moveName: "たいあたり" },
    { level: 1, moveName: "なきごえ" },
    { level: 13, moveName: "つるのムチ" },
  ],
  tmMoves: ["ソーラービーム", "どくのこな"],
  evolutions: [{ trigger: "Level", level: 16, targetDexNumber: 2 }],
  genderRatio: { kind: "Ratio", maleEighths: 7 },
  eggGroups: ["Monster", "Plant"],
  hatchSpeciesDexNumber: 1,
  eggMoves: ["はらだいこ"],
  abilities: [{ name: "しんりょく", description: "HPが減ると草技が強化", timings: ["OnAttack"], modifiers: [] }],
  forms: [defaultForm("フシギダネ")],
  hiddenAbility: { name: "ようりょくそ", description: "晴れで素早さ上昇", timings: ["WeatherChange"], modifiers: [] },
};

export const haunter: Species = {
  dexNumber: 93,
  name: "ゴースト",
  types: ["Ghost", "Poison"],
  baseStats: { hp: 45, attack: 50, defense: 45, speed: 95, specialAttack: 115, specialDefense: 55 },
  growthRate: "MediumSlow",
  catchRate: 90,
  levelUpMoves: [{ level: 1, moveName: "したでなめる" }],
  tmMoves: ["サイコキネシス"],
  evolutions: [{ trigger: "Trade", targetDexNumber: 94 }],
  genderRatio: { kind: "Ratio", maleEighths: 4 },
  eggGroups: ["Indeterminate"],
  hatchSpeciesDexNumber: 92,
  eggMoves: [],
  abilities: [{ name: "ふゆう", description: "じめん技を受けない", timings: ["Passive"], modifiers: [{ tag: "TypeImmunity", condition: "Ground" }] }],
  forms: [defaultForm("ゴースト")],
  hiddenAbility: null,
};

export const eevee: Species = {
  dexNumber: 133,
  name: "イーブイ",
  types: ["Normal"],
  baseStats: { hp: 55, attack: 55, defense: 50, speed: 55, specialAttack: 45, specialDefense: 65 },
  growthRate: "MediumFast",
  catchRate: 45,
  levelUpMoves: [{ level: 1, moveName: "たいあたり" }],
  tmMoves: ["かげぶんしん"],
  evolutions: [
    { trigger: "Item", item: "みずのいし", targetDexNumber: 134 },
    { trigger: "Item", item: "かみなりのいし", targetDexNumber: 135 },
    { trigger: "Item", item: "ほのおのいし", targetDexNumber: 136 },
    { trigger: "Friendship", friendshipThreshold: 220, timeOfDay: "Day", targetDexNumber: 196 },
    { trigger: "Friendship", friendshipThreshold: 220, timeOfDay: "Night", targetDexNumber: 197 },
    { trigger: "Location", locationName: "ハクタイのもり", targetDexNumber: 470 }, // リーフィア
    { trigger: "Location", locationName: "ヨスガのどうくつ", targetDexNumber: 471 }, // グレイシア
    { trigger: "Affection", affectionThreshold: 150, requiredMoveType: "Fairy", targetDexNumber: 700 }, // ニンフィア
  ],
  genderRatio: { kind: "Ratio", maleEighths: 7 },
  eggGroups: ["Field"],
  hatchSpeciesDexNumber: 133,
  eggMoves: ["あくび"],
  abilities: [{ name: "にげあし", description: "野生から必ず逃げられる", timings: ["Passive"], modifiers: [] }],
  forms: [defaultForm("イーブイ")],
  hiddenAbility: { name: "てきおうりょく", description: "タイプ一致技の補正増", timings: ["OnAttack"], modifiers: [] },
};

export const onix: Species = {
  dexNumber: 95,
  name: "イワーク",
  types: ["Rock", "Ground"],
  baseStats: { hp: 35, attack: 45, defense: 160, speed: 70, specialAttack: 30, specialDefense: 45 },
  growthRate: "MediumFast",
  catchRate: 45,
  levelUpMoves: [{ level: 1, moveName: "しめつける" }],
  tmMoves: ["じしん"],
  evolutions: [{ trigger: "TradeWithItem", item: "メタルコート", targetDexNumber: 208 }],
  genderRatio: { kind: "Ratio", maleEighths: 4 },
  eggGroups: ["Mineral"],
  hatchSpeciesDexNumber: 95,
  eggMoves: [],
  abilities: [
    { name: "いしあたま", description: "反動を受けない", timings: ["OnAttack"], modifiers: [{ tag: "Recoil" }] },
    { name: "がんじょう", description: "一撃必殺を受けない", timings: ["OnDefend"], modifiers: [] },
  ],
  forms: [defaultForm("イワーク")],
  hiddenAbility: null,
};

export const ditto: Species = {
  dexNumber: 132,
  name: "メタモン",
  types: ["Normal"],
  baseStats: { hp: 48, attack: 48, defense: 48, speed: 48, specialAttack: 48, specialDefense: 48 },
  growthRate: "MediumFast",
  catchRate: 35,
  levelUpMoves: [{ level: 1, moveName: "へんしん" }],
  tmMoves: [],
  evolutions: [],
  genderRatio: { kind: "Genderless" },
  eggGroups: ["Ditto"],
  hatchSpeciesDexNumber: 132,
  eggMoves: [],
  abilities: [{ name: "じゅうなん", description: "まひしない", timings: ["Passive"], modifiers: [] }],
  forms: [defaultForm("メタモン")],
  hiddenAbility: null,
};

// 性別限定進化（ニューラ→マニューラは別だが、性別フォーム例としてケンタロス等は割愛）
// 戦闘中だけ変わるフォルムを持つ種族の例（ポワルン: 天候でフォルム変化、Temporary）
export const castform: Species = {
  dexNumber: 351,
  name: "ポワルン",
  types: ["Normal"],
  baseStats: { hp: 70, attack: 70, defense: 70, speed: 70, specialAttack: 70, specialDefense: 70 },
  growthRate: "MediumFast",
  catchRate: 45,
  levelUpMoves: [{ level: 1, moveName: "てんきや" }],
  tmMoves: [],
  evolutions: [],
  genderRatio: { kind: "Ratio", maleEighths: 4 },
  eggGroups: ["Fairy"],
  hatchSpeciesDexNumber: 351,
  eggMoves: [],
  abilities: [{ name: "てんきや", description: "天候でタイプが変わる", timings: ["WeatherChange"], modifiers: [{ tag: "WeatherSet" }] }],
  forms: [
    defaultForm("ポワルン"),
    {
      formId: "sunny",
      name: "ポワルン（たいよう）",
      types: ["Fire"],
      isGenderVisualDiff: false,
      changeConditions: [{ kind: "BattleState" }],
      persistence: "Temporary",
    },
  ],
  hiddenAbility: null,
};

// 季節で姿が変わる種族（シキジカ）。フォルム変更条件に Season を持つ
export const deerling: Species = {
  dexNumber: 585,
  name: "シキジカ",
  types: ["Normal", "Grass"],
  baseStats: { hp: 60, attack: 60, defense: 50, speed: 75, specialAttack: 40, specialDefense: 50 },
  growthRate: "MediumFast",
  catchRate: 190,
  levelUpMoves: [{ level: 1, moveName: "たいあたり" }],
  tmMoves: [],
  evolutions: [{ trigger: "Level", level: 34, targetDexNumber: 586 }],
  genderRatio: { kind: "Ratio", maleEighths: 4 },
  eggGroups: ["Field"],
  hatchSpeciesDexNumber: 585,
  eggMoves: [],
  abilities: [{ name: "そうしょく", description: "草技を無効化", timings: ["OnDefend"], modifiers: [] }],
  forms: [
    { formId: "spring", name: "シキジカ（はる）", types: ["Normal", "Grass"], isGenderVisualDiff: false, changeConditions: [{ kind: "Season", season: "Spring" }], persistence: "Persistent" },
    { formId: "winter", name: "シキジカ（ふゆ）", types: ["Normal", "Grass"], isGenderVisualDiff: false, changeConditions: [{ kind: "Season", season: "Winter" }], persistence: "Persistent" },
  ],
  hiddenAbility: { name: "ようりょくそ", description: "晴れで素早さ上昇", timings: ["WeatherChange"], modifiers: [] },
};

// ── 個体（変更理由ごとに3分割した形）──────────────────────────────────────

export const bulbasaurIndividual: Individual = {
  identity: {
    species: bulbasaur,
    iv: { hp: 31, attack: 20, defense: 15, speed: 10, specialAttack: 31, specialDefense: 25 },
    gender: "Male",
    isShiny: false,
    originalTrainerId: 12345,
    originalTrainerName: "アカ",
    nature: "Modest",
    abilitySlot: 0,
    pokeball: "PokeBall",
    origin: { kind: "Wild", gameVersion: "Black", locationName: "1ばんどうろ", gameGeneration: "Gen5" },
    formId: "default",
    hiddenAbilityRoute: null, // abilitySlot=0 なので隠れ特性経路は不要
  },
  training: {
    level: 16,
    exp: 3375,
    ev: { hp: 0, attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0 },
    knownMoves: [
      { move: tackle, currentPp: 35, learnRoute: { method: "LevelUp", level: 1 } },
      { move: growl, currentPp: 40, learnRoute: { method: "LevelUp", level: 1 } },
      { move: vineWhip, currentPp: 25, learnRoute: { method: "LevelUp", level: 13 } },
    ],
    friendship: 70,
    contestCondition: { coolness: 0, beauty: 0, cuteness: 0, cleverness: 0, toughness: 0 },
    ribbons: [],
    amieAffection: 0, // gen06: なかよし度（なつき度とは別）
  },
  condition: {
    currentHp: 45,
    status: null,
    heldItem: null,
    pokerus: null,
  },
};

// ── タイプ相性（一部）────────────────────────────────────────────────────

export const typeChart: TypeEffectiveness = {
  Fire: { Grass: 2, Water: 0.5, Fire: 0.5, Steel: 2 },
  Water: { Fire: 2, Grass: 0.5, Water: 0.5 },
  Grass: { Water: 2, Fire: 0.5, Grass: 0.5 },
  Dark: { Psychic: 2, Dark: 0.5 },
  Steel: { Ice: 2, Steel: 0.5, Fire: 0.5 },
};
