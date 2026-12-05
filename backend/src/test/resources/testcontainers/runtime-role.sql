-- Test-only: the least-privilege runtime role, created before Flyway runs (as deploy/postgres/init does in production).
CREATE ROLE devtech_app LOGIN PASSWORD 'runtime-role-test-only';
