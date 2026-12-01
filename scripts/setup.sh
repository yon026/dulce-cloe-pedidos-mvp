#!/bin/bash

set -euo pipefail

cd "$(dirname "$0")/.."

umask 077

echo "===================================="
echo " Instalacion - Dulce Cloe MVP"
echo "===================================="

for herramienta in docker openssl python3; do
    if ! command -v "$herramienta" >/dev/null 2>&1; then
        echo "ERROR: Falta $herramienta"
        exit 1
    fi
done

docker compose version >/dev/null

if [ -e .env ]; then
    echo "ERROR: Ya existe un archivo .env."
    echo "No se sobrescribira la configuracion."
    exit 1
fi

read -rp "Dominio del sistema: " DOMAIN

if [[ ! "$DOMAIN" =~ ^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$ ]]; then
    echo "ERROR: Dominio invalido."
    exit 1
fi

read -rp "Numero autorizado de WhatsApp: " WHATSAPP_NUMBER

if [[ ! "$WHATSAPP_NUMBER" =~ ^[1-9][0-9]{7,14}$ ]]; then
    echo "ERROR: Numero internacional invalido."
    exit 1
fi

read -rp "Usuario del editor Node-RED [admin]: " ADMIN_USER
ADMIN_USER="${ADMIN_USER:-admin}"

if [[ ! "$ADMIN_USER" =~ ^[a-zA-Z0-9_-]{1,50}$ ]]; then
    echo "ERROR: Usuario invalido."
    exit 1
fi

read -rsp "Contrasena del editor Node-RED: " ADMIN_PASSWORD
echo

read -rsp "Repetir contrasena: " ADMIN_CONFIRM
echo

if [ "$ADMIN_PASSWORD" != "$ADMIN_CONFIRM" ]; then
    echo "ERROR: Las contrasenas no coinciden."
    exit 1
fi

PASSWORD_BYTES=$(printf '%s' "$ADMIN_PASSWORD" | wc -c)

if [ "${#ADMIN_PASSWORD}" -lt 12 ] || [ "$PASSWORD_BYTES" -gt 72 ]; then
    echo "ERROR: Minimo 12 caracteres y maximo 72 bytes."
    exit 1
fi

echo "Generando hash de autenticacion..."

ADMIN_HASH=$(
    printf '%s' "$ADMIN_PASSWORD" |
    docker run --rm -i \
        --network none \
        --entrypoint node \
        nodered/node-red:4.1.0 \
        -e '
const fs = require("fs");
const bcrypt = require("bcryptjs");
const password = fs.readFileSync(0, "utf8");
console.log(bcrypt.hashSync(password, 12));
'
)

unset ADMIN_PASSWORD ADMIN_CONFIRM

POSTGRES_PASSWORD=$(openssl rand -hex 32)
PEDIDOS_DB_PASSWORD=$(openssl rand -hex 32)
EVOLUTION_DB_PASSWORD=$(openssl rand -hex 32)
REDIS_PASSWORD=$(openssl rand -hex 32)
EVOLUTION_API_KEY=$(openssl rand -hex 32)
NODE_RED_CREDENTIAL_SECRET=$(openssl rand -hex 32)

cat > .env <<ENV
COMPOSE_PROJECT_NAME=dulcecloe_mvp

DOMAIN=$DOMAIN
TZ=America/Argentina/Buenos_Aires

HTTP_PORT=80
HTTPS_PORT=443
NODE_RED_PORT=1880
EVOLUTION_PORT=8080

POSTGRES_USER=postgres
POSTGRES_PASSWORD=$POSTGRES_PASSWORD

PEDIDOS_DB_PASSWORD=$PEDIDOS_DB_PASSWORD
EVOLUTION_DB_PASSWORD=$EVOLUTION_DB_PASSWORD

REDIS_PASSWORD=$REDIS_PASSWORD

EVOLUTION_API_KEY=$EVOLUTION_API_KEY
EVOLUTION_API_URL=http://evolution:8080

NODE_RED_CREDENTIAL_SECRET=$NODE_RED_CREDENTIAL_SECRET
NODE_RED_ADMIN_USER=$ADMIN_USER
NODE_RED_ADMIN_PASSWORD_HASH='$ADMIN_HASH'

WHATSAPP_AUTHORIZED_NUMBER=$WHATSAPP_NUMBER
WHATSAPP_INSTANCE=dulce-cloe
ENV

chmod 600 .env

chmod 755 postgres/init/*.sh
chmod 755 nodered/start.sh

chmod 755 postgres postgres/init postgres/sql
chmod 644 postgres/sql/*.sql

chmod 755 caddy
chmod 644 caddy/Caddyfile

find web -type d -exec chmod 755 {} +
find web -type f -exec chmod 644 {} +

chmod 755 nodered
chmod 755 nodered/data

if [ "$(id -u)" -eq 0 ]; then
    chown -R 1000:1000 nodered/data
else
    sudo chown -R 1000:1000 nodered/data
fi

chmod 644 nodered/data/*.json
chmod 644 nodered/data/settings.js

echo
echo "Configuracion generada correctamente."
echo "Archivo .env protegido con permisos 600."
echo "Revisa el dominio y los puertos antes de iniciar."
