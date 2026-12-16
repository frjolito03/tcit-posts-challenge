const { newPost, parsePostId } = require('../domain/post');
const { NotFoundError } = require('../domain/errors');

/**
 * Casos de uso de Posts.
 *
 * Depende de un puerto `postRepository` con esta forma:
 *   findAll(): Promise<Post[]>
 *   create({ name, description }): Promise<Post>
 *   deleteById(id): Promise<Post | null>
 *
 * Cualquier adaptador que la cumpla (Postgres, memoria, etc.) sirve.
 */
function createPostService(postRepository) {
  return {
    listPosts() {
      return postRepository.findAll();
    },

    createPost(input) {
      return postRepository.create(newPost(input));
    },

    async deletePost(rawId) {
      const deleted = await postRepository.deleteById(parsePostId(rawId));
      if (!deleted) throw new NotFoundError('Post no encontrado');
      return deleted;
    },
  };
}

module.exports = { createPostService };
