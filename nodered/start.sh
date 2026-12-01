#!/bin/sh

set -eu

if [ ! -d /opt/mvp-deps/node_modules ]; then
    echo "ERROR: Dependencias no instaladas."
    exit 1
fi

if [ ! -e /data/node_modules ] && [ ! -L /data/node_modules ]; then
    ln -s /opt/mvp-deps/node_modules /data/node_modules
fi

if [ ! -d /data/node_modules ]; then
    echo "ERROR: No se puede acceder a las dependencias."
    exit 1
fi

exec /usr/src/node-red/entrypoint.sh "$@"
