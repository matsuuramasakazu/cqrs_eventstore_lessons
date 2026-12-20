# Mission: FINOS CDM WorkflowStep の RDB Event Sourcing × 非同期 CQRS アーキテクチャ設計

## Why
FINOS CDM の `WorkflowStep` を RDB に永続化するにあたり、Event Sourcing と非同期 CQRS（将来的な Kafka Event Bus 連携を含む）によるアーキテクチャを検討している。設計判断の軸と落とし穴を事前に体系化し、根拠あるアーキテクチャ設計を行えるようにする。

## Success looks like
- `WorkflowStep` を不変の Fat Event として RDB Event Store に永続化する際の論理スキーマ・ストリーム境界・排他制御・CDM スキーマ進化戦略を設計し、トレードオフを説明できる。
- RDB 完結型（Checkpoint ポーリング）と Kafka Event Bus 型（Transactional Outbox / CDC）の非同期 CQRS を比較評価し、冪等性・順序保証・再構築・結果整合性（Read-your-own-writes 含む）の設計判断を下せる。
- 上記を一貫したアーキテクチャ設計書（ADR・データフロー・リスク対策）として言語化し、レビューで根拠を説明できる。

## Constraints
- 設計判断・概念理解に特化する（実コードや DDL の実装演習は行わない）。
- 1レッスン 15〜30分 × 全16レッスン（4フェーズ）。
- 基準例は PostgreSQL（JSONB＋標準SQLの概念）と FINOS CDM 6.34.0 の標準 JSON/Java 表現とし、特定フレームワークに依存しない汎用設計パターンを扱う。
- 日本語レッスン＋英語の王道一次資料を中心に学ぶ。コミュニティ参加を前提とする課題は組まない。

## Out of scope
- 実コード・DDL 実装や PoC 開発。
- 本番運用の細部（監視メトリクス・アラート設計・マルチリージョン分散・大規模シャーディング）。
- FINOS CDM の個別業務ロジック自体の網羅。
