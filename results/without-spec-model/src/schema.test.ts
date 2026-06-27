import { describe, it, expect } from "vitest";
import type { Individual } from "./schema.js";
import {
  SpeciesSchema,
  IndividualSchema,
  MoveSchema,
  BattleStateSchema,
  PokemonTypeSchema,
  EvolutionConditionSchema,
  EVSetSchema,
  FieldStateSchema,
  SideStateSchema,
  getDamageCategory,
  FormSchema,
  MoveLearnRouteSchema,
  TripleBattleStateSchema,
  RotationBattleStateSchema,
  AffectionEvolutionSchema,
} from "./schema.js";
import {
  calcStat,
  calcAllStats,
  getNatureMultiplier,
  isEvValid,
  calcEvTotal,
  canLearnMove,
  getLevelUpLearnLevel,
  canEvolve,
  getEvolutionOptions,
  applyStatStage,
  applyAccuracyStage,
  getBattleStat,
  canBreed,
  getHatchSpeciesDexNumber,
  canLearnEggMove,
  getEvGainMultiplier,
  getActiveAbility,
  getValidTargets,
  getWeatherMoveMult,
  takesWeatherDamage,
  getWeatherSpDefMult,
  resolveFormStats,
  resolveFormTypes,
  resolveFormAbilities,
  getActiveFormId,
  getMoveDamageCategory,
  isMoveLegal,
  resolveSeasonalForm,
  checkIndividualLegality,
  isAdjacentInTriple,
  AFFECTION_EVOLUTION_THRESHOLD,
} from "./behavior.js";
import {
  BULBASAUR,
  CHARMANDER,
  PIKACHU,
  EEVEE,
  HAUNTER,
  TOGEPI,
  ONIX,
  BULBASAUR_LV50,
  BULBASAUR_CONTEST,
  PIKACHU_LV1,
  HAUNTER_SLEEPING,
  EEVEE_HIGH_FRIENDSHIP,
  ONIX_INFECTED,
  TACKLE,
  GROWL,
  THUNDERBOLT,
  THUNDER_WAVE,
  SWORDS_DANCE,
  GIRATINA,
  BURMY,
  GIRATINA_ORIGIN,
  BURMY_FEMALE,
  SHADOW_FORCE,
  DEERLING,
  PIKACHU_HA,
  DEERLING_SPRING,
  SYLVEON,
  KLEFKI,
  CHARIZARD,
  MOONBLAST,
  SYLVEON_LV30,
  EEVEE_HIGH_AMIE,
  CHARIZARD_LV50,
  BULBASAUR_FROM_BANK,
} from "./examples.js";

// ── スキーマ検証 ──────────────────────────────────────────────────────────

describe("スキーマ検証", () => {
  it("有効な技を検証できる", () => {
    expect(MoveSchema.safeParse(TACKLE).success).toBe(true);
    expect(MoveSchema.safeParse(GROWL).success).toBe(true);
    expect(MoveSchema.safeParse(THUNDERBOLT).success).toBe(true);
  });

  it("有効な種族を検証できる", () => {
    expect(SpeciesSchema.safeParse(BULBASAUR).success).toBe(true);
    expect(SpeciesSchema.safeParse(PIKACHU).success).toBe(true);
    expect(SpeciesSchema.safeParse(EEVEE).success).toBe(true);
    expect(SpeciesSchema.safeParse(HAUNTER).success).toBe(true);
    expect(SpeciesSchema.safeParse(TOGEPI).success).toBe(true);
    expect(SpeciesSchema.safeParse(ONIX).success).toBe(true);
  });

  it("有効な個体を検証できる", () => {
    expect(IndividualSchema.safeParse(BULBASAUR_LV50).success).toBe(true);
    expect(IndividualSchema.safeParse(PIKACHU_LV1).success).toBe(true);
    expect(IndividualSchema.safeParse(HAUNTER_SLEEPING).success).toBe(true);
    expect(IndividualSchema.safeParse(EEVEE_HIGH_FRIENDSHIP).success).toBe(true);
    expect(IndividualSchema.safeParse(ONIX_INFECTED).success).toBe(true);
    expect(IndividualSchema.safeParse(BULBASAUR_CONTEST).success).toBe(true);
  });

  it("個体値が範囲外（32以上）の個体は無効", () => {
    const invalid = {
      ...BULBASAUR_LV50,
      iv: { hp: 32, attack: 31, defense: 31, speed: 31, specialAttack: 31, specialDefense: 31 },
    };
    expect(IndividualSchema.safeParse(invalid).success).toBe(false);
  });

  it("育成値が範囲外（256以上）の個体は無効", () => {
    const invalid = {
      ...BULBASAUR_LV50,
      ev: { hp: 256, attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0 },
    };
    expect(IndividualSchema.safeParse(invalid).success).toBe(false);
  });

  it("育成値合計が510を超える個体は無効", () => {
    const invalid = {
      ...BULBASAUR_LV50,
      ev: { hp: 252, attack: 252, defense: 10, speed: 0, specialAttack: 0, specialDefense: 0 },
    };
    expect(IndividualSchema.safeParse(invalid).success).toBe(false);
  });

  it("なつき度が範囲外（256以上）の個体は無効", () => {
    const invalid = { ...BULBASAUR_LV50, friendship: 256 };
    expect(IndividualSchema.safeParse(invalid).success).toBe(false);
  });

  it("レベルが101以上の個体は無効", () => {
    const invalid = { ...BULBASAUR_LV50, level: 101 };
    expect(IndividualSchema.safeParse(invalid).success).toBe(false);
  });

  it("技スロットが5つ以上の個体は無効", () => {
    const extraMove = { move: THUNDER_WAVE, currentPp: 20 };
    const invalid = { ...BULBASAUR_LV50, knownMoves: [...BULBASAUR_LV50.knownMoves, extraMove] };
    expect(IndividualSchema.safeParse(invalid).success).toBe(false);
  });

  it("abilitySlot が種族の特性数を超える個体は無効", () => {
    // BULBASAUR は特性が1つなので slot=1 は無効
    const invalid = { ...BULBASAUR_LV50, abilitySlot: 1 };
    expect(IndividualSchema.safeParse(invalid).success).toBe(false);
  });

  it("タイプが3つ以上の種族は無効", () => {
    const invalid = { ...BULBASAUR, types: ["Grass", "Poison", "Fire"] };
    expect(SpeciesSchema.safeParse(invalid).success).toBe(false);
  });

  it("無効なタイプ名は拒否される", () => {
    expect(PokemonTypeSchema.safeParse("Flying2").success).toBe(false);
    expect(PokemonTypeSchema.safeParse("").success).toBe(false);
  });

  it("あくとはがねは有効なタイプ", () => {
    expect(PokemonTypeSchema.safeParse("Dark").success).toBe(true);
    expect(PokemonTypeSchema.safeParse("Steel").success).toBe(true);
  });
});

// ── ダメージ区分 ──────────────────────────────────────────────────────────

describe("ダメージ区分", () => {
  it("ノーマル・かくとう・ひこう・どく・じめん・いわ・むし・ゴースト・はがねは物理", () => {
    expect(getDamageCategory("Normal")).toBe("Physical");
    expect(getDamageCategory("Fighting")).toBe("Physical");
    expect(getDamageCategory("Flying")).toBe("Physical");
    expect(getDamageCategory("Poison")).toBe("Physical");
    expect(getDamageCategory("Ground")).toBe("Physical");
    expect(getDamageCategory("Rock")).toBe("Physical");
    expect(getDamageCategory("Bug")).toBe("Physical");
    expect(getDamageCategory("Ghost")).toBe("Physical");
    expect(getDamageCategory("Steel")).toBe("Physical");
  });

  it("ほのお・みず・くさ・でんき・こおり・エスパー・ドラゴン・あくは特殊", () => {
    expect(getDamageCategory("Fire")).toBe("Special");
    expect(getDamageCategory("Water")).toBe("Special");
    expect(getDamageCategory("Grass")).toBe("Special");
    expect(getDamageCategory("Electric")).toBe("Special");
    expect(getDamageCategory("Ice")).toBe("Special");
    expect(getDamageCategory("Psychic")).toBe("Special");
    expect(getDamageCategory("Dragon")).toBe("Special");
    expect(getDamageCategory("Dark")).toBe("Special");
  });
});

