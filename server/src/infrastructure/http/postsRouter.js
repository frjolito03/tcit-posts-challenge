const { Router } = require('express');

// Adaptador HTTP: traduce peticiones a casos de uso. Express 5 lleva los errores async al errorHandler.
function createPostsRouter(postService) {
  const router = Router();

  router.get('/', async (req, res) => {
    res.json(await postService.listPosts());
  });

  router.post('/', async (req, res) => {
    const post = await postService.createPost(req.body);
    res.status(201).location(`/api/posts/${post.id}`).json(post);
  });

  router.delete('/:id', async (req, res) => {
    res.json(await postService.deletePost(req.params.id));
  });

  return router;
}

module.exports = { createPostsRouter };
