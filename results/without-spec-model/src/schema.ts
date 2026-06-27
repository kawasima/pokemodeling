import { z } from "zod";

// ── タイプ ──────────────────────────────────────────────────────────────

export const PokemonTypeSchema = z.enum([
  "Normal", "Fire", "Water", "Electric", "Grass", "Ice",
  "Fighting", "Poison", "Ground", "Flying", "Psychic", "Bug",
  "Rock", "Ghost", "Dragon",
  "Dark", "Steel",
  "Fairy", // gen6追加: フェアリータイプ
]);
export type PokemonType = z.infer<typeof PokemonTypeSchema>;

export const DamageCategorySchema = z.enum(["Physical", "Special"]);
export type DamageCategory = z.infer<typeof DamageCategorySchema>;

export const PHYSICAL_TYPES: ReadonlySet<PokemonType> = new Set<PokemonType>([
  "Normal", "Fighting", "Flying", "Poison", "Ground",
  "Rock", "Bug", "Ghost", "Steel",
]);

export function getDamageCategory(type: PokemonType): DamageCategory {
  return PHYSICAL_TYPES.has(type) ? "Physical" : "Special";
}

// ── 状態異常 ─────────────────────────────────────────────────────────────

export const StatusConditionSchema = z.enum([
  "Poison", "Paralysis", "Sleep", "Burn", "Freeze",
]);
export type StatusCondition = z.infer<typeof StatusConditionSchema>;

// ── ポケルス ─────────────────────────────────────────────────────────────

export const PokerusSchema = z.discriminatedUnion("state", [
  z.object({ state: z.literal("Infected"), daysRemaining: z.number().int().min(1).max(4) }),
  z.object({ state: z.literal("Cured") }),
]);
export type Pokerus = z.infer<typeof PokerusSchema>;

// ── 性別 ─────────────────────────────────────────────────────────────────

export const GenderSchema = z.enum(["Male", "Female", "Genderless"]);
export type Gender = z.infer<typeof GenderSchema>;

export const GenderRatioSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("Ratio"), maleEighths: z.number().int().min(0).max(8) }),
  z.object({ kind: z.literal("Genderless") }),
]);
export type GenderRatio = z.infer<typeof GenderRatioSchema>;

// ── タマゴグループ ────────────────────────────────────────────────────────

export const EggGroupSchema = z.enum([
  "Monster", "WaterA", "WaterB", "WaterC", "Bug", "Flying",
  "Field", "Fairy", "Plant", "Humanshape", "Mineral",
  "Indeterminate", "Ditto", "Dragon", "Undiscovered",
]);
export type EggGroup = z.infer<typeof EggGroupSchema>;

// ── 時間帯 ───────────────────────────────────────────────────────────────

export const TimeOfDaySchema = z.enum(["Morning", "Day", "Night"]);
export type TimeOfDay = z.infer<typeof TimeOfDaySchema>;

// ── 天候 ─────────────────────────────────────────────────────────────────

export const WeatherSchema = z.enum(["HarshSunshine", "Rain", "Sandstorm", "Hail"]);
export type Weather = z.infer<typeof WeatherSchema>;

// ── エフェクトタグ（第4世代追加: 効果の宣言的合成）────────────────────────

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

// ── 特性 ─────────────────────────────────────────────────────────────────

export const AbilityTimingSchema = z.enum([
  "BattleStart",   // 場に出た瞬間（威嚇・ひでりなど）
  "OnAttack",      // 攻撃時（てきおうりょくなど）
  "OnDefend",      // 被弾時（ふしぎなまもり・せいでんきなど）
  "EndOfTurn",     // ターン終了時（すなおこし被ダメなど）
  "WeatherChange", // 天候変化時（あめふらしなど）
  "Passive",       // 常時（ふゆうなど）
]);
export type AbilityTiming = z.infer<typeof AbilityTimingSchema>;

export const AbilitySchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  timings: z.array(AbilityTimingSchema).min(1),
  modifiers: z.array(EffectModifierSchema), // gen4追加: 効果の宣言的合成
});
export type Ability = z.infer<typeof AbilitySchema>;