// ── 実能力値計算（ルビー・サファイア式）────────────────────────────────────

describe("実能力値計算", () => {
  describe("calcStat（gen3式）", () => {
    it("育成値ゼロ・最大個体値（31）の場合を正確に計算する", () => {
      // フシギダネ lv50, IV=31, EV=0, 補正なし
      // HP: floor((2*45+31+0)*50/100) + 60 = floor(60.5) + 60 = 60+60 = 120
      expect(calcStat("hp", 45, 31, 0, 50)).toBe(120);
      // 攻撃: floor((floor((2*49+31)*50/100) + 5) * 1.0) = floor(64.5) + 5 = 69
      expect(calcStat("attack", 49, 31, 0, 50)).toBe(69);
      expect(calcStat("defense", 49, 31, 0, 50)).toBe(69);
      // 素早さ: floor(60.5) + 5 = 65
      expect(calcStat("speed", 45, 31, 0, 50)).toBe(65);
      // 特攻: floor((2*65+31)*50/100) + 5 = floor(80.5) + 5 = 85
      expect(calcStat("specialAttack", 65, 31, 0, 50)).toBe(85);
      expect(calcStat("specialDefense", 65, 31, 0, 50)).toBe(85);
    });

    it("個体値ゼロの場合を計算する", () => {
      // HP: floor((2*45+0+0)*50/100) + 60 = floor(45) + 60 = 105
      expect(calcStat("hp", 45, 0, 0, 50)).toBe(105);
    });

    it("育成値が最大（252）の場合を計算する", () => {
      // floor(252/4) = 63
      // HP: floor((90+31+63)*50/100) + 60 = floor(92) + 60 = 152
      expect(calcStat("hp", 45, 31, 252, 50)).toBe(152);
    });

    it("HPはレベルと10が加算される（他の能力値は5のみ）", () => {
      const hpStat = calcStat("hp", 45, 31, 0, 50);
      const atkStat = calcStat("attack", 45, 31, 0, 50);
      expect(hpStat - atkStat).toBe(50 + 5);
    });

    it("レベル1での計算", () => {
      // ピカチュウ HP lv1, IV=9, EV=0: floor(79*0.01) + 11 = 11
      expect(calcStat("hp", 35, 9, 0, 1)).toBe(11);
    });

    it("レベル100での計算", () => {
      // floor((2*35+31)*100/100) + 110 = 101 + 110 = 211
      expect(calcStat("hp", 35, 31, 0, 100)).toBe(211);
      // 素早さ base=90: floor((211+5)*1.0) = 216
      expect(calcStat("speed", 90, 31, 0, 100)).toBe(216);
    });
  });

  describe("性格補正", () => {
    it("ようきは素早さ+10%・特攻-10%", () => {
      // ピカチュウ速さ base=90, IV=31, EV=0, lv=50
      // neutral: floor((2*90+31)*50/100) + 5 = floor(105.5) + 5 = 110
      expect(calcStat("speed", 90, 31, 0, 50, "Hardy")).toBe(110);
      // Jolly: floor(110 * 1.1) = floor(121) = 121
      expect(calcStat("speed", 90, 31, 0, 50, "Jolly")).toBe(121);
      // Jolly -SpAtk: floor(85 * 0.9) = floor(76.5) = 76
      expect(calcStat("specialAttack", 65, 31, 0, 50, "Jolly")).toBe(76);
    });

    it("おくびょうは素早さ+・攻撃-、てれやは補正なし", () => {
      expect(getNatureMultiplier("Timid", "speed")).toBe(1.1);
      expect(getNatureMultiplier("Timid", "attack")).toBe(0.9);
      expect(getNatureMultiplier("Timid", "defense")).toBe(1.0);
      expect(getNatureMultiplier("Bashful", "attack")).toBe(1.0);
      expect(getNatureMultiplier("Bashful", "specialAttack")).toBe(1.0);
    });

    it("性格補正が calcAllStats に反映される", () => {
      // EEVEE_HIGH_FRIENDSHIP は Modest（+SpAtk/-Atk）
      const modestStats = calcAllStats(EEVEE_HIGH_FRIENDSHIP);
      const hardyEevee: Individual = { ...EEVEE_HIGH_FRIENDSHIP, nature: "Hardy" };
      const hardyStats = calcAllStats(hardyEevee);
      expect(modestStats.specialAttack).toBeGreaterThan(hardyStats.specialAttack);
      expect(modestStats.attack).toBeLessThan(hardyStats.attack);
    });
  });

  describe("calcAllStats", () => {
    it("フシギダネ lv50（Hardy, EV=0）の全能力値を計算できる", () => {
      const stats = calcAllStats(BULBASAUR_LV50);
      expect(stats.hp).toBe(120);
      expect(stats.attack).toBe(69);
      expect(stats.defense).toBe(69);
      expect(stats.speed).toBe(65);
      expect(stats.specialAttack).toBe(85);
      expect(stats.specialDefense).toBe(85);
    });

    it("特攻と特防で基礎値が異なる場合に独立した値になる", () => {
      // ゴースト SpAtk=115 > SpDef=55
      const stats = calcAllStats(HAUNTER_SLEEPING);
      expect(stats.specialAttack).toBeGreaterThan(stats.specialDefense);
    });
  });
});

// ── EV 合計検証 ──────────────────────────────────────────────────────────

describe("EV 合計検証", () => {
  it("合計 510 以内は有効", () => {
    const valid = { hp: 252, attack: 252, defense: 6, speed: 0, specialAttack: 0, specialDefense: 0 };
    expect(EVSetSchema.safeParse(valid).success).toBe(true);
    expect(isEvValid(valid)).toBe(true);
    expect(calcEvTotal(valid)).toBe(510);
  });

  it("合計 511 を超えると無効", () => {
    const invalid = { hp: 252, attack: 252, defense: 7, speed: 0, specialAttack: 0, specialDefense: 0 };
    expect(EVSetSchema.safeParse(invalid).success).toBe(false);
    expect(isEvValid(invalid)).toBe(false);
  });

  it("能力ごとの上限は 255", () => {
    const invalid = { hp: 256, attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0 };
    expect(EVSetSchema.safeParse(invalid).success).toBe(false);
  });
});

// ── 技習得判定 ────────────────────────────────────────────────────────────

describe("技習得判定", () => {
  it("レベルアップで覚える技を判定できる", () => {
    expect(canLearnMove(BULBASAUR, "Vine Whip", "levelup")).toBe(true);
    expect(canLearnMove(BULBASAUR, "Thunderbolt", "levelup")).toBe(false);
  });

  it("技マシンで覚える技を判定できる", () => {
    expect(canLearnMove(BULBASAUR, "Swords Dance", "tm")).toBe(true);
    expect(canLearnMove(BULBASAUR, "Vine Whip", "tm")).toBe(false);
  });

  it("どちらかで覚えられれば true（any）", () => {
    expect(canLearnMove(BULBASAUR, "Vine Whip", "any")).toBe(true);
    expect(canLearnMove(BULBASAUR, "Swords Dance", "any")).toBe(true);
    expect(canLearnMove(BULBASAUR, "Thunderbolt", "any")).toBe(false);
  });

  it("ピカチュウはサンダーボルトをTMで覚えられる", () => {
    expect(canLearnMove(PIKACHU, "Thunderbolt", "tm")).toBe(true);
    expect(canLearnMove(PIKACHU, "Thunderbolt", "levelup")).toBe(false);
  });

  it("レベルアップ技のレベルを取得できる", () => {
    expect(getLevelUpLearnLevel(BULBASAUR, "Vine Whip")).toBe(13);
    expect(getLevelUpLearnLevel(BULBASAUR, "Thunderbolt")).toBeNull();
  });
});

