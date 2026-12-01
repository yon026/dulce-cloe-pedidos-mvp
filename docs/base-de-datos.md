# Base de datos

## Motor

PostgreSQL 16.

## Bases de datos

- pedidos: información de la aplicación.
- evolution: información interna de Evolution API.

Cada base de datos dispone de un usuario independiente.

## Modelo de relaciones

```mermaid
erDiagram
    PRODUCTOS ||--o{ PRESENTACIONES : contiene
    PRESENTACIONES ||--o{ PEDIDO_DETALLES : referencia
    PEDIDOS ||--o{ PEDIDO_DETALLES : contiene
    USUARIOS ||--o{ SESIONES : inicia
```

Las tablas conversaciones, mensajes_procesados e intentos_login
cumplen funciones operativas independientes.

## Tablas

| Tabla | Responsabilidad |
|---|---|
| productos | Productos disponibles |
| presentaciones | Formatos comerciales y precios |
| pedidos | Cliente, fechas, importes y estado |
| pedido_detalles | Presentaciones y cantidades |
| conversaciones | Estado de la conversación |
| mensajes_procesados | Prevención de duplicados |
| usuarios | Autenticación del panel |
| sesiones | Persistencia de sesiones |
| intentos_login | Control de intentos de acceso |

## Reglas de integridad

- Las cantidades deben ser positivas.
- Los precios no pueden ser negativos.
- La seña debe estar comprendida entre cero y el total.
- Los pedidos pueden estar pendientes o entregados.
- Un pedido entregado debe tener fecha de entrega efectiva.
- No se permiten presentaciones duplicadas dentro de un pedido.
- Los precios registrados en los detalles conservan el importe
  utilizado al guardar el pedido.

## Columnas calculadas

Saldo:

    saldo = total - sena

Subtotal:

    subtotal = cantidad * precio_presentacion

Ambos valores se calculan mediante columnas generadas de PostgreSQL.

## Inicialización

Los scripts se ejecutan durante el primer arranque de PostgreSQL
con un volumen de datos vacío.

| Archivo | Responsabilidad |
|---|---|
| 01-schema.sql | Tablas principales |
| 02-catalogo.sql | Catálogo de ejemplo |
| 03-mensajes-procesados.sql | Control de duplicados |
| 04-sesiones.sql | Sesiones |
| 05-intentos-login.sql | Control de autenticación |

El catálogo inicial contiene 11 productos y 16 presentaciones.

Los cambios posteriores en estos archivos no se aplican
automáticamente a una base de datos existente.
