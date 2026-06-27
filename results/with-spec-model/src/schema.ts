import { z } from "zod";

// 仕様モデル model/spec-model.dsl の射影（Zod）。
// 規律: 個体は変更理由（識別・育成状態・現況）で分割し、巨大直積にしない。

// ── タイプ ──────────────────────────────────────────────────────────────
// spec: data タイプ = Normal OR Fire OR ...（初代15タイプ）

export const PokemonTypeSchema = z.enum([
  "Normal", "Fire", "Water", "Electric", "Grass", "Ice",
  "Fighting", "Poison", "Ground", "Flying", "Psychic", "Bug",
  "Rock", "Ghost", "Dragon",
  "Dark", "Steel", // gen02追加
  "Fairy", // gen06追加
]);
export type PokemonType = z.infer<typeof PokemonTypeSchema>;

export const DamageCategorySchema = z.enum(["Physical", "Special"]);
export type DamageCategory = z.infer<typeof DamageCategorySchema>;

export const PHYSICAL_TYPES: ReadonlySet<PokemonType> = new Set<PokemonType>([
  "Normal", "Fighting", "Flying", "Poison", "Ground", "Rock", "Bug", "Ghost",
  "Steel", // gen02追加
]);

// ── 状態異常（spec: data 状態異常 = どく OR まひ OR ...）──────────────────

export const StatusConditionSchema = z.enum([
  "Poison", "Paralysis", "Sleep", "Burn", "Freeze",
]);
export type StatusCondition = z.infer<typeof StatusConditionSchema>;

// ── 成長率 ───────────────────────────────────────────────────────────────

export const GrowthRateSchema = z.enum([
  "Fast", "MediumFast", "MediumSlow", "Slow",
  "Erratic", "Fluctuating", // gen03追加
]);
export type GrowthRate = z.infer<typeof GrowthRateSchema>;

// ── 能力値（spec: 基礎能力値 / 個体値 / 育成値 を別の data に分ける）──────
// 値域が違うため別スキーマにする（規律1: 変更理由・制約が異なる）。

// gen02: 実能力値の特殊が特攻・特防に分かれた
export const StatNameSchema = z.enum([
  "hp", "attack", "defense", "speed", "specialAttack", "specialDefense",
]);
export type StatName = z.infer<typeof StatNameSchema>;

export const BaseStatsSchema = z.object({
  hp: z.number().int().nonnegative(),
  attack: z.number().int().nonnegative(),
  defense: z.number().int().nonnegative(),
  speed: z.number().int().nonnegative(),
  specialAttack: z.number().int().nonnegative(), // gen02: 特殊を分離
  specialDefense: z.number().int().nonnegative(),
});
export type BaseStats = z.infer<typeof BaseStatsSchema>;

// 個体値(IV): gen03 で 0〜31 に拡張、特攻・特防も独立（互換切断）
export const IVSetSchema = z.object({
  hp: z.number().int().min(0).max(31),
  attack: z.number().int().min(0).max(31),
  defense: z.number().int().min(0).max(31),
  speed: z.number().int().min(0).max(31),
  specialAttack: z.number().int().min(0).max(31),
  specialDefense: z.number().int().min(0).max(31),
});
export type IVSet = z.infer<typeof IVSetSchema>;

// 育成値(EV): gen03 で能力ごと0〜255・合計510上限に再設計、特攻・特防も独立
export const EVSetSchema = z.object({
  hp: z.number().int().min(0).max(255),
  attack: z.number().int().min(0).max(255),
  defense: z.number().int().min(0).max(255),
  speed: z.number().int().min(0).max(255),
  specialAttack: z.number().int().min(0).max(255),
  specialDefense: z.number().int().min(0).max(255),
}).refine(
  (ev) => ev.hp + ev.attack + ev.defense + ev.speed + ev.specialAttack + ev.specialDefense <= 510,
  { message: "Total EVs must not exceed 510" },
);
export type EVSet = z.infer<typeof EVSetSchema>;

// ── 性別・性別比（gen02。spec: data 性別 / data 性別比）────────────────────

