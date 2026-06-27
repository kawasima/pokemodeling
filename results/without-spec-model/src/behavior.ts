import type {
  Individual,
  Species,
  EvolutionCondition,
  BattleState,
  Gender,
  TimeOfDay,
  Nature,
  Weather,
  PokemonType,
  MoveTarget,
  BattlePosition,
  Move,
  GameGeneration,
  MoveLearnRoute,
  Form,
  BaseStats,
  Ability,
  Season,
  BattleFormat,
  LegalityRuleSet,
  AffectionEvolution,
} from "./schema.js";
import { PHYSICAL_TYPES } from "./schema.js";

// ── 性格補正テーブル ────────────────────────────────────────────────────

type NonHpStat = "attack" | "defense" | "speed" | "specialAttack" | "specialDefense";

type NatureEffect = {
  raised: NonHpStat | null;
  lowered: NonHpStat | null;
};

const NATURE_EFFECTS: Record<Nature, NatureEffect> = {
  Hardy:   { raised: null, lowered: null },
  Lonely:  { raised: "attack", lowered: "defense" },
  Brave:   { raised: "attack", lowered: "speed" },
  Adamant: { raised: "attack", lowered: "specialAttack" },
  Naughty: { raised: "attack", lowered: "specialDefense" },
  Bold:    { raised: "defense", lowered: "attack" },
  Docile:  { raised: null, lowered: null },
  Relaxed: { raised: "defense", lowered: "speed" },
  Impish:  { raised: "defense", lowered: "specialAttack" },
  Lax:     { raised: "defense", lowered: "specialDefense" },
  Timid:   { raised: "speed", lowered: "attack" },
  Hasty:   { raised: "speed", lowered: "defense" },
  Serious: { raised: null, lowered: null },
  Jolly:   { raised: "speed", lowered: "specialAttack" },
  Naive:   { raised: "speed", lowered: "specialDefense" },
  Modest:  { raised: "specialAttack", lowered: "attack" },
  Mild:    { raised: "specialAttack", lowered: "defense" },
  Quiet:   { raised: "specialAttack", lowered: "speed" },
  Bashful: { raised: null, lowered: null },
  Rash:    { raised: "specialAttack", lowered: "specialDefense" },
  Calm:    { raised: "specialDefense", lowered: "attack" },
  Gentle:  { raised: "specialDefense", lowered: "defense" },
  Sassy:   { raised: "specialDefense", lowered: "speed" },
  Careful: { raised: "specialDefense", lowered: "specialAttack" },
  Quirky:  { raised: null, lowered: null },
};

export function getNatureMultiplier(nature: Nature, statName: NonHpStat): number {
  const effect = NATURE_EFFECTS[nature];
  if (effect.raised === statName) return 1.1;
  if (effect.lowered === statName) return 0.9;
  return 1.0;
}

// ── 実能力値計算（ルビー・サファイア式）──────────────────────────────────

/**
 * HP:     floor((2*base + IV + floor(EV/4)) * level / 100) + level + 10
 * Others: floor((floor((2*base + IV + floor(EV/4)) * level / 100) + 5) * natureMultiplier)
 *
 * IV: 0〜31、EV: 0〜255（合計 510 以内）
 * HP には性格補正なし。
 */
export function calcStat(
  statName: "hp" | "attack" | "defense" | "speed" | "specialAttack" | "specialDefense",
  base: number,
  iv: number,
  ev: number,
  level: number,
  nature: Nature = "Hardy",
): number {
  const inner = Math.floor((2 * base + iv + Math.floor(ev / 4)) * level / 100);
  if (statName === "hp") return inner + level + 10;
  return Math.floor((inner + 5) * getNatureMultiplier(nature, statName));
}

export type AllStats = {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  specialAttack: number;
  specialDefense: number;
};

export function calcAllStats(individual: Individual): AllStats {
  const { baseStats } = individual.species;
  const { iv, ev, level, nature } = individual;
  return {
    hp: calcStat("hp", baseStats.hp, iv.hp, ev.hp, level, nature),
    attack: calcStat("attack", baseStats.attack, iv.attack, ev.attack, level, nature),
    defense: calcStat("defense", baseStats.defense, iv.defense, ev.defense, level, nature),
    speed: calcStat("speed", baseStats.speed, iv.speed, ev.speed, level, nature),
    specialAttack: calcStat("specialAttack", baseStats.specialAttack, iv.specialAttack, ev.specialAttack, level, nature),
    specialDefense: calcStat("specialDefense", baseStats.specialDefense, iv.specialDefense, ev.specialDefense, level, nature),
  };
}