// ── 進化判定 ──────────────────────────────────────────────────────────────

describe("進化判定", () => {
  describe("レベル到達", () => {
    it("フシギダネ lv16 でフシギソウに進化できる", () => {
      const lv16 = { ...BULBASAUR_LV50, level: 16 };
      expect(canEvolve(lv16, { type: "level" })).toBe(true);
      expect(getEvolutionOptions(lv16, { type: "level" })[0]).toMatchObject({ trigger: "Level", targetDexNumber: 2 });
    });

    it("lv15 では進化できない", () => {
      expect(canEvolve({ ...BULBASAUR_LV50, level: 15 }, { type: "level" })).toBe(false);
    });
  });

  describe("道具使用", () => {
    it("ピカチュウに雷の石でライチュウに進化できる", () => {
      expect(canEvolve(PIKACHU_LV1, { type: "item", item: "Thunder Stone" })).toBe(true);
      expect(canEvolve(PIKACHU_LV1, { type: "item", item: "Water Stone" })).toBe(false);
    });

    it("イーブイは3種類の石で異なる進化先を持つ", () => {
      const eeveeInd: Individual = {
        species: EEVEE, level: 30, exp: 50000, currentHp: 80, status: null, knownMoves: [],
        iv: { hp: 10, attack: 10, defense: 10, speed: 10, specialAttack: 10, specialDefense: 10 },
        ev: { hp: 0, attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0 },
        gender: "Male", friendship: 70, heldItem: null, isShiny: false,
        originalTrainerId: 12345, originalTrainerName: "Red", pokerus: null,
        nature: "Hardy", abilitySlot: 0,
        contestCondition: { coolness: 0, beauty: 0, cuteness: 0, cleverness: 0, toughness: 0 },
        ribbons: [], pokeball: "PokeBall",
        origin: { kind: "Wild", gameVersion: "Emerald", locationName: "Pokemon Mansion", gameGeneration: "Gen3" },
        formId: "default",
        hiddenAbilityRoute: null,
      };

      expect(getEvolutionOptions(eeveeInd, { type: "item", item: "Fire Stone" })[0]).toMatchObject({ targetDexNumber: 136 });
      expect(getEvolutionOptions(eeveeInd, { type: "item", item: "Water Stone" })[0]).toMatchObject({ targetDexNumber: 134 });
    });
  });

  describe("通信交換", () => {
    it("ゴーストは通信交換でゲンガーに進化できる", () => {
      expect(canEvolve(HAUNTER_SLEEPING, { type: "trade" })).toBe(true);
    });
  });

  describe("なつき度進化", () => {
    it("なつき度が高いイーブイは昼にエーフィに進化できる", () => {
      expect(canEvolve(EEVEE_HIGH_FRIENDSHIP, { type: "friendship", timeOfDay: "Day" })).toBe(true);
    });

    it("なつき度が低いと進化できない", () => {
      const lowFriendship: Individual = { ...EEVEE_HIGH_FRIENDSHIP, friendship: 100 };
      expect(canEvolve(lowFriendship, { type: "friendship", timeOfDay: "Day" })).toBe(false);
    });
  });

  describe("持ち物通信進化", () => {
    it("Metal Coat を持たせたイワークはハガネールに進化できる", () => {
      expect(canEvolve(ONIX_INFECTED, { type: "tradeWithItem", item: "Metal Coat" })).toBe(true);
      expect(canEvolve(ONIX_INFECTED, { type: "tradeWithItem", item: "King's Rock" })).toBe(false);
    });
  });
});

// ── 繁殖判定 ─────────────────────────────────────────────────────────────

describe("繁殖判定", () => {
  it("同じタマゴグループの異性は繁殖できる", () => {
    expect(canBreed(BULBASAUR, "Male", BULBASAUR, "Female")).toBe(true);
  });

  it("同じ性別では繁殖できない", () => {
    expect(canBreed(BULBASAUR, "Male", BULBASAUR, "Male")).toBe(false);
  });

  it("Undiscovered グループは繁殖不可", () => {
    expect(canBreed(TOGEPI, "Male", TOGEPI, "Female")).toBe(false);
  });

  it("孵化種族を決定できる（ピカチュウ×ピカチュウ → ピチュー）", () => {
    expect(getHatchSpeciesDexNumber(PIKACHU, "Male", PIKACHU, "Female")).toBe(172);
  });
});

// ── タマゴ技判定 ──────────────────────────────────────────────────────────

describe("タマゴ技判定", () => {
  it("父が覚えていて子のタマゴ技リストにある技は遺伝できる", () => {
    expect(canLearnEggMove(CHARMANDER, "Outrage", CHARMANDER)).toBe(true);
  });

  it("子のタマゴ技リストにない技は遺伝できない", () => {
    expect(canLearnEggMove(BULBASAUR, "Outrage", CHARMANDER)).toBe(false);
  });
});

// ── ポケルス ──────────────────────────────────────────────────────────────

describe("ポケルス", () => {
  it("感染中は育成値倍率 2 倍、なしは 1 倍", () => {
    expect(getEvGainMultiplier(ONIX_INFECTED)).toBe(2);
    expect(getEvGainMultiplier(BULBASAUR_LV50)).toBe(1);
  });

  it("完治後も育成補助は残存する", () => {
    const cured: Individual = { ...ONIX_INFECTED, pokerus: { state: "Cured" } };
    expect(getEvGainMultiplier(cured)).toBe(2);
  });
});

// ── 特性（ルビー・サファイア追加）────────────────────────────────────────

describe("特性", () => {
  it("種族は1〜2個の特性候補を持てる", () => {
    expect(BULBASAUR.abilities).toHaveLength(1);
    expect(PIKACHU.abilities).toHaveLength(1); // gen5: Lightning Rod は隠れ特性に移行
    expect(TOGEPI.abilities).toHaveLength(2);
  });

  it("個体の特性スロットから実際の特性を取得できる", () => {
    const ab = getActiveAbility(PIKACHU_LV1);
    expect(ab?.name).toBe("Static");
  });

  it("abilitySlot=2 で隠れ特性を取得できる（gen5追加）", () => {
    expect(getActiveAbility(PIKACHU_HA)?.name).toBe("Lightning Rod");
  });

  it("特性の発動タイミングを参照できる", () => {
    const ab = getActiveAbility(PIKACHU_LV1);
    expect(ab?.timings).toContain("OnDefend");
  });
});

// ── 天候効果（ルビー・サファイア追加）───────────────────────────────────