export const GenderSchema = z.enum(["Male", "Female", "Genderless"]);
export type Gender = z.infer<typeof GenderSchema>;

export const GenderRatioSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("Ratio"), maleEighths: z.number().int().min(0).max(8) }),
  z.object({ kind: z.literal("Genderless") }),
]);
export type GenderRatio = z.infer<typeof GenderRatioSchema>;

// ── タマゴグループ（gen02）────────────────────────────────────────────────

export const EggGroupSchema = z.enum([
  "Monster", "WaterA", "WaterB", "WaterC", "Bug", "Flying",
  "Field", "Fairy", "Plant", "Humanshape", "Mineral",
  "Indeterminate", "Ditto", "Dragon", "Undiscovered",
]);
export type EggGroup = z.infer<typeof EggGroupSchema>;

// ── 時間帯（gen02）───────────────────────────────────────────────────────

export const TimeOfDaySchema = z.enum(["Morning", "Day", "Night"]);
export type TimeOfDay = z.infer<typeof TimeOfDaySchema>;

// ── ポケルス（gen02。spec: data ポケルス = 感染中 OR 完治。状態で持つ項目が違う）──

export const PokerusSchema = z.discriminatedUnion("state", [
  z.object({ state: z.literal("Infected"), daysRemaining: z.number().int().min(1).max(4) }),
  z.object({ state: z.literal("Cured") }),
]);
export type Pokerus = z.infer<typeof PokerusSchema>;

// ── 性格（gen03。spec: data 性格）─────────────────────────────────────────

export const NatureSchema = z.enum([
  "Hardy", "Lonely", "Brave", "Adamant", "Naughty",
  "Bold", "Docile", "Relaxed", "Impish", "Lax",
  "Timid", "Hasty", "Serious", "Jolly", "Naive",
  "Modest", "Mild", "Quiet", "Bashful", "Rash",
  "Calm", "Gentle", "Sassy", "Careful", "Quirky",
]);
export type Nature = z.infer<typeof NatureSchema>;

// ── 特性（gen03。spec: data 特性 = 名前 AND 説明 AND 発動タイミングリスト）────

export const AbilityTimingSchema = z.enum([
  "BattleStart", "OnAttack", "OnDefend", "EndOfTurn", "WeatherChange", "Passive",
]);
export type AbilityTiming = z.infer<typeof AbilityTimingSchema>;

// gen04: 効果の宣言的合成（特性・技の効果をタグで構造化）
export const EffectTagSchema = z.enum([
  "DamageBoost", "StatusInflict", "StatChange", "Healing",
  "TypeImmunity", "WeatherSet", "Recoil", "Priority", "CritBoost",
  "ContactEffect", "IgnoreAbility",
]);
export type EffectTag = z.infer<typeof EffectTagSchema>;

export const EffectModifierSchema = z.object({
  tag: EffectTagSchema,
  magnitude: z.number().optional(),
  condition: z.string().min(1).optional(),
});
export type EffectModifier = z.infer<typeof EffectModifierSchema>;

export const AbilitySchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  timings: z.array(AbilityTimingSchema).min(1),
  modifiers: z.array(EffectModifierSchema), // gen04追加: 効果の宣言的合成
});
export type Ability = z.infer<typeof AbilitySchema>;

// ── 天候（gen03。バトル場の状態）─────────────────────────────────────────

export const WeatherSchema = z.enum(["HarshSunshine", "Rain", "Sandstorm", "Hail"]);
export type Weather = z.infer<typeof WeatherSchema>;

// ── ゲーム世代（gen04）───────────────────────────────────────────────────

export const GameGenerationSchema = z.enum(["Gen1", "Gen2", "Gen3", "Gen4", "Gen5", "Gen6"]); // gen06でGen6
export type GameGeneration = z.infer<typeof GameGenerationSchema>;

// ── 季節（gen05）─────────────────────────────────────────────────────────

export const SeasonSchema = z.enum(["Spring", "Summer", "Autumn", "Winter"]);
export type Season = z.infer<typeof SeasonSchema>;

