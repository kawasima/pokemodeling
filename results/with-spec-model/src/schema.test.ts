import { describe, it, expect } from "vitest";
import {
  SpeciesSchema,
  IndividualSchema,
  MoveSchema,
  IVSetSchema,
  EVSetSchema,
  EvolutionConditionSchema,
  PokerusSchema,
  type BattlePosition,
} from "./schema";
import {
  getDamageCategory,
  calcStat,
  calcAllStats,
  getNatureMultiplier,
  getCurrentAbility,
  validateEv,
  judgeMoveLearnability,
  findApplicableEvolutions,
  applyStatStage,
  getEvMultiplier,
  judgeBreeding,
  determineHatchSpecies,
  judgeEggMoveInheritance,
  getWeatherMoveMultiplier,
  judgeWeatherDamage,
  selectableTargets,
  resolveActiveFormId,
  resolveFormBaseStats,
  resolveFormTypes,
  getMoveDamageCategory,
  judgeMoveLegality,
  resolveSeasonalForm,
  canHaveAbility,
  checkIndividualLegality,
  isAdjacentInTriple,
  judgeMegaEvolution,
  judgeSkyBattleEligibility,
  selectableTargets as selectTargets,
  type BreedingParticipant,
} from "./behavior";
import { charizarditeX, charizardMegaXCondition } from "./examples";
import {
  bulbasaur,
  haunter,
  eevee,
  onix,
  ditto,
  castform,
  deerling,
  bulbasaurIndividual,
  tackle,
  vineWhip,
  growl,
} from "./examples";

const participant = (
  s: { dexNumber: number; eggGroups: readonly string[]; hatchSpeciesDexNumber: number },
  gender: BreedingParticipant["gender"],
): BreedingParticipant => ({
  dexNumber: s.dexNumber,
  eggGroups: s.eggGroups as BreedingParticipant["eggGroups"],
  gender,
  hatchSpeciesDexNumber: s.hatchSpeciesDexNumber,
});

describe("schema 検証", () => {
  it("代表種族・個体・技が検証を通る", () => {
    expect(SpeciesSchema.safeParse(bulbasaur).success).toBe(true);
    expect(IndividualSchema.safeParse(bulbasaurIndividual).success).toBe(true);
    expect(MoveSchema.safeParse(tackle).success).toBe(true);
    expect(MoveSchema.safeParse(growl).success).toBe(true);
  });

  it("個体値(IV)が 0〜31 の範囲外は弾く", () => {
    const base = { hp: 0, attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0 };
    expect(IVSetSchema.safeParse({ ...base, hp: 31 }).success).toBe(true);
    expect(IVSetSchema.safeParse({ ...base, hp: 32 }).success).toBe(false);
  });

  it("育成値(EV)の合計510超過は弾く", () => {
    const over = { hp: 252, attack: 252, defense: 252, speed: 0, specialAttack: 0, specialDefense: 0 };
    expect(EVSetSchema.safeParse(over).success).toBe(false); // 合計756
    const ok = { hp: 252, attack: 252, defense: 6, speed: 0, specialAttack: 0, specialDefense: 0 };
    expect(EVSetSchema.safeParse(ok).success).toBe(true); // 合計510
  });

  it("ポケルス・進化条件が状態/triggerで判別される", () => {
    expect(PokerusSchema.safeParse({ state: "Cured" }).success).toBe(true);
    expect(
      EvolutionConditionSchema.safeParse({
        trigger: "Friendship",
        friendshipThreshold: 220,
        timeOfDay: "Night",
        targetDexNumber: 197,
      }).success,
    ).toBe(true);
  });
});

