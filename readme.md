Animanga — Tracker de Anime y Manga
Animanga es una aplicación web full-stack para descubrir anime y manga, organizar listas personales y registrar el progreso de cada obra. El proyecto fue desarrollado como trabajo final de Desarrollo Web, integrando un cliente React, una API REST con Express, una base de datos MongoDB y el catálogo externo de AniList.

Acceder a Animanga · API en producción · Repositorio
Funcionalidades
- Exploración de catálogos de anime y manga por género, popularidad y puntuación.
- Consulta de anime de la temporada actual y próximos estrenos desde la portada.
- Búsqueda de títulos y navegación por páginas de resultados.
- Vista de detalle de cada obra con información obtenida de AniList.
- Registro, inicio y cierre de sesión, con persistencia de la sesión mediante cookies.
- Gestión de listas personales: en progreso, pendientes, completadas y abandonadas.
- Seguimiento de episodios vistos, capítulos leídos y volúmenes de manga.
- Cambio de estado y eliminación de obras de las listas personales.
- Interfaz con modo claro y oscuro.
El catálogo puede consultarse sin iniciar sesión. La gestión de listas personales requiere una cuenta.
Tecnologías
Componente	Tecnologías
Frontend	React 19, Vite 8, React Router, CSS Modules, Axios y Fetch API
Backend	Node.js, Express 5, Axios
Base de datos	MongoDB Atlas, Mongoose 9
Autenticación	JSON Web Tokens (JWT), cookies HttpOnly, bcrypt
Pruebas	Mocha, Chai, Supertest, Sinon, mongodb-memory-server
API externa	AniList GraphQL API
Despliegue	Vercel


Arquitectura
```mermaid
flowchart TD
    U[Navegador] --> F[Frontend - React / Vite]
    F -->|Proxy /api| B[Backend - Express]
    B -->|Mongoose| D[(MongoDB Atlas)]
    B -->|GraphQL| A[AniList API]
```
El frontend consume la API REST mediante rutas relativas con el prefijo /api. En desarrollo, Vite redirige las peticiones al servidor local. En producción, Vercel realiza esta redirección al proyecto del backend.

El backend gestiona la autenticación, las listas personales y las consultas a AniList. MongoDB almacena los usuarios y sus listas, mientras que los datos del catálogo se obtienen de la API externa. Las contraseñas se almacenan mediante hashes de bcrypt y las rutas privadas se protegen mediante validación de JWT.
Estructura del repositorio
proyecto-final-desarrollo-web/
├── backend/
│   ├── src/
│   │   ├── api/          # Integración con AniList
│   │   ├── config/       # Entorno y conexión a MongoDB
│   │   ├── controllers/  # Lógica de los endpoints
│   │   ├── middleware/   # Validación de autenticación
│   │   ├── models/       # Esquemas de Mongoose
│   │   ├── routes/       # Rutas REST
│   │   ├── app.js        # Configuración de Express
│   │   └── index.js      # Arranque del servidor local
│   ├── test/             # Pruebas del backend
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # Componentes reutilizables
│   │   ├── pages/        # Vistas de la aplicación
│   │   ├── services/     # Comunicación con la API
│   │   └── utils/        # Funciones auxiliares
│   ├── vite.config.js
│   ├── vercel.json
│   └── package.json
└── readme.md
Instalación y ejecución local
Requisitos
- Node.js 22.13 o superior (preferentemente una versión LTS compatible).
- npm y Git.
- Una instancia de MongoDB local o un clúster de MongoDB Atlas accesible desde el equipo.
Clonar el repositorio:
git clone https://github.com/Rhagis/proyecto-final-desarrollo-web.git
cd proyecto-final-desarrollo-web
1. Configurar el backend
cd backend
npm ci
Crear un archivo backend/.env con las siguientes variables de entorno. Los valores son ejemplos y deben adaptarse al entorno de ejecución.
MONGODB_URI=mongodb://127.0.0.1:27017/animanga
JWT_SECRET=reemplazar_por_un_secreto_aleatorio_seguro
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
Variable	Descripción
MONGODB_URI	URI completa de conexión a MongoDB.
JWT_SECRET	Secreto utilizado para firmar y verificar los tokens JWT.
PORT	Puerto local del backend. Por defecto, 3000.
NODE_ENV	Entorno de ejecución. En producción debe ser production.
FRONTEND_URL	Origen del frontend permitido por CORS.


Si se utiliza Atlas, reemplazar la URI de ejemplo por la URI del clúster con las credenciales correspondientes y configurar el acceso de red.

Nunca publicar el archivo .env ni incluir credenciales en el código fuente.

Iniciar el servidor:
npm run dev
El backend estará disponible en http://localhost:3000. La ruta raíz devuelve API funcionando.
2. Configurar el frontend
En una segunda terminal, desde la raíz del repositorio:
cd frontend
npm ci
npm run dev
Abrir http://localhost:5173.

