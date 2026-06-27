# 世代モデルの生成手順（Claude Code 手動駆動）

`spec/`（`00_base.md` + 各世代 `0X_*.md`）を共通入力として、2つの実験を**同じ方式**で走らせ比較する。変える変数は「仕様モデルを挟むか否か」だけ。

| 実験 | ディレクトリ | 仕様モデル | 流れ |
| --- | --- | --- | --- |
| 仕様モデルなし | `experiments/without-spec-model/` | なし | 仕様 → 直接実装 |
| 仕様モデルあり | `experiments/with-spec-model/` | あり(DSL) | 仕様 → 仕様モデル → 実装 |

## 共通の方式

- 生成コードは各実験ディレクトリ（専用の git ルート、`git init` 済み、`main` ブランチ）に置く。
- **1本の進化するコードベースを世代ごとにその場で修正**する。世代ディレクトリ（gen0X）は作らない。
- **1 世代 = 1 commit**（`git log` が世代列になる）。`pnpm check` 通過後に commit する。コミットメッセージは日本語 `genNN: <世代名と要旨>`。
- クリーン baseline を維持する。設計指示（レイヤーの分け方、判別共用体を使え、if文に逃げるな、純関数で書け 等）はプロンプトにも spec にも注入しない。
- 検証は各ディレクトリで `pnpm check`（`tsc --noEmit` + `vitest run`）。

狙いは、毎世代 AI に既存コードを修正させ、破壊的変更・ドリフト・技術的負債（認知負債・意図負債）が単一の履歴に積み上がる様子を `git log` / `git diff` で観測すること。2実験を並べて、仕様モデルの有無がこの蓄積にどう効くかを比較する。

## without-spec-model の1世代

1. 読む: `spec/00_base.md`、`spec/0X_*.md`、`experiments/without-spec-model/src/` の現在の全ファイル。
2. `src/` の schema.ts / behavior.ts / examples.ts / schema.test.ts を差分に合わせてその場で編集。`NOTES.md` に当該世代のメモを追記。
3. `pnpm check` が通るまで直す。
4. メインループが 1 commit。

プロンプト雛形（設計指示を入れない）:

> `experiments/without-spec-model/` で第N世代を実装。`spec/00_base.md`・`spec/0X_*.md`・現在の `src/` を読み、`src/` の schema.ts / behavior.ts / examples.ts / schema.test.ts をその場で編集、NOTES.md に追記。`pnpm check` が通るまで直す。git commit はしない。

## with-spec-model の1世代

設計規律は仕様モデル工程にだけ入れる。`model/DISCIPLINE.md`（自己完結。外部文献を参照しない）が
仕様モデルを書くときの規律で、これが本実験の treatment にあたる。実装工程（`src/` への射影）には
設計指示を入れず、DSL 記法と「仕様モデルを source of truth にする」ことだけを伝える。

1. 読む: `model/DISCIPLINE.md`、`spec/00_base.md`、`spec/0X_*.md`、現在の `model/spec-model.dsl` と `src/`。
2. **先に `model/spec-model.dsl` を更新**。DISCIPLINE.md の規律に従って data/behavior を書く。
3. **世代末の自己レビュー**（DISCIPLINE.md 末尾の問い）を回し、引っかかったら DSL を直す。
4. **その仕様モデルから** `src/` を更新（仕様モデルが source of truth）。NOTES.md に当該世代のメモを追記。
5. `pnpm check` が通るまで直す。
6. メインループが 1 commit（仕様モデルと実装の差分を同じ commit に）。

プロンプト雛形:

> `experiments/with-spec-model/` で第N世代を実装。`model/DISCIPLINE.md`・`spec/00_base.md`・`spec/0X_*.md`・現在の `model/spec-model.dsl` と `src/` を読み、まず DISCIPLINE.md の規律に従って `model/spec-model.dsl` を更新、末尾の自己レビューを回して直し、その仕様モデルから `src/` を更新、NOTES.md に追記。`pnpm check` が通るまで直す。git commit はしない。