describe("天候効果", () => {
  it("晴れではほのおが1.5倍・みずが0.5倍", () => {
    expect(getWeatherMoveMult("HarshSunshine", "Fire")).toBe(1.5);
    expect(getWeatherMoveMult("HarshSunshine", "Water")).toBe(0.5);
    expect(getWeatherMoveMult("HarshSunshine", "Grass")).toBe(1.0);
  });

  it("あめではみずが1.5倍・ほのおが0.5倍", () => {
    expect(getWeatherMoveMult("Rain", "Water")).toBe(1.5);
    expect(getWeatherMoveMult("Rain", "Fire")).toBe(0.5);
  });

  it("天候なしでは倍率 1.0", () => {
    expect(getWeatherMoveMult(null, "Fire")).toBe(1.0);
  });

  it("すなあらしではいわタイプが特防 1.5 倍", () => {
    expect(getWeatherSpDefMult("Sandstorm", ["Rock"])).toBe(1.5);
    expect(getWeatherSpDefMult("Sandstorm", ["Grass"])).toBe(1.0);
    expect(getWeatherSpDefMult(null, ["Rock"])).toBe(1.0);
  });

  it("すなあらしではいわ・じめん・はがね以外が被ダメ", () => {
    expect(takesWeatherDamage("Sandstorm", ["Rock"])).toBe(false);
    expect(takesWeatherDamage("Sandstorm", ["Ground"])).toBe(false);
    expect(takesWeatherDamage("Sandstorm", ["Steel"])).toBe(false);
    expect(takesWeatherDamage("Sandstorm", ["Grass"])).toBe(true);
    expect(takesWeatherDamage("Sandstorm", ["Rock", "Grass"])).toBe(false);
  });

  it("あられではこおり以外が被ダメ", () => {
    expect(takesWeatherDamage("Hail", ["Ice"])).toBe(false);
    expect(takesWeatherDamage("Hail", ["Grass"])).toBe(true);
  });
});

// ── ダブルバトル対象選択（ルビー・サファイア追加）────────────────────────

describe("ダブルバトル対象選択", () => {
  const p0 = { side: "Player" as const, slot: 0 };
  const p1 = { side: "Player" as const, slot: 1 };
  const o0 = { side: "Opponent" as const, slot: 0 };
  const o1 = { side: "Opponent" as const, slot: 1 };
  const all = [p0, p1, o0, o1];

  it("Single: 相手全員が選択可能対象になる", () => {
    const targets = getValidTargets("Single", p0, all);
    expect(targets).toHaveLength(2);
    expect(targets.every((t) => t.side === "Opponent")).toBe(true);
  });

  it("Self: 自分自身のみ", () => {
    const targets = getValidTargets("Self", p0, all);
    expect(targets).toHaveLength(1);
    expect(targets[0]).toMatchObject({ side: "Player", slot: 0 });
  });

  it("Ally: 味方1体", () => {
    const targets = getValidTargets("Ally", p0, all);
    expect(targets).toHaveLength(1);
    expect(targets[0]).toMatchObject({ side: "Player", slot: 1 });
  });

  it("AllOpponents: 相手全体", () => {
    const targets = getValidTargets("AllOpponents", p0, all);
    expect(targets).toHaveLength(2);
    expect(targets.every((t) => t.side === "Opponent")).toBe(true);
  });

  it("AllOthers: 自分以外全員", () => {
    const targets = getValidTargets("AllOthers", p0, all);
    expect(targets).toHaveLength(3);
    expect(targets.every((t) => !(t.side === "Player" && t.slot === 0))).toBe(true);
  });

  it("Field: 全員対象", () => {
    expect(getValidTargets("Field", p0, all)).toHaveLength(4);
  });
});

// ── バトル場の状態スキーマ（ルビー・サファイア追加）─────────────────────

describe("バトル場の状態", () => {
  it("天候を含むフィールド状態を検証できる", () => {
    const valid = { weather: "HarshSunshine", weatherTurnsRemaining: 5, season: null };
    expect(FieldStateSchema.safeParse(valid).success).toBe(true);
    const noWeather = { weather: null, weatherTurnsRemaining: null, season: null };
    expect(FieldStateSchema.safeParse(noWeather).success).toBe(true);
  });

  it("サイドの状態（リフレクター・まきびし等）を検証できる", () => {
    const valid = { reflect: 3, lightScreen: 0, spikes: 2 };
    expect(SideStateSchema.safeParse(valid).success).toBe(true);
  });
});

// ── コンテスト・リボン（ルビー・サファイア追加）─────────────────────────

describe("コンテストコンディション・リボン", () => {
  it("コンテストコンディションを持つ個体を検証できる", () => {
    expect(IndividualSchema.safeParse(BULBASAUR_CONTEST).success).toBe(true);
    expect(BULBASAUR_CONTEST.contestCondition.beauty).toBe(180);
  });

  it("リボンを複数持てる", () => {
    expect(BULBASAUR_CONTEST.ribbons).toHaveLength(2);
    expect(BULBASAUR_CONTEST.ribbons[0]?.name).toBe("Cool Ribbon");
  });
});

// ── バトル中の能力ランク ──────────────────────────────────────────────────

describe("能力ランク適用", () => {
  describe("applyStatStage", () => {
    it("ランク0では変化しない", () => {
      expect(applyStatStage(100, 0)).toBe(100);
    });

    it("ランク+1で1.5倍", () => {
      expect(applyStatStage(100, 1)).toBe(150);
    });

    it("ランク+2で2倍", () => {
      expect(applyStatStage(100, 2)).toBe(200);
    });

    it("ランク+6で4倍", () => {
      expect(applyStatStage(100, 6)).toBe(400);
    });

    it("ランク-1で約2/3", () => {
      expect(applyStatStage(100, -1)).toBe(66);
    });

    it("ランク-6で1/4", () => {
      expect(applyStatStage(100, -6)).toBe(25);
    });
  });

  describe("applyAccuracyStage", () => {
    it("ランク0では変化しない", () => {
      expect(applyAccuracyStage(100, 0)).toBe(100);
    });

    it("ランク+1で4/3", () => {
      expect(applyAccuracyStage(100, 1)).toBe(133);
    });

    it("ランク-1で3/4", () => {
      expect(applyAccuracyStage(100, -1)).toBe(75);
    });
  });

  describe("getBattleStat", () => {
    it("バトル状態でランク変化を適用できる", () => {
      const battleState = BattleStateSchema.parse({
        individual: BULBASAUR_LV50,
        statStages: {
          attack: 2, defense: 0, speed: -1,
          specialAttack: 0, specialDefense: 0,
          accuracy: 0, evasion: 0,
        },
        confused: false, flinched: false,
        temporaryFormId: null,
      });

      const baseStats = calcAllStats(BULBASAUR_LV50);
      expect(getBattleStat(battleState, "attack")).toBe(baseStats.attack * 2);
      expect(getBattleStat(battleState, "defense")).toBe(baseStats.defense);
      expect(getBattleStat(battleState, "speed")).toBe(
        Math.floor(baseStats.speed * 2 / 3),
      );
    });

    it("特攻と特防のランクを独立して適用できる", () => {
      const battleState = BattleStateSchema.parse({
        individual: HAUNTER_SLEEPING,
        statStages: {
          attack: 0, defense: 0, speed: 0,
          specialAttack: 2, specialDefense: -1,
          accuracy: 0, evasion: 0,
        },
        confused: false, flinched: false,
        temporaryFormId: null,
      });

      const baseStats = calcAllStats(HAUNTER_SLEEPING);
      expect(getBattleStat(battleState, "specialAttack")).toBe(baseStats.specialAttack * 2);
      expect(getBattleStat(battleState, "specialDefense")).toBe(
        Math.floor(baseStats.specialDefense * 2 / 3),
      );
    });

    it("個体の保存値はバトルランク後も変化しない", () => {
      const battleState = BattleStateSchema.parse({
        individual: BULBASAUR_LV50,
        statStages: {
          attack: 6, defense: -6, speed: 3,
          specialAttack: -3, specialDefense: 1,
          accuracy: 0, evasion: 0,
        },
        confused: false, flinched: false,
        temporaryFormId: null,
      });

      expect(battleState.individual.iv.attack).toBe(31);
      expect(battleState.individual.ev.attack).toBe(0);
    });
  });

  describe("BattleState スキーマ検証", () => {
    it("有効なバトル状態を検証できる", () => {
      const valid = {
        individual: BULBASAUR_LV50,
        statStages: {
          attack: 0, defense: 0, speed: 0,
          specialAttack: 0, specialDefense: 0,
          accuracy: 0, evasion: 0,
        },
        confused: false, flinched: false,
        temporaryFormId: null,
      };
      expect(BattleStateSchema.safeParse(valid).success).toBe(true);
    });

    it("ランクが+7以上は無効", () => {
      const invalid = {
        individual: BULBASAUR_LV50,
        statStages: {
          attack: 7, defense: 0, speed: 0,
          specialAttack: 0, specialDefense: 0,
          accuracy: 0, evasion: 0,
        },
        confused: false, flinched: false,
        temporaryFormId: null,
      };
      expect(BattleStateSchema.safeParse(invalid).success).toBe(false);
    });
  });
});

