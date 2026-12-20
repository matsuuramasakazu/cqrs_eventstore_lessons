# FINOS CDM WorkflowStep Event Sourcing × Async CQRS Resources

## Knowledge

- [Docs: FINOS Common Domain Model Documentation](https://cdm.finos.org/)
  FINOS CDM 公式ドキュメント（対象バージョン: **FINOS CDM 6.34.0**）。Event Model、`WorkflowStep`、`BusinessEvent`、`SplitInstruction`、`previousWorkflowStep` による lineage、Rosetta の `[rootType]` / `[metadata key]` / `[metadata reference]` アノテーションを確認するときに使う（主にレッスン2〜6）。検証済みの主要個別ページ:
  - [Event Model](https://cdm.finos.org/docs/event-model)
  - [Process Model](https://cdm.finos.org/docs/process-model)
  - [Pre-trade Processing](https://cdm.finos.org/docs/pre-trade-processing)
  - [FINOS CDM 6.34.0 Tag (GitHub)](https://github.com/finos/common-domain-model/tree/6.34.0)
- [Article: "Event Sourcing" by Martin Fowler](https://martinfowler.com/eaaDev/EventSourcing.html)
  Event Sourcing の古典的定義と、状態再現・リプレイ・外部連携時の基本原則。CRUD や単なる監査ログとの違いを整理するときに使う（L01）。
- [Article: "CQRS" by Martin Fowler](https://martinfowler.com/bliki/CQRS.html)
  Command Query Responsibility Segregation の原則・適用条件・導入コストの整理。分離のメリットと過剰適用リスクを確認するときに使う（L01, L02, L06）。
- [Article: "What do you mean by 'Event-Driven'?" by Martin Fowler](https://martinfowler.com/articles/201701-event-driven.html)
  Event Notification / Event-Carried State Transfer / Event Sourcing / CQRS の4パターンの明確な切り分け。Fat Event 配信やイベント契約の議論に使う（L01, L13）。
- [Book (online): _Versioning in an Event Sourced System_ by Greg Young](https://leanpub.com/esversioning/read)
  不変イベントログにおけるスキーマ進化・Upcasting・バージョン共存の王道指針。CDM バージョン改定への対処設計で使う（L05, L13）。
- [Article: "DDD Aggregate" by Martin Fowler](https://martinfowler.com/bliki/DDD_Aggregate.html)
  集約（Aggregate）と整合性境界の基本原則（「トランザクションは集約の境界を越えない」）。ストリーム境界の設計根拠として使う（レッスン3）。
- [Blog: Event-Driven.io by Oskar Dudycz](https://event-driven.io/)
  PostgreSQL を Event Store として運用する実践知（ストリーム境界・Closing the Books・Dynamic Consistency Boundary、JSONB、シーケンス採番とトランザクション可視性のギャップ、Outbox パターン、安全な Projection 再構築・Advisory Lock）。RDB 完結型および Kafka 連携の落とし穴確認に使う（レッスン3, レッスン4, レッスン7, レッスン8, レッスン11）。検証済みの個別記事:
  - [Should you always keep streams short in Event Sourcing?](https://event-driven.io/en/should_you_always_keep_streams_short)
  - [Implementing Closing the Books pattern](https://event-driven.io/en/closing_the_books)
  - [Thoughts on Dynamic Consistency Boundary](https://event-driven.io/en/dynamic_consistency_boundary)
  - [Let's build event store in one hour!](https://event-driven.io/en/lets_build_event_store_in_one_hour/)
  - [Optimistic concurrency for pessimistic times](https://event-driven.io/en/optimistic_concurrency_for_pessimistic_times/)
  - [How Postgres sequences issues can impact your messaging guarantees](https://event-driven.io/en/postgres_sequences_issues/)
- [Docs: PostgreSQL Official Documentation](https://www.postgresql.org/docs/current/)
  PostgreSQL の制約・MVCC・JSONB の公式一次仕様。RDB Event Store の論理構造・排他制御・格納形式の判断根拠に使う（レッスン4, レッスン7）。検証済みの個別ページ:
  - [Chapter 5. Data Definition: Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)
  - [Chapter 8. Data Types: JSON Types](https://www.postgresql.org/docs/current/datatype-json.html)
  - [Chapter 13. Concurrency Control: Introduction (MVCC)](https://www.postgresql.org/docs/current/mvcc-intro.html)
- [Pattern: "Transactional outbox" by Chris Richardson (Microservices.io)](https://microservices.io/patterns/data/transactional-outbox.html)
  Dual-Write 問題の本質と Transactional Outbox パターンの基本構造。RDB Event Store と Kafka を原子的に連携させる設計に使う（L11）。
- [Docs: Debezium Outbox Event Router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html)
  ログベース CDC（PostgreSQL WAL 等）で Outbox テーブルから Kafka トピックへルーティングする仕組み。Outbox リレー vs CDC の比較で使う（L11）。
- [Docs: Apache Kafka Official Documentation](https://kafka.apache.org/documentation/)
  分散コミットログとしての Kafka の公式仕様（Topic / Partition / Offset / Consumer Group / 順序保証 / Replication）。Phase 3 のメンタルモデル〜設計判断の一次情報として使う（L10〜L14）。
- [Book: _Designing Data-Intensive Applications_ by Martin Kleppmann (O'Reilly, Ch. 11: Stream Processing)](https://dataintensive.net/)
  不変ログ・派生データ（Read Model）・CDC・Event Sourcing の理論的土台。非同期 CQRS と結果整合性を一段深く位置づけるときに使う（L07〜L11）。
- [Pattern: "Claim Check" (Enterprise Integration Patterns)](https://www.enterpriseintegrationpatterns.com/patterns/messaging/StoreInLibrary.html)
  メッセージバスに巨大ペイロードを直接流さず、参照キーだけ配送して実体をストアから取得するパターン。Fat `WorkflowStep` の Kafka 配信判断に使う（L13）。

## Wisdom (Communities)

> **ユーザー方針**: コミュニティ参加を前提とする課題は組まない（参考リンクとして掲載のみ）。

- [FINOS Common Domain Model GitHub Repository & Discussions](https://github.com/finos/common-domain-model)
  CDM のモデル進化議論（`WorkflowStep` の簡素化や永続化に関するワークショップ論点など）を参照できる公式リポジトリ。
- [Event-Driven.io Community / Articles](https://event-driven.io/)
  Event Sourcing / CQRS / PostgreSQL / Messaging の実践者が議論・知見共有を行うコミュニティの拠点。

## Gaps

- **FINOS CDM 6.34.0 の Rosetta ソース個別 URL**: `cdm.finos.org` の主要ドキュメント個別 URL（`event-model`, `process-model`, `pre-trade-processing`）は L01〜L02 で検証済み。L03〜L05 作成時に、`finos/common-domain-model` の **6.34.0 タグ**における Rosetta ソース個別 blob URL を実際に開いて検証・追記する。
- **Event-Driven.io の個別記事 URL**: シーケンス可視性ギャップの記事（`postgres_sequences_issues`）はレッスン4で検証済み。レッスン8作成時に、Projection 安全再構築の個別記事 URL を実際に開いて検証・追記する。
- **金融ドメインにおける CDM × RDB Event Sourcing の実事例・公開 ADR**: 公開事例が少ない領域のため、必要に応じて追加検索し、見つかった場合はここに追記する。
- **日本語の良質な補助資料**: 英語一次資料を軸としつつ、復習効率を高める日本語解説が見つかったら厳選して追記する。
