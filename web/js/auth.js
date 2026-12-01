"use strict";

window.Auth = (() => {

    const obtener = id =>
        document.getElementById(id);

    function mostrarPantalla(nombre) {

        ["carga", "login", "app"].forEach(
            pantalla => {

                obtener(
                    `pantalla-${pantalla}`
                ).hidden = pantalla !== nombre;
            }
        );
    }

    function mostrarError(mensaje = "") {

        const elemento = obtener("login-error");

        elemento.textContent = mensaje;
        elemento.hidden = !mensaje;
    }

    function mostrarAppError(mensaje = "") {

        const elemento = obtener("app-error");

        elemento.textContent = mensaje;
        elemento.hidden = !mensaje;
    }

    function abrirAplicacion(usuario) {

        obtener("usuario-activo").textContent =
            usuario;

        mostrarError();
        mostrarAppError();

        mostrarPantalla("app");

        window.dispatchEvent(
            new CustomEvent("sesion:iniciada", {
                detail: { usuario }
            })
        );
    }

    function abrirLogin(mensaje = "") {

        obtener("form-login").reset();

        obtener("password").type = "password";

        obtener("mostrar-password").textContent =
            "Ver";

        obtener("mostrar-password").setAttribute(
            "aria-label",
            "Mostrar contraseña"
        );

        obtener("usuario-activo").textContent = "";

        mostrarPantalla("login");

        mostrarError(mensaje);

        window.dispatchEvent(
            new Event("sesion:cerrada")
        );
    }

    async function verificarSesion() {

        mostrarPantalla("carga");

        try {

            const datos = await API.sesion();

            abrirAplicacion(datos.usuario);

        } catch (error) {

            if (error.status === 401) {

                abrirLogin();

            } else {

                abrirLogin(error.message);
            }
        }
    }

    async function iniciarSesion(evento) {

        evento.preventDefault();

        const usuario =
            obtener("usuario").value.trim();

        const password =
            obtener("password").value;

        const boton = obtener("boton-login");

        if (!usuario || !password) {

            mostrarError(
                "Completá todos los campos"
            );

            return;
        }

        mostrarError();

        boton.disabled = true;
        boton.textContent = "Ingresando...";

        try {

            const datos = await API.login(
                usuario,
                password
            );

            obtener("form-login").reset();

            abrirAplicacion(datos.usuario);

        } catch (error) {

            if (error.status === 429) {

                mostrarError(
                    "Demasiados intentos. " +
                    "Esperá unos minutos."
                );

            } else {

                mostrarError(error.message);
            }

        } finally {

            boton.disabled = false;
            boton.textContent = "Ingresar";
        }
    }

    async function cerrarSesion() {

        const boton = obtener("boton-logout");

        boton.disabled = true;
        boton.textContent = "Cerrando...";

        mostrarAppError();

        try {

            await API.logout();

            abrirLogin();

        } catch (error) {

            if (error.status === 401) {

                abrirLogin();

            } else {

                mostrarAppError(error.message);
            }

        } finally {

            boton.disabled = false;
            boton.textContent = "Cerrar sesión";
        }
    }

    function alternarPassword() {

        const campo = obtener("password");
        const boton = obtener("mostrar-password");

        const visible = campo.type === "text";

        campo.type = visible
            ? "password"
            : "text";

        boton.textContent = visible
            ? "Ver"
            : "Ocultar";

        boton.setAttribute(
            "aria-label",
            visible
                ? "Mostrar contraseña"
                : "Ocultar contraseña"
        );
    }

    function inicializar() {

        obtener("form-login").addEventListener(
            "submit",
            iniciarSesion
        );

        obtener("boton-logout").addEventListener(
            "click",
            cerrarSesion
        );

        obtener("mostrar-password").addEventListener(
            "click",
            alternarPassword
        );

        verificarSesion();
    }

    return {
        inicializar,
        abrirLogin,
        verificarSesion
    };

})();
