# Política de seguridad

## Alcance

Este proyecto es un MVP académico y no cuenta con auditorías
profesionales de seguridad.

## Medidas implementadas

- HTTPS mediante Caddy.
- Contraseñas protegidas mediante bcrypt.
- Tokens de sesión almacenados mediante SHA-256.
- Cookies HttpOnly, Secure y SameSite Strict.
- Control de intentos de autenticación.
- Validación del origen de solicitudes de escritura.
- Restricción del número autorizado de WhatsApp.
- Bases de datos con usuarios independientes.
- PostgreSQL y Redis sin puertos publicados.
- Node-RED y Evolution API vinculados a localhost.

## Responsabilidades del administrador

- Mantener actualizado el sistema operativo.
- Configurar correctamente el firewall.
- Utilizar contraseñas robustas.
- Proteger el archivo .env.
- Realizar copias de seguridad periódicas.
- Utilizar túneles SSH para los servicios administrativos.
- Revisar las actualizaciones de las dependencias.

## Información que no debe publicarse

- Archivos .env.
- Contraseñas y claves API.
- Credenciales de Node-RED.
- Sesiones de WhatsApp.
- Copias de seguridad de producción.
- Información personal de clientes.
- Tokens de autenticación.

## Comunicación de vulnerabilidades

Si se identifica una vulnerabilidad, contactar al mantenedor
del repositorio de forma privada.

No publicar credenciales, datos personales ni detalles sensibles
en incidencias públicas.

## Limitaciones

Evolution API utiliza una integración no oficial con WhatsApp.

El administrador debe considerar los riesgos asociados a cambios
en la plataforma y posibles restricciones de las cuentas.