describe("実能力値計算（gen3式）", () => {
  it("HPは floor((2*base+IV+EV/4)*lv/100)+lv+10", () => {
    // inner=floor((90+31)*0.5)=60, +lv50 +10 = 120
    expect(calcStat("hp", 45, 31, 0, 50)).toBe(120);
  });

  it("HP以外は性格補正がかかる", () => {
    // base49 iv0 ev0 lv50: inner=floor(98*0.5)=49, +5=54, ×1.1=floor(59.4)=59
    expect(calcStat("attack", 49, 0, 0, 50, 1.1)).toBe(59);
    expect(calcStat("attack", 49, 0, 0, 50)).toBe(54); // 補正なし
  });

  it("calcAllStats は性格補正を上げ/下げ能力に適用する", () => {
    const stats = calcAllStats(
      bulbasaur.baseStats,
      bulbasaurIndividual.identity.iv,
      bulbasaurIndividual.training.ev,
      50,
      "Modest", // 特攻↑攻撃↓
    );
    const neutral = calcAllStats(
      bulbasaur.baseStats,
      bulbasaurIndividual.identity.iv,
      bulbasaurIndividual.training.ev,
      50,
      "Hardy",
    );
    expect(stats.specialAttack).toBeGreaterThan(neutral.specialAttack);
    expect(stats.attack).toBeLessThan(neutral.attack);
    expect(stats.hp).toBe(neutral.hp); // HPは性格非依存
  });
});

describe("性格補正", () => {
  it("Modest は特攻1.1・攻撃0.9・HP1.0", () => {
    expect(getNatureMultiplier("Modest", "specialAttack")).toBe(1.1);
    expect(getNatureMultiplier("Modest", "attack")).toBe(0.9);
    expect(getNatureMultiplier("Modest", "hp")).toBe(1);
  });

  it("無補正の性格は常に1.0", () => {
    expect(getNatureMultiplier("Hardy", "attack")).toBe(1);
    expect(getNatureMultiplier("Serious", "speed")).toBe(1);
  });
});

describe("現在の特性（候補・隠れ特性・スロットだけで引く）", () => {
  it("スロット0/1で通常特性、2で隠れ特性", () => {
    expect(getCurrentAbility(onix.abilities, onix.hiddenAbility, 0).name).toBe("いしあたま");
    expect(getCurrentAbility(onix.abilities, onix.hiddenAbility, 1).name).toBe("がんじょう");
    expect(getCurrentAbility(eevee.abilities, eevee.hiddenAbility, 2).name).toBe("てきおうりょく");
  });

  it("候補にないスロットは先頭にフォールバック", () => {
    expect(getCurrentAbility(bulbasaur.abilities, bulbasaur.hiddenAbility, 1).name).toBe("しんりょく");
  });
});

describe("育成値の検証（違反理由を型で返す）", () => {
  const zero = { hp: 0, attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0 };
  it("正常", () => {
    expect(validateEv({ ...zero, hp: 252, attack: 252, defense: 6 })).toEqual({ kind: "Valid" });
  });
  it("能力別上限超過", () => {
    expect(validateEv({ ...zero, hp: 300 })).toEqual({ kind: "Invalid", reason: "PerStatOverflow" });
  });
  it("合計上限超過", () => {
    expect(validateEv({ hp: 200, attack: 200, defense: 200, speed: 0, specialAttack: 0, specialDefense: 0 })).toEqual(
      { kind: "Invalid", reason: "TotalOverflow" },
    );
  });
});

describe("タイプのダメージ区分", () => {
  it("いわ・はがねは物理、みず・あくは特殊", () => {
    expect(getDamageCategory("Rock")).toBe("Physical");
    expect(getDamageCategory("Steel")).toBe("Physical");
    expect(getDamageCategory("Water")).toBe("Special");
    expect(getDamageCategory("Dark")).toBe("Special");
  });
});

describe("技習得可否", () => {
  it("レベルアップ・TM・不可を型で返す", () => {
    expect(judgeMoveLearnability(bulbasaur.levelUpMoves, bulbasaur.tmMoves, "つるのムチ")).toEqual({
      kind: "LevelUp",
      level: 13,
    });
    expect(judgeMoveLearnability(bulbasaur.levelUpMoves, bulbasaur.tmMoves, "ソーラービーム").kind).toBe("TM");
    expect(judgeMoveLearnability(bulbasaur.levelUpMoves, bulbasaur.tmMoves, "はかいこうせん").kind).toBe(
      "Cannot",
    );
  });
});