// ── EV 合計検証 ─────────────────────────────────────────────────────────

export const EV_TOTAL_MAX = 510;
export const EV_PER_STAT_MAX = 255;

export function calcEvTotal(ev: { hp: number; attack: number; defense: number; speed: number; specialAttack: number; specialDefense: number }): number {
  return ev.hp + ev.attack + ev.defense + ev.speed + ev.specialAttack + ev.specialDefense;
}

export function isEvValid(ev: { hp: number; attack: number; defense: number; speed: number; specialAttack: number; specialDefense: number }): boolean {
  return calcEvTotal(ev) <= EV_TOTAL_MAX;
}

// ── 技習得判定 ────────────────────────────────────────────────────────────

export function canLearnMove(
  species: Species,
  moveName: string,
  method: "levelup" | "tm" | "any",
): boolean {
  if (method === "levelup" || method === "any") {
    if (species.levelUpMoves.some((m) => m.moveName === moveName)) return true;
  }
  if (method === "tm" || method === "any") {
    if (species.tmMoves.includes(moveName)) return true;
  }
  return false;
}

export function getLevelUpLearnLevel(
  species: Species,
  moveName: string,
): number | null {
  const entry = species.levelUpMoves.find((m) => m.moveName === moveName);
  return entry !== undefined ? entry.level : null;
}

// ── 進化判定 ──────────────────────────────────────────────────────────────

export type EvolutionTrigger =
  | { type: "level" }
  | { type: "item"; item: string }
  | { type: "trade" }
  | { type: "friendship"; timeOfDay?: TimeOfDay }
  | { type: "tradeWithItem"; item: string }
  | { type: "location"; locationName: string }           // gen4追加
  | { type: "knowMove" }                                 // gen4追加
  | { type: "affection"; moveType?: PokemonType };       // gen6追加

export const FRIENDSHIP_EVOLUTION_THRESHOLD = 220;
export const AFFECTION_EVOLUTION_THRESHOLD = 128; // gen6追加: 2ハート相当（内部値0-255）

export function getEvolutionOptions(
  individual: Individual,
  trigger: EvolutionTrigger,
): EvolutionCondition[] {
  return individual.species.evolutions.filter((evo) => {
    if (trigger.type === "level" && evo.trigger === "Level") {
      if (individual.level < evo.level) return false;
      if (evo.requiredGender !== undefined && individual.gender !== evo.requiredGender) return false;
      return true;
    }
    if (trigger.type === "item" && evo.trigger === "Item") {
      return trigger.item === evo.item;
    }
    if (trigger.type === "trade" && evo.trigger === "Trade") {
      return true;
    }
    if (trigger.type === "friendship" && evo.trigger === "Friendship") {
      if (individual.friendship < FRIENDSHIP_EVOLUTION_THRESHOLD) return false;
      if (evo.timeOfDay === null) return true;
      return trigger.timeOfDay === evo.timeOfDay;
    }
    if (trigger.type === "tradeWithItem" && evo.trigger === "TradeWithItem") {
      return trigger.item === evo.item;
    }
    if (trigger.type === "location" && evo.trigger === "Location") {
      return trigger.locationName === evo.locationName;
    }
    if (trigger.type === "knowMove" && evo.trigger === "KnowMove") {
      return individual.knownMoves.some((km) => km.move.name === evo.moveName);
    }
    if (trigger.type === "affection" && evo.trigger === "Affection") {
      const affectionEvo = evo as AffectionEvolution;
      if ((individual.amieAffection ?? 0) < AFFECTION_EVOLUTION_THRESHOLD) return false;
      if (affectionEvo.requiresMoveType !== undefined) {
        return individual.knownMoves.some((km) => km.move.type === affectionEvo.requiresMoveType);
      }
      return true;
    }
    return false;
  });
}

export function canEvolve(
  individual: Individual,
  trigger: EvolutionTrigger,
): boolean {
  return getEvolutionOptions(individual, trigger).length > 0;
}

