#!/bin/bash

set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
    echo "ERROR: No existe .env."
    exit 1
fi

echo "===================================="
echo " Crear usuario del panel web"
echo "===================================="

read -rp "Nombre de usuario: " USUARIO

if [[ ! "$USUARIO" =~ ^[a-zA-Z0-9_-]{1,50}$ ]]; then
    echo "ERROR: Nombre de usuario invalido."
    exit 1
fi

read -rsp "Contrasena: " PASSWORD
echo

read -rsp "Repetir contrasena: " CONFIRM
echo

if [ "$PASSWORD" != "$CONFIRM" ]; then
    echo "ERROR: Las contrasenas no coinciden."
    exit 1
fi

PASSWORD_BYTES=$(printf '%s' "$PASSWORD" | wc -c)

if [ "${#PASSWORD}" -lt 12 ] || [ "$PASSWORD_BYTES" -gt 72 ]; then
    echo "ERROR: Minimo 12 caracteres y maximo 72 bytes."
    exit 1
fi

HASH=$(
    printf '%s' "$PASSWORD" |
    docker compose exec -T nodered \
        node -e '
const fs = require("fs");
const bcrypt = require("/opt/mvp-deps/node_modules/bcryptjs");
const password = fs.readFileSync(0, "utf8");
console.log(bcrypt.hashSync(password, 12));
'
)

unset PASSWORD CONFIRM

docker compose exec -T postgres \
    psql -v ON_ERROR_STOP=1 \
    -U postgres \
    -d pedidos \
    -v usuario="$USUARIO" \
    -v password_hash="$HASH" <<'SQL'

SET ROLE pedidos_app;

INSERT INTO usuarios (
    usuario,
    password_hash,
    activo
)
VALUES (
    :'usuario',
    :'password_hash',
    TRUE
);

SQL

unset HASH

echo "Usuario creado correctamente."