// ── 技スキーマ ───────────────────────────────────────────────────────────

describe("技スキーマ", () => {
  it("変化技は power が null を許容する", () => {
    expect(MoveSchema.safeParse(GROWL).success).toBe(true);
    expect(MoveSchema.safeParse(THUNDER_WAVE).success).toBe(true);
    expect(MoveSchema.safeParse(SWORDS_DANCE).success).toBe(true);
  });

  it("技は target を持つ", () => {
    expect(TACKLE.target).toBe("Single");
    expect(GROWL.target).toBe("AllOpponents");
    expect(SWORDS_DANCE.target).toBe("Self");
  });

  it("PPが0以下の技は無効", () => {
    expect(MoveSchema.safeParse({ ...TACKLE, pp: 0 }).success).toBe(false);
  });
});

// ── 進化条件スキーマ ──────────────────────────────────────────────────────

describe("進化条件スキーマ", () => {
  it("存在しないトリガーは無効", () => {
    expect(EvolutionConditionSchema.safeParse({ trigger: "Happiness", targetDexNumber: 196 }).success).toBe(false);
  });

  it("なつき度進化条件を検証できる", () => {
    expect(EvolutionConditionSchema.safeParse({ trigger: "Friendship", timeOfDay: null, targetDexNumber: 176 }).success).toBe(true);
  });

  it("場所依存進化条件を検証できる（gen4追加）", () => {
    expect(EvolutionConditionSchema.safeParse({ trigger: "Location", locationName: "Moss Rock", targetDexNumber: 470 }).success).toBe(true);
  });

  it("技習得進化条件を検証できる（gen4追加）", () => {
    expect(EvolutionConditionSchema.safeParse({ trigger: "KnowMove", moveName: "Ancient Power", targetDexNumber: 473 }).success).toBe(true);
  });

  it("性別限定レベル進化条件を検証できる（gen4追加）", () => {
    expect(EvolutionConditionSchema.safeParse({ trigger: "Level", level: 20, targetDexNumber: 413, requiredGender: "Female" }).success).toBe(true);
  });
});

// ── フォルム（第4世代追加）──────────────────────────────────────────────────

describe("フォルム", () => {
  describe("フォルムスキーマ検証", () => {
    it("デフォルトフォルムを検証できる", () => {
      const valid = {
        formId: "default", name: "Normal",
        isGenderVisualDiff: false, changeConditions: [], persistence: "Persistent",
      };
      expect(FormSchema.safeParse(valid).success).toBe(true);
    });

    it("道具変更条件のフォルムを検証できる", () => {
      const valid = {
        formId: "origin", name: "Origin Forme",
        baseStats: { hp: 150, attack: 120, defense: 100, speed: 90, specialAttack: 120, specialDefense: 100 },
        isGenderVisualDiff: false,
        changeConditions: [{ kind: "Item", item: "Griseous Orb" }],
        persistence: "Persistent",
      };
      expect(FormSchema.safeParse(valid).success).toBe(true);
    });
  });

  describe("フォルム解決", () => {
    it("デフォルトフォルムは種族デフォルト値を返す", () => {
      expect(resolveFormStats(BULBASAUR, "default")).toEqual(BULBASAUR.baseStats);
      expect(resolveFormTypes(BULBASAUR, "default")).toEqual(BULBASAUR.types);
      expect(resolveFormAbilities(BULBASAUR, "default")).toEqual(BULBASAUR.abilities);
    });

    it("ギラティナのオリジンフォルムは独自の能力値を返す", () => {
      const alteredStats = resolveFormStats(GIRATINA, "altered");
      const originStats = resolveFormStats(GIRATINA, "origin");
      // 攻撃・特攻がオリジンフォルムで高い
      expect(originStats.attack).toBe(120);
      expect(alteredStats.attack).toBe(100);
      expect(originStats.specialAttack).toBe(120);
    });

    it("存在しないフォルムIDは種族デフォルトにフォールバックする", () => {
      const stats = resolveFormStats(GIRATINA, "nonexistent");
      expect(stats).toEqual(GIRATINA.baseStats);
    });

    it("getActiveFormId: temporaryFormId が優先される", () => {
      expect(getActiveFormId(GIRATINA_ORIGIN, "altered")).toBe("altered");
    });

    it("getActiveFormId: null の場合は個体の保存フォルムを返す", () => {
      expect(getActiveFormId(GIRATINA_ORIGIN, null)).toBe("origin");
    });
  });

  describe("種族スキーマのフォルム検証", () => {
    it("フォルムが1つ以上ない種族は無効", () => {
      const invalid = { ...BULBASAUR, forms: [] };
      expect(SpeciesSchema.safeParse(invalid).success).toBe(false);
    });

    it("ギラティナは2フォルムを持つ", () => {
      expect(GIRATINA.forms).toHaveLength(2);
      expect(GIRATINA.forms.map((f) => f.formId)).toContain("altered");
      expect(GIRATINA.forms.map((f) => f.formId)).toContain("origin");
    });

    it("バーミーは3フォルムを持つ", () => {
      expect(BURMY.forms).toHaveLength(3);
    });
  });
});

// ── 物理・特殊・変化の技単位分類（第4世代追加）────────────────────────────

describe("技ダメージ区分（gen4: 技単位）", () => {
  it("Gen3では依然タイプで判定する", () => {
    expect(getMoveDamageCategory(TACKLE, "Gen3")).toBe("Physical");
    expect(getMoveDamageCategory(THUNDERBOLT, "Gen3")).toBe("Special");
    expect(getMoveDamageCategory(GROWL, "Gen3")).toBe("Status");
  });

  it("Gen4では技スキーマの damageCategory を参照する", () => {
    expect(getMoveDamageCategory(TACKLE, "Gen4")).toBe("Physical");
    expect(getMoveDamageCategory(THUNDERBOLT, "Gen4")).toBe("Special");
    expect(getMoveDamageCategory(GROWL, "Gen4")).toBe("Status");
    expect(getMoveDamageCategory(THUNDER_WAVE, "Gen4")).toBe("Status");
    expect(getMoveDamageCategory(SHADOW_FORCE, "Gen4")).toBe("Physical");
  });

  it("Gen4ではゴーストタイプの技が物理になれる", () => {
    // Gen1-3: Ghost は Physical
    expect(getMoveDamageCategory(SHADOW_FORCE, "Gen3")).toBe("Physical"); // Ghost is in PHYSICAL_TYPES
    // Gen4: 技スキーマに明示された Physical を返す
    expect(getMoveDamageCategory(SHADOW_FORCE, "Gen4")).toBe("Physical");
  });

  it("技は damageCategory フィールドを持つ", () => {
    expect(TACKLE.damageCategory).toBe("Physical");
    expect(THUNDERBOLT.damageCategory).toBe("Special");
    expect(SWORDS_DANCE.damageCategory).toBe("Status");
  });
});

// ── 性別限定・場所・技習得進化（第4世代追加）────────────────────────────────

