const config = require('./config');
const pool = require('./db/pool');
const { migrate } = require('./db/migrate');
const { createApp } = require('./app');
const { createPostRepository } = require('./repositories/postRepository');

async function start() {
  await migrate(pool);

  const corsOrigin = config.corsOrigin.split(',').map((o) => o.trim());
  const app = createApp({ postRepository: createPostRepository(pool), corsOrigin });
  const server = app.listen(config.port, () => {
    console.log(`API escuchando en http://localhost:${config.port}`);
  });

  const shutdown = () => {
    server.close(() => pool.end().then(() => process.exit(0)));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('No se pudo iniciar el servidor:', err.message);
  process.exit(1);
});
