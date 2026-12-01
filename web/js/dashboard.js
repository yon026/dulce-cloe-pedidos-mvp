"use strict";

window.Dashboard = (() => {

    const obtener = id =>
        document.getElementById(id);

    let grafico = null;

    function formatearFecha(fecha) {

        const partes = fecha.slice(0, 10).split("-");

        return `${partes[2]}/${partes[1]}`;
    }

    function mostrarError(mensaje = "") {

        const elemento = obtener("grafico-error");

        elemento.textContent = mensaje;
        elemento.hidden = !mensaje;
    }

    function renderizar(datos) {

        mostrarError();

        try {

            if (typeof Chart === "undefined") {

                throw new Error(
                    "No se pudo cargar la biblioteca del gráfico."
                );
            }

            const etiquetas = datos.map(item =>
                formatearFecha(item.fecha)
            );

            const cantidades = datos.map(item =>
                Number(item.cantidad)
            );

            const total = cantidades.reduce(
                (acumulado, cantidad) =>
                    acumulado + cantidad,
                0
            );

            obtener("grafico-resumen").textContent =
                `${total} ${total === 1
                    ? "pedido registrado"
                    : "pedidos registrados"} ` +
                "durante los últimos 7 días.";

            obtener("grafico-pedidos").setAttribute(
                "aria-label",
                etiquetas.map(
                    (fecha, i) =>
                        `${fecha}: ${cantidades[i]} pedidos`
                ).join(", ")
            );

            // Actualizar gráfico existente.

            if (grafico) {

                grafico.data.labels = etiquetas;

                grafico.data.datasets[0].data =
                    cantidades;

                grafico.update();

                return;
            }

            // Crear gráfico inicial.

            grafico = new Chart(
                obtener("grafico-pedidos"),
                {

                    type: "bar",

                    data: {

                        labels: etiquetas,

                        datasets: [{

                            label: "Pedidos",

                            data: cantidades,

                            backgroundColor: "#a66d5d",

                            hoverBackgroundColor: "#895344",

                            borderRadius: 6,

                            maxBarThickness: 48
                        }]
                    },

                    options: {

                        responsive: true,

                        maintainAspectRatio: false,

                        animation: {

                            duration: 300
                        },

                        plugins: {

                            legend: {

                                display: false
                            },

                            tooltip: {

                                callbacks: {

                                    label(contexto) {

                                        const cantidad =
                                            contexto.parsed.y;

                                        return `${cantidad} ${
                                            cantidad === 1
                                                ? "pedido"
                                                : "pedidos"
                                        }`;
                                    }
                                }
                            }
                        },

                        scales: {

                            x: {

                                grid: {

                                    display: false
                                },

                                ticks: {

                                    color: "#806b63"
                                }
                            },

                            y: {

                                beginAtZero: true,

                                suggestedMax: 3,

                                ticks: {

                                    precision: 0,

                                    color: "#806b63"
                                },

                                grid: {

                                    color: "#eee4de"
                                }
                            }
                        }
                    }
                }
            );

        } catch (error) {

            limpiar();

            mostrarError(error.message);
        }
    }

    function limpiar() {

        if (grafico) {

            grafico.destroy();

            grafico = null;
        }

        obtener("grafico-resumen").textContent = "";

        obtener("grafico-pedidos").setAttribute(
            "aria-label",
            "Pedidos registrados durante los últimos siete días"
        );

        mostrarError();
    }

    return {
        renderizar,
        limpiar
    };

})();
