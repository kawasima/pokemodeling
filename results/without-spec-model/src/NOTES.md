# gen01 設計メモ

## 対象スコープ

初代（赤・緑・青・ピカチュウ版）のみ。将来世代の仕様は一切考慮しない。

## 主な設計上の判断

### 能力値は5種（HP / 攻撃 / 防御 / 素早さ / 特殊）

初代には特攻・特防の区別がない。`StatName` は5要素。個体値（IV）・育成値（EV）も同様に5要素のオブジェクト。

### ダメージ区分はタイプに紐づける

初代ではタイプがダメージ区分を決める。`getDamageCategory(type)` で導出可能な設計とし、技スキーマには持たせない。

### 個体値は HP も独立したフィールドとして持つ

実際のゲームでは HP の DV は他の DV から計算されるが、スキーマとしては5要素をそれぞれ持つ。「HP DV = 計算値」という制約は振る舞い層で検証できるが、初代スコープでは追加しない。

### 育成値（EV）の上限は 65535 / 個体値（IV）の上限は 15

初代の実数値計算式（`floor(sqrt(EV))` ベース）に合わせた範囲制約。

### 進化条件は trigger で判別

レベル / 道具 / 通信の3種を `z.discriminatedUnion("trigger", [...])` で表現。初代ではこの3種のみ存在する。

### バトル中ランクは個体とは別オブジェクト

`BattleState = { individual, statStages }` として、保存状態（iv/ev）とバトル一時状態を分離する。ランク適用（applyStatStage）は個体の保存値を変更しない。

### 命中・回避ランクは攻撃・防御とは別の倍率表

攻撃系: `max(2, n+2) / max(2, 2-n)`
命中系: `max(3, n+3) / max(3, 3-n)`

## 未対応事項（初代スコープ外）

- 特性（abilities）: 第3世代から
- 性格（natures）: 第3世代から
- 複数フォルム: 初代にはない
- 正規性判定: 取得経路の制約は初代スコープでは定義しない
- 経験値テーブル: GrowthRate を持っているが、実際の経験値計算式は未実装

---

# gen02 設計メモ

## 対象スコープ

金・銀（ジョウト地方）。初代モデルへの追加・変更のみ。

## 主な設計上の判断

### 特殊の分割は BaseStats のみ

`specialAttack` / `specialDefense` に分離したのは `BaseStats` だけ。個体値（DV）と育成値（Stat EXP）は金・銀でも「特殊」が共有なので `special` のまま維持した。`calcAllStats` が `iv.special` / `ev.special` を特攻・特防の両方に使うことでゲーム仕様を再現している。

### ポケルスは discriminated union で感染状態を分離

`Infected`（感染中・伝染可能・育成補助有効）と `Cured`（完治・伝染不可・育成補助残存）を union で区別した。どちらも `getEvGainMultiplier` が 2 を返すことで、「感染力を失っても育成補助は残る」という仕様を表現している。

### なつき度進化に timeOfDay を持たせる

イーブイ→エーフィ（昼）とイーブイ→ブラッキー（夜）のように、同一 trigger で時間帯による進化先の分岐が起きる。`timeOfDay: TimeOfDay | null` を `FriendshipEvolution` に持たせることで、「昼夜問わず」（トゲチックなど）も `null` で表現できる。

### 親トレーナー ID の上限は 65535

ゲームボーイの 16 bit 範囲。`z.number().int().min(0).max(65535)` で制約した。

### 繁殖判定の責務分離

`canBreed` が「繁殖できるか」、`getHatchSpeciesDexNumber` が「何が孵るか」を独立して担う。`hatchSpeciesDexNumber` を種族に持たせることで「ピカチュウを繁殖するとピチューが孵る」仕様を表現した。

## 未対応事項（金銀スコープ外）

- 性格（natures）: 第3世代から → gen03 で実装
- 特性（abilities）: 第3世代から → gen03 で実装
- 複数フォルム: 金銀では一般種族には存在しない
- 正規性判定: 取得経路の制約は未実装
- 経験値テーブル: 計算式は未実装

---

# gen03 設計メモ

## 対象スコープ

ルビー・サファイア（ホウエン地方）。互換切断として扱い、gen01/02 の個体移送は考慮しない。

## 主な設計上の判断

### 実能力値計算式を gen3 式に切り替え