// ── 繁殖判定 ──────────────────────────────────────────────────────────────

export function canBreed(
  speciesA: Species, genderA: Gender,
  speciesB: Species, genderB: Gender,
): boolean {
  if (
    speciesA.eggGroups.includes("Undiscovered") ||
    speciesB.eggGroups.includes("Undiscovered")
  ) return false;

  const isDittoA = speciesA.eggGroups.includes("Ditto");
  const isDittoB = speciesB.eggGroups.includes("Ditto");

  if (isDittoA && isDittoB) return false;
  if (isDittoA || isDittoB) return true;

  const shareGroup = speciesA.eggGroups.some((g) => speciesB.eggGroups.includes(g));
  const oppositeGender =
    (genderA === "Male" && genderB === "Female") ||
    (genderA === "Female" && genderB === "Male");

  return shareGroup && oppositeGender;
}

export function getHatchSpeciesDexNumber(
  speciesA: Species, genderA: Gender,
  speciesB: Species, genderB: Gender,
): number {
  const isDittoA = speciesA.eggGroups.includes("Ditto");
  const isDittoB = speciesB.eggGroups.includes("Ditto");

  let mother: Species;
  if (isDittoA) {
    mother = speciesB;
  } else if (isDittoB) {
    mother = speciesA;
  } else {
    mother = genderA === "Female" ? speciesA : speciesB;
  }

  return mother.hatchSpeciesDexNumber ?? mother.dexNumber;
}

export function canLearnEggMove(
  childSpecies: Species,
  moveName: string,
  fatherSpecies: Species,
): boolean {
  if (!childSpecies.eggMoves.includes(moveName)) return false;
  return (
    canLearnMove(fatherSpecies, moveName, "any") ||
    fatherSpecies.eggMoves.includes(moveName)
  );
}

// ── ポケルス育成補助 ──────────────────────────────────────────────────────

export function getEvGainMultiplier(individual: Individual): number {
  return individual.pokerus !== null ? 2 : 1;
}

// ── 特性取得 ─────────────────────────────────────────────────────────────

export function getActiveAbility(individual: Individual) {
  if (individual.abilitySlot === 2) {
    return individual.species.hiddenAbility ?? undefined;
  }
  return individual.species.abilities[individual.abilitySlot];
}

// ── 天候効果 ─────────────────────────────────────────────────────────────

/**
 * 天候による技の威力倍率を返す。
 * 晴れ: ほのお x1.5 / みず x0.5
 * あめ: みず x1.5 / ほのお x0.5
 */
export function getWeatherMoveMult(weather: Weather | null, moveType: PokemonType): number {
  if (weather === "HarshSunshine") {
    if (moveType === "Fire") return 1.5;
    if (moveType === "Water") return 0.5;
  }
  if (weather === "Rain") {
    if (moveType === "Water") return 1.5;
    if (moveType === "Fire") return 0.5;
  }
  return 1.0;
}

/**
 * すなあらし・あられで毎ターンダメージを受けるか判定する。
 * すなあらし: いわ・じめん・はがね以外が被ダメ
 * あられ: こおり以外が被ダメ
 */
export function takesWeatherDamage(weather: Weather, types: PokemonType[]): boolean {
  if (weather === "Sandstorm") {
    return !types.some((t) => t === "Rock" || t === "Ground" || t === "Steel");
  }
  if (weather === "Hail") {
    return !types.includes("Ice");
  }
  return false;
}

/**
 * すなあらし時のいわタイプ特防倍率。
 * いわタイプなら x1.5、それ以外は x1.0。
 */
export function getWeatherSpDefMult(weather: Weather | null, types: PokemonType[]): number {
  if (weather === "Sandstorm" && types.includes("Rock")) return 1.5;
  return 1.0;
}

// ── ダブルバトル対象選択 ──────────────────────────────────────────────────

/**
 * トリプルバトルでの隣接判定。
 * 同サイド: スロット差 1 以内、対面サイド: スロット差 1 以内。
 */
export function isAdjacentInTriple(a: BattlePosition, b: BattlePosition): boolean {
  return Math.abs(a.slot - b.slot) <= 1;
}

