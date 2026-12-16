const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { createPostsRouter } = require('./postsRouter');
const { notFound, errorHandler } = require('./errorHandler');

function createApp({ postService, corsOrigin = '*' }) {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/posts', createPostsRouter(postService));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
