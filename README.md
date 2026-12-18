# TCIT Posts

Aplicación web para gestionar **Posts** (nombre y descripción): permite crearlos, listarlos, filtrarlos por nombre y eliminarlos. Es mi solución al challenge técnico de TCIT para desarrollador web React y Node.js.

![Vista de la aplicación](docs/screenshot.png)

## Tecnologías

- **Frontend:** React 19, Redux Toolkit y Vite
- **Backend:** Node.js 22 con Express 5
- **Base de datos:** PostgreSQL 16
- **Calidad:** tests con Vitest, Jest y Supertest, ESLint y GitHub Actions

## Qué hace

- **Crear** un post desde el formulario inferior.
- **Listar** todos los posts. La lista se pide al servidor una sola vez al cargar la página.
- **Filtrar** por nombre con el botón *Buscar*. El filtro trabaja sobre los datos ya cargados, sin volver a llamar al servidor.
- **Eliminar** un post con el botón de su fila.

## Antes de empezar

Necesitas tener instalado:

| Programa | Versión | Descarga |
| --- | --- | --- |
| Git | cualquiera reciente | https://git-scm.com/downloads |
| Node.js | 20 o superior | https://nodejs.org (versión LTS) |
| Docker Desktop | cualquiera reciente | https://www.docker.com/products/docker-desktop |

Docker se usa solo para levantar la base de datos y la API sin configurar nada a mano. Si prefieres no usarlo, más abajo está la alternativa.

> En Windows, la primera vez que abras Docker Desktop te pedirá activar WSL 2. Acepta, reinicia y espera a que Docker indique que está en ejecución.

## Cómo ejecutar el proyecto

### 1. Descargar el código

```bash
git clone https://github.com/frjolito03/tcit-posts-challenge.git
cd tcit-posts-challenge
```

### 2. Levantar la base de datos y la API

```bash
docker compose up --build
```

Esto inicia PostgreSQL y la API en http://localhost:3001. Las tablas se crean solas. Para comprobar que funciona, abre http://localhost:3001/api/health en el navegador: debería mostrar `{"status":"ok"}`.

Deja esta terminal abierta.

### 3. Levantar la aplicación web

En **otra terminal**, desde la carpeta del proyecto:

```bash
cd client
npm install
npm run dev
```

Abre http://localhost:5173 y ya puedes usar la aplicación.

### Para detenerlo

Pulsa `Ctrl + C` en cada terminal. Para apagar la base de datos ejecuta `docker compose down` (o `docker compose down -v` si además quieres borrar los datos guardados).

## Alternativa sin Docker

Si ya tienes PostgreSQL instalado en tu equipo:

1. Crea una base de datos llamada `tcit_posts`.
2. En la carpeta `server`, copia el archivo `.env.example` con el nombre `.env` y ajusta en `DATABASE_URL` tu usuario y contraseña de PostgreSQL.
3. Inicia la API:
   ```bash
   cd server
   npm install
   npm run dev
   ```
4. Sigue con el paso 3 de la sección anterior para abrir la aplicación web.

## Problemas frecuentes

- **El puerto 5432 ya está en uso:** tienes otro PostgreSQL funcionando. Detenlo, o cambia el puerto en `docker-compose.yml` (por ejemplo `"5433:5432"`).
- **La página carga pero no aparecen datos o muestra un error:** revisa que la API siga corriendo en la primera terminal y que http://localhost:3001/api/health responda.
- **`docker` no se reconoce como comando:** Docker Desktop no está instalado o no está abierto.

## Ejecutar los tests

```bash
cd server && npm install && npm test
cd ../client && npm install && npm test
```

Los tests del servidor que usan una base de datos real se activan si defines `TEST_DATABASE_URL`; `docker compose` ya crea la base `tcit_posts_test` para eso. GitHub Actions ejecuta lint, tests y el build en cada cambio.

## API

Todas las respuestas son JSON con nombres en camelCase. Base: `http://localhost:3001/api`.

| Método | Ruta | Qué hace | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/posts` | Lista todos los posts | `200` con la lista |
| `POST` | `/posts` | Crea un post con `{ "name", "description" }` | `201` con el post creado |
| `DELETE` | `/posts/:id` | Elimina un post | `200` con el post eliminado, o `404` |

Ejemplo de post:

```json
{ "id": 1, "name": "Mi post", "description": "Detalle", "createdAt": "2026-12-16T23:39:53.938Z" }
```

El nombre admite hasta 100 caracteres y la descripción hasta 500; ambos son obligatorios.

## Cómo está organizado

```
tcit-posts-challenge/
├── client/     Aplicación web (React + Redux)
├── server/     API (Node.js + Express + PostgreSQL)
└── docker-compose.yml
```

El servidor sigue una **arquitectura hexagonal sencilla**: las reglas de negocio (`domain/`) y los casos de uso (`application/`) no dependen de Express ni de PostgreSQL, que viven como adaptadores en `infrastructure/`. Así la lógica se puede probar sin base de datos y cambiar de tecnología sin tocarla.

En el cliente, el estado vive en Redux y toda la comunicación con la API pasa por un único módulo (`api/postsApi.js`). Crear y eliminar actualizan la lista con la respuesta del servidor, sin volver a pedirla completa.