No se requieren variables de entorno para el frontend. El proxy definido en vite.config.js redirige /api hacia http://localhost:3000 y elimina el prefijo antes de enviar la solicitud a Express. Si se modifica el puerto del backend, también debe actualizarse el destino del proxy local.

Para generar la compilación de producción del frontend:
npm run build
Los archivos compilados se generan en frontend/dist/.
API REST
Las rutas de las tablas corresponden al backend de Express. Al consumirlas desde el frontend debe anteponerse /api (por ejemplo, /api/users/login).
Usuarios y autenticación
Método	Ruta	Descripción	Autenticación
POST	/users/register	Registrar una cuenta	No
POST	/users/login	Iniciar sesión	No
POST	/users/logout	Cerrar sesión y eliminar la cookie	No
GET	/users/current	Consultar el usuario de la sesión	Sí
GET	/users/profile	Obtener el perfil del usuario	Sí


Catálogos
Método	Ruta	Descripción
GET	/home	Contenido de la portada
GET	/anime	Listado y búsqueda de anime
GET	/anime/banner	Anime para el carrusel de portada
GET	/anime/current-season	Anime de la temporada actual
GET	/anime/catalog	Catálogo de anime
GET	/anime/:id	Detalle de un anime
GET	/mangas	Listado y búsqueda de manga
GET	/mangas/mejor-puntuados	Manga mejor puntuado
GET	/mangas/catalog	Catálogo de manga
GET	/mangas/:id	Detalle de un manga


Los endpoints de listado admiten parámetros como page, perPage, sort, genre y search. El listado de manga admite además status.

Ejemplo de búsqueda paginada desde el frontend:
GET /api/anime?search=Naruto&page=1&perPage=10
Listas personales
Todas las rutas de esta sección requieren autenticación.
Método	Ruta	Descripción
GET	/anime-list/lista	Obtener las listas de anime del usuario
POST	/anime-list/add	Agregar o mover un anime
PUT	/anime-list/edit/episodes	Actualizar episodios vistos
DELETE	/anime-list/remove	Eliminar un anime de una lista
GET	/manga-list/lista	Obtener las listas de manga del usuario
POST	/manga-list/add	Agregar o mover un manga
PUT	/manga-list/edit/episodes	Actualizar capítulos leídos
PUT	/manga-list/edit/volumes	Actualizar volúmenes leídos
DELETE	/manga-list/remove	Eliminar un manga de una lista


La ruta de consulta de manga está definida actualmente como /manga-list/:userId en Express. El cliente utiliza /manga-list/lista y el controlador obtiene el identificador real del usuario desde el JWT, no desde el parámetro de la URL.

Estados admitidos para anime: enProgreso, planToWatch, completado, dropped. Para manga: enProgreso, planToRead, completado, dropped.
Pruebas automatizadas
El backend incluye suites para usuarios, manga, listas de anime y manga, y controladores. Las pruebas utilizan MongoDB Memory Server para disponer de una base de datos temporal independiente de la base de producción.

Desde la carpeta backend, con las dependencias instaladas:
npm test
La primera ejecución puede necesitar descargar un binario de MongoDB. Ejecutar las pruebas en un entorno aislado, sin credenciales de producción.
Despliegue en Vercel
La aplicación se publica mediante dos proyectos independientes, conectados al mismo repositorio y a la rama main.
Configuración	Frontend	Backend
Root Directory	frontend	backend
Framework Preset	Vite	Express
Build Command	npm run build	Automático
Output Directory	dist	Automático
URL	Animanga	API


El backend utiliza MONGODB_URI, JWT_SECRET, NODE_ENV=production y FRONTEND_URL=https://animanga-navy.vercel.app como variables de entorno de producción. Vercel gestiona el entorno de ejecución sin necesidad de configurar un puerto manualmente.

El archivo frontend/vercel.json contiene las reglas de redirección hacia el backend y el fallback a index.html para las rutas del cliente React.

En el entorno serverless, el backend establece y reutiliza la conexión a MongoDB cuando es posible dentro de una misma instancia. Atlas debe permitir el acceso de red desde el entorno de despliegue; se recomienda utilizar credenciales exclusivas del proyecto y privilegios mínimos.
Limitaciones conocidas y mejoras futuras
- El catálogo depende de la disponibilidad y los límites de peticiones de AniList. Durante las pruebas del proyecto se observó un límite de 30 peticiones por minuto; puede variar según las condiciones del servicio.
- Incorporar caché y una gestión más completa de los límites de peticiones para reducir consultas repetidas.
- Ampliar las pruebas automatizadas y la validación de datos de entrada.
- Mantener una estrategia de migración para los documentos existentes cuando se modifiquen los esquemas de MongoDB.
Desarrollo y créditos
Proyecto académico de Desarrollo Web. Los datos del catálogo son proporcionados por AniList a través de su API GraphQL.

Consultar el historial de contribuciones para conocer a los participantes en el desarrollo del proyecto.