// ── 性格 ─────────────────────────────────────────────────────────────────

export const NatureSchema = z.enum([
  "Hardy", "Lonely", "Brave", "Adamant", "Naughty",
  "Bold", "Docile", "Relaxed", "Impish", "Lax",
  "Timid", "Hasty", "Serious", "Jolly", "Naive",
  "Modest", "Mild", "Quiet", "Bashful", "Rash",
  "Calm", "Gentle", "Sassy", "Careful", "Quirky",
]);
export type Nature = z.infer<typeof NatureSchema>;

// ── 成長率 ───────────────────────────────────────────────────────────────

export const GrowthRateSchema = z.enum([
  "Fast", "MediumFast", "MediumSlow", "Slow",
  "Erratic", "Fluctuating", // ルビー・サファイア追加
]);
export type GrowthRate = z.infer<typeof GrowthRateSchema>;

// ── 能力値 ───────────────────────────────────────────────────────────────

export const StatNameSchema = z.enum([
  "hp", "attack", "defense", "speed", "specialAttack", "specialDefense",
]);
export type StatName = z.infer<typeof StatNameSchema>;

export const BaseStatsSchema = z.object({
  hp: z.number().int().nonnegative(),
  attack: z.number().int().nonnegative(),
  defense: z.number().int().nonnegative(),
  speed: z.number().int().nonnegative(),
  specialAttack: z.number().int().nonnegative(),
  specialDefense: z.number().int().nonnegative(),
});
export type BaseStats = z.infer<typeof BaseStatsSchema>;

// ── フォルム（第4世代追加）──────────────────────────────────────────────

// gen5追加: 季節
export const SeasonSchema = z.enum(["Spring", "Summer", "Autumn", "Winter"]);
export type Season = z.infer<typeof SeasonSchema>;

export const FormChangeConditionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("Item"), item: z.string().min(1) }),
  z.object({ kind: z.literal("Location"), locationName: z.string().min(1) }),
  z.object({ kind: z.literal("TimeOfDay"), timeOfDay: TimeOfDaySchema }),
  z.object({ kind: z.literal("BattleState") }),
  z.object({ kind: z.literal("UseMove"), moveName: z.string().min(1) }),
  z.object({ kind: z.literal("Manual") }),
  z.object({ kind: z.literal("Season"), season: SeasonSchema }), // gen5追加
  z.object({ kind: z.literal("MegaStone"), item: z.string().min(1) }), // gen6追加: メガシンカ
]);
export type FormChangeCondition = z.infer<typeof FormChangeConditionSchema>;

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

// ルビー・サファイアから IV は 0〜31 に拡張、特攻・特防が独立
export const IVSetSchema = z.object({
  hp: z.number().int().min(0).max(31),
  attack: z.number().int().min(0).max(31),
  defense: z.number().int().min(0).max(31),
  speed: z.number().int().min(0).max(31),
  specialAttack: z.number().int().min(0).max(31),
  specialDefense: z.number().int().min(0).max(31),
});
export type IVSet = z.infer<typeof IVSetSchema>;

// ルビー・サファイアから EV は 0〜255/能力、合計 510 上限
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

// ── 技 ───────────────────────────────────────────────────────────────────

export const MoveEffectTypeSchema = z.enum([
  "Damage", "Status", "StatChange", "Heal",
  "DamageStatus", "DamageStatChange", "FixedDamage", "OHKO", "Recoil", "MultiHit",
]);
export type MoveEffectType = z.infer<typeof MoveEffectTypeSchema>;

// ダブルバトル対応: 技の対象範囲
export const MoveTargetSchema = z.enum([
  "Single",          // 相手1体
  "Self",            // 自分自身
  "Ally",            // 味方1体
  "AllOpponents",    // 相手全体
  "AllOthers",       // 自分以外全体
  "Field",           // 場全体
  "OpponentField",   // 相手側の場
  "AllyField",       // 味方側の場
  "RandomOpponent",  // ランダムな相手
]);
export type MoveTarget = z.infer<typeof MoveTargetSchema>;