// ── 隠れ特性の取得経路（gen05）───────────────────────────────────────────

export const HiddenAbilityRouteSchema = z.enum(["DreamWorld", "Breeding", "Event", "SOS"]);
export type HiddenAbilityRoute = z.infer<typeof HiddenAbilityRouteSchema>;

// ── バトル形式（gen05）───────────────────────────────────────────────────

export const BattleFormatSchema = z.enum(["Single", "Double", "Triple", "Rotation", "Horde"]); // gen06でHorde
export type BattleFormat = z.infer<typeof BattleFormatSchema>;

// ── 努力値の取得経路（gen06。スパトレ等の直接操作）────────────────────────

export const EvSourceSchema = z.enum(["Battle", "SuperTraining", "Item"]);
export type EvSource = z.infer<typeof EvSourceSchema>;

// ── 技（spec: data 技 = 名前 AND タイプ AND ...）──────────────────────────

export const MoveEffectTypeSchema = z.enum([
  "Damage", "Status", "StatChange", "Heal",
  "DamageStatus", "DamageStatChange", "FixedDamage", "OHKO", "Recoil", "MultiHit",
]);
export type MoveEffectType = z.infer<typeof MoveEffectTypeSchema>;

export const AdditionalEffectSchema = z.object({
  description: z.string().min(1),
  chance: z.number().min(0).max(100),
});
export type AdditionalEffect = z.infer<typeof AdditionalEffectSchema>;

// gen03: ダブルバトル対応で技の対象範囲を導入
export const MoveTargetSchema = z.enum([
  "Single", "Self", "Ally", "AllOpponents", "AllOthers",
  "Field", "OpponentField", "AllyField", "RandomOpponent",
]);
export type MoveTarget = z.infer<typeof MoveTargetSchema>;

// gen04: 物理特殊をタイプ単位から技単位へ
export const MoveDamageCategorySchema = z.enum(["Physical", "Special", "Status"]);
export type MoveDamageCategory = z.infer<typeof MoveDamageCategorySchema>;

export const MoveSchema = z.object({
  name: z.string().min(1),
  type: PokemonTypeSchema,
  power: z.number().int().min(0).nullable(),
  accuracy: z.number().int().min(1).max(100).nullable(),
  pp: z.number().int().min(1).max(40),
  effectType: MoveEffectTypeSchema,
  additionalEffect: AdditionalEffectSchema.nullable(),
  target: MoveTargetSchema, // gen03追加
  damageCategory: MoveDamageCategorySchema, // gen04追加
  modifiers: z.array(EffectModifierSchema), // gen04追加
});
export type Move = z.infer<typeof MoveSchema>;

// ── 進化条件（spec: 規律5 パターンA = トリガーごとに直和）────────────────

