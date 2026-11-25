BEGIN;
SELECT pg_advisory_xact_lock(718052611);
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS wb_sessions (
  id text PRIMARY KEY, title text NOT NULL DEFAULT 'New conversation', created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE wb_sessions ADD COLUMN IF NOT EXISTS model_id text;
CREATE TABLE IF NOT EXISTS wb_revisions (
  session_id text NOT NULL, revision integer NOT NULL CHECK (revision > 0), draft jsonb NOT NULL,
  summary text NOT NULL, operation_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(session_id, revision), UNIQUE(session_id, operation_id)
);
CREATE TABLE IF NOT EXISTS wb_sources (
  id text PRIMARY KEY, path text NOT NULL, title text NOT NULL, version text NOT NULL, content text NOT NULL,
  content_hash text NOT NULL, embedding vector, embedding_model text,
  search tsvector GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || content)) STORED,
  indexed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS wb_sources_search ON wb_sources USING gin(search);
ALTER TABLE wb_sources ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
CREATE TABLE IF NOT EXISTS wb_index_state (singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton), snapshot text NOT NULL, indexed_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS wb_run_events (session_id text NOT NULL, turn_id text NOT NULL, event_id text PRIMARY KEY);
CREATE TABLE IF NOT EXISTS wb_turn_models (session_id text NOT NULL, turn_id text NOT NULL, selection jsonb NOT NULL, PRIMARY KEY(session_id,turn_id));
CREATE TABLE IF NOT EXISTS wb_model_calls (id text PRIMARY KEY,session_id text NOT NULL,payload jsonb NOT NULL,started_at timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS wb_model_calls_session ON wb_model_calls(session_id,started_at DESC);
COMMIT;