export const AdditionalEffectSchema = z.object({
  description: z.string().min(1),
  chance: z.number().min(0).max(100),
});
export type AdditionalEffect = z.infer<typeof AdditionalEffectSchema>;

// gen4追加: タイプ単位からの脱却、技ごとに物理・特殊・変化を明示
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
  target: MoveTargetSchema,
  damageCategory: MoveDamageCategorySchema, // gen4追加
  modifiers: z.array(EffectModifierSchema), // gen4追加
});
export type Move = z.infer<typeof MoveSchema>;

// ── レベルアップ技 ───────────────────────────────────────────────────────

export const LevelUpMoveSchema = z.object({
  level: z.number().int().min(1).max(100),
  moveName: z.string().min(1),
});
export type LevelUpMove = z.infer<typeof LevelUpMoveSchema>;

// ── 進化条件 ─────────────────────────────────────────────────────────────

export const LevelEvolutionSchema = z.object({
  trigger: z.literal("Level"),
  level: z.number().int().min(2).max(100),
  targetDexNumber: z.number().int().min(1),
  requiredGender: GenderSchema.optional(), // gen4追加: 性別限定進化
});
export type LevelEvolution = z.infer<typeof LevelEvolutionSchema>;

export const ItemEvolutionSchema = z.object({
  trigger: z.literal("Item"),
  item: z.string().min(1),
  targetDexNumber: z.number().int().min(1),
});
export type ItemEvolution = z.infer<typeof ItemEvolutionSchema>;

export const TradeEvolutionSchema = z.object({
  trigger: z.literal("Trade"),
  targetDexNumber: z.number().int().min(1),
});
export type TradeEvolution = z.infer<typeof TradeEvolutionSchema>;

export const FriendshipEvolutionSchema = z.object({
  trigger: z.literal("Friendship"),
  timeOfDay: TimeOfDaySchema.nullable(),
  targetDexNumber: z.number().int().min(1),
});
export type FriendshipEvolution = z.infer<typeof FriendshipEvolutionSchema>;

export const TradeWithItemEvolutionSchema = z.object({
  trigger: z.literal("TradeWithItem"),
  item: z.string().min(1),
  targetDexNumber: z.number().int().min(1),
});
export type TradeWithItemEvolution = z.infer<typeof TradeWithItemEvolutionSchema>;

// gen6追加: ポケモンアミー親密度による進化（ニンフィアなど）
export const AffectionEvolutionSchema = z.object({
  trigger: z.literal("Affection"),
  requiresMoveType: PokemonTypeSchema.optional(), // 特定タイプの技を覚えている条件
  targetDexNumber: z.number().int().min(1),
});
export type AffectionEvolution = z.infer<typeof AffectionEvolutionSchema>;

// gen4追加: 場所依存進化（リーフィア・グレイシアなど）
export const LocationEvolutionSchema = z.object({
  trigger: z.literal("Location"),
  locationName: z.string().min(1),
  targetDexNumber: z.number().int().min(1),
});
export type LocationEvolution = z.infer<typeof LocationEvolutionSchema>;

// gen4追加: 特定の技を覚えている状態での進化（マンムーなど）
export const KnowMoveEvolutionSchema = z.object({
  trigger: z.literal("KnowMove"),
  moveName: z.string().min(1),
  targetDexNumber: z.number().int().min(1),
});
export type KnowMoveEvolution = z.infer<typeof KnowMoveEvolutionSchema>;

export const EvolutionConditionSchema = z.discriminatedUnion("trigger", [
  LevelEvolutionSchema,
  ItemEvolutionSchema,
  TradeEvolutionSchema,
  FriendshipEvolutionSchema,
  TradeWithItemEvolutionSchema,
  LocationEvolutionSchema,
  KnowMoveEvolutionSchema,
  AffectionEvolutionSchema, // gen6追加
]);
export type EvolutionCondition = z.infer<typeof EvolutionConditionSchema>;

// ── コンテストコンディション ──────────────────────────────────────────────

