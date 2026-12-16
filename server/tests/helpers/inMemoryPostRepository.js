// Doble de prueba con la misma interfaz que el repositorio real.
function createInMemoryPostRepository(seed = []) {
  let posts = [...seed];
  let nextId = posts.reduce((max, p) => Math.max(max, p.id), 0) + 1;

  return {
    async findAll() {
      return [...posts].sort((a, b) => b.id - a.id);
    },
    async create({ name, description }) {
      const post = { id: nextId++, name, description, createdAt: new Date().toISOString() };
      posts.push(post);
      return post;
    },
    async deleteById(id) {
      const post = posts.find((p) => p.id === id);
      if (!post) return null;
      posts = posts.filter((p) => p.id !== id);
      return post;
    },
  };
}

module.exports = { createInMemoryPostRepository };
