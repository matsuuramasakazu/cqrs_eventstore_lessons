# 初期ベースライン：CDM既知・Kafka初学・Fat Event 方式前提の設計学習

FINOS CDM の基本的な業務・モデル構造はある程度既知である（対象バージョン: **FINOS CDM 6.34.0**）一方、主軸となる Event Sourcing / 非同期 CQRS の RDB 設計パターンは体系的な事前学習が必要で、Apache Kafka は未経験である。モデリング方針は **Fat Event 方式（`WorkflowStep` そのものを不変の Fat Event として Event Store に積む）** を前提とし、実コードや DDL 演習ではなく概念理解とアーキテクチャ設計判断に特化して学ぶ。

## Implications

- Phase 1（L01〜L05）では CDM の業務モデル基礎の講義を省き、`WorkflowStep` の永続化・不変 lineage・楽観ロック・スキーマ進化に直結する論点へ直行する。
- Phase 3 の先頭（L10）に Kafka の基本メンタルモデル回を独立配置し、Phase 2 で学ぶ「RDB グローバル連番＋Checkpoint ポーリング」との対応関係から橋渡ししてから Outbox / CDC・パーティション設計・ペイロード戦略・障害設計へ進む。
- `WorkflowStep` / `BusinessEvent` / `proposedEvent` / `previousWorkflowStep` の構造例やスキーマ進化（Upcasting・共存戦略）の議論は、すべて **FINOS CDM 6.34.0** を基準バージョンとして扱う。
- 全レッスンの演習は設計判断クイズ・障害シナリオ診断・概念の切り分けに統一し、コード・DDL の記述演習は行わない。