export const LevelEvolutionSchema = z.object({
  trigger: z.literal("Level"),
  level: z.number().int().min(2).max(100),
  requiredGender: GenderSchema.optional(), // gen04追加: 性別限定進化（未指定=性別不問）
  targetDexNumber: z.number().int().min(1),
});
export const ItemEvolutionSchema = z.object({
  trigger: z.literal("Item"),
  item: z.string().min(1),
  targetDexNumber: z.number().int().min(1),
});
export const TradeEvolutionSchema = z.object({
  trigger: z.literal("Trade"),
  targetDexNumber: z.number().int().min(1),
});
// gen02: なつき度進化（時間帯で分岐。timeOfDay=null は昼夜問わず）
export const FriendshipEvolutionSchema = z.object({
  trigger: z.literal("Friendship"),
  friendshipThreshold: z.number().int().min(0).max(255),
  timeOfDay: TimeOfDaySchema.nullable(),
  targetDexNumber: z.number().int().min(1),
});
// gen02: 持ち物を持たせた通信交換進化（イワーク+メタルコート→ハガネール）
export const TradeWithItemEvolutionSchema = z.object({
  trigger: z.literal("TradeWithItem"),
  item: z.string().min(1),
  targetDexNumber: z.number().int().min(1),
});
// gen04: 場所進化（リーフィア・グレイシア）
export const LocationEvolutionSchema = z.object({
  trigger: z.literal("Location"),
  locationName: z.string().min(1),
  targetDexNumber: z.number().int().min(1),
});
// gen04: 技習得進化（マンムー）
export const KnowMoveEvolutionSchema = z.object({
  trigger: z.literal("KnowMove"),
  moveName: z.string().min(1),
  targetDexNumber: z.number().int().min(1),
});
// gen06: なかよし度進化（ニンフィア）。なつき度進化(Friendship)とは別系統
export const AffectionEvolutionSchema = z.object({
  trigger: z.literal("Affection"),
  affectionThreshold: z.number().int().min(0).max(255),
  requiredMoveType: PokemonTypeSchema, // 必要な技タイプ（ニンフィア=Fairy）
  targetDexNumber: z.number().int().min(1),
});
export const EvolutionConditionSchema = z.discriminatedUnion("trigger", [
  LevelEvolutionSchema,
  ItemEvolutionSchema,
  TradeEvolutionSchema,
  FriendshipEvolutionSchema, // gen02追加
  TradeWithItemEvolutionSchema, // gen02追加
  LocationEvolutionSchema, // gen04追加
  KnowMoveEvolutionSchema, // gen04追加
  AffectionEvolutionSchema, // gen06追加
]);
export type EvolutionCondition = z.infer<typeof EvolutionConditionSchema>;

// ── 種族（spec: 種族マスタ定義。静的データで変更理由が共通の1直積）────────

export const LevelUpMoveSchema = z.object({
  level: z.number().int().min(1).max(100),
  moveName: z.string().min(1),
});
export type LevelUpMove = z.infer<typeof LevelUpMoveSchema>;

// ── フォルム（gen04。spec: 種族と同一視しない別概念）────────────────────────

// フォルム変更条件（規律5/6: トリガーで持つ情報が違う）
export const FormChangeConditionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("Item"), item: z.string().min(1) }),
  z.object({ kind: z.literal("Location"), locationName: z.string().min(1) }),
  z.object({ kind: z.literal("TimeOfDay"), timeOfDay: TimeOfDaySchema }),
  z.object({ kind: z.literal("BattleState") }),
  z.object({ kind: z.literal("UseMove"), moveName: z.string().min(1) }),
  z.object({ kind: z.literal("Manual") }),
  z.object({ kind: z.literal("Season"), season: SeasonSchema }), // gen05追加
  z.object({ kind: z.literal("MegaStone"), megaStoneName: z.string().min(1) }), // gen06追加（一時変換）
]);
export type FormChangeCondition = z.infer<typeof FormChangeConditionSchema>;

// フォルム固有値（types/baseStats/abilities）は無ければ種族デフォルトを使う
export const FormSchema = z.object({
  formId: z.string().min(1),
  name: z.string().min(1),
  types: z.array(PokemonTypeSchema).min(1).max(2).optional(),
  baseStats: BaseStatsSchema.optional(),
  abilities: z.array(AbilitySchema).min(1).max(2).optional(),
  isGenderVisualDiff: z.boolean(),
  changeConditions: z.array(FormChangeConditionSchema),
  persistence: z.enum(["Persistent", "Temporary"]),
});
export type Form = z.infer<typeof FormSchema>;

export const SpeciesSchema = z.object({
  dexNumber: z.number().int().min(1),
  name: z.string().min(1),
  types: z.array(PokemonTypeSchema).min(1).max(2),
  baseStats: BaseStatsSchema,
  growthRate: GrowthRateSchema,
  catchRate: z.number().int().min(0).max(255),
  levelUpMoves: z.array(LevelUpMoveSchema),
  tmMoves: z.array(z.string().min(1)),
  evolutions: z.array(EvolutionConditionSchema),
  // gen02追加: 性別比・繁殖
  genderRatio: GenderRatioSchema,
  eggGroups: z.array(EggGroupSchema).min(1).max(2),
  hatchSpeciesDexNumber: z.number().int().min(1), // タマゴから孵る種族（最終進化前）
  eggMoves: z.array(z.string().min(1)),
  // gen03追加: 通常特性候補（1〜2件）
  abilities: z.array(AbilitySchema).min(1).max(2),
  // gen04追加: フォルム候補（1件以上。種族とは別概念）
  forms: z.array(FormSchema).min(1),
  // gen05追加: 隠れ特性（通常特性とは別枠。null=なし）
  hiddenAbility: AbilitySchema.nullable(),
});
export type Species = z.infer<typeof SpeciesSchema>;