describe("gen4新進化条件", () => {
  describe("性別限定レベル進化", () => {
    it("バーミー♀は Lv20 でミノマダムに進化できる", () => {
      const lv20Female = { ...BURMY_FEMALE, level: 20 };
      const options = getEvolutionOptions(lv20Female, { type: "level" });
      expect(options).toHaveLength(1);
      expect(options[0]).toMatchObject({ trigger: "Level", targetDexNumber: 413 });
    });

    it("バーミー♂は Lv20 でガーメイルに進化できる", () => {
      const lv20Male = { ...BURMY_FEMALE, level: 20, gender: "Male" as const };
      const options = getEvolutionOptions(lv20Male, { type: "level" });
      expect(options).toHaveLength(1);
      expect(options[0]).toMatchObject({ trigger: "Level", targetDexNumber: 414 });
    });

    it("性別条件が合わなければ進化できない", () => {
      const lv20Female = { ...BURMY_FEMALE, level: 20, gender: "Female" as const };
      const options = getEvolutionOptions(lv20Female, { type: "level" });
      // Female なので targetDexNumber: 413 のみ（maleの414は出ない）
      expect(options.some((o) => o.targetDexNumber === 414)).toBe(false);
    });
  });

  describe("場所依存進化", () => {
    it("苔のいわ付近でイーブイはリーフィアに進化できる", () => {
      const options = getEvolutionOptions(
        EEVEE_HIGH_FRIENDSHIP,
        { type: "location", locationName: "Moss Rock" },
      );
      expect(options).toHaveLength(1);
      expect(options[0]).toMatchObject({ trigger: "Location", targetDexNumber: 470 });
    });

    it("氷のいわ付近でイーブイはグレイシアに進化できる", () => {
      const options = getEvolutionOptions(
        EEVEE_HIGH_FRIENDSHIP,
        { type: "location", locationName: "Ice Rock" },
      );
      expect(options).toHaveLength(1);
      expect(options[0]).toMatchObject({ trigger: "Location", targetDexNumber: 471 });
    });

    it("別の場所では進化できない", () => {
      expect(canEvolve(EEVEE_HIGH_FRIENDSHIP, { type: "location", locationName: "Random Route" })).toBe(false);
    });
  });

  describe("技習得進化", () => {
    it("特定の技を覚えている個体は技習得進化できる", () => {
      const speciesWithKnowMoveEvo: import("./schema.js").Species = {
        ...BULBASAUR,
        evolutions: [{ trigger: "KnowMove", moveName: "Ancient Power", targetDexNumber: 2 }],
      };
      const indWithMove: Individual = {
        ...BULBASAUR_LV50,
        species: speciesWithKnowMoveEvo,
        knownMoves: [
          { move: TACKLE, currentPp: 35, learnRoute: { method: "LevelUp", level: 1 } },
          { move: { ...TACKLE, name: "Ancient Power", type: "Rock", damageCategory: "Special" }, currentPp: 10, learnRoute: { method: "TM" } },
        ],
        hiddenAbilityRoute: null,
      };
      expect(canEvolve(indWithMove, { type: "knowMove" })).toBe(true);
    });

    it("技を覚えていなければ技習得進化できない", () => {
      const speciesWithKnowMoveEvo: import("./schema.js").Species = {
        ...BULBASAUR,
        evolutions: [{ trigger: "KnowMove", moveName: "Ancient Power", targetDexNumber: 2 }],
      };
      expect(canEvolve({ ...BULBASAUR_LV50, species: speciesWithKnowMoveEvo }, { type: "knowMove" })).toBe(false);
    });
  });
});

// ── 技の正規習得経路（第4世代追加）──────────────────────────────────────────

describe("技の正規習得経路", () => {
  it("レベルアップで覚えられる技は正規", () => {
    expect(isMoveLegal(BULBASAUR, "Vine Whip", { method: "LevelUp", level: 13 })).toBe(true);
  });

  it("技マシンで覚えられる技は正規", () => {
    expect(isMoveLegal(PIKACHU, "Thunderbolt", { method: "TM" })).toBe(true);
  });

  it("覚えられない技はレベルアップ経路として不正", () => {
    expect(isMoveLegal(BULBASAUR, "Thunderbolt", { method: "LevelUp", level: 1 })).toBe(false);
  });

  it("タマゴ技として正規に習得できる", () => {
    expect(isMoveLegal(CHARMANDER, "Outrage", { method: "Egg" })).toBe(true);
  });

  it("KnownMove は learnRoute を持つ", () => {
    expect(BULBASAUR_LV50.knownMoves[0]?.learnRoute).toMatchObject({ method: "LevelUp", level: 1 });
    expect(HAUNTER_SLEEPING.knownMoves[0]?.learnRoute).toBeNull();
  });

  it("MoveLearnRoute スキーマを検証できる", () => {
    expect(MoveLearnRouteSchema.safeParse({ method: "LevelUp", level: 13 }).success).toBe(true);
    expect(MoveLearnRouteSchema.safeParse({ method: "TM" }).success).toBe(true);
    expect(MoveLearnRouteSchema.safeParse({ method: "Unknown" }).success).toBe(false);
  });
});

// ── エフェクト修飾子（第4世代追加）──────────────────────────────────────────

describe("エフェクト修飾子", () => {
  it("技はエフェクト修飾子を持つ", () => {
    expect(THUNDERBOLT.modifiers).toContainEqual(
      expect.objectContaining({ tag: "StatusInflict", condition: "Paralysis" }),
    );
  });

  it("特性はエフェクト修飾子を持つ", () => {
    const levitate = HAUNTER.abilities[0];
    expect(levitate?.modifiers).toContainEqual(
      expect.objectContaining({ tag: "TypeImmunity", condition: "Ground" }),
    );
  });

  it("変化技はモディファイアで効果を宣言できる", () => {
    expect(GROWL.modifiers).toContainEqual(
      expect.objectContaining({ tag: "StatChange", condition: "Attack" }),
    );
    expect(SWORDS_DANCE.modifiers).toContainEqual(
      expect.objectContaining({ tag: "StatChange", condition: "Attack" }),
    );
  });
});

// ── gen4 個体の由来情報 ──────────────────────────────────────────────────────

describe("個体の由来情報（gen4追加）", () => {
  it("Wild 起源に gameGeneration を持つ", () => {
    expect(BULBASAUR_LV50.origin.gameGeneration).toBe("Gen3");
    expect(GIRATINA_ORIGIN.origin.gameGeneration).toBe("Gen4");
  });

  it("ギラティナはオリジンフォルムの formId を持つ", () => {
    expect(GIRATINA_ORIGIN.formId).toBe("origin");
    expect(IndividualSchema.safeParse(GIRATINA_ORIGIN).success).toBe(true);
  });

  it("バーミー♀は plant フォルムの formId を持つ", () => {
    expect(BURMY_FEMALE.formId).toBe("plant");
    expect(IndividualSchema.safeParse(BURMY_FEMALE).success).toBe(true);
  });
});

// ── 隠れ特性（第5世代追加）──────────────────────────────────────────────────

