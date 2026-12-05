#!/bin/sh
# Database roles for production (docs/DEPLOYMENT.md "Database roles"). Run by the postgres image once, when the data
# volume is initialised, as the bootstrap superuser (POSTGRES_USER). Values are passed as psql variables, so passwords
# are quoted by psql and never interpolated into SQL by the shell.
#
#   DEVTECH_FLYWAY_USERNAME  owner of the database and schema; Flyway migrates as this role
#   DEVTECH_DB_USERNAME      runtime role of the application; table privileges come from the backend's
#                            afterMigrate.sql (read content, insert/update contact messages, no DDL)
set -eu

: "${DEVTECH_FLYWAY_USERNAME:?}" "${DEVTECH_FLYWAY_PASSWORD:?}" "${DEVTECH_DB_USERNAME:?}" "${DEVTECH_DB_PASSWORD:?}"

psql -v ON_ERROR_STOP=1 --no-psqlrc --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  -v db="$POSTGRES_DB" \
  -v owner="$DEVTECH_FLYWAY_USERNAME" -v owner_password="$DEVTECH_FLYWAY_PASSWORD" \
  -v app="$DEVTECH_DB_USERNAME" -v app_password="$DEVTECH_DB_PASSWORD" <<'SQL'
CREATE ROLE :"owner" LOGIN PASSWORD :'owner_password';
CREATE ROLE :"app" LOGIN PASSWORD :'app_password';

ALTER DATABASE :"db" OWNER TO :"owner";
ALTER SCHEMA public OWNER TO :"owner";

-- Nobody else may connect or create objects.
REVOKE ALL ON DATABASE :"db" FROM PUBLIC;
GRANT CONNECT, TEMPORARY ON DATABASE :"db" TO :"owner";
GRANT CONNECT ON DATABASE :"db" TO :"app";
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO :"app";
SQL

echo "Created roles: owner '$DEVTECH_FLYWAY_USERNAME', runtime '$DEVTECH_DB_USERNAME'"
