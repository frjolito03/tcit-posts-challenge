// Adaptador HTTP de la API de Posts. Es el único módulo que conoce fetch y las URLs;
// el resto de la app depende solo de su interfaz: { list, create, remove }.

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function createPostsApi({ baseUrl = '/api', fetchFn = (...args) => fetch(...args) } = {}) {
  async function request(path, options = {}) {
    let response;
    try {
      response = await fetchFn(`${baseUrl}${path}`, {
        ...options,
        headers: { Accept: 'application/json', ...options.headers },
      });
    } catch {
      throw new ApiError('No se pudo conectar con el servidor', 0);
    }

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const message = body?.error?.message ?? `Error ${response.status}`;
      throw new ApiError(message, response.status, body?.error?.details);
    }
    return body;
  }

  return {
    list: () => request('/posts'),
    create: (post) =>
      request('/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(post),
      }),
    remove: (id) => request(`/posts/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  };
}