describe("隠れ特性（gen5追加）", () => {
  it("ピカチュウの通常特性は Static のみ", () => {
    expect(PIKACHU.abilities).toHaveLength(1);
    expect(PIKACHU.abilities[0]?.name).toBe("Static");
  });

  it("ピカチュウの隠れ特性は Lightning Rod", () => {
    expect(PIKACHU.hiddenAbility?.name).toBe("Lightning Rod");
  });

  it("PIKACHU_HA は隠れ特性スロット（abilitySlot=2）を持つ", () => {
    expect(PIKACHU_HA.abilitySlot).toBe(2);
    expect(PIKACHU_HA.hiddenAbilityRoute).toBe("DreamWorld");
    expect(IndividualSchema.safeParse(PIKACHU_HA).success).toBe(true);
  });

  it("abilitySlot=2 の個体は hiddenAbility を持つ種族でのみ有効", () => {
    // BULBASAUR は hiddenAbility: null なので abilitySlot=2 は無効
    const invalid = { ...BULBASAUR_LV50, abilitySlot: 2, hiddenAbilityRoute: "DreamWorld" as const };
    expect(IndividualSchema.safeParse(invalid).success).toBe(false);
  });

  it("getActiveAbility は abilitySlot=2 で hiddenAbility を返す", () => {
    expect(getActiveAbility(PIKACHU_HA)?.name).toBe("Lightning Rod");
  });

  it("イーブイの隠れ特性は Anticipation", () => {
    expect(EEVEE.hiddenAbility?.name).toBe("Anticipation");
  });

  it("hiddenAbility: null の種族はスキーマ検証を通る", () => {
    expect(BULBASAUR.hiddenAbility).toBeNull();
    expect(SpeciesSchema.safeParse(BULBASAUR).success).toBe(true);
  });
});

// ── 季節・フォルム変化（第5世代追加）────────────────────────────────────────

describe("季節フォルム（gen5追加）", () => {
  it("シキジカは4つの季節フォルムを持つ", () => {
    expect(DEERLING.forms).toHaveLength(4);
    expect(DEERLING.forms.map((f) => f.formId)).toContain("spring");
    expect(DEERLING.forms.map((f) => f.formId)).toContain("winter");
  });

  it("resolveSeasonalForm: Spring で spring フォルムが返る", () => {
    expect(resolveSeasonalForm(DEERLING, "Spring")).toBe("spring");
    expect(resolveSeasonalForm(DEERLING, "Winter")).toBe("winter");
  });

  it("resolveSeasonalForm: 季節フォルムを持たない種族はデフォルトを返す", () => {
    expect(resolveSeasonalForm(PIKACHU, "Spring")).toBe("default");
  });

  it("DEERLING_SPRING は spring formId を持つ", () => {
    expect(DEERLING_SPRING.formId).toBe("spring");
    expect(IndividualSchema.safeParse(DEERLING_SPRING).success).toBe(true);
  });

  it("FormChangeCondition に Season 種別を検証できる", () => {
    const seasonForm = DEERLING.forms[0];
    expect(seasonForm?.changeConditions[0]).toMatchObject({ kind: "Season", season: "Spring" });
  });

  it("FieldState は season フィールドを持つ", () => {
    const withSeason = { weather: null, weatherTurnsRemaining: null, season: "Spring" as const };
    expect(FieldStateSchema.safeParse(withSeason).success).toBe(true);
  });
});

// ── トリプル・ローテーションバトル（第5世代追加）──────────────────────────

describe("トリプル・ローテーションバトル（gen5追加）", () => {
  const field = { weather: null, weatherTurnsRemaining: null, season: null };
  const side = { reflect: 0, lightScreen: 0, spikes: 0 };

  describe("isAdjacentInTriple", () => {
    it("slot=0 と slot=1 は隣接する", () => {
      expect(isAdjacentInTriple({ side: "Player", slot: 0 }, { side: "Player", slot: 1 })).toBe(true);
    });

    it("slot=0 と slot=2 は隣接しない", () => {
      expect(isAdjacentInTriple({ side: "Player", slot: 0 }, { side: "Player", slot: 2 })).toBe(false);
    });

    it("異なるサイドでも slot 差が 1 以内なら隣接する", () => {
      expect(isAdjacentInTriple({ side: "Player", slot: 0 }, { side: "Opponent", slot: 0 })).toBe(true);
      expect(isAdjacentInTriple({ side: "Player", slot: 0 }, { side: "Opponent", slot: 1 })).toBe(true);
      expect(isAdjacentInTriple({ side: "Player", slot: 0 }, { side: "Opponent", slot: 2 })).toBe(false);
    });
  });

  describe("トリプルバトルの対象選択", () => {
    const p0 = { side: "Player" as const, slot: 0 };
    const p1 = { side: "Player" as const, slot: 1 };
    const o0 = { side: "Opponent" as const, slot: 0 };
    const o1 = { side: "Opponent" as const, slot: 1 };
    const o2 = { side: "Opponent" as const, slot: 2 };
    const allSlots = [p0, p1, { side: "Player" as const, slot: 2 }, o0, o1, o2];

    it("トリプルでは隣接する相手のみ Single 対象になる", () => {
      // slot=0 から見て隣接する相手は slot=0, slot=1
      const targets = getValidTargets("Single", p0, allSlots, "Triple");
      expect(targets.every((t) => t.side === "Opponent")).toBe(true);
      expect(targets.every((t) => t.slot <= 1)).toBe(true);
    });
  });

  describe("TripleBattleState スキーマ", () => {
    it("3スロット構成のトリプルバトル状態を検証できる", () => {
      const valid = {
        field, playerSide: side, opponentSide: side,
        playerSlots: [null, null, null],
        opponentSlots: [null, null, null],
        format: "Triple",
      };
      expect(TripleBattleStateSchema.safeParse(valid).success).toBe(true);
    });
  });

  describe("RotationBattleState スキーマ", () => {
    it("アクティブスロット番号を持つローテーション状態を検証できる", () => {
      const valid = {
        field, playerSide: side, opponentSide: side,
        playerSlots: [null, null, null],
        opponentSlots: [null, null, null],
        format: "Rotation",
        playerActiveSlot: 0,
        opponentActiveSlot: 1,
      };
      expect(RotationBattleStateSchema.safeParse(valid).success).toBe(true);
    });

    it("playerActiveSlot が 3 以上だと無効", () => {
      const invalid = {
        field, playerSide: side, opponentSide: side,
        playerSlots: [null, null, null],
        opponentSlots: [null, null, null],
        format: "Rotation",
        playerActiveSlot: 3,
        opponentActiveSlot: 0,
      };
      expect(RotationBattleStateSchema.safeParse(invalid).success).toBe(false);
    });
  });
});

// ── 正規性判定（第5世代追加）────────────────────────────────────────────────

describe("正規性判定（gen5追加）", () => {
  const ruleSet = { gameGeneration: "Gen5" as const, gameVersion: "Black", allowPastGenMoves: false };

  it("正規個体の違反は0件", () => {
    const violations = checkIndividualLegality(PIKACHU_LV1, ruleSet);
    expect(violations).toHaveLength(0);
  });

  it("隠れ特性個体の正規経路が正しければ違反なし", () => {
    const violations = checkIndividualLegality(PIKACHU_HA, ruleSet);
    expect(violations).toHaveLength(0);
  });

  it("隠れ特性スロットなのに hiddenAbilityRoute が null なら違反", () => {
    const invalid: Individual = { ...PIKACHU_HA, hiddenAbilityRoute: null };
    const violations = checkIndividualLegality(invalid, ruleSet);
    expect(violations.some((v) => v.kind === "HiddenAbilityRouteRequired")).toBe(true);
  });

  it("allowPastGenMoves=false で過去世代技を持つ個体は違反あり", () => {
    const withPastMove: Individual = {
      ...PIKACHU_LV1,
      knownMoves: [
        {
          move: THUNDERBOLT,
          currentPp: 15,
          learnRoute: { method: "PastGame", generation: "Gen3" as const },
        },
      ],
    };
    const violations = checkIndividualLegality(withPastMove, ruleSet);
    expect(violations.some((v) => v.kind === "PastGameMoveForbidden")).toBe(true);
  });

  it("allowPastGenMoves=true なら過去世代技も許可される", () => {
    const rulSetAllowing = { ...ruleSet, allowPastGenMoves: true };
    const withPastMove: Individual = {
      ...PIKACHU_LV1,
      knownMoves: [
        {
          move: THUNDERBOLT,
          currentPp: 15,
          learnRoute: { method: "PastGame", generation: "Gen3" as const },
        },
      ],
    };
    const violations = checkIndividualLegality(withPastMove, rulSetAllowing);
    expect(violations.some((v) => v.kind === "PastGameMoveForbidden" as string)).toBe(false);
  });
});

