document.addEventListener("DOMContentLoaded", () => {
  const START = [28.52365, -13.89290];
  const MAX_DISTANCE = 30000;

  const routes = {
    estancos: {
      name: "Cuevas de Los Estancos",
      difficulty: "Moderada",
      type: "Circular",
      description: "Recorrido por el entorno volcánico de Los Estancos.",
      pois: [
        "Parque Tecnológico · Inicio",
        "Los Estancos",
        "Cuevas de Los Estancos",
        "La Caldereta",
        "Parque Tecnológico · Fin"
      ],
      color: "#4f8060",
      points: [
        START,
        [28.5260, -13.8870],
        [28.5350, -13.8790],
        [28.5410, -13.8880],
        [28.5340, -13.9000],
        START
      ]
    },

    sargenta: {
      name: "Degollada de la Sargenta",
      difficulty: "Moderada",
      type: "Circular",
      description: "Recorrido por el entorno montañoso del Valle de Tetir, con vistas del paisaje rural.",
      pois: [
        "Parque Tecnológico · Inicio",
        "Entorno del Valle de Tetir",
        "Degollada de la Sargenta",
        "Parque Tecnológico · Fin"
      ],
      color: "#d28a43",
      points: [
        START,
        [28.5160, -13.9000],
        [28.5070, -13.9120],
        [28.5180, -13.9200],
        [28.5300, -13.9100],
        START
      ]
    },

    time: {
      name: "El Time",
      difficulty: "Fácil",
      type: "Circular",
      description: "Recorrido por el entorno rural de El Time y sus paisajes abiertos.",
      pois: [
        "Parque Tecnológico · Inicio",
        "Entorno de El Time",
        "Parque Tecnológico · Fin"
      ],
      color: "#6688a9",
      points: [
        START,
        [28.5320, -13.8830],
        [28.5410, -13.8910],
        [28.5350, -13.9040],
        START
      ]
    }
  };

  // INICIALIZAR MAPA
  const map = L.map("mapaRutas", {
    zoomControl: true
  }).setView(START, 13);

  // CAPA DE CALLES
  const streets = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }
  ).addTo(map);

  // CAPA SATÉLITE
  const satellite = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      attribution: "Tiles &copy; Esri"
    }
  );

  // DIBUJAR LAS TRES RUTAS
  const routeLayers = {};

  Object.entries(routes).forEach(([id, route]) => {
    const line = L.polyline(route.points, {
      color: route.color,
      weight: 4,
      opacity: .8,
      dashArray: "8 7"
    }).addTo(map);

    routeLayers[id] = line;
  });

  // MARCADOR DEL PUNTO DE INICIO FIJO
  L.marker(START)
    .addTo(map)
    .bindPopup(
      "<strong>Parque Tecnológico de Fuerteventura</strong><br>Punto de inicio común"
    );

  let activeId = "estancos";
  let userMarker = null;
  let accuracyCircle = null;

  //HTML
  const title = document.getElementById("tituloDetalle");
  const desc = document.getElementById("descripcionDetalle");
  const pois = document.getElementById("puntosDetalle");
  const type = document.getElementById("tipoDetalle");
  const difficulty = document.getElementById("dificultadDetalle");

  const panelRutas = document.getElementById("panelRutas");
  const detalleRuta = document.getElementById("detalleRuta");
  const mostrarRutas = document.getElementById("mostrarRutas");
  const gpsButton = document.getElementById("miUbicacion");

  const isMobile = window.matchMedia("(max-width: 900px)");

  // ENCUADRAR LA RUTA ACTIVA (VISTA POR DEFECTO SIN UBICACIÓN)
  function fitActiveRoute() {
    map.fitBounds(routeLayers[activeId].getBounds(), {
      padding: [35, 35]
    });
  }

  // MOSTRAR LISTA RUTAS
  function openRouteList() {
    panelRutas.classList.remove("mobile-hidden");
    detalleRuta.classList.add("detail-hidden");
    mostrarRutas.classList.add("hidden");
  }

  // MOSTRAR DETALLE DE UNA RUTA
  function openRouteDetail() {
    detalleRuta.classList.remove("detail-hidden");

    if (isMobile.matches) {
      panelRutas.classList.add("mobile-hidden");
    }

    mostrarRutas.classList.add("hidden");
  }

  // SELECCIONAR UNA RUTA
  function selectRoute(id, fit = true, showDetail = true) {
    const route = routes[id];

    if (!route) {
      return;
    }

    activeId = id;

    title.textContent = route.name;
    desc.textContent = route.description;
    type.textContent = route.type;
    difficulty.textContent = `Dificultad: ${route.difficulty}`;

    // MOSTRAR PUNTOS DE INTERÉS
    pois.replaceChildren(
      ...route.pois.map(point => {
        const li = document.createElement("li");
        li.textContent = point;
        return li;
      })
    );

    // DESTACAR RUTA SELECCIONADA
    Object.entries(routeLayers).forEach(([key, layer]) => {
      layer.setStyle({
        weight: key === id ? 6 : 3,
        opacity: key === id ? 1 : .35,
        dashArray: key === id ? null : "8 7"
      });
    });

    // ACTUALIZAR ELEMENTO SELECCIONADO
    document.querySelectorAll(".route-list-item").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.route === id
      );
    });

    // CENTRAR MAPA EN LA RUTA
    if (fit) {
      fitActiveRoute();
    }

    // ACTUALIZAR URL
    const url = new URL(location.href);
    url.searchParams.set("ruta", id);

    history.replaceState({}, "", url);

    // ABRIR EL DETALLE SI SE HA SELECCIONADO
    if (showDetail) {
      openRouteDetail();
    }
  }

  // EVENTOS DEL LISTADO
  document.querySelectorAll(".route-list-item").forEach(button => {
    button.addEventListener("click", () => {
      selectRoute(button.dataset.route);
    });
  });

  // CERRAR LISTA
  document.getElementById("cerrarLista").addEventListener("click", () => {
    panelRutas.classList.add("mobile-hidden");
    mostrarRutas.classList.remove("hidden");
  });

  // VOLVER A MOSTRAR LISTA
  mostrarRutas.addEventListener("click", () => {
    openRouteList();
  });

  // CERRAR DETALLE Y VOLVER A LAS RUTAS
  document.getElementById("cerrarDetalle").addEventListener("click", () => {
    detalleRuta.classList.add("detail-hidden");

    if (isMobile.matches) {
      panelRutas.classList.remove("mobile-hidden");
    }
  });

  // BUSCADOR DE RUTAS
  document.getElementById("buscarEnRutas")?.addEventListener("input", event => {
    const term = event.target.value.trim().toLowerCase();

    document.querySelectorAll(".route-list-item").forEach(button => {
      const route = routes[button.dataset.route];

      button.classList.toggle(
        "d-none",
        !route.name.toLowerCase().includes(term)
      );
    });
  });

  document.getElementById("busquedaListado")?.addEventListener("submit", event => {
    event.preventDefault();
  });

  // CAMBIAR ENTRE MAPA Y SATÉLITE
  document.getElementById("capaCalles").addEventListener("click", () => {
    map.removeLayer(satellite);
    streets.addTo(map);

    document.getElementById("capaCalles").classList.add("active");
    document.getElementById("capaSatelite").classList.remove("active");
  });

  document.getElementById("capaSatelite").addEventListener("click", () => {
    map.removeLayer(streets);
    satellite.addTo(map);

    document.getElementById("capaSatelite").classList.add("active");
    document.getElementById("capaCalles").classList.remove("active");
  });

  // GEOLOCALIZACIÓN
  // LIMPIAR MARCADORES DE UBICACIÓN
  function clearUserLocation() {
    if (userMarker) {
      map.removeLayer(userMarker);
      userMarker = null;
    }

    if (accuracyCircle) {
      map.removeLayer(accuracyCircle);
      accuracyCircle = null;
    }
  }

  // OBTENER UBICACIÓN DEL USUARIO (SOLO MÓVIL)
  function getUserLocation() {

    // SIN GEOLOCALIZACIÓN: SE USA EL PUNTO FIJO
    if (!navigator.geolocation) {
      fitActiveRoute();
      return;
    }

    gpsButton.disabled = true;

    navigator.geolocation.getCurrentPosition(

      position => {

        gpsButton.disabled = false;

        // SI HAN CAMBIADO A PC MIENTRAS LLEGABA LA UBICACIÓN, SE IGNORA
        if (!isMobile.matches) {
          return;
        }

        const point = [
          position.coords.latitude,
          position.coords.longitude
        ];

        clearUserLocation();

        // SI ESTÁ LEJOS DE FUERTEVENTURA, SE USA EL PUNTO FIJO
        if (map.distance(point, START) > MAX_DISTANCE) {
          fitActiveRoute();
          return;
        }

        // MARCADOR DE UBICACIÓN ACTUAL
        userMarker = L.circleMarker(point, {
          radius: 8,
          color: "#fff",
          weight: 3,
          fillColor: "#2675d8",
          fillOpacity: 1
        })
          .addTo(map)
          .bindPopup("Estás aquí");

        // RADIO DE PRECISIÓN GPS
        accuracyCircle = L.circle(point, {
          radius: position.coords.accuracy,
          color: "#2675d8",
          weight: 1,
          fillOpacity: .08
        }).addTo(map);

        map.setView(point, 15);
      },

      error => {

        gpsButton.disabled = false;

        clearUserLocation();

        // SI FALLA EL GPS, SE MANTIENE LA VISTA SIN UBICACIÓN
        fitActiveRoute();

        if (error.code === 1) {
          console.info("Permiso de ubicación denegado.");
        } else {
          console.info("No se ha podido obtener la ubicación.");
        }
      },

      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 10000
      }
    );
  }

  // MOSTRAR EL BOTÓN GPS Y SOLICITAR UBICACIÓN EN MÓVIL
  function updateGeolocation() {

    if (isMobile.matches) {

      gpsButton.classList.remove("d-none");

      // SOLICITAR UBICACIÓN AUTOMÁTICAMENTE AL ENTRAR EN MÓVIL
      if (!userMarker) {
        getUserLocation();
      }

    } else {

      // EN PC NO SE UTILIZA LA GEOLOCALIZACIÓN
      gpsButton.classList.add("d-none");

      if (userMarker || accuracyCircle) {
        clearUserLocation();
        fitActiveRoute();
      }
    }
  }

  // BOTÓN PARA VOLVER A CONSULTAR LA UBICACIÓN
  gpsButton.addEventListener("click", () => {
    if (isMobile.matches) {
      getUserLocation();
    }
  });

  // VER RECORRIDO COMPLETO
  document.getElementById("verRecorrido").addEventListener("click", event => {
    event.preventDefault();
    fitActiveRoute();
  });

  // CARGAR RUTA INDICADA EN LA URL
  const requested = new URLSearchParams(location.search).get("ruta");

  selectRoute(
    routes[requested] ? requested : "estancos",
    true,
    false
  );

  // COMPROBAR EL TAMAÑO DE PANTALLA (DESPUÉS DE SELECCIONAR LA RUTA)
  updateGeolocation();

  isMobile.addEventListener("change", () => {
    updateGeolocation();
  });

  // AJUSTAR MAPA

  setTimeout(() => {
    map.invalidateSize();
  }, 100);

  window.addEventListener("resize", () => {
    map.invalidateSize();
  });

});