
document.addEventListener("DOMContentLoaded", () => {
    const formBusqueda = document.getElementById("formBusqueda");
    const busquedaRuta = document.getElementById("busquedaRuta");

    const filtroDificultad = document.getElementById("filtroDificultad");
    const filtroTipo = document.getElementById("filtroTipo");
    const filtroZona = document.getElementById("filtroZona");

    const limpiarFiltros = document.getElementById("limpiarFiltros");
    const sinResultados = document.getElementById("sinResultados");

    const tarjetasRutas = document.querySelectorAll(".route-card");

    // Normalizar texto para facilitar las búsquedas
    function normalizarTexto(texto) {
        return texto
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    }

    // Filtrar rutas
    function filterRoutes() {
        const busqueda = normalizarTexto(busquedaRuta?.value || "");
        const dificultad = filtroDificultad?.value || "";
        const tipo = filtroTipo?.value || "";
        const zona = filtroZona?.value || "";

        let rutasVisibles = 0;

        tarjetasRutas.forEach((tarjeta) => {
            const nombre = normalizarTexto(tarjeta.dataset.name || "");
            const zonaRuta = normalizarTexto(tarjeta.dataset.zone || "");
            const dificultadRuta = tarjeta.dataset.difficulty || "";
            const tipoRuta = tarjeta.dataset.type || "";

            const coincideBusqueda =
                nombre.includes(busqueda) || zonaRuta.includes(busqueda);

            const coincideDificultad =
                !dificultad || dificultadRuta === dificultad;

            const coincideTipo =
                !tipo || tipoRuta === tipo;

            const coincideZona =
                !zona || tarjeta.dataset.zone === zona;

            const mostrar =
                coincideBusqueda &&
                coincideDificultad &&
                coincideTipo &&
                coincideZona;

            tarjeta.classList.toggle("d-none", !mostrar);

            if (mostrar) {
                rutasVisibles++;
            }
        });

        // Mostrar mensaje cuando no hay resultados
        if (sinResultados) {
            sinResultados.classList.toggle("d-none", rutasVisibles > 0);
        }
    }

    // Enviar búsqueda
    if (formBusqueda) {
        formBusqueda.addEventListener("submit", (event) => {
            event.preventDefault();
            filterRoutes();
        });
    }

    // Búsqueda en tiempo real
    if (busquedaRuta) {
        busquedaRuta.addEventListener("input", filterRoutes);
    }

    // Cambios en los filtros
    if (filtroDificultad) {
        filtroDificultad.addEventListener("change", filterRoutes);
    }

    if (filtroTipo) {
        filtroTipo.addEventListener("change", filterRoutes);
    }

    if (filtroZona) {
        filtroZona.addEventListener("change", filterRoutes);
    }

    // Limpiar todos los filtros
    if (limpiarFiltros) {
        limpiarFiltros.addEventListener("click", () => {
            if (busquedaRuta) busquedaRuta.value = "";
            if (filtroDificultad) filtroDificultad.value = "";
            if (filtroTipo) filtroTipo.value = "";
            if (filtroZona) filtroZona.value = "";

            // Restablecer botones de dificultad
            document.querySelectorAll(".difficulty-pills button").forEach((boton) => {
                boton.classList.remove("active");
                boton.setAttribute("aria-pressed", "false");
            });

            filterRoutes();
        });
    }

    // Botones rápidos de dificultad
    document.querySelectorAll(".difficulty-pills button").forEach((boton) => {
        boton.addEventListener("click", () => {
            const dificultad = boton.dataset.difficulty;

            if (filtroDificultad) {
                filtroDificultad.value = dificultad;
            }

            document.querySelectorAll(".difficulty-pills button").forEach((otroBoton) => {
                const activo = otroBoton === boton;

                otroBoton.classList.toggle("active", activo);
                otroBoton.setAttribute("aria-pressed", activo ? "true" : "false");
            });

            filterRoutes();
        });
    });

    // Recuperar búsqueda desde la URL (?q=)
    const parametrosURL = new URLSearchParams(window.location.search);
    const busquedaURL = parametrosURL.get("q");

    if (busquedaURL && busquedaRuta) {
        busquedaRuta.value = busquedaURL;
    }

    // Aplicar filtros iniciales
    filterRoutes();
});
