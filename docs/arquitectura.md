# Arquitectura del sistema

## Componentes

| Componente | Responsabilidad |
|---|---|
| Caddy | Proxy inverso, HTTPS y archivos estáticos |
| Node-RED | Automatización, lógica de negocio y API |
| Evolution API | Recepción y envío de mensajes de WhatsApp |
| PostgreSQL | Persistencia de información |
| Redis | Cache utilizada por Evolution API |
| Panel web | Administración y visualización de pedidos |

## Red y puertos

| Servicio | Puerto interno | Acceso predeterminado |
|---|---|---|
| Caddy | 80 y 443 | Público |
| Node-RED | 1880 | Localhost |
| Evolution API | 8080 | Localhost |
| PostgreSQL | 5432 | Red interna |
| Redis | 6379 | Red interna |

## Procesamiento de mensajes

1. WhatsApp recibe un mensaje.
2. Evolution API notifica a Node-RED mediante HTTP.
3. Node-RED valida el mensaje y el remitente.
4. PostgreSQL comprueba si el mensaje ya fue procesado.
5. Node-RED recupera el estado de la conversación.
6. La máquina de estados determina la siguiente acción.
7. PostgreSQL almacena los cambios correspondientes.
8. Node-RED envía una respuesta mediante Evolution API.

## Organización de los flujos

| Pestaña | Responsabilidad |
|---|---|
| 00 - Pruebas | Verificación de conectividad SQL |
| 01 - WhatsApp Webhook | Recepción y validación de mensajes |
| 02 - Conversaciones | Máquina de estados y gestión de pedidos |
| 04 - Enviar WhatsApp | Envío de respuestas |
| 05 - API Web | Operaciones del panel web |
| 06 - Autenticacion | Autenticación y sesiones |

## API web

| Método | Ruta | Responsabilidad |
|---|---|---|
| POST | /api/auth/login | Iniciar sesión |
| GET | /api/auth/session | Verificar sesión |
| POST | /api/auth/logout | Cerrar sesión |
| GET | /api/catalogo | Consultar catálogo |
| GET | /api/pedidos | Consultar pendientes |
| GET | /api/pedidos/:id | Consultar detalle |
| PUT | /api/pedidos/:id | Modificar pedido |
| POST | /api/pedidos/:id/entregar | Confirmar entrega |
| GET | /api/historial | Consultar historial |
| GET | /api/estadisticas | Consultar estadísticas |

## Decisiones arquitectónicas

- Node-RED concentra la lógica de negocio.
- PostgreSQL constituye la fuente principal de información.
- Redis no almacena el estado principal de las conversaciones.
- La interfaz web utiliza HTML, CSS y JavaScript.
- Docker Compose permite organizar los servicios y sus dependencias.
- Caddy constituye el punto de entrada público del sistema.
