#!/bin/bash

set -euo pipefail

: "${POSTGRES_USER:?Variable requerida}"
: "${PEDIDOS_DB_PASSWORD:?Variable requerida}"
: "${EVOLUTION_DB_PASSWORD:?Variable requerida}"

psql -v ON_ERROR_STOP=1 \
    --username "$POSTGRES_USER" \
    --dbname postgres \
    -v pedidos_password="$PEDIDOS_DB_PASSWORD" \
    -v evolution_password="$EVOLUTION_DB_PASSWORD" <<'EOSQL'

    CREATE USER pedidos_app
        WITH PASSWORD :'pedidos_password';

    CREATE DATABASE pedidos
        OWNER pedidos_app;

    CREATE USER evolution_app
        WITH PASSWORD :'evolution_password';

    CREATE DATABASE evolution
        OWNER evolution_app;

    REVOKE CONNECT ON DATABASE pedidos FROM PUBLIC;
    REVOKE CONNECT ON DATABASE evolution FROM PUBLIC;

EOSQL

echo "Bases de datos creadas correctamente."
