/**
 * Pruebas contra PostgreSQL real. Requieren TEST_DATABASE_URL
 * (ver docker-compose.yml / README). Sin ella se omiten.
 */
const request = require('supertest');
const { Pool } = require('pg');
const { createApp } = require('../src/infrastructure/http/app');
const { migrate } = require('../src/infrastructure/persistence/migrate');
const { createPostgresPostRepository } = require('../src/infrastructure/persistence/postgresPostRepository');
const { createPostService } = require('../src/application/postService');

const url = process.env.TEST_DATABASE_URL;
const describeDb = url ? describe : describe.skip;

describeDb('API /api/posts con PostgreSQL', () => {
  let pool;
  let app;

  beforeAll(async () => {
    pool = new Pool({ connectionString: url });
    await migrate(pool, { log: () => {} });
    app = createApp({ postService: createPostService(createPostgresPostRepository(pool)) });
  });

  beforeEach(() => pool.query('TRUNCATE posts RESTART IDENTITY'));

  afterAll(() => pool.end());

  it('migración idempotente', async () => {
    await expect(migrate(pool, { log: () => {} })).resolves.toBeUndefined();
  });

  it('crea, lista y elimina un post persistido', async () => {
    const created = await request(app)
      .post('/api/posts')
      .send({ name: 'Post real', description: 'Guardado en Postgres' })
      .expect(201);

    expect(created.body).toEqual({
      id: 1,
      name: 'Post real',
      description: 'Guardado en Postgres',
      createdAt: expect.any(String),
    });
    expect(created.body).not.toHaveProperty('created_at');

    const list = await request(app).get('/api/posts').expect(200);
    expect(list.body).toHaveLength(1);

    const deleted = await request(app).delete('/api/posts/1').expect(200);
    expect(deleted.body).toEqual(created.body);

    await request(app).delete('/api/posts/1').expect(404);
    expect((await request(app).get('/api/posts')).body).toEqual([]);
  });

  it('lista del más reciente al más antiguo', async () => {
    await request(app).post('/api/posts').send({ name: 'A', description: 'a' });
    await request(app).post('/api/posts').send({ name: 'B', description: 'b' });
    const { body } = await request(app).get('/api/posts');
    expect(body.map((p) => p.name)).toEqual(['B', 'A']);
  });
});
