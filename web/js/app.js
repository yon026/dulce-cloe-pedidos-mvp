"use strict";

window.App = (() => {

    const obtener = id =>
        document.getElementById(id);

    const estado = {
        activo: false,
        hoy: "",
        filtro: "",
        pedidos: [],
        solicitud: 0,
        generacion: 0
    };

    const moneda = new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });

    // =====================================
    // UTILIDADES
    // =====================================

    function formatearMoneda(valor) {

        return moneda.format(Number(valor));
    }

    function formatearFecha(fecha) {

        if (!fecha) return "Sin fecha";

        const partes = fecha.slice(0, 10).split("-");

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    function sumarDias(fecha, cantidad) {

        const dia = new Date(
            fecha + "T00:00:00Z"
        );

        dia.setUTCDate(
            dia.getUTCDate() + cantidad
        );

        return dia.toISOString().slice(0, 10);
    }

    function crearElemento(
        etiqueta,
        clase = "",
        texto = ""
    ) {

        const elemento =
            document.createElement(etiqueta);

        if (clase) {
            elemento.className = clase;
        }

        if (texto !== "") {
            elemento.textContent = texto;
        }

        return elemento;
    }

    function mostrarError(mensaje = "") {

        const elemento = obtener("app-error");

        elemento.textContent = mensaje;
        elemento.hidden = !mensaje;
    }

    function manejarError(error) {

        if (!estado.activo) return;

        if (error.status === 401) {

            Auth.abrirLogin(
                "Tu sesión finalizó. Volvé a ingresar."
            );

            return;
        }

        mostrarError(error.message);
    }

    // =====================================
    // ESTADÍSTICAS
    // =====================================

    async function cargarEstadisticas() {

        const generacion = estado.generacion;

        const datos = await API.estadisticas();

        if (
            !estado.activo ||
            generacion !== estado.generacion
        ) {
            return;
        }

        estado.hoy = datos.fecha_actual;

        const resumen = datos.resumen;

        obtener("kpi-pendientes").textContent =
            resumen.pendientes;

        obtener("kpi-hoy").textContent =
            resumen.entregas_hoy;

        obtener("kpi-atrasados").textContent =
            resumen.atrasados;

        obtener("kpi-saldo").textContent =
            formatearMoneda(resumen.saldo_pendiente);

        obtener("kpi-entregados").textContent =
            resumen.entregados_hoy;
Dashboard.renderizar(datos.grafico);
    }

    // =====================================
    // TARJETAS DE PEDIDOS
    // =====================================

    function obtenerEstadoPedido(pedido) {

        if (pedido.estado === "entregado") {

            return {
                texto: "Entregado",
                clase: "estado-entregado"
            };
        }

        if (pedido.fecha_entrega < estado.hoy) {

            return {
                texto: "Atrasado",
                clase: "estado-atrasado"
            };
        }

        if (pedido.fecha_entrega === estado.hoy) {

            return {
                texto: "Hoy",
                clase: "estado-hoy"
            };
        }

        return {
            texto: "Pendiente",
            clase: "estado-pendiente"
        };
    }

    function crearImporte(etiqueta, valor) {

        const contenedor = crearElemento(
            "div",
            "pedido-importe"
        );

        contenedor.append(
            crearElemento(
                "span",
                "",
                etiqueta
            ),

            crearElemento(
                "strong",
                "",
                formatearMoneda(valor)
            )
        );

        return contenedor;
    }

    function crearTarjeta(pedido) {

        const tarjeta = crearElemento(
            "article",
            "pedido-card"
        );

        const encabezado = crearElemento(
            "div",
            "pedido-encabezado"
        );

        const informacion = crearElemento("div");

        informacion.append(

            crearElemento(
                "h3",
                "",
                `#${pedido.id} — ${pedido.cliente}`
            ),

            crearElemento(
                "p",
                "pedido-fecha",
                "Entrega: " +
                formatearFecha(pedido.fecha_entrega)
            )
        );

        const situacion =
            obtenerEstadoPedido(pedido);

        const etiqueta = crearElemento(
            "span",
            `estado-pedido ${situacion.clase}`,
            situacion.texto
        );

        encabezado.append(
            informacion,
            etiqueta
        );

        const importes = crearElemento(
            "div",
            "pedido-importes"
        );

        importes.append(
            crearImporte("Total", pedido.total),
            crearImporte("Seña", pedido.sena),
            crearImporte("Saldo", pedido.saldo)
        );

        const boton = crearElemento(
            "button",
            "boton boton-secundario",
            "Ver pedido"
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

    function renderizarPedidos() {

        const lista = obtener("lista-pedidos");

        lista.replaceChildren();

        const cantidad = estado.pedidos.length;

        obtener("cantidad-pedidos").textContent =
            `${cantidad} ${cantidad === 1
                ? "pedido"
                : "pedidos"}`;

        obtener("pedidos-vacio").hidden =
            cantidad !== 0;

        const fragmento =
            document.createDocumentFragment();

        estado.pedidos.forEach(pedido => {

            fragmento.append(
                crearTarjeta(pedido)
            );
        });

        lista.append(fragmento);
    }

    // =====================================
    // CONSULTA DE PEDIDOS
    // =====================================

    async function cargarPedidos() {

        if (!estado.activo) return;

        const solicitud = ++estado.solicitud;

        obtener("pedidos-cargando").hidden = false;

        obtener("pedidos-vacio").hidden = true;

        obtener("lista-pedidos").replaceChildren();

        obtener("cantidad-pedidos").textContent = "—";

        try {

            const datos = await API.pedidos(
                estado.filtro
            );

            if (
                !estado.activo ||
                solicitud !== estado.solicitud
            ) {
                return;
            }

            estado.pedidos = datos.pedidos;

            renderizarPedidos();

        } catch (error) {

            if (
                estado.activo &&
                solicitud === estado.solicitud
            ) {

                estado.pedidos = [];

                manejarError(error);
            }

        } finally {

            if (
                solicitud === estado.solicitud
            ) {

                obtener("pedidos-cargando").hidden =
                    true;
            }
        }
    }

    // =====================================
    // FILTROS
    // =====================================

    function marcarFiltro(nombre) {

        document.querySelectorAll(
            "[data-filtro]"
        ).forEach(boton => {

            const activo =
                boton.dataset.filtro === nombre;

            boton.classList.toggle(
                "activo",
                activo
            );

            boton.setAttribute(
                "aria-pressed",
                String(activo)
            );
        });
    }

    async function aplicarFiltro(nombre) {

        if (!estado.activo) return;

        mostrarError();

        if (nombre === "todos") {

            estado.filtro = "";

        } else if (nombre === "hoy") {

            if (!estado.hoy) return;

            estado.filtro = estado.hoy;

        } else if (nombre === "manana") {

            if (!estado.hoy) return;

            estado.filtro = sumarDias(
                estado.hoy,
                1
            );
        }

        obtener("fecha-filtro").value =
            estado.filtro;

        marcarFiltro(nombre);

        await cargarPedidos();
    }

    async function aplicarFechaManual() {

        if (!estado.activo) return;

        mostrarError();

        estado.filtro =
            obtener("fecha-filtro").value;

        if (!estado.filtro) {

            marcarFiltro("todos");

        } else if (
            estado.filtro === estado.hoy
        ) {

            marcarFiltro("hoy");

        } else if (
            estado.hoy &&
            estado.filtro === sumarDias(estado.hoy, 1)
        ) {

            marcarFiltro("manana");

        } else {

            marcarFiltro("");
        }

        await cargarPedidos();
    }

    // =====================================
    // ACTUALIZACIÓN DEL DASHBOARD
    // =====================================

    async function actualizar() {

        if (!estado.activo) return;

        const generacion = estado.generacion;

        const boton = obtener("boton-actualizar");

        boton.disabled = true;
        boton.textContent = "Actualizando...";

        mostrarError();

        try {

            await cargarEstadisticas();

            if (
                !estado.activo ||
                generacion !== estado.generacion
            ) {
                return;
            }

            const filtroActivo = document.querySelector(
                "[data-filtro].activo"
            )?.dataset.filtro;

            if (filtroActivo === "hoy") {

                estado.filtro = estado.hoy;

            } else if (filtroActivo === "manana") {

                estado.filtro = sumarDias(
                    estado.hoy,
                    1
                );
            }

            obtener("fecha-filtro").value =
    estado.filtro;

await Promise.all([

    cargarPedidos(),

    Historial.actualizar()
]);
        } catch (error) {

            if (
                generacion === estado.generacion
            ) {

                manejarError(error);
            }

        } finally {

            if (
                generacion === estado.generacion
            ) {

                boton.disabled = false;
                boton.textContent = "↻ Actualizar";
            }
        }
    }

    // =====================================
    // CICLO DE SESIÓN
    // =====================================

    function iniciar() {

        estado.generacion++;
        estado.activo = true;
        estado.filtro = "";
        estado.hoy = "";

        obtener("fecha-filtro").value = "";

        marcarFiltro("todos");

        actualizar();
    }

    function limpiar() {
 Dashboard.limpiar();
        estado.generacion++;
        estado.solicitud++;

        estado.activo = false;
        estado.pedidos = [];
        estado.filtro = "";
        estado.hoy = "";

        obtener("lista-pedidos").replaceChildren();

        obtener("pedidos-vacio").hidden = true;

        obtener("pedidos-cargando").hidden = true;

        obtener("cantidad-pedidos").textContent =
            "0 pedidos";

        obtener("fecha-filtro").value = "";

        obtener("boton-actualizar").disabled = false;

        obtener("boton-actualizar").textContent =
            "↻ Actualizar";

        [
            "kpi-pendientes",
            "kpi-hoy",
            "kpi-atrasados",
            "kpi-saldo",
            "kpi-entregados"
        ].forEach(id => {

            obtener(id).textContent = "—";
        });

        mostrarError();
    }

    function inicializar() {

        window.addEventListener(
            "sesion:iniciada",
            iniciar
        );

        window.addEventListener(
            "sesion:cerrada",
            limpiar
        );

        obtener("boton-actualizar").addEventListener(
            "click",
            actualizar
        );

        obtener("fecha-filtro").addEventListener(
            "change",
            aplicarFechaManual
        );

        document.querySelectorAll(
            "[data-filtro]"
        ).forEach(boton => {

            boton.addEventListener(
                "click",
                () => aplicarFiltro(
                    boton.dataset.filtro
                )
            );
        });
    }

    return {
        inicializar,
        actualizar
    };

})();

document.addEventListener(
    "DOMContentLoaded",
    () => {

        App.inicializar();

        Pedidos.inicializar();

        Historial.inicializar();

        Auth.inicializar();
    }
);
