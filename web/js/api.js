"use strict";

window.API = (() => {

    async function solicitar(
        ruta,
        opciones = {}
    ) {

        const configuracion = {
            method: opciones.method || "GET",

            credentials: "same-origin",

            cache: "no-store",

            headers: {
                "Accept": "application/json"
            }
        };

        if (opciones.body !== undefined) {

            configuracion.headers[
                "Content-Type"
            ] = "application/json";

            configuracion.body =
                JSON.stringify(opciones.body);
        }

        let respuesta;

        try {

            respuesta = await fetch(
                `/api${ruta}`,
                configuracion
            );

        } catch (error) {

            throw new Error(
                "No se pudo conectar con el servidor"
            );
        }

        let datos;

        try {

            datos = await respuesta.json();

        } catch {

            datos = {
                ok: false,
                mensaje: "Respuesta inválida del servidor"
            };
        }

        if (!respuesta.ok || datos.ok === false) {

            const error = new Error(
                datos.mensaje ||
                "No se pudo completar la operación"
            );

            error.status = respuesta.status;

            throw error;
        }

        return datos;
    }

    return {

        login(usuario, password) {

            return solicitar("/auth/login", {
                method: "POST",
                body: {
                    usuario,
                    password
                }
            });
        },

        sesion() {

            return solicitar("/auth/session");
        },

        logout() {

            return solicitar("/auth/logout", {
                method: "POST"
            });
        },

        catalogo() {

            return solicitar("/catalogo");
        },

        pedidos(fecha = "") {

            const filtro = fecha
                ? `?fecha=${encodeURIComponent(fecha)}`
                : "";

            return solicitar(`/pedidos${filtro}`);
        },

        detalle(id) {

            return solicitar(
                `/pedidos/${encodeURIComponent(id)}`
            );
        },

        modificar(id, datos) {

            return solicitar(
                `/pedidos/${encodeURIComponent(id)}`,
                {
                    method: "PUT",
                    body: datos
                }
            );
        },

        entregar(id, fechaActualizacion) {

            return solicitar(
                `/pedidos/${encodeURIComponent(id)}/entregar`,
                {
                    method: "POST",
                    body: {
                        fecha_actualizacion:
                            fechaActualizacion
                    }
                }
            );
        },

        historial() {

            return solicitar("/historial");
        },

        estadisticas() {

            return solicitar("/estadisticas");
        }
    };

})();
