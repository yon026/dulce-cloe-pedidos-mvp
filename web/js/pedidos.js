"use strict";

window.Pedidos = (() => {

    const obtener = id =>
        document.getElementById(id);

    const estado = {
        pedido: null,
        catalogo: [],
        ocupado: false,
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

    function centavos(valor) {

        return Math.round(Number(valor) * 100);
    }

    function fecha(valor) {

        if (!valor) return "Sin fecha";

        const [anio, mes, dia] =
            valor.slice(0, 10).split("-");

        return `${dia}/${mes}/${anio}`;
    }

    function boton(texto, clase, accion) {

        const elemento = crear(
            "button",
            `boton ${clase}`,
            texto
        );

        elemento.type = "button";

        elemento.addEventListener(
            "click",
            accion
        );

        return elemento;
    }

    function contenido() {

        return obtener("modal-contenido");
    }

    function mostrarError(mensaje = "") {

        const elemento = obtener("modal-error");

        elemento.textContent = mensaje;
        elemento.hidden = !mensaje;
    }

    function vigente(generacion) {

        return generacion === estado.generacion;
    }

    function bloquear(valor) {

        estado.ocupado = valor;

        obtener("modal-cerrar").disabled = valor;

        contenido().querySelectorAll(
            "button, input, select"
        ).forEach(elemento => {

            elemento.disabled = valor;
        });
    }

    function limpiar() {

        estado.generacion++;
        estado.pedido = null;
        estado.catalogo = [];
        estado.ocupado = false;

        const modal = obtener("modal-pedido");

        if (modal.open) {
            modal.close();
        }

        contenido().replaceChildren();

        obtener("modal-cerrar").disabled = false;

        mostrarError();
    }

    function cerrar() {

        if (estado.ocupado) return;

        limpiar();
    }

    function manejarError(error) {

        if (error.status === 401) {

            limpiar();

            Auth.abrirLogin(
                "Tu sesión finalizó. Volvé a ingresar."
            );

            return;
        }

        mostrarError(error.message);
    }

    // =====================================
    // COMPONENTES VISUALES
    // =====================================

    function dato(etiqueta, valor) {

        const elemento = crear(
            "div",
            "detalle-dato"
        );

        elemento.append(
            crear("span", "", etiqueta),
            crear("strong", "", String(valor))
        );

        return elemento;
    }

    function datosPedido(pedido) {

        const elemento = crear(
            "div",
            "detalle-datos"
        );

        elemento.append(
            dato("Cliente", pedido.cliente),
            dato("Entrega", fecha(pedido.fecha_entrega)),
            dato("Número de pedido", `#${pedido.id}`),
            dato(
                "Estado",
                pedido.estado === "entregado"
                    ? "Entregado"
                    : "Pendiente"
            )
        );

        return elemento;
    }

    function filaImporte(etiqueta, valor, clase = "") {

        const fila = crear(
            "div",
            `resumen-fila ${clase}`
        );

        fila.append(
            crear("span", "", etiqueta),
            crear("strong", "", dinero(valor))
        );

        return fila;
    }

    function resumen(total, sena, saldo) {

        const elemento = crear(
            "div",
            "resumen-importes"
        );

        elemento.append(
            filaImporte("Total", total),
            filaImporte("Seña", sena),
            filaImporte(
                "Saldo",
                saldo,
                "resumen-saldo"
            )
        );

        return elemento;
    }

    function mostrarCarga(texto) {

        const elemento = crear(
            "div",
            "estado-listado"
        );

        elemento.append(
            crear("div", "spinner"),
            crear("p", "", texto)
        );

        contenido().replaceChildren(elemento);
    }

    // =====================================
    // CONSULTAR DETALLE
    // =====================================

    async function abrir(id) {

        if (estado.ocupado) return;

        limpiar();

        const generacion = estado.generacion;

        const modal = obtener("modal-pedido");

        obtener("modal-titulo").textContent =
            `Pedido #${id}`;

        mostrarCarga("Cargando pedido...");

        modal.showModal();

        try {

            const datos = await API.detalle(id);

            if (!vigente(generacion)) return;

            estado.pedido = datos.pedido;

            renderizarDetalle();

        } catch (error) {

            if (!vigente(generacion)) return;

            contenido().replaceChildren();

            manejarError(error);
        }
    }

    function renderizarDetalle() {

        const pedido = estado.pedido;

        if (!pedido) return;

        mostrarError();

        obtener("modal-titulo").textContent =
            `Pedido #${pedido.id}`;

        const productos = crear(
            "section",
            "detalle-productos"
        );

        productos.append(
            crear("h3", "", "Productos")
        );

        pedido.productos.forEach(producto => {

            const fila = crear(
                "div",
                "detalle-producto"
            );

            const informacion = crear("div");

            informacion.append(
                crear(
                    "strong",
                    "",
                    producto.producto
                ),
                crear(
                    "p",
                    "",
                    `${producto.cantidad} × ` +
                    producto.presentacion
                )
            );

            fila.append(
                informacion,
                crear(
                    "strong",
                    "",
                    dinero(producto.subtotal)
                )
            );

            productos.append(fila);
        });

        const acciones = crear(
            "div",
            "modal-acciones"
        );

        if (pedido.estado === "pendiente") {

            acciones.append(

                boton(
                    "Editar pedido",
                    "boton-secundario",
                    abrirEditor
                ),

                boton(
                    "Marcar como entregado",
                    "boton-entregar",
                    confirmarEntrega
                )
            );
        }

        acciones.append(
            boton(
                "Cerrar",
                "boton-secundario",
                cerrar
            )
        );

        contenido().replaceChildren(

            datosPedido(pedido),

            productos,

            resumen(
                pedido.total,
                pedido.sena,
                pedido.saldo
            ),

            acciones
        );
    }

    // =====================================
    // CATÁLOGO
    // =====================================

    async function abrirEditor() {

        if (estado.ocupado) return;

        const generacion = estado.generacion;

        mostrarError();
        bloquear(true);

        try {

            const datos = await API.catalogo();

            if (!vigente(generacion)) return;

            estado.catalogo =
                datos.productos.flatMap(producto =>

                    producto.presentaciones.map(
                        presentacion => ({

                            id: Number(presentacion.id),

                            nombre:
                                producto.nombre +
                                " — " +
                                presentacion.nombre,

                            precio:
                                Number(presentacion.precio)
                        })
                    )
                );

            renderizarEditor();

        } catch (error) {

            if (!vigente(generacion)) return;

            manejarError(error);

        } finally {

            if (vigente(generacion)) {
                bloquear(false);
            }
        }
    }

    function buscarPresentacion(id) {

        return estado.catalogo.find(
            producto => producto.id === Number(id)
        );
    }

    // =====================================
    // FILAS DEL EDITOR
    // =====================================

    function agregarFila(producto = {}) {

        const lista = obtener("editor-productos");

        if (lista.children.length >= 100) {

            mostrarError(
                "Se permiten hasta 100 líneas."
            );

            return;
        }

        const fila = crear(
            "div",
            "editor-fila"
        );

        const campoProducto = crear("div");

        const etiquetaProducto = crear(
            "label",
            "",
            "Producto y presentación"
        );

        const selector = crear(
            "select",
            "editor-presentacion"
        );

        selector.setAttribute(
            "aria-label",
            "Producto y presentación"
        );

        selector.append(
            new Option("Seleccionar...", "")
        );

        estado.catalogo.forEach(item => {

            selector.append(

                new Option(
                    `${item.nombre} (${dinero(item.precio)})`,
                    String(item.id)
                )
            );
        });

        if (producto.presentacion_id) {

            selector.value =
                String(producto.presentacion_id);
        }

        campoProducto.append(
            etiquetaProducto,
            selector
        );

        const campoCantidad = crear("div");

        const cantidad = crear(
            "input",
            "editor-cantidad"
        );

        cantidad.type = "number";
        cantidad.min = "1";
        cantidad.max = "100";
        cantidad.step = "1";
        cantidad.value = producto.cantidad || 1;

        cantidad.setAttribute(
            "aria-label",
            "Cantidad"
        );

        campoCantidad.append(
            crear("label", "", "Cantidad"),
            cantidad
        );

        const eliminar = crear(
            "button",
            "boton-eliminar",
            "×"
        );

        eliminar.type = "button";

        eliminar.setAttribute(
            "aria-label",
            "Eliminar producto"
        );

        eliminar.addEventListener("click", () => {

            fila.remove();

            recalcular();
        });

        const subtotal = crear(
            "div",
            "editor-subtotal"
        );

        selector.addEventListener(
            "change",
            recalcular
        );

        cantidad.addEventListener(
            "input",
            recalcular
        );

        fila.append(
            campoProducto,
            campoCantidad,
            eliminar,
            subtotal
        );

        lista.append(fila);

        recalcular();
    }

    // =====================================
    // EDITOR
    // =====================================

    function renderizarEditor() {

        const pedido = estado.pedido;

        obtener("modal-titulo").textContent =
            `Editar pedido #${pedido.id}`;

        mostrarError();

        const formulario = crear("form");

        const lista = crear(
            "div",
            "editor-productos"
        );

        lista.id = "editor-productos";

        const campoSena = crear(
            "div",
            "campo editor-sena"
        );

        const etiqueta = crear(
            "label",
            "",
            "Seña recibida ($)"
        );

        etiqueta.htmlFor = "editor-sena";

        const sena = crear("input");

        sena.id = "editor-sena";
        sena.type = "number";
        sena.min = "0";
        sena.step = "0.01";
        sena.required = true;
        sena.value = Number(pedido.sena);

        sena.addEventListener(
            "input",
            recalcular
        );

        campoSena.append(etiqueta, sena);

        const importes = crear("div");

        importes.id = "editor-resumen";

        const acciones = crear(
            "div",
            "modal-acciones"
        );

        const guardar = crear(
            "button",
            "boton boton-primario",
            "Guardar cambios"
        );

        guardar.type = "submit";

        acciones.append(

            guardar,

            boton(
                "Cancelar edición",
                "boton-secundario",
                renderizarDetalle
            )
        );

        formulario.append(

            crear(
                "p",
                "aviso-edicion",
                "Los importes se recalculan " +
                "utilizando los precios actuales del catálogo."
            ),

            lista,

            boton(
                "+ Agregar producto",
                "boton-secundario boton-agregar",
                () => agregarFila()
            ),

            campoSena,

            importes,

            acciones
        );

        formulario.addEventListener(
            "submit",
            guardarCambios
        );

        contenido().replaceChildren(
            datosPedido(pedido),
            formulario
        );

        pedido.productos.forEach(producto => {

            agregarFila(producto);
        });

        recalcular();
    }

    // =====================================
    // CÁLCULOS
    // =====================================

    function recalcular() {

        let total = 0;

        document.querySelectorAll(
            "#editor-productos .editor-fila"
        ).forEach(fila => {

            const id = fila.querySelector(
                ".editor-presentacion"
            ).value;

            const cantidad = Number(
                fila.querySelector(
                    ".editor-cantidad"
                ).value
            );

            const producto =
                buscarPresentacion(id);

            const valida =
                Number.isInteger(cantidad) &&
                cantidad >= 1 &&
                cantidad <= 100;

            const subtotal =
                producto && valida

                    ? centavos(producto.precio) *
                        cantidad

                    : 0;

            total += subtotal;

            fila.querySelector(
                ".editor-subtotal"
            ).textContent =
                `Subtotal: ${dinero(subtotal / 100)}`;
        });

        const campo = obtener("editor-sena");

        const sena = centavos(campo.value);

        campo.max = String(total / 100);

        obtener("editor-resumen").replaceChildren(

            resumen(
                total / 100,
                sena / 100,
                (total - sena) / 100
            )
        );

        return total;
    }

    function obtenerProductosEditor() {

        const productos = [];

        const utilizados = new Set();

        const filas = document.querySelectorAll(
            "#editor-productos .editor-fila"
        );

        if (!filas.length) {

            throw new Error(
                "El pedido debe tener al menos un producto."
            );
        }

        filas.forEach(fila => {

            const id = Number(
                fila.querySelector(
                    ".editor-presentacion"
                ).value
            );

            const cantidad = Number(
                fila.querySelector(
                    ".editor-cantidad"
                ).value
            );

            if (!buscarPresentacion(id)) {

                throw new Error(
                    "Seleccioná una presentación válida."
                );
            }

            if (
                !Number.isInteger(cantidad) ||
                cantidad < 1 ||
                cantidad > 100
            ) {

                throw new Error(
                    "La cantidad debe estar entre 1 y 100."
                );
            }

            if (utilizados.has(id)) {

                throw new Error(
                    "No repitas presentaciones. " +
                    "Aumentá la cantidad en una sola fila."
                );
            }

            utilizados.add(id);

            productos.push({
                presentacion_id: id,
                cantidad
            });
        });

        return productos;
    }

    // =====================================
    // GUARDAR MODIFICACIONES
    // =====================================

    async function guardarCambios(evento) {

        evento.preventDefault();

        if (estado.ocupado) return;

        mostrarError();

        let datos;

        try {

            const productos =
                obtenerProductosEditor();

            const total = recalcular();

            const campoSena =
                obtener("editor-sena");

            const sena = Number(campoSena.value);

            if (
                !campoSena.value.trim() ||
                !Number.isFinite(sena) ||
                sena < 0 ||
                centavos(sena) > total ||
                Math.abs(
                    sena * 100 - centavos(sena)
                ) > 0.000001
            ) {

                throw new Error(
                    "La seña debe ser válida " +
                    "y no superar el total."
                );
            }

            datos = {

                fecha_actualizacion:
                    estado.pedido.fecha_actualizacion,

                sena: centavos(sena) / 100,

                productos
            };

        } catch (error) {

            mostrarError(error.message);

            return;
        }

        if (!window.confirm(
            "¿Confirmás los cambios del pedido?"
        )) {
            return;
        }

        const id = estado.pedido.id;

        const generacion = estado.generacion;

        bloquear(true);

        try {

            await API.modificar(id, datos);

            if (!vigente(generacion)) return;

            limpiar();

            await App.actualizar();

            window.alert(
                "Pedido actualizado correctamente."
            );

        } catch (error) {

            if (!vigente(generacion)) return;

            if (error.status === 409) {

                await resolverConflicto(id);

            } else {

                manejarError(error);
            }

        } finally {

            if (vigente(generacion)) {
                bloquear(false);
            }
        }
    }

    // =====================================
    // CONFIRMAR ENTREGA
    // =====================================

    async function confirmarEntrega() {

        if (estado.ocupado) return;

        const pedido = estado.pedido;

        if (!pedido || pedido.estado !== "pendiente") {
            return;
        }

        const confirmado = window.confirm(

            `¿Marcar el pedido #${pedido.id} ` +
            `de ${pedido.cliente} como entregado?\n\n` +

            `Saldo registrado: ${dinero(pedido.saldo)}\n\n` +

            "El pedido pasará al historial " +
            "y no podrá modificarse."
        );

        if (!confirmado) return;

        const generacion = estado.generacion;

        mostrarError();

        bloquear(true);

        try {

            await API.entregar(
                pedido.id,
                pedido.fecha_actualizacion
            );

            if (!vigente(generacion)) return;

            limpiar();

            await App.actualizar();

            window.alert(
                "Entrega registrada correctamente."
            );

        } catch (error) {

            if (!vigente(generacion)) return;

            if (error.status === 409) {

                await resolverConflicto(pedido.id);

            } else {

                manejarError(error);
            }

        } finally {

            if (vigente(generacion)) {
                bloquear(false);
            }
        }
    }

    // =====================================
    // CONFLICTOS DE ACTUALIZACIÓN
    // =====================================

    async function resolverConflicto(id) {

        limpiar();

        window.alert(

            "El pedido cambió desde otra sesión " +
            "o desde WhatsApp.\n\n" +

            "Se descartarán los cambios no guardados " +
            "y se consultará su estado actual."
        );

        await App.actualizar();

        if (!obtener("pantalla-app").hidden) {

            await abrir(id);
        }
    }

    // =====================================
    // INICIALIZACIÓN
    // =====================================

    function inicializar() {

        obtener("modal-cerrar").addEventListener(
            "click",
            cerrar
        );

        obtener("modal-pedido").addEventListener(
            "cancel",
            evento => {

                evento.preventDefault();

                cerrar();
            }
        );

        window.addEventListener(
            "sesion:cerrada",
            limpiar
        );
    }

    return {
        inicializar,
        abrir
    };

})();