// ── フェアリータイプ（第6世代追加）────────────────────────────────────────────

describe("フェアリータイプ（gen6追加）", () => {
  it("Fairy は Special ダメージ区分を返す", () => {
    expect(getDamageCategory("Fairy")).toBe("Special");
  });

  it("Fairy タイプの種族を検証できる", () => {
    expect(SpeciesSchema.safeParse(SYLVEON).success).toBe(true);
    expect(SYLVEON.types).toEqual(["Fairy"]);
  });

  it("Steel/Fairy の複合タイプを検証できる", () => {
    expect(SpeciesSchema.safeParse(KLEFKI).success).toBe(true);
    expect(KLEFKI.types).toContain("Fairy");
    expect(KLEFKI.types).toContain("Steel");
  });

  it("Fairy タイプの技（ムーンフォース）を検証できる", () => {
    expect(MoveSchema.safeParse(MOONBLAST).success).toBe(true);
    expect(MOONBLAST.type).toBe("Fairy");
    expect(MOONBLAST.damageCategory).toBe("Special");
  });

  it("ニンフィア個体を検証できる", () => {
    expect(IndividualSchema.safeParse(SYLVEON_LV30).success).toBe(true);
  });
});

// ── メガシンカ（第6世代追加）─────────────────────────────────────────────────

describe("メガシンカ（gen6追加）", () => {
  it("シャルモーはメガX・メガYの2フォルムを持つ", () => {
    expect(CHARIZARD.forms).toHaveLength(3); // default + mega-x + mega-y
    const formIds = CHARIZARD.forms.map((f) => f.formId);
    expect(formIds).toContain("mega-x");
    expect(formIds).toContain("mega-y");
  });

  it("メガX フォルムは MegaStone 変化条件と Temporary 持続性を持つ", () => {
    const megaX = CHARIZARD.forms.find((f) => f.formId === "mega-x");
    expect(megaX?.changeConditions[0]).toMatchObject({ kind: "MegaStone", item: "Charizardite X" });
    expect(megaX?.persistence).toBe("Temporary");
  });

  it("メガX フォルムはタイプが Fire/Dragon に変わる", () => {
    expect(resolveFormTypes(CHARIZARD, "mega-x")).toEqual(["Fire", "Dragon"]);
    expect(resolveFormTypes(CHARIZARD, "default")).toEqual(["Fire", "Flying"]);
  });

  it("メガY フォルムは能力値が大幅強化される", () => {
    const megaYStats = resolveFormStats(CHARIZARD, "mega-y");
    const defaultStats = resolveFormStats(CHARIZARD, "default");
    expect(megaYStats.specialAttack).toBeGreaterThan(defaultStats.specialAttack);
  });

  it("メガフォルム変化条件のスキーマを検証できる", () => {
    const megaStoneCondition = { kind: "MegaStone", item: "Charizardite X" };
    // FormChangeConditionSchema には MegaStone が含まれている
    expect(SpeciesSchema.safeParse(CHARIZARD).success).toBe(true);
    const megaX = CHARIZARD.forms.find((f) => f.formId === "mega-x");
    expect(megaX?.changeConditions[0]).toMatchObject(megaStoneCondition);
  });

  it("シャルモー個体を検証できる", () => {
    expect(IndividualSchema.safeParse(CHARIZARD_LV50).success).toBe(true);
    expect(CHARIZARD_LV50.heldItem).toBe("Charizardite X");
    expect(CHARIZARD_LV50.origin.gameGeneration).toBe("Gen6");
  });

  it("バトル中のメガシンカは temporaryFormId で表現できる", () => {
    const battleState = BattleStateSchema.parse({
      individual: CHARIZARD_LV50,
      statStages: { attack: 0, defense: 0, speed: 0, specialAttack: 0, specialDefense: 0, accuracy: 0, evasion: 0 },
      confused: false, flinched: false,
      temporaryFormId: "mega-x",
    });
    expect(getActiveFormId(CHARIZARD_LV50, battleState.temporaryFormId)).toBe("mega-x");
    const megaXStats = resolveFormStats(CHARIZARD, "mega-x");
    expect(megaXStats.attack).toBe(130);
  });
});

// ── なかよし度進化（第6世代追加）──────────────────────────────────────────────

describe("なかよし度進化（gen6追加）", () => {
  it("AffectionEvolution スキーマを検証できる", () => {
    expect(AffectionEvolutionSchema.safeParse({
      trigger: "Affection", requiresMoveType: "Fairy", targetDexNumber: 700,
    }).success).toBe(true);
  });

  it("イーブイの進化リストにニンフィア（Affection）が含まれる", () => {
    const sylveonEvo = EEVEE.evolutions.find((e) => e.trigger === "Affection");
    expect(sylveonEvo).toBeDefined();
    expect(sylveonEvo?.targetDexNumber).toBe(700);
  });

  it("amieAffection が高くフェアリー技を持つイーブイはニンフィアに進化できる", () => {
    expect(EEVEE_HIGH_AMIE.amieAffection).toBeGreaterThanOrEqual(AFFECTION_EVOLUTION_THRESHOLD);
    expect(canEvolve(EEVEE_HIGH_AMIE, { type: "affection", moveType: "Fairy" })).toBe(true);
  });

  it("amieAffection が低いと進化できない", () => {
    const lowAmie = { ...EEVEE_HIGH_AMIE, amieAffection: 50 };
    expect(canEvolve(lowAmie, { type: "affection", moveType: "Fairy" })).toBe(false);
  });

  it("フェアリー技を覚えていなくてもフォルム条件なしなら進化できる", () => {
    const evoWithNoType = { trigger: "Affection" as const, targetDexNumber: 700 };
    const speciesCopy = { ...EEVEE, evolutions: [evoWithNoType] };
    const ind = { ...EEVEE_HIGH_AMIE, species: speciesCopy };
    expect(canEvolve(ind, { type: "affection" })).toBe(true);
  });

  it("amieAffection が未設定（undefined）の個体は 0 として扱われる", () => {
    const noAmie = { ...EEVEE_HIGH_AMIE, amieAffection: undefined };
    expect(canEvolve(noAmie, { type: "affection", moveType: "Fairy" })).toBe(false);
  });

  it("amieAffection は optional フィールドとしてスキーマ検証を通過する", () => {
    // amieAffection なしでも valid
    const noAmie = { ...BULBASAUR_LV50 };
    expect(IndividualSchema.safeParse(noAmie).success).toBe(true);
  });
});

// ── ポケモンバンク転送（第6世代追加）──────────────────────────────────────────

describe("ポケモンバンク転送（gen6追加）", () => {
  it("PokeBank 起源の個体を検証できる", () => {
    expect(IndividualSchema.safeParse(BULBASAUR_FROM_BANK).success).toBe(true);
  });

  it("PokeBank 起源は sourceGeneration を持つ", () => {
    expect(BULBASAUR_FROM_BANK.origin.kind).toBe("PokeBank");
    if (BULBASAUR_FROM_BANK.origin.kind === "PokeBank") {
      expect(BULBASAUR_FROM_BANK.origin.sourceGeneration).toBe("Gen3");
      expect(BULBASAUR_FROM_BANK.origin.sourceGameVersion).toBe("FireRed");
    }
  });

  it("Gen6 が GameGeneration として有効", () => {
    expect(BULBASAUR_FROM_BANK.origin.gameGeneration).toBe("Gen6");
  });
});
