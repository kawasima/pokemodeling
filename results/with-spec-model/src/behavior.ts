import {
  PHYSICAL_TYPES,
  type PokemonType,
  type DamageCategory,
  type StatName,
  type LevelUpMove,
  type EvolutionCondition,
  type TimeOfDay,
  type Pokerus,
  type EggGroup,
  type Gender,
  type BaseStats,
  type IVSet,
  type EVSet,
  type Nature,
  type Ability,
  type Weather,
  type MoveTarget,
  type BattlePosition,
  type Form,
  type Move,
  type MoveDamageCategory,
  type GameGeneration,
  type MoveLearnRoute,
  type BattleFormat,
  type Season,
  type HiddenAbilityRoute,
  type IndividualIdentity,
  type KnownMove,
  type LegalityRuleSet,
  type LegalityViolation,
  type MegaStone,
  type MegaEvolutionCondition,
} from "./schema";

// 仕様モデルの behavior の射影。
// 規律3: 入力は必要最小限（個体を丸ごと渡さない）。
// 規律4: 判定結果は bool でなく型の枝で返す。

// ── タイプのダメージ区分（spec: behavior タイプのダメージ区分を求める）────

export function getDamageCategory(type: PokemonType): DamageCategory {
  return PHYSICAL_TYPES.has(type) ? "Physical" : "Special";
}

// ── 実能力値計算（spec: behavior 実能力値を計算する）──────────────────────
// 入力はフィールド単位（個体を丸ごと受け取らない）。gen03 で計算式刷新（互換切断）。

export function calcStat(
  statName: StatName,
  base: number,
  iv: number,
  ev: number,
  level: number,
  natureMultiplier = 1,
): number {
  const inner = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100);
  if (statName === "hp") return inner + level + 10; // HP に性格補正なし
  return Math.floor((inner + 5) * natureMultiplier);
}

// ── 技習得可否（spec: behavior 技習得可否を判定する）──────────────────────
// 種族全体でなく該当2リストだけ受け取る。bool でなく習得経路を型の枝で返す。

export type MoveLearnability =
  | { kind: "LevelUp"; level: number }
  | { kind: "TM" }
  | { kind: "Cannot" };

export function judgeMoveLearnability(
  levelUpMoves: readonly LevelUpMove[],
  tmMoves: readonly string[],
  moveName: string,
): MoveLearnability {
  const levelUp = levelUpMoves.find((m) => m.moveName === moveName);
  if (levelUp) return { kind: "LevelUp", level: levelUp.level };
  if (tmMoves.includes(moveName)) return { kind: "TM" };
  return { kind: "Cannot" };
}

// ── 進化（spec: behavior 適用可能な進化を求める）──────────────────────────
// 進化条件リストとトリガーだけで判定（個体は渡さない）。

// gen02: なつき度・時間帯・持ち物。gen04: 性別・場所・覚えている技をトリガーが運ぶ
export type EvolutionTrigger =
  | {
      kind: "LevelUp";
      level: number;
      friendship: number;
      timeOfDay: TimeOfDay;
      gender: Gender;
      locationName: string | null;
      knownMoveNames: readonly string[];
      amieAffection: number; // gen06: なかよし度
      knownMoveTypes: readonly PokemonType[]; // gen06: なかよし度進化のタイプ条件
    }
  | { kind: "Item"; item: string }
  | { kind: "Trade"; heldItem: string | null };

function evolutionMatches(evo: EvolutionCondition, trigger: EvolutionTrigger): boolean {
  switch (trigger.kind) {
    case "LevelUp":
      if (evo.trigger === "Level") {
        if (trigger.level < evo.level) return false;
        return evo.requiredGender === undefined || evo.requiredGender === trigger.gender;
      }
      if (evo.trigger === "Friendship") {
        if (trigger.friendship < evo.friendshipThreshold) return false;
        return evo.timeOfDay === null || evo.timeOfDay === trigger.timeOfDay;
      }
      if (evo.trigger === "Location") return trigger.locationName === evo.locationName;
      if (evo.trigger === "KnowMove") return trigger.knownMoveNames.includes(evo.moveName);
      if (evo.trigger === "Affection") {
        if (trigger.amieAffection < evo.affectionThreshold) return false;
        return trigger.knownMoveTypes.includes(evo.requiredMoveType);
      }
      return false;
    case "Item":
      return evo.trigger === "Item" && trigger.item === evo.item;
    case "Trade":
      if (evo.trigger === "Trade") return true;
      if (evo.trigger === "TradeWithItem") return trigger.heldItem === evo.item;
      return false;
  }
}