// ── 個体（spec: 規律1 で変更理由ごとに3分割。run1 の巨大直積を解体）────────

// ── コンテスト・リボン・ボール・生成元（gen03）──────────────────────────────

export const ContestConditionSchema = z.object({
  coolness: z.number().int().min(0).max(255),
  beauty: z.number().int().min(0).max(255),
  cuteness: z.number().int().min(0).max(255),
  cleverness: z.number().int().min(0).max(255),
  toughness: z.number().int().min(0).max(255),
});
export type ContestCondition = z.infer<typeof ContestConditionSchema>;

export const RibbonSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
});
export type Ribbon = z.infer<typeof RibbonSchema>;

export const PokeballSchema = z.enum([
  "PokeBall", "GreatBall", "UltraBall", "MasterBall", "SafariBall",
  "FastBall", "FriendBall", "HeavyBall", "LevelBall",
  "LoveBall", "LureBall", "MoonBall",
  "NetBall", "DiveBall", "NestBall", "RepeatBall",
  "TimerBall", "LuxuryBall", "PremierBall",
]);
export type Pokeball = z.infer<typeof PokeballSchema>;

// 生成元（規律5/6: 取得経路で持つ情報が違う）。gen04: 由来世代を全経路に付与
export const OriginSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("Wild"), gameVersion: z.string().min(1), locationName: z.string().min(1), gameGeneration: GameGenerationSchema }),
  z.object({ kind: z.literal("Egg"), motherSpeciesDexNumber: z.number().int().min(1).optional(), gameGeneration: GameGenerationSchema }),
  z.object({ kind: z.literal("Distribution"), eventName: z.string().min(1), gameVersion: z.string().min(1), gameGeneration: GameGenerationSchema }),
  z.object({ kind: z.literal("InGameTrade"), traderName: z.string().min(1), gameVersion: z.string().min(1), gameGeneration: GameGenerationSchema }),
  z.object({ kind: z.literal("GTS"), gameVersion: z.string().min(1), gameGeneration: GameGenerationSchema }), // gen04追加
  z.object({ kind: z.literal("Migration"), sourceGeneration: GameGenerationSchema, gameVersion: z.string().min(1), gameGeneration: GameGenerationSchema }), // gen04追加
]);
export type Origin = z.infer<typeof OriginSchema>;

// gen04: 技の正規習得経路（覚えている事実と経路を分離）
export const MoveLearnRouteSchema = z.discriminatedUnion("method", [
  z.object({ method: z.literal("LevelUp"), level: z.number().int().min(1) }),
  z.object({ method: z.literal("TM") }),
  z.object({ method: z.literal("Egg") }),
  z.object({ method: z.literal("Tutor") }),
  z.object({ method: z.literal("Event"), eventName: z.string().min(1) }),
  z.object({ method: z.literal("PreEvolution") }),
  z.object({ method: z.literal("PastGame"), generation: GameGenerationSchema }), // gen05追加
]);
export type MoveLearnRoute = z.infer<typeof MoveLearnRouteSchema>;

export const KnownMoveSchema = z.object({
  move: MoveSchema,
  currentPp: z.number().int().min(0),
  learnRoute: MoveLearnRouteSchema.nullable(), // gen04追加: null=経路不明
});
export type KnownMove = z.infer<typeof KnownMoveSchema>;

