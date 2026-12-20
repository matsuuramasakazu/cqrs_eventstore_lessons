# FINOS CDM の直交する2本の鎖（Workflow Lineage と Trade State Lineage）の正確な把握

ユーザーは、FINOS CDM において「業務ワークフロープロセスの単線連鎖（`WorkflowStep.previousWorkflowStep`：提案・承認・訂正・却下・確定）」と「取引状態遷移の連鎖（`BusinessEvent.instruction[].before` の `TradeState` `[metadata reference]` → `after` の `TradeState` 群：単線だけでなく Allocation のツリーや Compression の多対多 DAG を形成）」が互いに直交する2本の鎖（Lineage）として構成されている点を明確に理解している。

## Evidence

- レッスン3の図表レビュー時に、配分後の子取引ストリームと親ブロックストリームの連結を `previousWorkflowStep` と誤記していた箇所を的確に指摘した。

## Implications

- 今後のレッスン（特にレッスン4の `stream_version` と `previousWorkflowStep` の責務分担、レッスン6の Lineage 監査ビューと `[metadata reference]` 解決設計）では、この2本の鎖を常に厳密に区別して扱う。
- 業務ワークフロー内の単線整合性（`previousWorkflowStep`）と、ストリーム横断になり得る取引状態遷移の参照整合性（`before` → `after`）を別軸の設計課題として整理する。
