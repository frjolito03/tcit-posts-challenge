const request = require('supertest');
const { createApp } = require('../src/infrastructure/http/app');
const { createPostService } = require('../src/application/postService');
const { createInMemoryPostRepository } = require('./helpers/inMemoryPostRepository');

describe('API /api/posts (HTTP + casos de uso, repositorio en memoria)', () => {
  let app;
  let repo;

  beforeEach(() => {
    repo = createInMemoryPostRepository([
      { id: 1, name: 'Primero', description: 'Desc 1', createdAt: '2026-01-01T00:00:00.000Z' },
    ]);
    app = createApp({ postService: createPostService(repo) });
  });

  describe('GET /api/posts', () => {
    it('lista todos los posts en camelCase', async () => {
      const res = await request(app).get('/api/posts').expect(200);
      expect(res.headers['content-type']).toMatch(/json/);
      expect(res.body).toEqual([
        { id: 1, name: 'Primero', description: 'Desc 1', createdAt: '2026-01-01T00:00:00.000Z' },
      ]);
    });
  });

  describe('POST /api/posts', () => {
    it('crea un post y lo devuelve con 201', async () => {
      const res = await request(app)
        .post('/api/posts')
        .send({ name: '  Nuevo  ', description: 'Algo' })
        .expect(201);
      expect(res.body).toMatchObject({ id: 2, name: 'Nuevo', description: 'Algo' });
      expect(res.body.createdAt).toBeDefined();
      expect(res.headers.location).toBe('/api/posts/2');
    });

    it('rechaza campos vacíos con 400 y detalle por campo', async () => {
      const res = await request(app)
        .post('/api/posts')
        .send({ name: '   ', description: '' })
        .expect(400);
      expect(res.body.error.details.map((d) => d.field)).toEqual(['name', 'description']);
    });

    it('rechaza tipos no string', async () => {
      await request(app).post('/api/posts').send({ name: 123, description: ['x'] }).expect(400);
    });

    it('rechaza textos demasiado largos', async () => {
      const res = await request(app)
        .post('/api/posts')
        .send({ name: 'a'.repeat(101), description: 'ok' })
        .expect(400);
      expect(res.body.error.details[0].field).toBe('name');
    });

    it('responde 400 con JSON mal formado', async () => {
      const res = await request(app)
        .post('/api/posts')
        .set('Content-Type', 'application/json')
        .send('{"name":')
        .expect(400);
      expect(res.body.error.message).toMatch(/JSON inválido/);
    });
  });

  describe('DELETE /api/posts/:id', () => {
    it('elimina y devuelve el post eliminado', async () => {
      const res = await request(app).delete('/api/posts/1').expect(200);
      expect(res.body).toMatchObject({ id: 1, name: 'Primero' });
      const list = await request(app).get('/api/posts');
      expect(list.body).toEqual([]);
    });

    it('responde 404 si no existe', async () => {
      await request(app).delete('/api/posts/999').expect(404);
    });

    it.each(['abc', '0', '-1', '1.5'])('responde 400 con id inválido "%s"', async (id) => {
      await request(app).delete(`/api/posts/${id}`).expect(400);
    });
  });

  it('responde 404 JSON en rutas desconocidas', async () => {
    const res = await request(app).get('/api/nada').expect(404);
    expect(res.body.error.message).toMatch(/Ruta no encontrada/);
  });

  it('responde 500 genérico si falla el repositorio', async () => {
    const failing = { ...repo, findAll: async () => { throw new Error('db caída'); } };
    const res = await request(createApp({ postService: createPostService(failing) })).get('/api/posts').expect(500);
    expect(res.body.error.message).toBe('Error interno del servidor');
  });

  it('envía cabeceras CORS', async () => {
    const res = await request(app).get('/api/posts').set('Origin', 'http://localhost:5173');
    expect(res.headers['access-control-allow-origin']).toBe('*');
  });
});