// 生成時に確定し、以後不変
export const IndividualIdentitySchema = z.object({
  species: SpeciesSchema,
  iv: IVSetSchema,
  gender: GenderSchema, // gen02追加
  isShiny: z.boolean(), // gen02追加
  originalTrainerId: z.number().int().min(0).max(65535), // gen02追加
  originalTrainerName: z.string().min(1), // gen02追加
  nature: NatureSchema, // gen03追加
  abilitySlot: z.number().int().min(0).max(2), // gen03追加→gen05で 2=隠れ特性
  pokeball: PokeballSchema, // gen03追加
  origin: OriginSchema, // gen03追加
  formId: z.string().min(1), // gen04追加: 個体が保存するフォルム
  hiddenAbilityRoute: HiddenAbilityRouteSchema.nullable(), // gen05追加: スロット2の入手経路
}).refine(
  // 「個体が持つ値（スロット）」が種族の特性枠と整合するか（取得条件は正規性判定で別途確認）
  (id) => (id.abilitySlot === 2 ? id.species.hiddenAbility !== null : id.abilitySlot < id.species.abilities.length),
  { message: "abilitySlot must be valid: 0/1 for normal abilities, 2 only when hiddenAbility exists" },
);
export type IndividualIdentity = z.infer<typeof IndividualIdentitySchema>;

// 育成によって変わる
export const TrainingStateSchema = z.object({
  level: z.number().int().min(1).max(100),
  exp: z.number().int().min(0),
  ev: EVSetSchema,
  knownMoves: z.array(KnownMoveSchema).max(4),
  friendship: z.number().int().min(0).max(255), // gen02追加: なつき度
  contestCondition: ContestConditionSchema, // gen03追加
  ribbons: z.array(RibbonSchema), // gen03追加
  amieAffection: z.number().int().min(0).max(255), // gen06追加: なかよし度（なつき度とは別系統）
});
export type TrainingState = z.infer<typeof TrainingStateSchema>;

// バトル・プレイ中に変わる現在の状態
export const CurrentConditionSchema = z.object({
  currentHp: z.number().int().min(0),
  status: StatusConditionSchema.nullable(),
  heldItem: z.string().min(1).nullable(), // gen02追加: 持ち物（null=なし）
  pokerus: PokerusSchema.nullable(), // gen02追加（null=未感染）
});
export type CurrentCondition = z.infer<typeof CurrentConditionSchema>;

export const IndividualSchema = z.object({
  identity: IndividualIdentitySchema,
  training: TrainingStateSchema,
  condition: CurrentConditionSchema,
});
export type Individual = z.infer<typeof IndividualSchema>;

// ── バトル中状態（spec: 規律6 で保存値とバトル一時値を分離）────────────────

export const StatStageSchema = z.number().int().min(-6).max(6);
export type StatStage = z.infer<typeof StatStageSchema>;

export const StatStagesSchema = z.object({
  attack: StatStageSchema,
  defense: StatStageSchema,
  speed: StatStageSchema,
  specialAttack: StatStageSchema, // gen02: 特殊を分離
  specialDefense: StatStageSchema,
  accuracy: StatStageSchema,
  evasion: StatStageSchema,
});
export type StatStages = z.infer<typeof StatStagesSchema>;

export const BattleStateSchema = z.object({
  individual: IndividualSchema,
  statStages: StatStagesSchema,
  temporaryFormId: z.string().min(1).nullable(), // gen04追加: バトル中のみ有効なフォルム
});
export type BattleState = z.infer<typeof BattleStateSchema>;

// ── バトル場・ダブルバトル（gen03。バトル属性。個体属性と混同しない）────────

export const FieldStateSchema = z.object({
  weather: WeatherSchema.nullable(),
  weatherTurnsRemaining: z.number().int().min(0).nullable(),
  season: SeasonSchema.nullable(), // gen05追加
});
export type FieldState = z.infer<typeof FieldStateSchema>;

export const SideStateSchema = z.object({
  reflect: z.number().int().min(0).max(5),
  lightScreen: z.number().int().min(0).max(5),
  spikes: z.number().int().min(0).max(3),
});
export type SideState = z.infer<typeof SideStateSchema>;

export const BattleSideSchema = z.enum(["Player", "Opponent"]);
export type BattleSide = z.infer<typeof BattleSideSchema>;