const lvlUp = (opts: {
  level: number;
  friendship?: number;
  timeOfDay?: "Morning" | "Day" | "Night";
  gender?: "Male" | "Female" | "Genderless";
  locationName?: string | null;
  knownMoveNames?: readonly string[];
  amieAffection?: number;
  knownMoveTypes?: readonly import("./schema").PokemonType[];
}) =>
  ({
    kind: "LevelUp" as const,
    level: opts.level,
    friendship: opts.friendship ?? 0,
    timeOfDay: opts.timeOfDay ?? "Day",
    gender: opts.gender ?? "Male",
    locationName: opts.locationName ?? null,
    knownMoveNames: opts.knownMoveNames ?? [],
    amieAffection: opts.amieAffection ?? 0,
    knownMoveTypes: opts.knownMoveTypes ?? [],
  });

describe("進化", () => {
  it("レベル・通信・道具・なつき度（昼夜）・持ち物通信", () => {
    expect(findApplicableEvolutions(bulbasaur.evolutions, lvlUp({ level: 16 }))).toEqual([2]);
    expect(findApplicableEvolutions(haunter.evolutions, { kind: "Trade", heldItem: null })).toEqual([94]);
    expect(findApplicableEvolutions(eevee.evolutions, { kind: "Item", item: "かみなりのいし" })).toEqual([135]);
    expect(findApplicableEvolutions(eevee.evolutions, lvlUp({ level: 20, friendship: 220, timeOfDay: "Day" }))).toEqual([196]);
    expect(findApplicableEvolutions(eevee.evolutions, lvlUp({ level: 20, friendship: 220, timeOfDay: "Night" }))).toEqual([197]);
    expect(findApplicableEvolutions(onix.evolutions, { kind: "Trade", heldItem: "メタルコート" })).toEqual([208]);
    expect(findApplicableEvolutions(onix.evolutions, { kind: "Trade", heldItem: null })).toEqual([]);
  });

  it("gen04: 場所進化（リーフィア/グレイシア）", () => {
    expect(findApplicableEvolutions(eevee.evolutions, lvlUp({ level: 20, locationName: "ハクタイのもり" }))).toEqual([470]);
    expect(findApplicableEvolutions(eevee.evolutions, lvlUp({ level: 20, locationName: "ヨスガのどうくつ" }))).toEqual([471]);
  });
});

describe("バトルランク適用", () => {
  it("能力系+1は1.5倍、命中回避系+1は約1.33倍", () => {
    expect(applyStatStage(100, 1, "stat")).toBe(150);
    expect(applyStatStage(100, 1, "accuracy")).toBe(133);
  });
});

describe("ポケルスのEV倍率", () => {
  it("感染中・完治は2倍、未感染は等倍", () => {
    expect(getEvMultiplier(null)).toBe(1);
    expect(getEvMultiplier({ state: "Infected", daysRemaining: 2 })).toBe(2);
    expect(getEvMultiplier({ state: "Cured" })).toBe(2);
  });
});

describe("繁殖", () => {
  it("異性同グループは可、母の孵化種族を返す", () => {
    const father = participant(bulbasaur, "Male");
    const mother = participant(bulbasaur, "Female");
    expect(judgeBreeding(father, mother)).toEqual({ kind: "Can" });
    expect(determineHatchSpecies(father, mother)).toEqual({ kind: "Hatch", dexNumber: 1 });
  });
  it("同性・グループ不一致・メタモン同士・未発見を理由で弾く", () => {
    expect(judgeBreeding(participant(bulbasaur, "Male"), participant(bulbasaur, "Male")).kind).toBe("Cannot");
    expect(
      (judgeBreeding(participant(bulbasaur, "Male"), participant(haunter, "Female")) as { reason: string }).reason,
    ).toBe("GroupMismatch");
    expect(
      (judgeBreeding(participant(ditto, "Genderless"), participant(ditto, "Genderless")) as { reason: string }).reason,
    ).toBe("BothDitto");
  });
  it("メタモン＋非メタモンは可、相手側が母", () => {
    expect(determineHatchSpecies(participant(ditto, "Genderless"), participant(bulbasaur, "Male"))).toEqual({
      kind: "Hatch",
      dexNumber: 1,
    });
  });
});