/**
 * 技の対象範囲と攻撃者の位置から、選択可能な対象位置の一覧を返す。
 * occupiedSlots: 現在場に出ているポケモンの位置一覧。
 * format: バトル形式（gen5追加）。Triple では隣接制約、Rotation では最前列のみ有効。
 */
export function getValidTargets(
  target: MoveTarget,
  attacker: BattlePosition,
  occupiedSlots: BattlePosition[],
  format: BattleFormat = "Double",
  activeSlots?: { player: number; opponent: number }, // Rotation バトル用
): BattlePosition[] {
  const opponentSide = attacker.side === "Player" ? "Opponent" : "Player";
  const allies = occupiedSlots.filter(
    (p) => p.side === attacker.side && p.slot !== attacker.slot,
  );
  const opponents = occupiedSlots.filter((p) => p.side === opponentSide);

  // ローテーション: アクティブスロットのみ有効
  if (format === "Rotation" && activeSlots) {
    const activeOpponent = opponents.find(
      (p) => p.slot === (attacker.side === "Player" ? activeSlots.opponent : activeSlots.player),
    );
    switch (target) {
      case "Single": case "AllOpponents": case "RandomOpponent":
        return activeOpponent ? [activeOpponent] : [];
      case "Self": return [attacker];
      case "Ally": case "AllOthers": case "AllyField":
        return [];
      case "Field": case "OpponentField":
        return activeOpponent ? [activeOpponent] : [];
    }
  }

  // トリプル: 隣接制約
  const adjacentOpponents = format === "Triple"
    ? opponents.filter((p) => isAdjacentInTriple(attacker, p))
    : opponents;
  const adjacentAllies = format === "Triple"
    ? allies.filter((p) => Math.abs(attacker.slot - p.slot) === 1)
    : allies;

  switch (target) {
    case "Single":
      return adjacentOpponents;
    case "Self":
      return [attacker];
    case "Ally":
      return format === "Triple" ? adjacentAllies : allies;
    case "AllOpponents":
      return format === "Triple" ? adjacentOpponents : opponents;
    case "AllOthers":
      return format === "Triple"
        ? [...adjacentAllies, ...adjacentOpponents]
        : [...allies, ...opponents];
    case "Field":
      return occupiedSlots;
    case "OpponentField":
      return opponents.slice(0, 1);
    case "AllyField":
      return allies.length > 0 ? allies.slice(0, 1) : [attacker];
    case "RandomOpponent":
      return adjacentOpponents.slice(0, 1);
  }
}

// ── バトル中の能力ランク適用 ──────────────────────────────────────────────

export function applyStatStage(baseStat: number, stage: number): number {
  const numerator = Math.max(2, stage + 2);
  const denominator = Math.max(2, 2 - stage);
  return Math.floor(baseStat * numerator / denominator);
}

export function applyAccuracyStage(baseAccuracy: number, stage: number): number {
  const numerator = Math.max(3, stage + 3);
  const denominator = Math.max(3, 3 - stage);
  return Math.floor(baseAccuracy * numerator / denominator);
}

export function getBattleStat(
  battleState: BattleState,
  statName: "attack" | "defense" | "speed" | "specialAttack" | "specialDefense",
): number {
  const stats = calcAllStats(battleState.individual);
  const baseStat = stats[statName];
  const stage = battleState.statStages[statName];
  return applyStatStage(baseStat, stage);
}

export function getBattleAccuracy(
  moveAccuracy: number,
  battleState: BattleState,
  targetBattleState: BattleState,
): number {
  const accuracyModified = applyAccuracyStage(moveAccuracy, battleState.statStages.accuracy);
  return applyAccuracyStage(accuracyModified, -targetBattleState.statStages.evasion);
}

// ── フォルム解決（第4世代追加）──────────────────────────────────────────────

function findForm(species: Species, formId: string): Form | undefined {
  return species.forms.find((f) => f.formId === formId);
}

export function resolveFormStats(species: Species, formId: string): BaseStats {
  return findForm(species, formId)?.baseStats ?? species.baseStats;
}

export function resolveFormTypes(species: Species, formId: string): PokemonType[] {
  return findForm(species, formId)?.types ?? species.types;
}

export function resolveFormAbilities(species: Species, formId: string): Ability[] {
  return findForm(species, formId)?.abilities ?? species.abilities;
}

