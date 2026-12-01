#!/bin/bash

set -euo pipefail

echo "Inicializando base de datos pedidos..."

psql -v ON_ERROR_STOP=1 \
    --username "$POSTGRES_USER" \
    --dbname pedidos \
    --single-transaction \
    -c "SET ROLE pedidos_app;" \
    -f /sql/01-schema.sql \
    -f /sql/02-catalogo.sql \
    -f /sql/03-mensajes-procesados.sql \
    -f /sql/04-sesiones.sql \
    -f /sql/05-intentos-login.sql

echo "Base de datos pedidos inicializada correctamente."