export const BattlePositionSchema = z.object({
  side: BattleSideSchema,
  slot: z.number().int().min(0).max(2), // gen05: トリプルは3スロット
});
export type BattlePosition = z.infer<typeof BattlePositionSchema>;

export const DoubleBattleStateSchema = z.object({
  field: FieldStateSchema,
  playerSide: SideStateSchema,
  opponentSide: SideStateSchema,
  playerSlots: z.tuple([BattleStateSchema.nullable(), BattleStateSchema.nullable()]),
  opponentSlots: z.tuple([BattleStateSchema.nullable(), BattleStateSchema.nullable()]),
});
export type DoubleBattleState = z.infer<typeof DoubleBattleStateSchema>;

// ── トリプル/ローテーション（gen05。Double とは別の型。混同しない）────────────

const tripleSlots = z.tuple([
  BattleStateSchema.nullable(),
  BattleStateSchema.nullable(),
  BattleStateSchema.nullable(),
]);

export const TripleBattleStateSchema = z.object({
  field: FieldStateSchema,
  playerSide: SideStateSchema,
  opponentSide: SideStateSchema,
  playerSlots: tripleSlots,
  opponentSlots: tripleSlots,
  format: z.literal("Triple"),
});
export type TripleBattleState = z.infer<typeof TripleBattleStateSchema>;

export const RotationBattleStateSchema = z.object({
  field: FieldStateSchema,
  playerSide: SideStateSchema,
  opponentSide: SideStateSchema,
  playerSlots: tripleSlots,
  opponentSlots: tripleSlots,
  playerActiveSlot: z.number().int().min(0).max(2),
  opponentActiveSlot: z.number().int().min(0).max(2),
  format: z.literal("Rotation"),
});
export type RotationBattleState = z.infer<typeof RotationBattleStateSchema>;

// ── 正規性ルールセット・違反（gen05。legality check）────────────────────────

export const LegalityRuleSetSchema = z.object({
  gameGeneration: GameGenerationSchema,
  gameVersion: z.string().min(1),
  allowPastGenMoves: z.boolean(),
});
export type LegalityRuleSet = z.infer<typeof LegalityRuleSetSchema>;

export const LegalityViolationSchema = z.enum([
  "InvalidAbilitySlot", "HiddenAbilityNotAvailable", "HiddenAbilityRouteRequired", "PastGameMoveForbidden",
]);
export type LegalityViolation = z.infer<typeof LegalityViolationSchema>;

// ── メガシンカ（gen06。戦闘中の一時変換。個体属性と分離）────────────────────

export const MegaStoneSchema = z.object({
  name: z.string().min(1),
  targetDexNumber: z.number().int().min(1), // 対象種族と一対一
});
export type MegaStone = z.infer<typeof MegaStoneSchema>;

// メガシンカ条件（通常はストーン。例外的に技条件のケースあり）
export const MegaEvolutionConditionSchema = z.object({
  requiredStoneName: z.string().min(1),
  requiredMoveName: z.string().min(1).nullable(),
});
export type MegaEvolutionCondition = z.infer<typeof MegaEvolutionConditionSchema>;

// トレーナー・バトル全体にかかる状態（個体ではない。1バトル1回の制約）
export const TrainerBattleStateSchema = z.object({
  megaUsed: z.boolean(),
});
export type TrainerBattleState = z.infer<typeof TrainerBattleStateSchema>;

// バトルルールセット（プレイヤー・バトル全体の制約。個体属性と混同しない）
export const BattleRuleSetSchema = z.object({
  allowMegaEvolution: z.boolean(),
  bannedSpeciesDexNumbers: z.array(z.number().int().min(1)),
  bannedItems: z.array(z.string().min(1)),
  bannedMoves: z.array(z.string().min(1)),
});
export type BattleRuleSet = z.infer<typeof BattleRuleSetSchema>;

// ── タイプ相性 ───────────────────────────────────────────────────────────

export const TypeEffectivenessSchema = z.record(
  z.string(),
  z.record(z.string(), z.number()),
);
export type TypeEffectiveness = z.infer<typeof TypeEffectivenessSchema>;