`floor((2*base + IV + floor(EV/4)) * level/100)` ベースに変更。IV レンジも 0〜31 に拡大し、特攻・特防の IV を独立させた。数値を比較すると IV=31 の gen3 と IV=15 の gen1/2 はほぼ同値になるため、既存テストの期待値変更は最小限で済んだ（lv100 の値のみ +1 程度）。

### EV に総量制約を追加（510 合計）

gen3 で EV 上限が大幅変更（0〜255/能力、合計 510）されたため、`EVSetSchema` に `.refine()` で総量チェックを追加した。能力ごとの制約はスキーマ、総量制約は refine と役割を分離している。

### 性格は関数テーブルで補正倍率を引く

25 種の性格ごとに raised/lowered ペアをテーブルで持ち、`getNatureMultiplier(nature, stat)` が 1.1 / 0.9 / 1.0 を返す設計。HP には性格補正なし。`calcStat` の第 6 引数にデフォルト "Hardy" を追加して後方互換を維持した。

### 特性は種族に埋め込み、個体は abilitySlot インデックスで指す

種族が `abilities: Ability[]`（1〜2 件）を持ち、個体の `abilitySlot`（0 or 1）で実際の特性を決定する。`abilitySlot < species.abilities.length` を `.refine()` で強制した。特性の発動タイミング（BattleStart / OnAttack / OnDefend / EndOfTurn / WeatherChange / Passive）を Ability スキーマに持たせ、ゲーム内ルールをスキーマで表現する。

### バトル状態を 4 層に分離

「個体ごと（BattleState）」「片側の場（SideState）」「バトル全体（FieldState）」「ダブルバトル全体（DoubleBattleState）」の 4 層を設けた。天候は FieldState に属し、リフレクター等は SideState に属す。

### ダブルバトル対象は BattlePosition リストを返す

`getValidTargets(target, attacker, occupiedSlots)` は場に存在するポジション一覧を受け取り、対象に応じたサブセットを返す。Field/OpponentField/AllyField は「場への効果」なので代表位置のみ返す設計とした。

## 未対応事項（第3世代スコープ外）

- 複数フォルム: デオキシス等は gen03 に存在するが今回は省略
- 正規性判定: 捕獲ボール・出現地点の整合性は未実装
- 経験値テーブル: Erratic/Fluctuating 成長率の式は未実装
- コンテスト技: contest_type, hearts 等の詳細は未実装

---

# gen04 設計メモ

## 対象スコープ

ダイヤモンド・パール（シンオウ地方）。物理・特殊の分離と複数フォルムが最大の変更点。

## 主な設計上の判断

### 物理・特殊の分類を技単位に変更

gen1〜gen3 ではタイプで物理・特殊が決まっていたが、gen4 から技ごとに明示される。`MoveSchema` に `damageCategory: MoveDamageCategory` フィールドを追加し、`getDamageCategory(type)` による型推論に加えて `getMoveDamageCategory(move, generation)` で世代を意識した判定ができる設計にした。gen1〜gen3 の判定パスは `getDamageCategory` の旧ロジックを参照し、gen4 では `move.damageCategory` を返す。

### フォルムを独立したドメイン概念として定義

`FormSchema` で個々のフォルムを表現し、`SpeciesSchema.forms` に最低1件のフォルムを持たせる。フォルムは `types`・`baseStats`・`abilities` を省略可能にし、省略時は種族デフォルトにフォールバックする設計（`resolveFormStats/Types/Abilities`）。保存フォルム（個体の `formId`）と一時フォルム（`BattleState.temporaryFormId`）を分けることで、バトル外・バトル中の状態を切り分けた。

### フォルム変更条件は discriminated union で型付け

`FormChangeConditionSchema` を `Item / Location / TimeOfDay / BattleState / UseMove / Manual` の6種で定義。1フォルムに複数条件を `changeConditions` 配列で持たせる。

### 新進化条件の追加

`LevelEvolution` に `requiredGender?: Gender` を追加（バーミーの性別分岐進化）。`LocationEvolution`（リーフィア・グレイシアなどの場所進化）と `KnowMoveEvolution`（特定技を覚えた状態での進化）を新たに `EvolutionConditionSchema` に追加した。`getEvolutionOptions` の分岐も対応して拡張した。

### 効果の宣言的合成

`EffectModifierSchema`（tag + magnitude + condition）を導入し、`AbilitySchema.modifiers` と `MoveSchema.modifiers` に追加した。これにより特性「ふゆう・じゅうあつ・とうそうしん」や技の副作用を個別に記述でき、バトルロジックがModifierの一覧を走査して効果を合成できる基盤を用意した。現時点では宣言的な記述のみで、合成のインタープリタは未実装。

