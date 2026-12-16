# TCIT Posts

Solución al challenge técnico de TCIT: una aplicación para crear, listar, filtrar y eliminar **Posts** (nombre y descripción).

| Carpeta   | Stack                                   | Estado      |
| --------- | --------------------------------------- | ----------- |
| `server/` | Node.js 22, Express 5, PostgreSQL 16    | ✅ Listo     |
| `client/` | React + Redux Toolkit                   | En progreso |

## Arranque rápido

```bash
# Postgres + API en http://localhost:3001
docker compose up --build
```

O en local, con Postgres corriendo:

```bash
docker compose up -d db
cd server
cp .env.example .env
npm install
npm run dev        # aplica migraciones y levanta la API con recarga
```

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

## Tests

```bash
cd server
npm test                                   # pruebas HTTP y de validación
TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/tcit_posts_test npm test   # + integración con Postgres
```

`docker compose up -d db` crea también la base `tcit_posts_test`. GitHub Actions corre lint y todas las pruebas, incluidas las de integración, en cada push.