/**
 * バトル中の有効フォルムIDを返す。
 * temporaryFormId が設定されていればそちらを優先し、なければ個体の保存フォルムを使う。
 */
export function getActiveFormId(
  individual: Individual,
  temporaryFormId?: string | null,
): string {
  return temporaryFormId ?? individual.formId;
}

// ── 物理・特殊・変化の判定（第4世代追加）───────────────────────────────────

/**
 * 世代ルールに基づいて技のダメージ区分を返す。
 * Gen1〜Gen3: タイプで決定（type-based）。
 * Gen4〜: 技スキーマの damageCategory を参照。
 */
export function getMoveDamageCategory(
  move: Move,
  generation: GameGeneration,
): "Physical" | "Special" | "Status" {
  if (generation !== "Gen4") {
    const isDamage = [
      "Damage", "DamageStatus", "DamageStatChange",
      "FixedDamage", "OHKO", "Recoil", "MultiHit",
    ].includes(move.effectType);
    if (!isDamage) return "Status";
    return PHYSICAL_TYPES.has(move.type) ? "Physical" : "Special";
  }
  return move.damageCategory;
}

// ── 技の正規性判定（第4世代追加）────────────────────────────────────────────

/**
 * 指定した習得経路で個体がその技を正規に習得できるか判定する。
 */
export function isMoveLegal(
  species: Species,
  moveName: string,
  route: MoveLearnRoute,
): boolean {
  switch (route.method) {
    case "LevelUp":
      return species.levelUpMoves.some((m) => m.moveName === moveName);
    case "TM":
      return species.tmMoves.includes(moveName);
    case "Egg":
      return species.eggMoves.includes(moveName);
    case "Tutor":
    case "Event":
      return true;
    case "PreEvolution":
      return true;
    case "PastGame":
      return true; // 世代チェックは checkIndividualLegality で行う
  }
}

// ── 季節フォルム解決（第5世代追加）──────────────────────────────────────────

/**
 * 種族・季節からフォルムIDを解決する。
 * 季節変化条件を持つフォルムが存在すればそれを返し、なければ "default" を返す。
 */
export function resolveSeasonalForm(species: Species, season: Season): string {
  const seasonalForm = species.forms.find((f) =>
    f.changeConditions.some((c) => c.kind === "Season" && c.season === season),
  );
  return seasonalForm?.formId ?? "default";
}

// ── 個体正規性判定（第5世代追加）────────────────────────────────────────────

export type LegalityViolation =
  | { kind: "InvalidAbilitySlot"; slot: number }
  | { kind: "HiddenAbilityNotAvailable" }
  | { kind: "HiddenAbilityRouteRequired" }
  | { kind: "PastGameMoveForbidden"; moveName: string; learnedInGeneration: GameGeneration };

const GEN_ORDER: GameGeneration[] = ["Gen1", "Gen2", "Gen3", "Gen4", "Gen5", "Gen6"];

/**
 * ルールセットに基づいて個体の正規性をチェックし、違反リストを返す。
 * 違反がなければ空配列を返す。
 */
export function checkIndividualLegality(
  individual: Individual,
  ruleSet: LegalityRuleSet,
): LegalityViolation[] {
  const violations: LegalityViolation[] = [];

  if (individual.abilitySlot === 2) {
    if (!individual.species.hiddenAbility) {
      violations.push({ kind: "HiddenAbilityNotAvailable" });
    }
    if (!individual.hiddenAbilityRoute) {
      violations.push({ kind: "HiddenAbilityRouteRequired" });
    }
  } else if (individual.abilitySlot >= individual.species.abilities.length) {
    violations.push({ kind: "InvalidAbilitySlot", slot: individual.abilitySlot });
  }

  const ruleSetGenIdx = GEN_ORDER.indexOf(ruleSet.gameGeneration);
  for (const km of individual.knownMoves) {
    if (!km.learnRoute) continue;
    if (km.learnRoute.method === "PastGame") {
      const learnedGenIdx = GEN_ORDER.indexOf(km.learnRoute.generation);
      if (!ruleSet.allowPastGenMoves || learnedGenIdx >= ruleSetGenIdx) {
        violations.push({
          kind: "PastGameMoveForbidden",
          moveName: km.move.name,
          learnedInGeneration: km.learnRoute.generation,
        });
      }
    }
  }

  return violations;
}
