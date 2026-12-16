const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { createPostsRouter } = require('./routes/posts');
const { notFound, errorHandler } = require('./middleware/errorHandler');

/**
 * Construye la app Express. El repositorio se inyecta para poder
 * probar la capa HTTP sin base de datos.
 */
function createApp({ postRepository, corsOrigin = '*' }) {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/posts', createPostsRouter(postRepository));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