export function findApplicableEvolutions(
  evolutions: readonly EvolutionCondition[],
  trigger: EvolutionTrigger,
): number[] {
  return evolutions
    .filter((evo) => evolutionMatches(evo, trigger))
    .map((evo) => evo.targetDexNumber);
}

// ── バトルランク適用（spec: behavior バトルランクを適用する）────────────────
// 種別で計算が分岐するため種別を入力に持つ（規律5）。

export type StageKind = "stat" | "accuracy";

export function applyStatStage(base: number, stage: number, kind: StageKind): number {
  const pivot = kind === "stat" ? 2 : 3;
  const numerator = Math.max(pivot, pivot + stage);
  const denominator = Math.max(pivot, pivot - stage);
  return Math.floor((base * numerator) / denominator);
}

// ═══════════════════════════════════════════════════════════
// gen02: 金・銀
// ═══════════════════════════════════════════════════════════

// ── 全実能力値（spec: 実能力値を計算する の一括版）────────────────────────
// gen03: IV/EV は特攻・特防も独立。性格補正を各能力に適用（HPは補正なし）。

export function calcAllStats(
  base: BaseStats,
  iv: IVSet,
  ev: EVSet,
  level: number,
  nature: Nature,
): Record<StatName, number> {
  const calc = (name: StatName, b: number, i: number, e: number): number =>
    calcStat(name, b, i, e, level, getNatureMultiplier(nature, name));
  return {
    hp: calc("hp", base.hp, iv.hp, ev.hp),
    attack: calc("attack", base.attack, iv.attack, ev.attack),
    defense: calc("defense", base.defense, iv.defense, ev.defense),
    speed: calc("speed", base.speed, iv.speed, ev.speed),
    specialAttack: calc("specialAttack", base.specialAttack, iv.specialAttack, ev.specialAttack),
    specialDefense: calc("specialDefense", base.specialDefense, iv.specialDefense, ev.specialDefense),
  };
}

// ── ポケルスのEV倍率（spec: behavior EV倍率を求める）──────────────────────

export function getEvMultiplier(pokerus: Pokerus | null): number {
  // 感染中・完治のどちらも育成値倍増。未感染(null)は等倍
  return pokerus === null ? 1 : 2;
}

// ── 繁殖（spec: behavior 繁殖可否を判定する / 孵化種族を決定する）────────────

export type BreedingParticipant = {
  dexNumber: number;
  eggGroups: readonly EggGroup[];
  gender: Gender;
  hatchSpeciesDexNumber: number;
};

export type BreedingFailReason =
  | "GroupMismatch"
  | "SameGender"
  | "Undiscovered"
  | "BothDitto";

export type BreedingResult = { kind: "Can" } | { kind: "Cannot"; reason: BreedingFailReason };

const isDitto = (p: BreedingParticipant): boolean => p.eggGroups.includes("Ditto");
const isUndiscovered = (p: BreedingParticipant): boolean => p.eggGroups.includes("Undiscovered");

export function judgeBreeding(
  a: BreedingParticipant,
  b: BreedingParticipant,
): BreedingResult {
  if (isUndiscovered(a) || isUndiscovered(b)) return { kind: "Cannot", reason: "Undiscovered" };
  const ad = isDitto(a);
  const bd = isDitto(b);
  if (ad && bd) return { kind: "Cannot", reason: "BothDitto" };
  if (ad || bd) return { kind: "Can" }; // メタモン＋非メタモンは可
  if (!a.eggGroups.some((g) => b.eggGroups.includes(g))) {
    return { kind: "Cannot", reason: "GroupMismatch" };
  }
  // 非メタモン同士は異性が必須。無性(非メタモン)はメタモンとしか繁殖できない
  if (a.gender === "Genderless" || b.gender === "Genderless" || a.gender === b.gender) {
    return { kind: "Cannot", reason: "SameGender" };
  }
  return { kind: "Can" };
}

export type HatchResult =
  | { kind: "Hatch"; dexNumber: number }
  | { kind: "Cannot"; reason: BreedingFailReason };

export function determineHatchSpecies(
  a: BreedingParticipant,
  b: BreedingParticipant,
): HatchResult {
  const breed = judgeBreeding(a, b);
  if (breed.kind === "Cannot") return breed;
  // 母親（メス、またはメタモンと組んだ非メタモン側）の孵化種族
  const mother = isDitto(a) ? b : isDitto(b) ? a : a.gender === "Female" ? a : b;
  return { kind: "Hatch", dexNumber: mother.hatchSpeciesDexNumber };
}

// ── タマゴ技遺伝（spec: behavior タマゴ技遺伝可否を判定する）──────────────────

