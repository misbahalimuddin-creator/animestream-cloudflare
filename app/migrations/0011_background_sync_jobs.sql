-- v1.14.0: Persistent background sync queue, events, cancellation and retry metadata.
ALTER TABLE sync_runs ADD COLUMN queued_at TEXT;
ALTER TABLE sync_runs ADD COLUMN heartbeat_at TEXT;
ALTER TABLE sync_runs ADD COLUMN trigger_source TEXT NOT NULL DEFAULT 'manual';
ALTER TABLE sync_runs ADD COLUMN cancel_requested INTEGER NOT NULL DEFAULT 0;
ALTER TABLE sync_runs ADD COLUMN auto_sync_slot TEXT;

UPDATE sync_runs SET queued_at = COALESCE(queued_at, started_at, CURRENT_TIMESTAMP)
WHERE queued_at IS NULL;
UPDATE sync_runs SET heartbeat_at = COALESCE(heartbeat_at, finished_at, started_at, CURRENT_TIMESTAMP)
WHERE heartbeat_at IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_sync_runs_auto_slot
ON sync_runs(auto_sync_slot) WHERE auto_sync_slot IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_sync_runs_queue
ON sync_runs(status, queued_at, id);

CREATE TABLE IF NOT EXISTS sync_job_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id INTEGER NOT NULL,
  event_type TEXT NOT NULL DEFAULT 'progress',
  stage TEXT NOT NULL DEFAULT '',
  level TEXT NOT NULL DEFAULT 'info',
  message TEXT NOT NULL DEFAULT '',
  progress_percent INTEGER NOT NULL DEFAULT 0,
  progress_done INTEGER NOT NULL DEFAULT 0,
  progress_total INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (run_id) REFERENCES sync_runs(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_sync_job_events_run
ON sync_job_events(run_id, id DESC);
