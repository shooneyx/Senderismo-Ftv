
document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // 1. CONFIGURACIÓN
  // ==========================================

  const API_URL = "http://localhost:3000/api";
  const INICIO = [28.52365, -13.89290];

  const mapa = L.map("mapaRutas").setView(INICIO, 13);

  const capaCalles = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }
  );

  const capaSatelite = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      attribution: "Tiles &copy; Esri",
      maxZoom: 19
    }
  );

  capaCalles.addTo(mapa);

  // ==========================================
  // 2. ELEMENTOS DEL DOM
  // ==========================================

  const listaRutas = document.getElementById("listaRutas");
  const panelRutas = document.getElementById("panelRutas");
  const detalleRuta = document.getElementById("detalleRuta");

  const tituloDetalle = document.getElementById("tituloDetalle");
  const tipoDetalle = document.getElementById("tipoDetalle");
  const distanciaDetalle = document.getElementById("distanciaDetalle");
  const desnivelDetalle = document.getElementById("desnivelDetalle");
  const dificultadDetalle = document.getElementById("dificultadDetalle");
  const descripcionDetalle = document.getElementById("descripcionDetalle");
  const puntosDetalle = document.getElementById("puntosDetalle");

  const capaCallesBtn = document.getElementById("capaCalles");
  const capaSateliteBtn = document.getElementById("capaSatelite");
  const ubicacionBtn = document.getElementById("miUbicacion");

  const cerrarLista = document.getElementById("cerrarLista");
  const cerrarDetalle = document.getElementById("cerrarDetalle");
  const mostrarRutas = document.getElementById("mostrarRutas");

  // ==========================================
  // 3. VARIABLES DEL MAPA
  // ==========================================

  let capaRuta = null;
  let marcadoresPOI = L.layerGroup().addTo(mapa);
  let marcadorInicio = null;
  let marcadorUsuario = null;
  let circuloUsuario = null;
  let watchId = null;

  // ==========================================
  // 4. PUNTO DE INICIO OBLIGATORIO
  // ==========================================

  marcadorInicio = L.marker(INICIO)
    .addTo(mapa)
    .bindPopup(
      "<strong>Inicio obligatorio</strong><br>Parque Tecnológico de Fuerteventura"
    );

  // ==========================================
  // 5. FORMATO DE DATOS
  // ==========================================

  function formatearDistancia(metros) {
    if (metros >= 1000) {
      return (metros / 1000).toFixed(2).replace(".", ",") + " km";
    }

    return Math.round(metros) + " m";
  }

  function formatearTiempo(segundos) {
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);

    if (horas > 0) {
      return `${horas} h ${minutos} min`;
    }

    return `${minutos} min`;
  }

  // ==========================================
  // 6. CARGAR LAS RUTAS DEL BACKEND
  // ==========================================

  async function cargarRutas() {
    try {
      const respuesta = await fetch(`${API_URL}/rutas`);

      if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
      }

      const rutas = await respuesta.json();

      rutas.forEach((ruta) => {
        const boton = listaRutas.querySelector(
          `[data-route="${ruta.id}"]`
        );

        if (!boton) return;

        const nombre = boton.querySelector("strong");
        const datos = boton.querySelectorAll("small");

        if (nombre) nombre.textContent = ruta.nombre;

        if (datos[0]) {
          datos[0].textContent = `${ruta.dificultad} · ${ruta.tipo}`;
        }

        if (datos[1]) {
          datos[1].textContent = "Calculando recorrido...";
        }
      });

    } catch (error) {
      console.error("Error cargando rutas:", error);
    }
  }

  // ==========================================
  // 7. OBTENER Y DIBUJAR UNA RUTA
  // ==========================================

  async function seleccionarRuta(id) {
    try {
      const boton = listaRutas.querySelector(
        `[data-route="${id}"]`
      );

      if (!boton) return;

      document.querySelectorAll(".route-list-item").forEach((item) => {
        item.classList.remove("active");
      });

      boton.classList.add("active");

      tituloDetalle.textContent = "Calculando recorrido...";
      descripcionDetalle.textContent =
        "Consultando OpenRouteService para obtener el recorrido real.";

      tipoDetalle.textContent = "Cargando...";
      distanciaDetalle.textContent = "...";
      desnivelDetalle.textContent = "...";
      dificultadDetalle.textContent = "...";

      puntosDetalle.replaceChildren();

      detalleRuta.classList.remove("detail-hidden");
      panelRutas.classList.add("mobile-hidden");

      // Petición al backend
      const respuesta = await fetch(`${API_URL}/rutas/${id}`);

      const datos = await respuesta.json();

      // Mostrar el error devuelto por el backend
      if (!respuesta.ok) {
        console.error("Respuesta del servidor:", datos);

        const detalle = typeof datos.detalle === "string"
          ? datos.detalle
          : JSON.stringify(datos.detalle || datos.error);

        throw new Error(
          detalle || `Error HTTP ${respuesta.status}`
        );
      }

      // Eliminar recorrido anterior
      if (capaRuta) {
        mapa.removeLayer(capaRuta);
      }

      marcadoresPOI.clearLayers();

      // Mostrar los puntos intermedios del itinerario
      datos.puntosCoordenadas.slice(1, -1).forEach((coordenada, index) => {
        const [lon, lat] = coordenada;

        L.marker([lat, lon])
          .addTo(marcadoresPOI)
          .bindPopup(`<strong>${datos.puntos[index + 1]}</strong>`);
      });

      // Dibujar GeoJSON con Leaflet
      capaRuta = L.geoJSON(datos.geojson, {
        style: {
          color: id === "estancos"
            ? "#4f8060"
            : id === "sargenta"
              ? "#d28a43"
              : "#6688a9",
          weight: 5,
          opacity: 0.9
        }
      }).addTo(mapa);

      // Mantener el inicio obligatorio visible
      mapa.removeLayer(marcadorInicio);

      marcadorInicio = L.marker(INICIO)
        .addTo(mapa)
        .bindPopup(
          "<strong>Inicio obligatorio</strong><br>Parque Tecnológico de Fuerteventura"
        );

      // Ajustar el mapa al recorrido
      mapa.fitBounds(capaRuta.getBounds(), {
        padding: [45, 45]
      });

      // ======================================
      // 8. ACTUALIZAR INFORMACIÓN
      // ======================================

      tituloDetalle.textContent = datos.nombre;
      tipoDetalle.textContent = datos.tipo;

      distanciaDetalle.textContent =
        formatearDistancia(datos.distancia);

      desnivelDetalle.textContent =
        `${datos.desnivelPositivo} m de desnivel positivo`;

      dificultadDetalle.textContent = datos.dificultad;

      descripcionDetalle.textContent =
        `Recorrido circular con salida y llegada en el Parque Tecnológico de Fuerteventura. ` +
        `Distancia calculada: ${formatearDistancia(datos.distancia)}. ` +
        `Tiempo estimado por OpenRouteService: ${formatearTiempo(datos.duracion)}.`;

      const datosBoton = boton.querySelectorAll("small");

      if (datosBoton[1]) {
        datosBoton[1].textContent =
          `${formatearDistancia(datos.distancia)} · ${datos.desnivelPositivo} m de desnivel`;
      }

      // ======================================
      // 9. PUNTOS DE INTERÉS
      // ======================================

      datos.puntos.forEach((punto) => {
        const elemento = document.createElement("li");

        elemento.textContent = punto;
        puntosDetalle.appendChild(elemento);
      });

      // Marcador final
      const coordenadas = datos.geojson.features[0].geometry.coordinates;
      const final = coordenadas[coordenadas.length - 1];

      L.marker([final[1], final[0]])
        .addTo(marcadoresPOI)
        .bindPopup("<strong>Final del recorrido</strong>");

    } catch (error) {
      console.error("Error mostrando ruta:", error);

      tituloDetalle.textContent = "No se pudo cargar la ruta";
      descripcionDetalle.textContent = error.message;

      distanciaDetalle.textContent = "--";
      desnivelDetalle.textContent = "--";
      tipoDetalle.textContent = "--";
      dificultadDetalle.textContent = "--";
    }
  }

  // ==========================================
  // 10. EVENTOS DE SELECCIÓN DE RUTAS
  // ==========================================

  listaRutas.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-route]");

    if (!boton) return;

    seleccionarRuta(boton.dataset.route);
  });

  // ==========================================
  // 11. CAMBIAR CAPAS DEL MAPA
  // ==========================================

  capaCallesBtn.addEventListener("click", () => {
    mapa.removeLayer(capaSatelite);
    capaCalles.addTo(mapa);

    capaCallesBtn.classList.add("active");
    capaSateliteBtn.classList.remove("active");
  });

  capaSateliteBtn.addEventListener("click", () => {
    mapa.removeLayer(capaCalles);
    capaSatelite.addTo(mapa);

    capaSateliteBtn.classList.add("active");
    capaCallesBtn.classList.remove("active");
  });

  // ==========================================
  // 12. GEOLOCALIZACIÓN DEL USUARIO
  // ==========================================

  function iniciarGeolocalizacion() {

    if (!navigator.geolocation) {
      alert("Tu navegador no admite geolocalización.");
      return;
    }

    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;

      if (marcadorUsuario) {
        mapa.removeLayer(marcadorUsuario);
        marcadorUsuario = null;
      }

      if (circuloUsuario) {
        mapa.removeLayer(circuloUsuario);
        circuloUsuario = null;
      }

      return;
    }

    watchId = navigator.geolocation.watchPosition(
      (posicion) => {
        const lat = posicion.coords.latitude;
        const lon = posicion.coords.longitude;
        const precision = posicion.coords.accuracy;

        const ubicacion = [lat, lon];

        if (!marcadorUsuario) {
          marcadorUsuario = L.circleMarker(ubicacion, {
            radius: 8,
            color: "#ffffff",
            weight: 3,
            fillColor: "#2675df",
            fillOpacity: 1
          }).addTo(mapa);

          circuloUsuario = L.circle(ubicacion, {
            radius: precision,
            color: "#2675df",
            fillOpacity: 0.12
          }).addTo(mapa);

        } else {
          marcadorUsuario.setLatLng(ubicacion);
          circuloUsuario.setLatLng(ubicacion);
          circuloUsuario.setRadius(precision);
        }

        const distancia = mapa.distance(ubicacion, INICIO);

        marcadorUsuario.bindPopup(
          `<strong>Tu ubicación</strong><br>
          Distancia al inicio: ${formatearDistancia(distancia)}`
        );

        mapa.setView(ubicacion, 15);
      },

      (error) => {
        console.error("Error GPS:", error);

        alert(
          "No se pudo obtener tu ubicación. Comprueba los permisos del navegador y utiliza HTTPS."
        );

        if (watchId !== null) {
          navigator.geolocation.clearWatch(watchId);
          watchId = null;
        }
      },

      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000
      }
    );
  }

  ubicacionBtn.addEventListener("click", iniciarGeolocalizacion);

  // ==========================================
  // 13. CONTROLES DE LOS PANELES
  // ==========================================

  cerrarLista.addEventListener("click", () => {
    panelRutas.classList.add("mobile-hidden");
    mostrarRutas.classList.remove("hidden");
  });

  cerrarDetalle.addEventListener("click", () => {
    detalleRuta.classList.add("detail-hidden");
    panelRutas.classList.remove("mobile-hidden");
    mostrarRutas.classList.add("hidden");
  });

  mostrarRutas.addEventListener("click", () => {
    panelRutas.classList.remove("mobile-hidden");
    mostrarRutas.classList.add("hidden");
  });

  // ==========================================
  // 14. MOSTRAR RECORRIDO COMPLETO
  // ==========================================

  document.getElementById("verRecorrido").addEventListener(
    "click",
    (evento) => {
      evento.preventDefault();

      if (capaRuta) {
        mapa.fitBounds(capaRuta.getBounds(), {
          padding: [45, 45]
        });
      }
    }
  );

  // ==========================================
  // 15. INICIALIZACIÓN
  // ==========================================

  cargarRutas();
  seleccionarRuta("estancos");

  setTimeout(() => {
    mapa.invalidateSize();
  }, 200);

});
