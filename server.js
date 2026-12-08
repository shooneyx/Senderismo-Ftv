require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY;

// Punto de inicio obligatorio: Parque Tecnológico
// Coordenadas en formato [longitud, latitud]
const INICIO = [-13.89290, 28.52365];

const ORS_URL =
  "https://api.heigit.org/openrouteservice/v2/directions";

// Rutas disponibles
const rutas = {
  estancos: {
    nombre: "Parque Tecnológico - Los Estancos - Tetir",
    coordenadas: [
      INICIO,
      [-13.91822, 28.52128],
      [-13.93361, 28.53181],
      INICIO
    ],
    dificultad: "Fácil",
    tipo: "Circular",
    puntos: [
      "Parque Tecnológico de Fuerteventura",
      "Cuevas de Los Estancos",
      "Tetir"
    ]
  },

  sargenta: {
    nombre: "Parque Tecnológico - Barranco de Río Cabras - Puerto del Rosario",
    coordenadas: [
      INICIO,
      [-13.87500, 28.51500],
      [-13.86200, 28.50000],
      INICIO
    ],
    dificultad: "Moderada",
    tipo: "Circular",
    puntos: [
      "Parque Tecnológico de Fuerteventura",
      "Entorno del Barranco de Río Cabras",
      "Puerto del Rosario"
    ]
  },

  time: {
    nombre: "Parque Tecnológico - Casillas del Ángel",
    coordenadas: [
      INICIO,
      [-13.97096, 28.49182],
      INICIO
    ],
    dificultad: "Moderada",
    tipo: "Circular",
    puntos: [
      "Parque Tecnológico de Fuerteventura",
      "Casillas del Ángel"
    ]
  }
};

const imagenesRutas = {
    estancos: "https://admin.discoverpuerto.es/wp-content/uploads/2026/01/Cueva-Los-Estancos234.jpg",
    sargenta: "https://images.openai.com/static-rsc-4/LxAQkaHiA3-Ss-AYybx1dxC3PChXaOy7zblH2APv3MOjBaLVGpphCZ-CQJTKJAgrPva4DUUN6-JDWrO1V2wqfxIFHzZr3gv1J0ovGf0rdEmLLlWd8anA-uDE5j2L5hz40sKIT-2S0bfsyW-UE31AAbRlGK9ykWnZ1mxC6kjPQcXE-JfCmIs05vdVfKgkeW-I?purpose=fullsize",
    time: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQdnaXCXmh0hYajNKdKzE4Ic9uuqMoHxh3CW9O0cT3d_CI6Vtm5Z_m8xAXE&s=10"
};

// Comprobar servidor
app.get("/api/status", (req, res) => {
  res.json({
    estado: "OK",
    servicio: "OpenRouteService - HeiGIT"
  });
});

// Obtener todas las rutas
app.get("/api/rutas", (req, res) => {
  const resultado = Object.entries(rutas).map(([id, ruta]) => ({
    id,
    nombre: ruta.nombre,
    dificultad: ruta.dificultad,
    tipo: ruta.tipo,
    zona: ruta.zona,
    descripcion: ruta.descripcion,
    puntos: ruta.puntos,
    imagenUrl: imagenesRutas[id]
}));

  res.json(resultado);
});

// Obtener recorrido GeoJSON
app.get("/api/rutas/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const ruta = rutas[id];

    if (!ruta) {
      return res.status(404).json({
        error: "La ruta solicitada no existe"
      });
    }

    if (!API_KEY) {
      return res.status(500).json({
        error: "No se ha configurado la clave API de HeiGIT"
      });
    }

    // Petición POST a Directions API V2
    const respuesta = await fetch(
      `${ORS_URL}/foot-hiking/geojson`,
      {
        method: "POST",

        headers: {
          "Authorization": API_KEY,
          "Content-Type": "application/json",
          "Accept": "application/geo+json"
        },

        body: JSON.stringify({
          coordinates: ruta.coordenadas,
          elevation: true,
          instructions: true,
          language: "es",
          units: "m",
          extra_info: [
            "steepness",
            "surface",
            "waytype"
          ]
        }),

        signal: AbortSignal.timeout(60000)
      }
    );

    // Leer respuesta
    const texto = await respuesta.text();

    console.log("Estado HeiGIT:", respuesta.status);
    console.log(
      "Content-Type:",
      respuesta.headers.get("content-type")
    );

    // Comprobar que la respuesta es JSON
    let datos;

    try {
      datos = JSON.parse(texto);
    } catch (error) {
      console.error(
        "Respuesta no JSON de HeiGIT:",
        texto.substring(0, 1000)
      );

      return res.status(502).json({
        error: "HeiGIT no ha devuelto una respuesta JSON",
        estado: respuesta.status,
        detalle: texto.substring(0, 1000)
      });
    }

    // Comprobar errores HTTP
    if (!respuesta.ok) {
      console.error("Error de HeiGIT:", datos);

      return res.status(502).json({
        error: "OpenRouteService no pudo calcular la ruta",
        estado: respuesta.status,
        detalle: datos.error?.message || datos.error || datos
      });
    }

    // Comprobar que existe un recorrido
    const feature = datos.features?.[0];

    if (!feature) {
      return res.status(502).json({
        error: "HeiGIT no ha devuelto ningún recorrido",
        detalle: datos
      });
    }

    const coordenadas = feature.geometry.coordinates;

    // Calcular desnivel positivo y negativo
    let ascenso = 0;
    let descenso = 0;

    for (let i = 1; i < coordenadas.length; i++) {
      const diferencia =
        coordenadas[i][2] - coordenadas[i - 1][2];

      if (Number.isFinite(diferencia)) {
        if (diferencia > 0) {
          ascenso += diferencia;
        } else {
          descenso += Math.abs(diferencia);
        }
      }
    }

    // Respuesta para el frontend
    res.json({
      id,
      nombre: ruta.nombre,
      dificultad: ruta.dificultad,
      tipo: ruta.tipo,
      puntos: ruta.puntos,

      imagenUrl: imagenesRutas[id],

      geojson: datos,

      distancia: feature.properties.summary.distance,
      duracion: feature.properties.summary.duration,

      desnivelPositivo: Math.round(ascenso),
      desnivelNegativo: Math.round(descenso),

      puntosCoordenadas: ruta.coordenadas
    });

  } catch (error) {
    console.error("Error calculando ruta:", error);

    res.status(
      error.name === "TimeoutError" ? 504 : 500
    ).json({
      error: "Error al calcular la ruta",
      detalle: error.message
    });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