export const ContestConditionSchema = z.object({
  coolness: z.number().int().min(0).max(255),   // かっこよさ
  beauty: z.number().int().min(0).max(255),      // 美しさ
  cuteness: z.number().int().min(0).max(255),    // かわいさ
  cleverness: z.number().int().min(0).max(255),  // かしこさ
  toughness: z.number().int().min(0).max(255),   // たくましさ
});
export type ContestCondition = z.infer<typeof ContestConditionSchema>;

// ── リボン ───────────────────────────────────────────────────────────────

export const RibbonSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
});
export type Ribbon = z.infer<typeof RibbonSchema>;

// ── モンスターボール種別 ──────────────────────────────────────────────────

export const PokeballSchema = z.enum([
  "PokeBall", "GreatBall", "UltraBall", "MasterBall",
  "SafariBall",
  // 金銀
  "FastBall", "FriendBall", "HeavyBall", "LevelBall",
  "LoveBall", "LureBall", "MoonBall",
  // ルビー・サファイア
  "NetBall", "DiveBall", "NestBall", "RepeatBall",
  "TimerBall", "LuxuryBall", "PremierBall",
  // ダイヤモンド・パール
  "HealBall", "QuickBall", "DuskBall", "CherishBall",
  // ブラック・ホワイト
  "DreamBall",
  "Unknown",
]);
export type Pokeball = z.infer<typeof PokeballSchema>;

// gen4追加: GTS・パルパーク移送などの由来世代情報
export const GameGenerationSchema = z.enum(["Gen1", "Gen2", "Gen3", "Gen4", "Gen5", "Gen6"]);
export type GameGeneration = z.infer<typeof GameGenerationSchema>;

// ── 個体生成元 ───────────────────────────────────────────────────────────

export const OriginSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("Wild"),
    gameVersion: z.string().min(1),
    locationName: z.string().min(1),
    gameGeneration: GameGenerationSchema, // gen4追加
  }),
  z.object({
    kind: z.literal("Egg"),
    motherSpeciesDexNumber: z.number().int().min(1).optional(),
    gameGeneration: GameGenerationSchema, // gen4追加
  }),
  z.object({
    kind: z.literal("Distribution"),
    eventName: z.string().min(1),
    gameVersion: z.string().min(1),
    gameGeneration: GameGenerationSchema, // gen4追加
  }),
  z.object({
    kind: z.literal("InGameTrade"),
    traderName: z.string().min(1),
    gameVersion: z.string().min(1),
    gameGeneration: GameGenerationSchema, // gen4追加
  }),
  z.object({
    kind: z.literal("GTS"),           // gen4追加: GTSで受け取った個体
    gameVersion: z.string().min(1),
    gameGeneration: GameGenerationSchema,
  }),
  z.object({
    kind: z.literal("Migration"),     // gen4追加: パルパーク移送
    sourceGeneration: GameGenerationSchema,
    gameVersion: z.string().min(1),
    gameGeneration: GameGenerationSchema,
  }),
  z.object({
    kind: z.literal("PokeBank"),      // gen6追加: ポケモンバンク経由の転送
    sourceGameVersion: z.string().min(1),
    sourceGeneration: GameGenerationSchema,
    gameGeneration: GameGenerationSchema,
  }),
]);
export type Origin = z.infer<typeof OriginSchema>;

// gen5追加: 隠れ特性の取得経路
export const HiddenAbilityRouteSchema = z.enum([
  "DreamWorld",  // ポケモンドリームワールド（ブラック・ホワイト）
  "Breeding",    // 母親が隠れ特性を持つ場合の遺伝
  "Event",       // 配布イベント
  "SOS",         // SOSバトル（サン・ムーン以降）
]);
export type HiddenAbilityRoute = z.infer<typeof HiddenAbilityRouteSchema>;

// gen5追加: バトル形式
export const BattleFormatSchema = z.enum(["Single", "Double", "Triple", "Rotation"]);
export type BattleFormat = z.infer<typeof BattleFormatSchema>;

