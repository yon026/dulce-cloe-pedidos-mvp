# Mantenimiento

## Estado de los servicios

    docker compose ps

## Consumo de recursos

    docker stats --no-stream

## Registros

    docker compose logs --tail=100 nodered
    docker compose logs --tail=100 postgres
    docker compose logs --tail=100 caddy

Los registros de Evolution API se encuentran deshabilitados
en la configuración inicial por precaución ante la posible
exposición de información sensible.

## Reiniciar servicios

    docker compose restart nodered

## Detener el sistema

    docker compose down

Esta operación conserva los volúmenes de datos.

No utilizar la opción -v si se desea conservar la información.

## Copias de seguridad

Crear un directorio privado:

    umask 077
    mkdir -p backups

Respaldar la base de datos de pedidos:

    docker compose exec -T postgres \
      pg_dump -U postgres -Fc pedidos \
      > backups/pedidos.dump

Respaldar la base de datos de Evolution API:

    docker compose exec -T postgres \
      pg_dump -U postgres -Fc evolution \
      > backups/evolution.dump

Respaldar los roles:

    docker compose exec -T postgres \
      pg_dumpall -U postgres --roles-only \
      > backups/roles.sql

## Elementos adicionales para una recuperación completa

- Archivo .env.
- Configuración de Docker Compose.
- Configuración de Caddy.
- Flujos y configuración de Node-RED.
- Volumen de instancias de Evolution API.
- Volumen de Redis, cuando corresponda.
- Volúmenes de configuración y certificados de Caddy.

Las copias de las bases de datos no constituyen por sí solas
un respaldo completo del sistema.

## Protección de respaldos

- Almacenar las copias fuera del repositorio.
- Cifrar las copias que contengan información sensible.
- Mantener una copia externa al servidor.
- Verificar periódicamente la recuperación.
- No compartir archivos de sesiones ni credenciales.

## Actualizaciones

Antes de actualizar una dependencia:

1. Realizar una copia de seguridad.
2. Revisar los cambios de la nueva versión.
3. Probar la actualización en un entorno independiente.
4. Verificar las funcionalidades principales.
5. Aplicar la actualización en producción.

## Recuperación

La recuperación debe realizarse inicialmente en un entorno
independiente para evitar sobrescribir datos de producción.

El procedimiento completo de recuperación debe adaptarse
a los volúmenes y credenciales de cada instalación.
