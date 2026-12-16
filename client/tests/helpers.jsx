import { StrictMode } from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { vi } from 'vitest';
import { setupStore } from '../src/app/store';

// Doble de la API: mismas funciones que el adaptador HTTP, con respuestas controladas.
export function createFakeApi(initialPosts = []) {
  let posts = [...initialPosts];
  let nextId = Math.max(0, ...posts.map((p) => p.id)) + 1;
  return {
    list: vi.fn(async () => [...posts]),
    create: vi.fn(async ({ name, description }) => {
      const post = { id: nextId++, name, description, createdAt: new Date().toISOString() };
      posts = [post, ...posts];
      return post;
    }),
    remove: vi.fn(async (id) => {
      const post = posts.find((p) => p.id === id);
      posts = posts.filter((p) => p.id !== id);
      return post;
    }),
  };
}

// Renderiza con StrictMode, igual que en producción (monta los efectos dos veces en dev).
export function renderWithStore(ui, { postsApi = createFakeApi() } = {}) {
  const store = setupStore({ postsApi });
  return {
    store,
    postsApi,
    ...render(
      <StrictMode>
        <Provider store={store}>{ui}</Provider>
      </StrictMode>,
    ),
  };
}