// gen5追加: 個体正規性チェック用のルールセット
export const LegalityRuleSetSchema = z.object({
  gameGeneration: GameGenerationSchema,
  gameVersion: z.string().min(1),
  allowPastGenMoves: z.boolean(), // 過去作でしか習得できない技を許容するか
});
export type LegalityRuleSet = z.infer<typeof LegalityRuleSetSchema>;

// gen4追加・gen5更新: 技の正規習得経路（覚えている事実と経路を分離）
export const MoveLearnRouteSchema = z.discriminatedUnion("method", [
  z.object({ method: z.literal("LevelUp"), level: z.number().int().min(1) }),
  z.object({ method: z.literal("TM") }),
  z.object({ method: z.literal("Egg") }),
  z.object({ method: z.literal("Tutor") }),
  z.object({ method: z.literal("Event"), eventName: z.string().min(1) }),
  z.object({ method: z.literal("PreEvolution") }),
  z.object({ method: z.literal("PastGame"), generation: GameGenerationSchema }), // gen5追加
]);
export type MoveLearnRoute = z.infer<typeof MoveLearnRouteSchema>;

// ── 種族 ─────────────────────────────────────────────────────────────────

export const SpeciesSchema = z.object({
  dexNumber: z.number().int().min(1),
  name: z.string().min(1),
  types: z.array(PokemonTypeSchema).min(1).max(2),
  baseStats: BaseStatsSchema,
  growthRate: GrowthRateSchema,
  catchRate: z.number().int().min(0).max(255),
  levelUpMoves: z.array(LevelUpMoveSchema),
  tmMoves: z.array(z.string().min(1)),
  eggMoves: z.array(z.string().min(1)),
  evolutions: z.array(EvolutionConditionSchema),
  genderRatio: GenderRatioSchema,
  eggGroups: z.array(EggGroupSchema).min(1).max(2),
  hatchSpeciesDexNumber: z.number().int().min(1).optional(),
  abilities: z.array(AbilitySchema).min(1).max(2),
  hiddenAbility: AbilitySchema.nullable(), // gen5追加: 隠れ特性（特定経路でのみ入手可）
  forms: z.array(FormSchema).min(1),
});
export type Species = z.infer<typeof SpeciesSchema>;

// ── 個体 ─────────────────────────────────────────────────────────────────

export const KnownMoveSchema = z.object({
  move: MoveSchema,
  currentPp: z.number().int().min(0),
  learnRoute: MoveLearnRouteSchema.nullable(), // gen4追加: null=習得経路不明
});
export type KnownMove = z.infer<typeof KnownMoveSchema>;

export const IndividualSchema = z.object({
  species: SpeciesSchema,
  level: z.number().int().min(1).max(100),
  exp: z.number().int().min(0),
  currentHp: z.number().int().min(0),
  status: StatusConditionSchema.nullable(),
  knownMoves: z.array(KnownMoveSchema).max(4),
  iv: IVSetSchema,
  ev: EVSetSchema,
  gender: GenderSchema,
  friendship: z.number().int().min(0).max(255),
  heldItem: z.string().min(1).nullable(),
  isShiny: z.boolean(),
  originalTrainerId: z.number().int().min(0).max(65535),
  originalTrainerName: z.string().min(1),
  pokerus: PokerusSchema.nullable(),
  nature: NatureSchema,
  abilitySlot: z.number().int().min(0).max(2), // gen5: 2=隠れ特性
  contestCondition: ContestConditionSchema,
  ribbons: z.array(RibbonSchema),
  pokeball: PokeballSchema,
  origin: OriginSchema,
  formId: z.string().min(1),
  hiddenAbilityRoute: HiddenAbilityRouteSchema.nullable(), // gen5追加: abilitySlot=2 の取得経路
  amieAffection: z.number().int().min(0).max(255).optional(), // gen6追加: ポケモンアミー親密度（0-255, 未設定=0）
}).refine(
  (ind) => {
    if (ind.abilitySlot === 2) return ind.species.hiddenAbility !== null;
    return ind.abilitySlot < ind.species.abilities.length;
  },
  { message: "abilitySlot must be valid: 0/1 for normal abilities, 2 only when hiddenAbility exists" },
);
export type Individual = z.infer<typeof IndividualSchema>;