export type InheritResult = { kind: "Can" } | { kind: "Cannot" };

export function judgeEggMoveInheritance(
  childEggMoves: readonly string[],
  fatherLevelUpMoves: readonly LevelUpMove[],
  fatherTmMoves: readonly string[],
  moveName: string,
): InheritResult {
  if (!childEggMoves.includes(moveName)) return { kind: "Cannot" };
  const learn = judgeMoveLearnability(fatherLevelUpMoves, fatherTmMoves, moveName);
  return learn.kind === "Cannot" ? { kind: "Cannot" } : { kind: "Can" };
}

// ═══════════════════════════════════════════════════════════
// gen03: ルビー・サファイア
// ═══════════════════════════════════════════════════════════

// ── 性格補正（spec: behavior 性格補正を求める）────────────────────────────

const NATURE_ORDER: readonly Nature[] = [
  "Hardy", "Lonely", "Brave", "Adamant", "Naughty",
  "Bold", "Docile", "Relaxed", "Impish", "Lax",
  "Timid", "Hasty", "Serious", "Jolly", "Naive",
  "Modest", "Mild", "Quiet", "Bashful", "Rash",
  "Calm", "Gentle", "Sassy", "Careful", "Quirky",
];
// 性格が上げ下げする能力の並び（HP は対象外）
const NATURE_STAT_ORDER: readonly StatName[] = [
  "attack", "defense", "speed", "specialAttack", "specialDefense",
];

export function getNatureMultiplier(nature: Nature, statName: StatName): number {
  if (statName === "hp") return 1;
  const id = NATURE_ORDER.indexOf(nature);
  if (id < 0) return 1;
  const raised = NATURE_STAT_ORDER[Math.floor(id / 5)]!;
  const lowered = NATURE_STAT_ORDER[id % 5]!;
  if (raised === lowered) return 1; // 無補正の性格
  if (statName === raised) return 1.1;
  if (statName === lowered) return 0.9;
  return 1;
}

// ── 現在の特性（spec: behavior 現在の特性を求める）────────────────────────
// 個体でなく候補リスト＋スロットだけ受け取る（規律3）。

// gen05: スロット2は隠れ特性を返す
export function getCurrentAbility(
  abilities: readonly Ability[],
  hiddenAbility: Ability | null,
  abilitySlot: number,
): Ability {
  if (abilitySlot === 2 && hiddenAbility !== null) return hiddenAbility;
  return abilities[abilitySlot] ?? abilities[0]!;
}

// ── 育成値の検証（spec: behavior 育成値を検証する）────────────────────────
// 違反を bool でなく理由の枝で返す（規律4）。

export type EvValidation =
  | { kind: "Valid" }
  | { kind: "Invalid"; reason: "PerStatOverflow" | "TotalOverflow" };

export function validateEv(ev: Record<StatName, number>): EvValidation {
  const values = [ev.hp, ev.attack, ev.defense, ev.speed, ev.specialAttack, ev.specialDefense];
  if (values.some((v) => v < 0 || v > 255)) return { kind: "Invalid", reason: "PerStatOverflow" };
  if (values.reduce((a, b) => a + b, 0) > 510) return { kind: "Invalid", reason: "TotalOverflow" };
  return { kind: "Valid" };
}

// ── 天候（spec: 天候による技倍率を求める / 天候ダメージを判定する）────────────

export function getWeatherMoveMultiplier(weather: Weather, type: PokemonType): number {
  if (weather === "HarshSunshine") return type === "Fire" ? 1.5 : type === "Water" ? 0.5 : 1;
  if (weather === "Rain") return type === "Water" ? 1.5 : type === "Fire" ? 0.5 : 1;
  return 1; // すなあらし・あられは技倍率に影響しない
}

export type WeatherDamage = { kind: "Takes"; fraction: number } | { kind: "Immune" };

export function judgeWeatherDamage(
  weather: Weather,
  types: readonly PokemonType[],
): WeatherDamage {
  if (weather === "Sandstorm") {
    const immune = types.some((t) => t === "Rock" || t === "Ground" || t === "Steel");
    return immune ? { kind: "Immune" } : { kind: "Takes", fraction: 1 / 16 };
  }
  if (weather === "Hail") {
    return types.includes("Ice") ? { kind: "Immune" } : { kind: "Takes", fraction: 1 / 16 };
  }
  return { kind: "Immune" }; // 晴れ・あめは継続ダメージなし
}

// ── ダブルバトルの対象選択（spec: behavior 選択可能な対象を判定する）──────────

