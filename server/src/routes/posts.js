const { Router } = require('express');
const { createPostsController } = require('../controllers/postsController');

// Express 5 propaga solo los errores de handlers async al middleware de errores.
function createPostsRouter(repository) {
  const controller = createPostsController(repository);
  const router = Router();

  router.get('/', controller.list);
  router.post('/', controller.create);
  router.delete('/:id', controller.remove);

  return router;
}

module.exports = { createPostsRouter };
