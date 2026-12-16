// Adaptador de salida: implementa el puerto postRepository sobre PostgreSQL.
// Única capa que conoce SQL y snake_case. Hacia afuera todo es camelCase.
const COLUMNS = 'id, name, description, created_at AS "createdAt"';

function createPostgresPostRepository(db) {
  return {
    async findAll() {
      const { rows } = await db.query(
        `SELECT ${COLUMNS} FROM posts ORDER BY created_at DESC, id DESC`,
      );
      return rows;
    },

    async create({ name, description }) {
      const { rows } = await db.query(
        `INSERT INTO posts (name, description) VALUES ($1, $2) RETURNING ${COLUMNS}`,
        [name, description],
      );
      return rows[0];
    },

    async deleteById(id) {
      const { rows } = await db.query(`DELETE FROM posts WHERE id = $1 RETURNING ${COLUMNS}`, [
        id,
      ]);
      return rows[0] || null;
    },
  };
}

module.exports = { createPostgresPostRepository };
