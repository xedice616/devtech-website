-- Flyway callback, run after every migrate (ARCHITECTURE §13 "app DB user without DDL rights").
--
-- Flyway connects as the schema owner (DEVTECH_FLYWAY_USERNAME in production). The application connects as the
-- runtime role ${runtime_role} (DEVTECH_DB_USERNAME), which gets only what the code needs:
--   * read every content table;
--   * insert contact messages and update their delivery status;
--   * nothing else: no CREATE/ALTER/DROP/TRUNCATE, no DELETE, no access to flyway_schema_history.
--
-- Idempotent, and re-applied after each migrate, so new tables and a role created later are covered. A future
-- migration that needs more than SELECT for the runtime role must grant it here.
-- Skipped when the role does not exist or is the migration user itself (single-user local development, tests).

DO $$
DECLARE
    runtime_role text := '${runtime_role}';
BEGIN
    IF runtime_role = current_user OR NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = runtime_role) THEN
        RAISE NOTICE 'Runtime role "%" absent or same as the migration user: privileges not changed', runtime_role;
        RETURN;
    END IF;

    EXECUTE format('GRANT USAGE ON SCHEMA public TO %I', runtime_role);
    EXECUTE format('GRANT SELECT ON ALL TABLES IN SCHEMA public TO %I', runtime_role);
    EXECUTE format('REVOKE ALL ON TABLE flyway_schema_history FROM %I', runtime_role);
    EXECUTE format('GRANT INSERT, UPDATE ON TABLE contact_message TO %I', runtime_role);
    EXECUTE format('GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO %I', runtime_role);

    -- Tables created by later migrations are readable by default.
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO %I', runtime_role);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO %I', runtime_role);
END
$$;
