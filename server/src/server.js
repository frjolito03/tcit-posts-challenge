// Punto de composición: conecta adaptadores (Postgres, HTTP) con los casos de uso.
const config = require('./config');
const pool = require('./infrastructure/persistence/pool');
const { migrate } = require('./infrastructure/persistence/migrate');
const { createPostgresPostRepository } = require('./infrastructure/persistence/postgresPostRepository');
const { createPostService } = require('./application/postService');
const { createApp } = require('./infrastructure/http/app');

async function start() {
  await migrate(pool);

  const postService = createPostService(createPostgresPostRepository(pool));
  const corsOrigin = config.corsOrigin.split(',').map((o) => o.trim());
  const app = createApp({ postService, corsOrigin });

  const server = app.listen(config.port, () => {
    console.log(`API escuchando en http://localhost:${config.port}`);
  });

  const shutdown = () => server.close(() => pool.end().then(() => process.exit(0)));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('No se pudo iniciar el servidor:', err.message);
  process.exit(1);
});
