*API --> OpenRouteService

# 🥾 Senderismo FTV

Aplicación web y con formato móvil para descubrir y explorar rutas de senderismo en Fuerteventura mediante un mapa interactivo
- Hay 3 rutas que comienzan desde el Parque Tecnologico y es funcional con o sin GPS.

## 🌐 Aplicación publicada

- **Web:** https://shooneyx.github.io/Senderismo-Ftv/
- **Repositorio:** https://github.com/shooneyx/Senderismo-Ftv
- **API (backend):** https://senderismo-ftv.onrender.com

## 🛠️ Herramientas utilizadas

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express
- CORS
- dotenv (para el .env y que no se vean las credenciales)

### Servicios externos
- OpenRouteService / HeiGIT para el cálculo de recorridos.
- OpenStreetMap como proveedor de cartografía.
- Render para el despliegue del backend.
- GitHub Pages para la publicación del frontend.
- Leaflet.js para la visualización del mapa

## 🚀 Cómo acceder a la aplicación github-pages

La aplicación está desplegada y disponible públicamente. No es necesario instalar nada ni ejecutar ningún servidor.

**Para utilizarla:**

1. Acceder al siguiente enlace: https://shooneyx.github.io/Senderismo-Ftv/
2. Esperar a que cargue la aplicación.
3. Explorar las rutas de senderismo disponibles en Fuerteventura.

El backend funciona automáticamente desde Render, por lo que no es necesario acceder a él ni realizar ninguna configuración adicional.

**Nota:** Si el servidor de Render ha estado inactivo, la primera petición puede tardar unos instantes en responder.

## 🚀 Instalación y ejecución LOCAL 

### 1. Clonar el repositorio

```bash
git clone https://github.com/shooneyx/Senderismo-Ftv.git
```

### 2. Acceder a la carpeta

```bash
cd Senderismo-Ftv
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar las variables de entorno

Crear un archivo `.env` en la raíz del proyecto:

```env
API_KEY=tu_clave_api
```

Sustituir `tu_clave_api` por la clave API correspondiente.

### 5. Iniciar el servidor

```bash
npm start
```

El backend estará disponible en:

```text
http://localhost:3000
```
