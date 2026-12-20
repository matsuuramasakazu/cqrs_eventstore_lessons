# Notes & Curriculum Map

## 学習方針・制約まとめ
- **ゴール**: 設計判断・概念理解特化（実コードや DDL の実装演習は行わない）。
- **配分**: Event Sourcing ＋ 非同期 CQRS を主軸（7〜8割）とし、FINOS CDM は永続化・イベント設計に直結する論点のみ扱う。
- **基準例**: PostgreSQL（JSONB＋標準SQLの概念）＋ FINOS CDM 6.34.0 標準 JSON/Java 表現（特定FW非依存の汎用設計パターン中心）。
- **モデリング前提（Fat Event 方式）**: `WorkflowStep` そのものを不変の Fat Event として Event Store に積む。以下の固有論点を必ず扱う：
  1. `previousWorkflowStep` 連鎖と RDB `stream_version` 楽観ロックの二重管理・責務分担
  2. Fat Event のトレードオフ（状態復元軽量化・スナップショット不要性 vs ペイロード肥大化・差分抽出の手間・バージョン進化の影響）と、純粋な Event Sourcing（Thin Event：`before`/`after` の `TradeState` を除いた `PrimitiveInstruction` ベース・`before` 参照化・独自イベント抽出）との比較・最善手
  3. Kafka 連携時のペイロード戦略（Fat 配信 / Event-Carried State Transfer vs Claim-Check）
- **伝播モデル**: まず RDB 完結型（グローバル連番＋Checkpoint ポーリング）を基準モデルとして本質を押さえたうえで、Phase 3 で Kafka Event Bus（Transactional Outbox / CDC）へ発展させる。
- **Read Model 3類型**: ①最新状態ビュー ②Lineage 監査ビュー ③横断検索・集計ビュー。結果整合性と Read-your-own-writes 対処パターンまで含める。
- **CDM 固有3難所**: ①ストリーム境界（Allocation / Novation 等で複数取引に跨るライフサイクル）、②CDM バージョン進化（Upcasting・共存）、③JSONB（不変ドキュメント）vs 正規化 & `[metadata reference]` の解決方針。
- **言語・コミュニティ方針**: レッスン本文は日本語、一次ソースは英語の王道資料中心（良質な日本語補助資料も併用可）。コミュニティは `RESOURCES.md` に参考掲載するのみで参加課題は組まない。
- **表記ルール**: 文書単体で意味が通じない会話由来の仮ラベル（「流派1」等）は一切使わず、常に自己説明的な用語（`Fat Event 方式` 等）を用いる。
- **レイアウト・図版可読性ルール**: `assets/styles.css` の `--max-width` は `1170px`（従来の1.5倍）とし、各レッスンの SVG 図では文字が小さく潰れないよう、実表示サイズで概ね `13px〜16px` 以上になるフォントサイズ（例: `viewBox="0 0 960 ..."` で最小 `11.5〜12` 以上）を確保する。

## カリキュラム地図（全16レッスン・4フェーズ）

### Phase 1：基盤モデルと Write 側（純粋 ES → RDB Event Store × CDM `WorkflowStep`）
- **L01**: 純粋な Event Sourcing の本質と位置づけ（正本逆転・イベント列からの状態再現、CRUD＋変更ログ vs CRUD＋状態のバージョニング vs Event Sourcing、Event-Driven 4類型と CQRS の適用境界）
- **L02**: FINOS CDM `WorkflowStep` × Fat Event 方式と非同期 CQRS を選ぶ理由（純粋 ES の Thin Event との対比、CDM 6.34.0 `WorkflowStep` の不変構造と相性、3種の Read Model と非同期分離、引き受ける4つの代償）
- **L03**: ストリーム境界の設計（取引単位 vs ワークフロー単位、Allocation / Novation 等で複数取引を跨ぐライフサイクルの扱い）
- **L04**: RDB Event Store の論理構造と排他制御（`stream_id` × `stream_version` 楽観ロック、`previousWorkflowStep` 連鎖との整合、`global_position`、JSONB vs 正規化）
- **L05**: Fat Event 方式の代償・純粋な Event Sourcing との比較・CDM スキーマ進化（Fat vs Thin〔`before`/`after` の `TradeState` を除いた `PrimitiveInstruction` 再生型・`before` 参照化・独自ドメインイベント抽出〕の最善手とコマンド／イベントのズレ・外部取込ケース、状態復元とスナップショットの要否、CDM 6.34.0 を基準とした将来のモデル改定〔マイナー／メジャーアップグレード〕時の Upcasting・共存戦略。※15〜30分に収まらない場合は「Fat vs 純粋 ES 最善手」と「CDM スキーマ進化」の2回に分割する）