### 技の正規習得経路を分離

`KnownMoveSchema.learnRoute: MoveLearnRoute | null` を追加し、「技を知っている事実」と「正規習得経路」を分離した。`null` は経路不明（gen3 以前からの転送など）を表す。`isMoveLegal(species, moveName, route)` で経路の妥当性を検証できる。

### Origin に gameGeneration を追加

GTSや移送など個体の由来世代を記録するため `gameGeneration: GameGeneration` を全 Origin バリアントに追加した。合わせて `GTS`（GTSで受け取った個体）と `Migration`（パルパーク移送）の2種類を新設した。

## 未対応事項（第4世代スコープ外）

- エフェクト合成のインタープリタ: `modifiers` の宣言はあるが、バトル計算に組み込む処理は未実装
- 地下空洞・コンテスト追加: 第4世代固有の副コンテンツ
- 経験値テーブル: 依然未実装

---

# gen05 設計メモ

## 対象スコープ

ブラック・ホワイト（イッシュ地方）。隠れ特性の導入、季節システム、トリプル/ローテーションバトル、正規性判定が主な変更点。

## 主な設計上の判断

### 隠れ特性を種族の独立フィールドとして分離

gen3 の `abilities: Ability[]`（1〜2件）に加え、`hiddenAbility: Ability | null` を種族に追加した。通常特性とは別フィールドにすることで「第3スロット」という特別な位置づけをモデルで表現できる。個体の `abilitySlot` を 0/1 に加えて 2 まで拡張し、`abilitySlot === 2` のとき `getActiveAbility` が `species.hiddenAbility` を返す。

### 隠れ特性の取得経路を記録する

`HiddenAbilityRouteSchema`（`DreamWorld / Breeding / Event / SOS`）を追加し、個体に `hiddenAbilityRoute: HiddenAbilityRoute | null` を持たせた。`checkIndividualLegality` で「`abilitySlot === 2` なのに `hiddenAbilityRoute === null`」を違反として検出できる。

### ピカチュウのライトニングロッドは隠れ特性に

gen3/gen4 では `abilities: [Static, Lightning Rod]` だったが、gen5 の改訂で Lightning Rod が第3特性（隠れ特性）に移動した。既存の `abilities` 配列から削除し `hiddenAbility` に移した。`abilitySlot: 1` の個体は gen5 ルールセットでは不正になる。

### 季節を FieldState と FormChangeCondition に追加

`SeasonSchema`（Spring/Summer/Autumn/Winter）を定義し、`FieldState.season` として場の状態に持たせた。`FormChangeConditionSchema` に `{ kind: "Season", season: SeasonSchema }` バリアントを追加し、シキジカのように季節によってフォルムが変わる種族を表現した。`resolveSeasonalForm(species, season)` で現在の季節に対応する `formId` を返す。

### トリプル/ローテーションバトルの隣接ルール

`BattleFormatSchema` に "Triple" と "Rotation" を追加した。`getValidTargets` に `format` パラメータを追加し、Triple では隣接判定（`isAdjacentInTriple`: スロット差 ≤ 1）を適用、Rotation では相手のアクティブスロットのみを対象とする。ダブル以前のコードは `format: "Double"` デフォルトで後方互換を保った。

`TripleBattleStateSchema` / `RotationBattleStateSchema` を独立したスキーマとして定義し、`playerSlots/opponentSlots` を3要素タプルで表現した。Rotation には `playerActiveSlot` / `opponentActiveSlot`（0〜2）を追加した。

### 正規性判定の基盤整備

`LegalityRuleSetSchema`（`gameGeneration / gameVersion / allowPastGenMoves`）と `LegalityViolation` 型（union of violation kinds）を定義し、`checkIndividualLegality(individual, ruleSet)` で違反一覧を返す設計にした。現時点の検出項目は3種:

- `InvalidAbilitySlot`: `abilitySlot` が通常特性数を超えている
- `HiddenAbilityNotAvailable`: `abilitySlot === 2` なのに種族に `hiddenAbility` がない
- `HiddenAbilityRouteRequired`: `abilitySlot === 2` なのに `hiddenAbilityRoute === null`
- `PastGameMoveForbidden`: `allowPastGenMoves: false` なのに過去世代技を持っている

