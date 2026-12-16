# TCIT Posts

Solución al challenge técnico de TCIT: una aplicación para crear, listar, filtrar y eliminar **Posts** (nombre y descripción).

| Carpeta   | Stack                                   | Estado      |
| --------- | --------------------------------------- | ----------- |
| `server/` | Node.js 22, Express 5, PostgreSQL 16    | ✅ Listo     |
| `client/` | React 19, Redux Toolkit, Vite           | ✅ Listo     |

## Cómo levantar todo en local

### Requisitos

| Herramienta        | Versión | Para qué                         | Descarga |
| ------------------ | ------- | -------------------------------- | -------- |
| Git                | 2.x     | clonar el repo                   | https://git-scm.com/downloads |
| Node.js            | 20 o 22 | API y cliente                    | https://nodejs.org (LTS) |
| Docker Desktop     | 4.x     | PostgreSQL sin instalarlo a mano | https://www.docker.com/products/docker-desktop |

> En Windows, Docker Desktop pide activar WSL 2 la primera vez; acepta y reinicia. Ábrelo y espera a que diga *Engine running* antes de seguir.

### Opción A: todo con Docker (un comando)

```bash
git clone https://github.com/frjolito03/tcit-posts-challenge.git
cd tcit-posts-challenge
docker compose up --build
```

