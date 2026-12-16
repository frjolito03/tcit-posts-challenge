import { configureStore } from '@reduxjs/toolkit';
import postsReducer from '../features/posts/postsSlice';

// La API se inyecta: en la app es el adaptador HTTP, en los tests un doble.
export function setupStore({ postsApi, preloadedState } = {}) {
  return configureStore({
    reducer: { posts: postsReducer },
    preloadedState,
    middleware: (getDefault) => getDefault({ thunk: { extraArgument: { postsApi } } }),
  });
}