### MoveLearnRoute に PastGame を追加

gen5 でポケシフター（過去世代の技を引き継ぐ仕組み）を考慮し、`MoveLearnRoute` に `{ method: "PastGame", generation: GameGeneration }` バリアントを追加した。`isMoveLegal` では `PastGame` を常に `true` と扱い、世代チェックは `checkIndividualLegality` に委ねる設計とした。

## 未対応事項（第5世代スコープ外）

- ポケシフターの具体的な移送可能技リスト: PastGame を許可するかどうかのフラグはあるが、どの技が移送可能かの制約は未実装
- ドリームワールドの配布リスト: DreamWorld 経由での配布種・特性の具体的な判定は未実装
- ローテーションバトルの実際の攻撃ロジック: アクティブスロット切替の処理は未実装
- 経験値テーブル: 依然未実装

---

# gen06 設計メモ

## 対象スコープ

X・Y / オメガルビー・アルファサファイア（カロス/ホウエン地方）。フェアリータイプの追加とメガシンカが最大の変更点。

## 主な設計上の判断

### フェアリータイプを追加

`PokemonTypeSchema` に "Fairy" を追加した。gen4 以降はダメージ区分が技単位なので `PHYSICAL_TYPES` には含めていないが、gen1〜3 互換の `getDamageCategory("Fairy")` は "Special" を返す（PHYSICAL_TYPES に Fairy がないため自然にそうなる）。ニンフィア（Fairy 単）、クレッフィ（Steel/Fairy）を例示した。

### メガシンカをフォルムで表現

メガシンカを新しい進化条件ではなく既存の `FormSchema` で表現した。`FormChangeConditionSchema` に `{ kind: "MegaStone", item: string }` を追加し、メガフォルムに `persistence: "Temporary"` を設定することで「バトル終了後に戻る」という仕様を示した。メガシンカ中の状態は既存の `BattleState.temporaryFormId` で表現できる。

シャルモーのメガ X/Y で「タイプが変わる（Mega X: Fire/Dragon）」「能力値が強化される」「特性が変わる」を FormSchema の `types / baseStats / abilities` オーバーライドで表現した。`resolveFormTypes/Stats/Abilities` がバトル中の実効値を返す既存の設計がそのまま使えた。

### ポケモンアミー親密度（amieAffection）を optional フィールドに

ニンフィアへの進化条件（高なかよし度 + フェアリー技を習得）を表現するため、`Individual` に `amieAffection: number | undefined`（0〜255）を追加した。optional にしたのは gen5 以前の個体には存在しない概念だから。未設定は 0 として扱う。過去世代のすべての個体定義を更新せずに済んだ。

### なかよし度進化（Affection トリガー）

`AffectionEvolutionSchema`（`trigger: "Affection"`, `requiresMoveType?: PokemonType`, `targetDexNumber`）を追加し、`EvolutionConditionSchema` に加えた。`getEvolutionOptions` に "affection" トリガー処理を追加し、「`amieAffection >= 128`（2ハート相当）かつ `requiresMoveType` のタイプの技を知っている」を判定する。`AFFECTION_EVOLUTION_THRESHOLD = 128` を定数として公開した。

### ポケモンバンク転送起源

`OriginSchema` に `{ kind: "PokeBank", sourceGameVersion, sourceGeneration, gameGeneration }` を追加した。Migration（パルパーク移送）と同様の設計で、どの世代・バージョンから移してきたかを記録する。

### ボール種別の追加

gen4/5 時代に追加されたボール（HealBall・QuickBall・DuskBall・CherishBall・DreamBall）をこのタイミングで追記した。厳密には gen4/5 での追加だが、個別世代で漏れていたためここで補填した。

## 未対応事項（第6世代スコープ外）

- 原始回帰（グラードン・カイオーガ）: プライマルリバージョンは MegaStone 条件と同じ FormChangeCondition で表現できるが、例示していない
- メガシンカの使用回数制限（1バトル1回）: バトル状態に「メガシンカ済みフラグ」を持たせる必要があるが未実装
- タイプ相性テーブルの更新: Fairy タイプに対する弱点・耐性・無効の変化（竜無効、あくに半減など）は TypeEffectiveness スキーマの設定値として記述可能だが未設定
- スーパートレーニング: EV トレーニングの UI 変化は個体の EV 管理に影響しないので未実装
- 経験値テーブル: 依然未実装
