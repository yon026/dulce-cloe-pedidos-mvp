"use strict";

window.Historial = (() => {

    const obtener = id =>
        document.getElementById(id);

    const estado = {

        activo: false,

        visible: false,

        solicitud: 0
    };

    const moneda = new Intl.NumberFormat("es-AR", {

        style: "currency",

        currency: "ARS",

        minimumFractionDigits: 0,

        maximumFractionDigits: 2
    });

    const fechaHora = new Intl.DateTimeFormat("es-AR", {

        timeZone: "America/Argentina/Buenos_Aires",

        dateStyle: "short",

        timeStyle: "short"
    });

    // =====================================
    // UTILIDADES
    // =====================================

    function crear(etiqueta, clase = "", texto = "") {

        const elemento =
            document.createElement(etiqueta);

        elemento.className = clase;

        elemento.textContent = texto;

        return elemento;
    }

    function dinero(valor) {

        return moneda.format(Number(valor));
    }

    function formatearFecha(fecha) {

        if (!fecha) return "Sin fecha";

        const [anio, mes, dia] =
            fecha.slice(0, 10).split("-");

        return `${dia}/${mes}/${anio}`;
    }

    function formatearEntrega(fecha) {

        if (!fecha) return "Sin fecha";

        const valor = new Date(fecha);

        if (Number.isNaN(valor.getTime())) {

            return "Fecha no disponible";
        }

        return fechaHora.format(valor);
    }

    function mostrarError(mensaje = "") {

        const elemento = obtener("historial-error");

        elemento.textContent = mensaje;

        elemento.hidden = !mensaje;
    }

    // =====================================
    // NAVEGACIÓN
    // =====================================

    function marcarNavegacion(historial) {

        const pendientes =
            obtener("nav-pendientes");

        const botonHistorial =
            obtener("nav-historial");

        pendientes.classList.toggle(
            "activo",
            !historial
        );

        botonHistorial.classList.toggle(
            "activo",
            historial
        );

        pendientes.setAttribute(
            "aria-pressed",
            String(!historial)
        );

        botonHistorial.setAttribute(
            "aria-pressed",
            String(historial)
        );

        obtener("seccion-pendientes").hidden =
            historial;

        obtener("seccion-historial").hidden =
            !historial;
    }

    function mostrarPendientes() {

        estado.visible = false;

        estado.solicitud++;

        obtener("historial-cargando").hidden =
            true;

        marcarNavegacion(false);
    }

    async function mostrarHistorial() {

        if (!estado.activo) return;

        estado.visible = true;

        marcarNavegacion(true);

        await cargar();
    }

    // =====================================
    // TARJETAS
    // =====================================

    function crearImporte(etiqueta, valor) {

        const elemento = crear(
            "div",
            "pedido-importe"
        );

        elemento.append(

            crear("span", "", etiqueta),

            crear("strong", "", dinero(valor))
        );

        return elemento;
    }

    function crearTarjeta(pedido) {

        const tarjeta = crear(
            "article",
            "pedido-card historial-card"
        );

        const encabezado = crear(
            "div",
            "pedido-encabezado"
        );

        const informacion = crear("div");

        informacion.append(

            crear(
                "h3",
                "",
                `#${pedido.id} — ${pedido.cliente}`
            ),

            crear(
                "p",
                "pedido-fecha",
                "Fecha prevista: " +
                formatearFecha(pedido.fecha_entrega)
            ),

            crear(
                "p",
                "historial-fecha",
                "Entregado: " +
                formatearEntrega(pedido.fecha_entregado)
            )
        );

        encabezado.append(

            informacion,

            crear(
                "span",
                "estado-pedido estado-entregado",
                "Entregado"
            )
        );

        const importes = crear(
            "div",
            "pedido-importes"
        );

        importes.append(

            crearImporte("Total", pedido.total),

            crearImporte("Seña", pedido.sena),

            crearImporte("Saldo registrado", pedido.saldo)
        );

        const boton = crear(
            "button",
            "boton boton-secundario",
            "Ver detalle"
        );

        boton.type = "button";

        boton.addEventListener(
            "click",
            () => Pedidos.abrir(pedido.id)
        );

        tarjeta.append(
            encabezado,
            importes,
            boton
        );

        return tarjeta;
    }

    // =====================================
    // RENDERIZADO
    // =====================================

    function renderizar(pedidos) {

        const lista = obtener("lista-historial");

        lista.replaceChildren();

        const cantidad = pedidos.length;

        obtener("cantidad-historial").textContent =
            `${cantidad} ${cantidad === 1
                ? "pedido"
                : "pedidos"}`;

        obtener("historial-vacio").hidden =
            cantidad !== 0;

        const fragmento =
            document.createDocumentFragment();

        pedidos.forEach(pedido => {

            fragmento.append(
                crearTarjeta(pedido)
            );
        });

        lista.append(fragmento);
    }

    // =====================================
    // CONSULTA DE HISTORIAL
    // =====================================

    async function cargar() {

        if (!estado.activo || !estado.visible) {
            return;
        }

        const solicitud = ++estado.solicitud;

        mostrarError();

        obtener("historial-cargando").hidden =
            false;

        obtener("historial-vacio").hidden =
            true;

        obtener("lista-historial").replaceChildren();

        obtener("cantidad-historial").textContent =
            "—";

        try {

            const datos = await API.historial();

            if (
                !estado.activo ||
                !estado.visible ||
                solicitud !== estado.solicitud
            ) {
                return;
            }

            renderizar(datos.pedidos);

        } catch (error) {

            if (
                !estado.activo ||
                !estado.visible ||
                solicitud !== estado.solicitud
            ) {
                return;
            }

            if (error.status === 401) {

                Auth.abrirLogin(
                    "Tu sesión finalizó. Volvé a ingresar."
                );

                return;
            }

            mostrarError(error.message);

        } finally {

            if (solicitud === estado.solicitud) {

                obtener("historial-cargando").hidden =
                    true;
            }
        }
    }

    // =====================================
    // CICLO DE SESIÓN
    // =====================================

    function iniciar() {

        estado.activo = true;

        mostrarPendientes();
    }

    function limpiar() {

        estado.activo = false;

        estado.visible = false;

        estado.solicitud++;

        obtener("lista-historial").replaceChildren();

        obtener("cantidad-historial").textContent =
            "0 pedidos";

        obtener("historial-cargando").hidden =
            true;

        obtener("historial-vacio").hidden =
            true;

        mostrarError();

        marcarNavegacion(false);
    }

    function inicializar() {

        obtener("nav-pendientes").addEventListener(
            "click",
            mostrarPendientes
        );

        obtener("nav-historial").addEventListener(
            "click",
            mostrarHistorial
        );

        window.addEventListener(
            "sesion:iniciada",
            iniciar
        );

        window.addEventListener(
            "sesion:cerrada",
            limpiar
        );
    }

    return {

        inicializar,

        actualizar: cargar
    };

})();