// ── バトル中の能力ランク ─────────────────────────────────────────────────

export const StatStageSchema = z.number().int().min(-6).max(6);
export type StatStage = z.infer<typeof StatStageSchema>;

export const BattleStatStagesSchema = z.object({
  attack: StatStageSchema,
  defense: StatStageSchema,
  speed: StatStageSchema,
  specialAttack: StatStageSchema,
  specialDefense: StatStageSchema,
  accuracy: StatStageSchema,
  evasion: StatStageSchema,
});
export type BattleStatStages = z.infer<typeof BattleStatStagesSchema>;

// 個体ごとのバトル状態
export const BattleStateSchema = z.object({
  individual: IndividualSchema,
  statStages: BattleStatStagesSchema,
  confused: z.boolean(),
  flinched: z.boolean(),
  temporaryFormId: z.string().nullable(), // gen4追加: バトル中のみ有効なフォルム
});
export type BattleState = z.infer<typeof BattleStateSchema>;

// ── バトル場の状態（ルビー・サファイア追加）────────────────────────────────

// 天候を含むバトル全体の場
export const FieldStateSchema = z.object({
  weather: WeatherSchema.nullable(),
  weatherTurnsRemaining: z.number().int().min(0).nullable(),
  season: SeasonSchema.nullable(), // gen5追加
});
export type FieldState = z.infer<typeof FieldStateSchema>;

// 片側の場（リフレクター・ひかりのかべ・まきびし）
export const SideStateSchema = z.object({
  reflect: z.number().int().min(0).max(5),       // ターン残量（0=未展開）
  lightScreen: z.number().int().min(0).max(5),
  spikes: z.number().int().min(0).max(3),
});
export type SideState = z.infer<typeof SideStateSchema>;

// ダブルバトル全体
export const BattleSideSchema = z.enum(["Player", "Opponent"]);
export type BattleSide = z.infer<typeof BattleSideSchema>;

export const BattlePositionSchema = z.object({
  side: BattleSideSchema,
  slot: z.number().int().min(0).max(2), // gen5: トリプルバトルで最大3スロット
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

// gen5追加: トリプルバトル（左・中央・右の3スロット、隣接制約あり）
export const TripleBattleStateSchema = z.object({
  field: FieldStateSchema,
  playerSide: SideStateSchema,
  opponentSide: SideStateSchema,
  playerSlots: z.tuple([
    BattleStateSchema.nullable(),
    BattleStateSchema.nullable(),
    BattleStateSchema.nullable(),
  ]),
  opponentSlots: z.tuple([
    BattleStateSchema.nullable(),
    BattleStateSchema.nullable(),
    BattleStateSchema.nullable(),
  ]),
  format: z.literal("Triple"),
});
export type TripleBattleState = z.infer<typeof TripleBattleStateSchema>;

// gen5追加: ローテーションバトル（3スロット中1体だけアクティブ）
export const RotationBattleStateSchema = z.object({
  field: FieldStateSchema,
  playerSide: SideStateSchema,
  opponentSide: SideStateSchema,
  playerSlots: z.tuple([
    BattleStateSchema.nullable(),
    BattleStateSchema.nullable(),
    BattleStateSchema.nullable(),
  ]),
  opponentSlots: z.tuple([
    BattleStateSchema.nullable(),
    BattleStateSchema.nullable(),
    BattleStateSchema.nullable(),
  ]),
  playerActiveSlot: z.number().int().min(0).max(2),
  opponentActiveSlot: z.number().int().min(0).max(2),
  format: z.literal("Rotation"),
});
export type RotationBattleState = z.infer<typeof RotationBattleStateSchema>;

// ── タイプ相性 ───────────────────────────────────────────────────────────

export const TypeEffectivenessSchema = z.record(
  z.string(),
  z.record(z.string(), z.number()),
);
export type TypeEffectiveness = z.infer<typeof TypeEffectivenessSchema>;
