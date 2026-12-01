# Dulce Cloe — Sistema de gestión de pedidos

![License](https://img.shields.io/badge/license-MIT-green)
![Node-RED](https://img.shields.io/badge/Node--RED-4.1.0-red)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)
![Evolution API](https://img.shields.io/badge/Evolution_API-2.3.7-green)
![Docker](https://img.shields.io/badge/Docker-Compose-blue)

## Descripción

Sistema de gestión de pedidos desarrollado para un emprendimiento
de elaboración y venta de productos de pastelería.

Permite registrar, consultar y modificar pedidos mediante una
conversación automatizada de WhatsApp, complementada por un panel
web de administración.

El proyecto fue desarrollado como trabajo académico de integración
de tecnologías IoT, automatización, bases de datos y servicios web.

## Problemática

El registro manual de pedidos mediante conversaciones de WhatsApp
puede provocar pérdida de información, errores en los importes,
dificultades para consultar pedidos pendientes y problemas de
organización de las fechas de entrega.

Este sistema centraliza la información y automatiza el proceso
de registro y seguimiento.

## Funcionalidades

### WhatsApp

- Registro de pedidos mediante una conversación guiada.
- Selección de clientes, productos y presentaciones.
- Registro de cantidades y fechas de entrega.
- Cálculo automático del importe total.
- Registro de señas y cálculo del saldo pendiente.
- Confirmación antes de guardar un pedido.
- Consulta de pedidos pendientes.
- Modificación de productos de pedidos pendientes.
- Reinicio de la conversación mediante el comando MENU.
- Restricción de acceso a un número autorizado.
- Prevención del procesamiento duplicado de mensajes.

### Panel web

- Autenticación mediante usuario y contraseña.
- Sesiones persistentes.
- Consulta de pedidos pendientes.
- Filtrado por fecha de entrega.
- Visualización del detalle de cada pedido.
- Modificación de pedidos pendientes.
- Confirmación de pedidos entregados.
- Historial de pedidos.
- Gráfico de actividad de los últimos siete días.
- Interfaz accesible desde computadoras y dispositivos móviles.

## Arquitectura

```mermaid
graph TD
    WA[WhatsApp] -->|Mensajes| EVO[Evolution API]
    EVO -->|Respuestas| WA
    EVO -->|Webhook HTTP| NR[Node-RED]
    NR -->|API HTTP| EVO
    NR -->|SQL| PG[(PostgreSQL)]
    EVO -->|SQL| PG
    EVO -->|Cache| RD[(Redis)]
    US[Usuario del panel] -->|HTTPS| CA[Caddy]
    CA -->|API HTTP| NR
    CA --> WEB[Interfaz web]
```

Los servicios se ejecutan mediante Docker Compose y se comunican
a través de una red interna.

Caddy proporciona acceso HTTPS al panel web. Los servicios internos
no requieren exposición directa a Internet.

## Tecnologías

| Tecnología | Versión | Responsabilidad |
|---|---|---|
| Node-RED | 4.1.0 | Automatización y API web |
| Node.js | 20.x | Entorno de ejecución |
| Evolution API | 2.3.7 | Integración con WhatsApp |
| PostgreSQL | 16 | Persistencia de datos |
| Redis | 7 | Cache de Evolution API |
| Caddy | 2 | Proxy inverso y HTTPS |
| Docker Compose | v2 o compatible | Orquestación |
| HTML, CSS y JavaScript | - | Interfaz web |
| Chart.js | 4.4.9 | Visualización de estadísticas |
| bcryptjs | 3.0.3 | Hash de contraseñas |
| node-red-contrib-postgresql | 0.16.2 | Conexión SQL |

## Requisitos

Configuración recomendada:

- Servidor Linux, preferentemente Ubuntu.
- 2 CPU virtuales.
- 4 GB de memoria RAM.
- 10 GB de almacenamiento libre.
- Docker Engine y Docker Compose.
- Git, Bash, OpenSSL, Python 3 y curl.
- Dominio o subdominio apuntando al servidor.
- Puertos TCP 80 y 443 disponibles.
- Una cuenta de WhatsApp para vincular con Evolution API.

Los requisitos de hardware son orientativos y no representan
mínimos certificados mediante pruebas de carga.

## Estructura del proyecto

```text
dulce-cloe-pedidos-mvp/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── LICENSE
├── README.md
├── SECURITY.md
├── caddy/
│   └── Caddyfile
├── nodered/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── start.sh
│   └── data/
│       ├── flows.json
│       ├── settings.js
│       ├── package.json
│       └── package-lock.json
├── postgres/
│   ├── init/
│   └── sql/
├── scripts/
│   ├── setup.sh
│   └── create-user.sh
├── web/
│   ├── index.html
│   ├── css/
│   ├── js/
│   └── vendor/
└── docs/
```

## Instalación

### 1. Obtener el proyecto

Clonar el repositorio desde GitHub y acceder a su directorio.

### 2. Configurar el dominio

Crear un registro DNS de tipo A que apunte a la dirección IPv4
del servidor.

Si se utiliza IPv6, configurar también el registro AAAA
correspondiente.

Ejemplo de dominio:

    pedidos.example.com

### 3. Generar la configuración

```bash
bash scripts/setup.sh
```

El instalador solicita:

- Dominio del sistema.
- Número autorizado de WhatsApp en formato internacional.
- Usuario del editor Node-RED.
- Contraseña del editor Node-RED.

Las credenciales internas se generan automáticamente.

El archivo `.env` contiene información sensible y no debe
publicarse ni compartirse.

### 4. Construir e iniciar los servicios

```bash
docker compose up -d --build
```

Comprobar el estado de los contenedores:

```bash
docker compose ps
```

PostgreSQL inicializa automáticamente las bases de datos y el
catálogo de ejemplo durante el primer arranque con un volumen vacío.

### 5. Crear un usuario del panel web

```bash
bash scripts/create-user.sh
```

El usuario del panel web es independiente del administrador
del editor Node-RED.

### 6. Configurar WhatsApp

Acceder a Evolution API mediante un túnel SSH.

```bash
ssh -L 8080:127.0.0.1:8080 usuario@servidor
```

Desde el equipo local, acceder al administrador de Evolution API:

    http://localhost:8080/manager

Utilizar la clave `EVOLUTION_API_KEY` generada en el archivo `.env`.

Crear una instancia con el nombre definido en `WHATSAPP_INSTANCE`,
seleccionar la integración WhatsApp Baileys y vincular la cuenta
mediante el código QR.

Configurar el webhook de la instancia:

    http://nodered:1880/webhook/whatsapp

Habilitar el evento:

    MESSAGES_UPSERT

Consultar la documentación complementaria de WhatsApp para obtener
más información.

### 7. Acceder al panel web

Abrir el dominio configurado mediante HTTPS.

    https://pedidos.example.com

Iniciar sesión con el usuario creado anteriormente.

## Uso de WhatsApp

Enviar un mensaje desde el número autorizado hacia la cuenta
vinculada con Evolution API.

El sistema presenta un menú inicial:

    1. Nuevo pedido
    2. Ver pedidos

Seguir las instrucciones de la conversación para registrar
o consultar pedidos.

El comando `MENU` permite regresar al menú principal.

Los pedidos entregados no pueden modificarse.

## Acceso al editor Node-RED

El editor no se publica directamente en Internet.

Crear un túnel SSH:

```bash
ssh -L 1880:127.0.0.1:1880 usuario@servidor
```

Acceder desde el navegador local:

    http://localhost:1880

Utilizar las credenciales del editor definidas durante la instalación.

## Base de datos

El sistema utiliza dos bases de datos independientes:

- `pedidos`: información del sistema de gestión.
- `evolution`: información interna de Evolution API.

La base de datos `pedidos` contiene nueve tablas:

| Tabla | Finalidad |
|---|---|
| productos | Catálogo de productos |
| presentaciones | Presentaciones comerciales y precios |
| pedidos | Información general de los pedidos |
| pedido_detalles | Productos y cantidades por pedido |
| conversaciones | Estado de las conversaciones |
| mensajes_procesados | Prevención de mensajes duplicados |
| usuarios | Usuarios del panel web |
| sesiones | Sesiones de autenticación |
| intentos_login | Control de intentos de acceso |

Se incluyen once productos y dieciséis presentaciones de ejemplo.

No se incluyen pedidos, usuarios ni sesiones reales de producción.

## Seguridad

- HTTPS mediante Caddy.
- Credenciales almacenadas en variables de entorno.
- Contraseñas protegidas mediante bcrypt.
- Tokens de sesión almacenados mediante hash SHA-256.
- Cookies de sesión HttpOnly, Secure y SameSite Strict.
- Control de intentos de autenticación.
- Validación del origen de solicitudes de escritura.
- Acceso restringido al bot de WhatsApp.
- Servicios internos accesibles mediante red Docker.
- Editor Node-RED y Evolution API accesibles mediante túneles SSH.

La seguridad también depende de la configuración del servidor,
la protección de las credenciales y las actualizaciones periódicas.

## Mantenimiento

Consultar el estado de los servicios:

```bash
docker compose ps
```

Consultar registros de Node-RED:

```bash
docker compose logs --tail=100 nodered
```

Reiniciar Node-RED:

```bash
docker compose restart nodered
```

Detener los servicios conservando los volúmenes:

```bash
docker compose down
```

No ejecutar `docker compose down -v` sobre una instalación con
información importante, ya que elimina los volúmenes asociados.

## Documentación complementaria

- [Arquitectura](docs/arquitectura.md)
- [Base de datos](docs/base-de-datos.md)
- [Configuración de WhatsApp](docs/whatsapp.md)
- [Mantenimiento](docs/mantenimiento.md)
- [Seguridad](SECURITY.md)

## Alcance y limitaciones

Este proyecto constituye un producto mínimo viable (MVP).

No incluye:

- Facturación electrónica.
- Procesamiento de pagos.
- Gestión de inventario.
- Administración de múltiples emprendimientos.
- Integración oficial con WhatsApp Business Cloud API.
- Garantías de disponibilidad empresarial.

La integración mediante Evolution API y Baileys depende de
tecnologías no oficiales de conexión con WhatsApp, por lo que
puede verse afectada por cambios o restricciones de la plataforma.

## Estado del proyecto

MVP funcional desarrollado y utilizado en un entorno de producción.

La instalación desde una copia limpia del proyecto fue
validada satisfactoriamente el 1 de diciembre de 2026,
en un entorno Docker independiente de producción.

### Pruebas realizadas

- Generación automatizada de credenciales.
- Construcción de la imagen personalizada de Node-RED.
- Inicialización automática de PostgreSQL.
- Instalación de dependencias.
- Comparación del esquema de datos con producción.
- Creación de usuarios y autenticación.
- Registro de pedidos mediante mensajes simulados.
- Prevención de mensajes duplicados.
- Consulta y modificación de pedidos.
- Control de modificaciones simultáneas.
- Confirmación de entregas e historial.
- Actualización de estadísticas.
- Protección de rutas y sesiones.
- Aislamiento de los servicios internos.

Las pruebas de la instalación independiente utilizaron mensajes
simulados de WhatsApp y certificados TLS locales.

Para utilizar el sistema con mensajes reales, cada instalación
debe configurar su dominio y vincular su propia cuenta de
WhatsApp siguiendo la documentación correspondiente.

Estas comprobaciones funcionales no constituyen una auditoría
profesional de seguridad ni pruebas de carga.

## Autor

Yonathan Acuña.

Proyecto académico de integración de tecnologías IoT,
automatización y desarrollo de software.

## Licencia

El código propio del proyecto se distribuye bajo la licencia MIT.

Consultar el archivo [LICENSE](LICENSE).

Las dependencias y componentes de terceros conservan sus
respectivas licencias.

Consultar también [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