describe("タマゴ技遺伝", () => {
  it("子のタマゴ技で父が習得可能なら遺伝", () => {
    expect(judgeEggMoveInheritance(bulbasaur.eggMoves, [{ level: 10, moveName: "はらだいこ" }], [], "はらだいこ")).toEqual(
      { kind: "Can" },
    );
    expect(judgeEggMoveInheritance(bulbasaur.eggMoves, [], [], "はらだいこ")).toEqual({ kind: "Cannot" });
  });
});

describe("天候", () => {
  it("技倍率: 晴れほのお1.5/みず0.5、あめみず1.5", () => {
    expect(getWeatherMoveMultiplier("HarshSunshine", "Fire")).toBe(1.5);
    expect(getWeatherMoveMultiplier("HarshSunshine", "Water")).toBe(0.5);
    expect(getWeatherMoveMultiplier("Rain", "Water")).toBe(1.5);
    expect(getWeatherMoveMultiplier("Sandstorm", "Fire")).toBe(1);
  });

  it("天候ダメージ: 被害量を型で返す", () => {
    expect(judgeWeatherDamage("Sandstorm", ["Rock"])).toEqual({ kind: "Immune" });
    expect(judgeWeatherDamage("Sandstorm", ["Normal"])).toEqual({ kind: "Takes", fraction: 1 / 16 });
    expect(judgeWeatherDamage("Hail", ["Ice"])).toEqual({ kind: "Immune" });
    expect(judgeWeatherDamage("HarshSunshine", ["Normal"])).toEqual({ kind: "Immune" });
  });
});

describe("ダブルバトルの対象選択", () => {
  const attacker: BattlePosition = { side: "Player", slot: 0 };
  const occupied: BattlePosition[] = [
    { side: "Player", slot: 0 },
    { side: "Player", slot: 1 },
    { side: "Opponent", slot: 0 },
    { side: "Opponent", slot: 1 },
  ];

  it("Single は相手のみ選べる", () => {
    expect(selectableTargets("Single", attacker, occupied, "Double")).toEqual([
      { side: "Opponent", slot: 0 },
      { side: "Opponent", slot: 1 },
    ]);
  });
  it("Self は自分、Ally は味方、AllOthers は自分以外", () => {
    expect(selectableTargets("Self", attacker, occupied, "Double")).toEqual([attacker]);
    expect(selectableTargets("Ally", attacker, occupied, "Double")).toEqual([{ side: "Player", slot: 1 }]);
    expect(selectableTargets("AllOthers", attacker, occupied, "Double")).toHaveLength(3);
  });
  it("場にかかる技は個体を選ばない", () => {
    expect(selectableTargets("Field", attacker, occupied, "Double")).toEqual([]);
  });
});

describe("gen04: フォルム解決", () => {
  it("一時フォルムが保存フォルムより優先", () => {
    expect(resolveActiveFormId("default", "sunny")).toBe("sunny");
    expect(resolveActiveFormId("default", null)).toBe("default");
  });

  it("フォルム固有値があれば優先、なければ種族デフォルト", () => {
    const def = castform.forms[0]!;
    const sunny = castform.forms[1]!;
    // 既定フォルムは固有値なし→種族のタイプ/能力値
    expect(resolveFormTypes(def, castform.types)).toEqual(["Normal"]);
    expect(resolveFormBaseStats(def, castform.baseStats)).toEqual(castform.baseStats);
    // たいようフォルムはタイプ固有値あり→そちら
    expect(resolveFormTypes(sunny, castform.types)).toEqual(["Fire"]);
  });
});