function baseSelectableTargets(
  target: MoveTarget,
  attacker: BattlePosition,
  occupied: readonly BattlePosition[],
): BattlePosition[] {
  const isOpponent = (p: BattlePosition): boolean => p.side !== attacker.side;
  const isAlly = (p: BattlePosition): boolean =>
    p.side === attacker.side && p.slot !== attacker.slot;
  const isSelf = (p: BattlePosition): boolean =>
    p.side === attacker.side && p.slot === attacker.slot;
  switch (target) {
    case "Single":
    case "AllOpponents":
    case "RandomOpponent":
      return occupied.filter(isOpponent);
    case "Self":
      return [attacker];
    case "Ally":
      return occupied.filter(isAlly);
    case "AllOthers":
      return occupied.filter((p) => !isSelf(p));
    case "Field":
    case "OpponentField":
    case "AllyField":
      return []; // 場にかかる技は個体を選ばない
  }
}

// gen05: バトル形式の制約を加える。トリプルは隣接、ローテーションは最前列のみ。
export function selectableTargets(
  target: MoveTarget,
  attacker: BattlePosition,
  occupied: readonly BattlePosition[],
  format: BattleFormat,
  activeSlots?: { player: number; opponent: number },
): BattlePosition[] {
  let candidates = baseSelectableTargets(target, attacker, occupied);
  if (format === "Triple") {
    // 相手側は隣接（スロット差1以内）のみ。味方側はそのまま選べる
    candidates = candidates.filter(
      (p) => p.side === attacker.side || isAdjacentInTriple(attacker, p),
    );
  }
  if (format === "Rotation" && activeSlots !== undefined) {
    candidates = candidates.filter(
      (p) => p.slot === (p.side === "Player" ? activeSlots.player : activeSlots.opponent),
    );
  }
  return candidates;
}

export function isAdjacentInTriple(a: BattlePosition, b: BattlePosition): boolean {
  return Math.abs(a.slot - b.slot) <= 1;
}

// ═══════════════════════════════════════════════════════════
// gen04: ダイヤモンド・パール
// ═══════════════════════════════════════════════════════════

// ── フォルム解決（spec: 有効フォルムID / フォルム値の解決）──────────────────
// フォルム固有値があれば優先、なければ種族デフォルト。個体は丸ごと渡さない（規律3）。

export function resolveActiveFormId(savedFormId: string, temporaryFormId: string | null): string {
  return temporaryFormId ?? savedFormId; // 一時フォルム優先
}

export function resolveFormBaseStats(form: Form, speciesBaseStats: BaseStats): BaseStats {
  return form.baseStats ?? speciesBaseStats;
}

export function resolveFormTypes(
  form: Form,
  speciesTypes: readonly PokemonType[],
): readonly PokemonType[] {
  return form.types ?? speciesTypes;
}

export function resolveFormAbilities(
  form: Form,
  speciesAbilities: readonly Ability[],
): readonly Ability[] {
  return form.abilities ?? speciesAbilities;
}

// ── 物理特殊の世代対応（spec: behavior 技ダメージ区分を求める）──────────────
// 規律5: 世代で分岐。Gen1〜3 はタイプ由来、Gen4以降は技フィールド。

export function getMoveDamageCategory(move: Move, generation: GameGeneration): MoveDamageCategory {
  if (generation === "Gen4") return move.damageCategory;
  // Gen1〜3: 変化技は Status、それ以外はタイプの物理特殊
  if (move.power === null) return "Status";
  return PHYSICAL_TYPES.has(move.type) ? "Physical" : "Special";
}

// ── 技の正規習得判定（spec: behavior 技が正規習得かを判定する）────────────────
// 覚えている事実と「正規にどう覚えたか」を分離。経路に応じた該当リストだけ見る（規律3）。

export type MoveLegality = { kind: "Legal" } | { kind: "Illegal" };

export function judgeMoveLegality(
  levelUpMoves: readonly LevelUpMove[],
  tmMoves: readonly string[],
  eggMoves: readonly string[],
  moveName: string,
  route: MoveLearnRoute,
): MoveLegality {
  switch (route.method) {
    case "LevelUp":
      return levelUpMoves.some((m) => m.moveName === moveName)
        ? { kind: "Legal" }
        : { kind: "Illegal" };
    case "TM":
      return tmMoves.includes(moveName) ? { kind: "Legal" } : { kind: "Illegal" };
    case "Egg":
      return eggMoves.includes(moveName) ? { kind: "Legal" } : { kind: "Illegal" };
    case "Tutor":
    case "Event":
    case "PreEvolution":
    case "PastGame":
      // 外部データなしでは合法扱い（イベント・技教え・進化前・過去作習得）
      return { kind: "Legal" };
  }
}

