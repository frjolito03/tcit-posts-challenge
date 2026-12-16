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

## Arquitectura del servidor

```
server/
├── db/migrations/        SQL versionado (tabla schema_migrations)
├── src/
│   ├── app.js            Express: helmet, CORS, JSON, rutas, errores
│   ├── server.js         Migra, levanta y apaga de forma ordenada
│   ├── config.js         Variables de entorno
│   ├── routes/           Definición de endpoints
│   ├── controllers/      Orquestan validación → repositorio → respuesta
│   ├── validators/       Reglas de entrada
│   ├── repositories/     Único punto con SQL; mapea snake_case → camelCase
│   └── middleware/       404 y manejador de errores centralizado
└── tests/                Jest + Supertest
```

Decisiones:

- **Inyección del repositorio** en `createApp`: la capa HTTP se prueba sin base de datos y el SQL se prueba contra Postgres real.
- **SQL parametrizado** con `pg`, sin ORM: el modelo es pequeño y así las consultas quedan explícitas.
- **`RETURNING`** en `INSERT` y `DELETE` para devolver el registro creado o eliminado en una sola consulta.
- **Express 5**, que propaga los errores de handlers `async` sin envoltorios extra.

## Tests

```bash
cd server
npm test                                   # pruebas HTTP y de validación
TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/tcit_posts_test npm test   # + integración con Postgres
```

`docker compose up -d db` crea también la base `tcit_posts_test`. GitHub Actions corre lint y todas las pruebas, incluidas las de integración, en cada push.
