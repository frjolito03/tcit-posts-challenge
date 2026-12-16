const { validateCreatePost, parsePostId } = require('../validators/postValidator');
const { NotFoundError } = require('../errors');

function createPostsController(repository) {
  return {
    async list(req, res) {
      res.json(await repository.findAll());
    },

    async create(req, res) {
      const post = await repository.create(validateCreatePost(req.body));
      res.status(201).location(`/api/posts/${post.id}`).json(post);
    },

    async remove(req, res) {
      const deleted = await repository.deleteById(parsePostId(req.params.id));
      if (!deleted) throw new NotFoundError('Post no encontrado');
      res.json(deleted);
    },
  };
}

module.exports = { createPostsController };
