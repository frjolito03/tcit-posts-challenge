import { describe, expect, it } from 'vitest';
import { setupStore } from '../src/app/store';
import { fetchPosts, nameFilterChanged, selectVisiblePosts } from '../src/features/posts/postsSlice';
import { createFakeApi } from './helpers';

describe('postsSlice', () => {
  it('ignora un segundo fetchPosts mientras el primero está en curso o ya terminó', async () => {
    const postsApi = createFakeApi([{ id: 1, name: 'A', description: 'a' }]);
    const store = setupStore({ postsApi });

    await Promise.all([store.dispatch(fetchPosts()), store.dispatch(fetchPosts())]);
    await store.dispatch(fetchPosts());

    expect(postsApi.list).toHaveBeenCalledTimes(1);
    expect(store.getState().posts.items).toHaveLength(1);
  });

  it('filtra por nombre sin distinguir mayúsculas e ignora espacios', () => {
    const store = setupStore({
      postsApi: createFakeApi(),
      preloadedState: {
        posts: {
          items: [
            { id: 1, name: 'Hola Mundo', description: '' },
            { id: 2, name: 'Adiós', description: '' },
          ],
          listStatus: 'succeeded', listError: null, creating: false,
          deletingIds: [], actionError: null, nameFilter: '',
        },
      },
    });

    store.dispatch(nameFilterChanged('  MUNDO '));
    expect(selectVisiblePosts(store.getState()).map((p) => p.id)).toEqual([1]);

    store.dispatch(nameFilterChanged(''));
    expect(selectVisiblePosts(store.getState())).toHaveLength(2);
  });
});