describe("gen04: 技の物理特殊（世代対応）", () => {
  it("Gen4 は技フィールド、Gen1〜3 はタイプ由来", () => {
    expect(getMoveDamageCategory(vineWhip, "Gen4")).toBe("Physical"); // 技フィールド
    expect(getMoveDamageCategory(vineWhip, "Gen3")).toBe("Special"); // くさはタイプ由来で特殊
    expect(getMoveDamageCategory(tackle, "Gen3")).toBe("Physical"); // ノーマルは物理
    expect(getMoveDamageCategory(growl, "Gen3")).toBe("Status"); // 威力nullは変化
  });
});

describe("gen04: 技の正規習得（覚えている事実と経路を分離）", () => {
  it("経路に対応するリストに技があれば正規", () => {
    expect(
      judgeMoveLegality(bulbasaur.levelUpMoves, bulbasaur.tmMoves, bulbasaur.eggMoves, "つるのムチ", {
        method: "LevelUp",
        level: 13,
      }),
    ).toEqual({ kind: "Legal" });
    expect(
      judgeMoveLegality(bulbasaur.levelUpMoves, bulbasaur.tmMoves, bulbasaur.eggMoves, "ソーラービーム", {
        method: "TM",
      }),
    ).toEqual({ kind: "Legal" });
    expect(
      judgeMoveLegality(bulbasaur.levelUpMoves, bulbasaur.tmMoves, bulbasaur.eggMoves, "はらだいこ", {
        method: "Egg",
      }),
    ).toEqual({ kind: "Legal" });
  });

  it("経路に対応しない技は非正規", () => {
    expect(
      judgeMoveLegality(bulbasaur.levelUpMoves, bulbasaur.tmMoves, bulbasaur.eggMoves, "ソーラービーム", {
        method: "LevelUp",
        level: 1,
      }),
    ).toEqual({ kind: "Illegal" });
  });

  it("イベント・進化前習得は外部データなしで正規扱い", () => {
    expect(
      judgeMoveLegality([], [], [], "なみのり", { method: "Event", eventName: "配布" }),
    ).toEqual({ kind: "Legal" });
  });
});

describe("gen05: 季節フォルム解決", () => {
  it("季節条件を持つフォルムを返す。無ければ default", () => {
    expect(resolveSeasonalForm(deerling.forms, "Spring")).toBe("spring");
    expect(resolveSeasonalForm(deerling.forms, "Winter")).toBe("winter");
    expect(resolveSeasonalForm(deerling.forms, "Summer")).toBe("default"); // 該当なし
  });
});

describe("gen05: 特性を持ちうるか（値と取得条件の整合）", () => {
  it("通常スロットは候補数内なら正規", () => {
    expect(canHaveAbility(onix.abilities, onix.hiddenAbility, 1, null)).toEqual({ kind: "Legal" });
  });
  it("隠れ特性スロットは隠れ特性と取得経路があれば正規", () => {
    expect(canHaveAbility(eevee.abilities, eevee.hiddenAbility, 2, "DreamWorld")).toEqual({ kind: "Legal" });
    expect(canHaveAbility(eevee.abilities, eevee.hiddenAbility, 2, null)).toEqual({ kind: "Illegal" });
    expect(canHaveAbility(onix.abilities, onix.hiddenAbility, 2, "Event")).toEqual({ kind: "Illegal" }); // onix は隠れ特性なし
  });
});

describe("gen05: 個体の正規性検査（違反を型のリストで返す）", () => {
  const ruleSet = { gameGeneration: "Gen5" as const, gameVersion: "Black", allowPastGenMoves: false };

  it("正規個体は違反なし", () => {
    expect(checkIndividualLegality(bulbasaurIndividual.identity, bulbasaurIndividual.training.knownMoves, ruleSet)).toEqual([]);
  });

  it("隠れ特性スロットなのに経路がないと違反", () => {
    const id = { ...bulbasaurIndividual.identity, abilitySlot: 2 as const, hiddenAbilityRoute: null };
    // フシギダネは隠れ特性ありなので、経路なし＝HiddenAbilityRouteRequired
    expect(checkIndividualLegality(id, [], ruleSet)).toContain("HiddenAbilityRouteRequired");
  });

  it("過去作技を許容しないルールで過去作技を持つと違反", () => {
    const moves = [{ move: tackle, currentPp: 35, learnRoute: { method: "PastGame" as const, generation: "Gen4" as const } }];
    expect(checkIndividualLegality(bulbasaurIndividual.identity, moves, ruleSet)).toContain("PastGameMoveForbidden");
  });
});