### Phase 2：非同期 CQRS の本質（RDB 完結型を基準モデルとして）
- **L06**: CQRS の分離原則と3種の Read Model 設計（最新状態ビュー／Lineage 監査ビュー／横断検索ビュー、`[metadata reference]` の解決方針）
- **L07**: RDB 完結型の非同期 Projection メカニズム（グローバル連番＋Checkpoint ポーリング、コミット順序と採番順序のギャップ＝トランザクション可視性の罠）
- **L08**: 冪等性・順序保証・Projection 再構築（At-least-once 前提の冪等設計、ストリーム内順序 vs グローバル順序、全件リプレイと無停止切替）
- **L09**: 結果整合性と Read-your-own-writes 対処（反映ラグへの UX/API 設計パターン、同期/非同期の境界線判断）

### Phase 3：Kafka を使った Event Bus アーキテクチャ
- **L10**: Kafka の基本メンタルモデル（分散コミットログとしての Topic / Partition / Offset / Consumer Group と、RDB ポーリング＋Checkpoint との対応関係）
- **L11**: Dual-Write 問題と Transactional Outbox（RDB Event Store と Kafka を壊さず繋ぐ仕組み、Outbox リレー vs CDC/Debezium の選定基準）
- **L12**: Kafka パーティション設計と順序・スケーラビリティ（パーティションキー選定、ストリーム単位の順序保証、ホットパーティション・リバランス時の挙動）
- **L13**: Kafka ペイロード戦略とイベント契約（Fat `WorkflowStep` 配信 vs Claim-Check、内部イベントと外部公開イベントの分離、スキーマ互換性）
- **L14**: Kafka ベース Projection の障害設計と正（Source of Truth）の所在（Poison Pill・リトライ・Dead Letter Topic、再構築時に RDB Event Store と Kafka のどちらを正とするか）

### Phase 4：総合定着・アーキテクチャ設計統合
- **L15**: 複合障害・エッジケース横断診断（インターリービング演習：複数フェーズの概念が絡む破綻シナリオの原因特定と対策選定）
- **L16**: アーキテクチャ意思決定（ADR）総合設計演習（架空の業務・非機能要件に対し、ストリーム境界〜RDB完結 vs Kafka＋Outbox/CDC〜整合性戦略まで一貫した設計根拠を組み立てる）

## 演習・リファレンス・定着ルール
- **インタラクティブ HTML 演習の3軸**（即時フィードバック付き）:
  1. アーキテクチャ意思決定クイズ（制約条件を与えて設計案を選ぶ）
  2. 障害・破綻シナリオ診断（「この制約を外すと何が壊れるか」を見抜く）
  3. 概念の切り分け練習（例：監査ログ vs Event Sourcing、ストリーム内順序 vs グローバル順序）
  - クイズ品質ルール: 各選択肢の語数・文字数を揃え、正解位置をばらけさせ、書式や順序でヒントを与えない。
- **`./lessons/index.html`**: 予定分を含む全15レッスンのカリキュラム一覧ページ。新規レッスン公開時やカリキュラム地図変更時にあわせて更新する。
- **`./reference/` に段階的に育成する3文書**:
  1. `glossary.html`: 用語集（CDM / ES / CQRS / Kafka で紛らわしい用語の統一定義。一度作成したら全レッスンで厳密に準拠）
  2. `decision-matrix.html`: 設計判断マトリクス
  3. `failure-modes.html`: 落とし穴・障害モード一覧
- **長期定着（Storage Strength）**:
  - L02 以降は各レッスンに、2〜3レッスン前の概念を思い出すミニ振り返りクイズ（Retrieval Practice）を1〜2問組み込む。
- **動的 ZPD 調整**:
  - 上記 L01〜L16 はあくまで地図。理解度や関心に応じて `learning-records/` を更新しながらスキップ・深掘り・組み替えを行う。
- **一次ソース引用ルール**:
  - レッスン内で外部 URL を引用する際は、そのセッションで実際に開いて確認した URL のみを使用する。
