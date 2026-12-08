document.addEventListener("DOMContentLoaded", () => {

    const API_URL = "https://senderismo-ftv.onrender.com/api";;

    const formBusqueda = document.getElementById("formBusqueda");
    const busquedaRuta = document.getElementById("busquedaRuta");

    const filtroDificultad = document.getElementById("filtroDificultad");
    const filtroTipo = document.getElementById("filtroTipo");
    const filtroZona = document.getElementById("filtroZona");

    const limpiarFiltros = document.getElementById("limpiarFiltros");
    const sinResultados = document.getElementById("sinResultados");

    const tarjetasRutas = document.getElementById("tarjetasRutas");

    // Normalizar texto
    function normalizarTexto(texto) {
        return texto
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    }

    // Crear tarjeta de ruta
    function crearTarjeta(ruta) {

        const columna = document.createElement("div");
        columna.className = "col-lg-4 route-card";

        columna.dataset.name = ruta.nombre;
        columna.dataset.zone = ruta.zona;
        columna.dataset.difficulty = ruta.dificultad;
        columna.dataset.type = ruta.tipo;

        const enlace = document.createElement("a");
        enlace.href = `rutas.html?ruta=${encodeURIComponent(ruta.id)}`;
        enlace.className = "home-route-card";

        const imagen = document.createElement("img");
        imagen.src = ruta.imagenUrl; //LA IAMGEN LA IMPORTAMOS NOSOTROS MISMOS PORQUE NO HAY EN LA API
        imagen.alt = ruta.nombre;

        const cuerpo = document.createElement("div");
        cuerpo.className = "home-card-body";

        const dificultad = document.createElement("span");
        dificultad.className = "difficulty";

        dificultad.classList.add(
            normalizarTexto(ruta.dificultad) === "facil"
                ? "easy"
                : "moderate"
        );

        dificultad.textContent = ruta.dificultad;

        const titulo = document.createElement("h3");
        titulo.textContent = ruta.nombre;

        const descripcion = document.createElement("p");
        descripcion.textContent = ruta.descripcion;

        const flecha = document.createElement("span");
        flecha.className = "card-arrow";
        flecha.textContent = "Ver ruta →";

        cuerpo.append(
            dificultad,
            titulo,
            descripcion,
            flecha
        );

        enlace.append(imagen, cuerpo);
        columna.appendChild(enlace);

        return columna;
    }

    // Obtener rutas del backend
    async function cargarRutas() {
        try {
            const respuesta = await fetch(`${API_URL}/rutas`);

            if (!respuesta.ok) {
                throw new Error(`Error HTTP ${respuesta.status}`);
            }

            const rutas = await respuesta.json();

            tarjetasRutas.replaceChildren();

            rutas.forEach((ruta) => {
                tarjetasRutas.appendChild(crearTarjeta(ruta));
            });

            filterRoutes();

        } catch (error) {
            console.error("Error cargando rutas:", error);
            tarjetasRutas.textContent = "No se pudieron cargar las rutas.";
        }
    }

    // Filtrar rutas
    function filterRoutes() {

        const busqueda = normalizarTexto(busquedaRuta?.value || "");
        const dificultad = filtroDificultad?.value || "";
        const tipo = filtroTipo?.value || "";
        const zona = filtroZona?.value || "";

        const tarjetas = document.querySelectorAll(".route-card");

        let rutasVisibles = 0;

        tarjetas.forEach((tarjeta) => {

            const nombre = normalizarTexto(tarjeta.dataset.name || "");
            const zonaRuta = normalizarTexto(tarjeta.dataset.zone || "");

            const dificultadRuta = tarjeta.dataset.difficulty || "";
            const tipoRuta = tarjeta.dataset.type || "";

            const coincideBusqueda =
                nombre.includes(busqueda) ||
                zonaRuta.includes(busqueda);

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

        if (sinResultados) {
            sinResultados.classList.toggle(
                "d-none",
                rutasVisibles > 0
            );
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

    // Cambios en filtros
    if (filtroDificultad) {
        filtroDificultad.addEventListener("change", filterRoutes);
    }

    if (filtroTipo) {
        filtroTipo.addEventListener("change", filterRoutes);
    }

    if (filtroZona) {
        filtroZona.addEventListener("change", filterRoutes);
    }

    // Limpiar filtros
    if (limpiarFiltros) {
        limpiarFiltros.addEventListener("click", () => {

            if (busquedaRuta) busquedaRuta.value = "";
            if (filtroDificultad) filtroDificultad.value = "";
            if (filtroTipo) filtroTipo.value = "";
            if (filtroZona) filtroZona.value = "";

            document.querySelectorAll(".difficulty-pills button")
                .forEach((boton) => {
                    boton.classList.remove("active");
                    boton.setAttribute("aria-pressed", "false");
                });

            filterRoutes();
        });
    }

    // Botones rápidos de dificultad
    document.querySelectorAll(".difficulty-pills button")
        .forEach((boton) => {

            boton.addEventListener("click", () => {

                const dificultad = boton.dataset.difficulty;

                if (filtroDificultad) {
                    filtroDificultad.value = dificultad;
                }

                document.querySelectorAll(".difficulty-pills button")
                    .forEach((otroBoton) => {

                        const activo = otroBoton === boton;

                        otroBoton.classList.toggle("active", activo);
                        otroBoton.setAttribute(
                            "aria-pressed",
                            activo ? "true" : "false"
                        );
                    });

                filterRoutes();
            });
        });

    // Recuperar búsqueda desde URL
    const parametrosURL = new URLSearchParams(window.location.search);
    const busquedaURL = parametrosURL.get("q");

    if (busquedaURL && busquedaRuta) {
        busquedaRuta.value = busquedaURL;
    }

    // Cargar rutas
    cargarRutas();

});
