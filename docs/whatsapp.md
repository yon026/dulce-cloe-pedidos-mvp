# Integración con WhatsApp

## Tecnología

Evolution API 2.3.7 mediante WhatsApp Baileys.

La integración no utiliza la API oficial de WhatsApp Business.

## Requisitos

- Evolution API en ejecución.
- Node-RED en ejecución.
- Cuenta de WhatsApp para vincular.
- Número autorizado para utilizar el sistema.
- Clave API definida en el archivo .env.

Se recomienda utilizar una cuenta independiente para el bot.

## Acceso administrativo

Desde el equipo local:

    ssh -N -L 8080:127.0.0.1:8080 usuario@servidor

Si el servidor utiliza un puerto SSH diferente, agregar la
opción -p seguida del puerto correspondiente.

Abrir en el navegador:

    http://localhost:8080/manager

Autenticarse mediante EVOLUTION_API_KEY.

## Crear una instancia

1. Acceder al administrador de Evolution API.
2. Crear una instancia.
3. Utilizar el nombre definido en WHATSAPP_INSTANCE.
4. Seleccionar WhatsApp Baileys.
5. Generar el código QR.
6. Vincular la cuenta desde WhatsApp.

## Configurar el webhook

Dirección interna:

    http://nodered:1880/webhook/whatsapp

Evento requerido:

    MESSAGES_UPSERT

Habilitar el webhook de la instancia y desactivar la opción
de webhook por evento, para utilizar la ruta exacta indicada.

## Número autorizado

La variable WHATSAPP_AUTHORIZED_NUMBER debe contener el número
internacional autorizado, sin espacios ni el símbolo +.

El bot ignora los mensajes de remitentes no autorizados.

## Conversación guiada

El usuario autorizado puede:

- Registrar pedidos.
- Consultar pedidos pendientes.
- Modificar productos de pedidos pendientes.
- Registrar señas.
- Confirmar operaciones.

El comando MENU reinicia la conversación.

## Pruebas

1. Enviar un mensaje desde el número autorizado.
2. Comprobar la recepción del menú.
3. Registrar un pedido de prueba.
4. Consultarlo desde el panel web.
5. Modificar sus productos.
6. Confirmar su entrega desde el panel.
7. Verificar su aparición en el historial.

## Problemas frecuentes

### El bot no responde

Comprobar:

- Estado de conexión de la instancia.
- Número autorizado.
- Nombre de la instancia.
- Configuración del webhook.
- Evento MESSAGES_UPSERT.
- Registros de Node-RED.

### El código QR no funciona

Comprobar el estado de la cuenta y generar un nuevo código.

### La instancia pierde la conexión

Revisar el estado de los dispositivos vinculados desde WhatsApp.

## Advertencia

No compartir códigos QR, claves API ni archivos de sesión.

Los cambios en WhatsApp pueden afectar el funcionamiento de
integraciones no oficiales.
