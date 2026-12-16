import { describe, expect, it, vi } from 'vitest';
import { ApiError, createPostsApi } from '../src/api/postsApi';

const jsonResponse = (status, body) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

describe('adaptador HTTP postsApi', () => {
  it('lista con GET /posts', async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse(200, [{ id: 1 }]));
    const api = createPostsApi({ baseUrl: 'http://api/api', fetchFn });

    await expect(api.list()).resolves.toEqual([{ id: 1 }]);
    expect(fetchFn).toHaveBeenCalledWith('http://api/api/posts', expect.objectContaining({ headers: expect.any(Object) }));
  });

  it('crea con POST y body JSON', async () => {
    const created = { id: 3, name: 'a', description: 'b' };
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse(201, created));
    const api = createPostsApi({ fetchFn });

    await expect(api.create({ name: 'a', description: 'b' })).resolves.toEqual(created);
    const [url, options] = fetchFn.mock.calls[0];
    expect(url).toBe('/api/posts');
    expect(options.method).toBe('POST');
    expect(options.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(options.body)).toEqual({ name: 'a', description: 'b' });
  });

  it('elimina con DELETE /posts/:id', async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse(200, { id: 7 }));
    const api = createPostsApi({ fetchFn });

    await expect(api.remove(7)).resolves.toEqual({ id: 7 });
    expect(fetchFn).toHaveBeenCalledWith('/api/posts/7', expect.objectContaining({ method: 'DELETE' }));
  });

  it('convierte la respuesta de error de la API en ApiError', async () => {
    const fetchFn = vi.fn().mockResolvedValue(
      jsonResponse(400, { error: { message: 'Datos inválidos', details: [{ field: 'name' }] } }),
    );
    const api = createPostsApi({ fetchFn });

    const error = await api.create({}).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ message: 'Datos inválidos', status: 400, details: [{ field: 'name' }] });
  });

  it('informa cuando no hay conexión con el servidor', async () => {
    const api = createPostsApi({ fetchFn: vi.fn().mockRejectedValue(new TypeError('Failed to fetch')) });
    await expect(api.list()).rejects.toThrow('No se pudo conectar con el servidor');
  });
});