describe("gen05: トリプル/ローテーションの対象制約", () => {
  const tripleOccupied = [
    { side: "Player" as const, slot: 0 },
    { side: "Opponent" as const, slot: 0 },
    { side: "Opponent" as const, slot: 2 },
  ];
  it("トリプルでは隣接する相手のみ選べる", () => {
    // 攻撃者は左(0)。相手の左(0)は隣接、相手の右(2)は非隣接
    const targets = selectTargets("Single", { side: "Player", slot: 0 }, tripleOccupied, "Triple");
    expect(targets).toEqual([{ side: "Opponent", slot: 0 }]);
  });
  it("隣接判定はスロット差1以内", () => {
    expect(isAdjacentInTriple({ side: "Player", slot: 1 }, { side: "Opponent", slot: 0 })).toBe(true);
    expect(isAdjacentInTriple({ side: "Player", slot: 0 }, { side: "Opponent", slot: 2 })).toBe(false);
  });
});

describe("gen06: なかよし度進化（別系統の親密度）", () => {
  it("なかよし度十分＋フェアリー技でニンフィア", () => {
    expect(
      findApplicableEvolutions(eevee.evolutions, lvlUp({ level: 20, amieAffection: 200, knownMoveTypes: ["Fairy"] })),
    ).toEqual([700]);
  });
  it("なかよし度不足やタイプ不一致では進化しない", () => {
    expect(
      findApplicableEvolutions(eevee.evolutions, lvlUp({ level: 20, amieAffection: 100, knownMoveTypes: ["Fairy"] })),
    ).toEqual([]);
    expect(
      findApplicableEvolutions(eevee.evolutions, lvlUp({ level: 20, amieAffection: 200, knownMoveTypes: ["Normal"] })),
    ).toEqual([]);
  });
});

describe("gen06: メガシンカ可否（トレーナー単位制約）", () => {
  it("対象種族・ストーン一致・未使用なら可", () => {
    expect(
      judgeMegaEvolution(6, charizarditeX, "リザードナイトX", charizardMegaXCondition, [], false),
    ).toEqual({ kind: "Can" });
  });
  it("トレーナーが使用済みなら不可（個体でなくトレーナー側制約）", () => {
    expect(
      judgeMegaEvolution(6, charizarditeX, "リザードナイトX", charizardMegaXCondition, [], true),
    ).toEqual({ kind: "Cannot", reason: "TrainerUsed" });
  });
  it("ストーン不一致・持ち物不一致を理由で弾く", () => {
    expect(
      judgeMegaEvolution(9, charizarditeX, "リザードナイトX", charizardMegaXCondition, [], false).kind,
    ).toBe("Cannot"); // 対象種族違い
    expect(
      (judgeMegaEvolution(6, charizarditeX, null, charizardMegaXCondition, [], false) as { reason: string }).reason,
    ).toBe("ItemMismatch");
  });
});

describe("gen06: スカイバトル参加可否", () => {
  it("ひこうタイプまたはふゆう特性なら参加可", () => {
    expect(judgeSkyBattleEligibility(["Normal", "Flying"], "ちどりあし")).toEqual({ kind: "Eligible" });
    expect(judgeSkyBattleEligibility(["Ghost"], "ふゆう")).toEqual({ kind: "Eligible" });
    expect(judgeSkyBattleEligibility(["Grass", "Poison"], "しんりょく")).toEqual({ kind: "Ineligible" });
  });
});