Levanta PostgreSQL 16 (puerto 5432) y la API (http://localhost:3001). La API crea las tablas sola al arrancar. Prueba: abre http://localhost:3001/api/health y debe responder `{"status":"ok"}`.

Para detener: `Ctrl + C` y luego `docker compose down`. Para borrar también los datos: `docker compose down -v`.

### Opción B: Postgres en Docker y la API con Node (recomendada para desarrollar)

```bash
# 1. Base de datos (queda corriendo en segundo plano)
docker compose up -d db

# 2. API
cd server
npm install
npm run dev
```

`npm run dev` aplica las migraciones y deja la API en http://localhost:3001 con recarga automática. No hace falta archivo `.env`: los valores por defecto ya apuntan al Postgres de `docker compose`. Si quieres cambiarlos, copia `.env.example` a `.env` (`copy .env.example .env` en PowerShell, `cp .env.example .env` en bash).

### Opción C: sin Docker (PostgreSQL instalado en Windows)

1. Instala PostgreSQL 16 desde https://www.postgresql.org/download/windows/ y anota la contraseña del usuario `postgres`.
2. Crea las bases desde *SQL Shell (psql)*:
   ```sql
   CREATE DATABASE tcit_posts;
   CREATE DATABASE tcit_posts_test;
   ```
3. En `server/`, copia `.env.example` a `.env` y pon tu contraseña en `DATABASE_URL` y `TEST_DATABASE_URL`.
4. `npm install` y `npm run dev`.

### Frontend (cualquier opción)

Con la API corriendo en http://localhost:3001, en otra terminal:

```bash
cd client
npm install
npm run dev
```

Abre http://localhost:5173. Vite redirige `/api` a `http://localhost:3001`, así que no hace falta configurar CORS ni variables. Para apuntar a otra API, copia `client/.env.example` a `client/.env` y define `VITE_API_URL`.

### Datos de la base

| Parámetro  | Valor          |
| ---------- | -------------- |
| Host       | `localhost`    |
| Puerto     | `5432`         |
| Usuario    | `postgres`     |
| Contraseña | `postgres`     |
| Base       | `tcit_posts` (app) y `tcit_posts_test` (tests) |

Para mirar la tabla: `docker compose exec db psql -U postgres -d tcit_posts -c "SELECT * FROM posts;"`

### Probar la API a mano

```bash
curl http://localhost:3001/api/posts
curl -X POST http://localhost:3001/api/posts -H "Content-Type: application/json" -d "{\"name\":\"Hola\",\"description\":\"Mi primer post\"}"
curl -X DELETE http://localhost:3001/api/posts/1
```

En PowerShell usa `curl.exe` en vez de `curl`, o `Invoke-RestMethod http://localhost:3001/api/posts`.

### Problemas comunes

- **`port is already allocated` / puerto 5432 ocupado**: ya tienes otro PostgreSQL corriendo. Detén ese servicio o cambia el puerto en `docker-compose.yml` (`"5433:5432"`) y en `DATABASE_URL`.
- **`ECONNREFUSED 127.0.0.1:5432`**: la base no está arriba. Revisa `docker compose ps` y que Docker Desktop esté abierto.
- **`password authentication failed`**: la contraseña de `DATABASE_URL` no coincide con la de tu Postgres.

## API

Base: `http://localhost:3001/api`. Todas las respuestas son JSON en **camelCase**.

| Método   | Ruta          | Body                        | Respuesta                    |
| -------- | ------------- | --------------------------- | ---------------------------- |
| `GET`    | `/posts`      | —                           | `200` lista de posts         |
| `POST`   | `/posts`      | `{ "name", "description" }` | `201` post creado            |
| `DELETE` | `/posts/:id`  | —                           | `200` post eliminado / `404` |
| `GET`    | `/health`     | —                           | `200 { "status": "ok" }`     |

Un post:

```json
{ "id": 1, "name": "Mi post", "description": "Detalle", "createdAt": "2026-12-16T23:39:53.938Z" }
```

Errores, siempre con la misma forma:

```json
{ "error": { "message": "Datos inválidos", "details": [{ "field": "name", "message": "name es obligatorio" }] } }
```

Validación: `name` (1–100) y `description` (1–500) son texto obligatorio; se recortan espacios. `id` debe ser entero positivo.

## Arquitectura del servidor (hexagonal, versión simple)

```
server/src/
├── domain/                    Reglas de negocio puras (sin Express ni SQL)
│   ├── post.js                Validación y normalización de un Post
│   └── errors.js              ValidationError, NotFoundError
├── application/
│   └── postService.js         Casos de uso: listar, crear, eliminar (usa el puerto postRepository)
├── infrastructure/            Adaptadores
│   ├── http/                  Entrada: Express (rutas, CORS, helmet, manejo de errores)
│   └── persistence/           Salida: PostgreSQL (pool, migraciones, repositorio)
├── config.js                  Variables de entorno
└── server.js                  Punto de composición: une adaptadores y casos de uso
```

El flujo es siempre `HTTP → postService → postRepository → PostgreSQL`. El dominio y los casos de uso no conocen Express ni `pg`, así que el repositorio se puede cambiar (los tests usan uno en memoria) sin tocar la lógica.

Decisiones:

- **Un solo servicio y un puerto**, sin clases ni contenedor de dependencias: lo justo para el alcance del challenge.
- **SQL parametrizado** con `pg`, sin ORM. `RETURNING` devuelve el post creado o eliminado en una sola consulta, y el alias `created_at AS "createdAt"` entrega camelCase.
- **Migraciones SQL versionadas** que se aplican solas al arrancar.
- **Express 5**, que propaga los errores de handlers `async` sin envoltorios extra.

## Arquitectura del cliente

```
client/src/
├── main.jsx                  Crea el store con el adaptador HTTP y monta la app
├── App.jsx                   Pide la lista una vez y compone Filtro, Lista y Formulario
├── app/store.js              configureStore; la API se inyecta como extraArgument del thunk
├── api/postsApi.js           Adaptador HTTP: { list, create, remove }, único punto con fetch
└── features/posts/
    ├── postsSlice.js         Estado, thunks y selectores (filtro local memoizado)
    └── components/           PostFilter, PostList, PostForm, ActionError
```

Decisiones:

- **Un solo GET por carga**: `fetchPosts` usa `condition` y solo corre si la lista no se ha pedido (o falló), así ni el doble montaje de `StrictMode` ni otros renders repiten la petición.
- **Crear y eliminar actualizan el store con la respuesta de la API** (el post creado o eliminado), sin volver a pedir la lista.
- **Filtro por nombre local**: se aplica al pulsar *Buscar* con un selector memoizado sobre los posts ya cargados; no llama al servidor.
- **API inyectada** en el store: los thunks no conocen `fetch`, y los tests usan un doble con la misma interfaz.
- Estados de carga, vacío y error (con *Reintentar* para la lista y aviso descartable para crear/eliminar).

## Tests

```bash
cd server
npm test                                   # pruebas HTTP y de validación
TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/tcit_posts_test npm test   # + integración con Postgres
```

```bash
cd client
npm test                                   # Vitest + Testing Library
```

Los tests del cliente renderizan la app con `StrictMode` y verifican, entre otras cosas, que la lista se pide **una sola vez** aunque se cree, filtre y elimine.

`docker compose up -d db` crea también la base `tcit_posts_test`. GitHub Actions corre lint, pruebas (incluidas las de integración) y el build del cliente en cada push.