// ═══════════════════════════════════════════════════════════
// gen05: ブラック・ホワイト
// ═══════════════════════════════════════════════════════════

// ── 季節フォルム解決（spec: behavior 季節フォルムを解決する）──────────────────

export function resolveSeasonalForm(forms: readonly Form[], season: Season): string {
  const seasonal = forms.find((f) =>
    f.changeConditions.some((c) => c.kind === "Season" && c.season === season),
  );
  return seasonal?.formId ?? "default";
}

// ── 特性を持ちうるか（spec: behavior 特性を持ちうるか判定する）────────────────
// 個体が持つ値（スロット）と取得条件（隠れ特性・経路）の整合を型で返す（規律4）。

export type AbilityLegality = { kind: "Legal" } | { kind: "Illegal" };

export function canHaveAbility(
  abilities: readonly Ability[],
  hiddenAbility: Ability | null,
  abilitySlot: number,
  hiddenAbilityRoute: HiddenAbilityRoute | null,
): AbilityLegality {
  if (abilitySlot === 2) {
    return hiddenAbility !== null && hiddenAbilityRoute !== null
      ? { kind: "Legal" }
      : { kind: "Illegal" };
  }
  return abilitySlot < abilities.length ? { kind: "Legal" } : { kind: "Illegal" };
}

// ── 個体の正規性検査（spec: behavior 個体の正規性を検査する）──────────────────
// 入力は個体識別＋覚えている技＋ルールセット（個体を丸ごとでなく関係する集約だけ）。
// 違反を bool でなく違反種別のリストで返す（規律4。空なら正規）。

export function checkIndividualLegality(
  identity: IndividualIdentity,
  knownMoves: readonly KnownMove[],
  ruleSet: LegalityRuleSet,
): LegalityViolation[] {
  const violations: LegalityViolation[] = [];
  const { species, abilitySlot, hiddenAbilityRoute } = identity;

  if (abilitySlot === 2) {
    if (species.hiddenAbility === null) violations.push("HiddenAbilityNotAvailable");
    else if (hiddenAbilityRoute === null) violations.push("HiddenAbilityRouteRequired");
  } else if (abilitySlot >= species.abilities.length) {
    violations.push("InvalidAbilitySlot");
  }

  if (!ruleSet.allowPastGenMoves) {
    const hasPastGameMove = knownMoves.some((m) => m.learnRoute?.method === "PastGame");
    if (hasPastGameMove) violations.push("PastGameMoveForbidden");
  }

  return violations;
}

// ═══════════════════════════════════════════════════════════
// gen06: X・Y
// ═══════════════════════════════════════════════════════════

// ── メガシンカ可否（spec: 恒久属性とトレーナー単位制約を分離）──────────────
// 個体の持ち物・対象種族と、トレーナー単位の使用済みフラグを別入力にする（規律1/3）。
// メガシンカ後の姿は Temporary フォルム（temporaryFormId）で表す。

export type MegaEvolutionResult =
  | { kind: "Can" }
  | { kind: "Cannot"; reason: "StoneMismatch" | "ItemMismatch" | "MoveConditionUnmet" | "TrainerUsed" };

export function judgeMegaEvolution(
  targetDexNumber: number,
  megaStone: MegaStone,
  heldItem: string | null,
  condition: MegaEvolutionCondition,
  knownMoveNames: readonly string[],
  trainerMegaUsed: boolean,
): MegaEvolutionResult {
  if (trainerMegaUsed) return { kind: "Cannot", reason: "TrainerUsed" };
  if (megaStone.targetDexNumber !== targetDexNumber) return { kind: "Cannot", reason: "StoneMismatch" };
  if (heldItem !== condition.requiredStoneName) return { kind: "Cannot", reason: "ItemMismatch" };
  if (condition.requiredMoveName !== null && !knownMoveNames.includes(condition.requiredMoveName)) {
    return { kind: "Cannot", reason: "MoveConditionUnmet" };
  }
  return { kind: "Can" };
}

// ── スカイバトル参加可否（spec: 参加可能種族・状態の制約）────────────────────
// 種族の姿でなく、参加判定に要るタイプ・特性だけ受け取る（規律3）。

export type SkyBattleEligibility = { kind: "Eligible" } | { kind: "Ineligible" };

export function judgeSkyBattleEligibility(
  types: readonly PokemonType[],
  abilityName: string,
): SkyBattleEligibility {
  return types.includes("Flying") || abilityName === "ふゆう"
    ? { kind: "Eligible" }
    : { kind: "Ineligible" };
}
