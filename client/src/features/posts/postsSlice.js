import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';

// Los thunks reciben la API por inyección (extraArgument del store),
// así la lógica no depende de fetch y se prueba con un doble.

export const fetchPosts = createAsyncThunk(
  'posts/fetchAll',
  async (_, { extra, rejectWithValue }) => {
    try {
      return await extra.postsApi.list();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
  {
    // Un solo GET por carga de la vista: se ignoran llamadas repetidas
    // (p. ej. el doble montaje de StrictMode). Solo se reintenta tras un error.
    condition: (_, { getState }) => ['idle', 'failed'].includes(getState().posts.listStatus),
  },
);

export const createPost = createAsyncThunk(
  'posts/create',
  async (post, { extra, rejectWithValue }) => {
    try {
      return await extra.postsApi.create(post);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const deletePost = createAsyncThunk(
  'posts/delete',
  async (id, { extra, rejectWithValue }) => {
    try {
      return await extra.postsApi.remove(id);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

const initialState = {
  items: [],
  listStatus: 'idle', // idle | loading | succeeded | failed
  listError: null,
  creating: false,
  deletingIds: [],
  actionError: null,
  nameFilter: '',
};

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    nameFilterChanged(state, action) {
      state.nameFilter = action.payload;
    },
    actionErrorDismissed(state) {
      state.actionError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.listStatus = 'loading';
        state.listError = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.listStatus = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.listStatus = 'failed';
        state.listError = action.payload ?? action.error.message;
      })

      .addCase(createPost.pending, (state) => {
        state.creating = true;
        state.actionError = null;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.creating = false;
        // La API lista del más reciente al más antiguo: el nuevo va primero.
        state.items.unshift(action.payload);
      })
      .addCase(createPost.rejected, (state, action) => {
        state.creating = false;
        state.actionError = action.payload ?? action.error.message;
      })

      .addCase(deletePost.pending, (state, action) => {
        state.deletingIds.push(action.meta.arg);
        state.actionError = null;
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        // Se usa el post que devuelve la API para quitarlo del store.
        state.items = state.items.filter((post) => post.id !== action.payload.id);
        state.deletingIds = state.deletingIds.filter((id) => id !== action.meta.arg);
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.deletingIds = state.deletingIds.filter((id) => id !== action.meta.arg);
        state.actionError = action.payload ?? action.error.message;
      });
  },
});

export const { nameFilterChanged, actionErrorDismissed } = postsSlice.actions;
export default postsSlice.reducer;

// Selectores
export const selectPostsState = (state) => state.posts;
export const selectNameFilter = (state) => state.posts.nameFilter;

// Filtro local por nombre: no hace peticiones, solo deriva del store.
export const selectVisiblePosts = createSelector(
  [(state) => state.posts.items, selectNameFilter],
  (items, nameFilter) => {
    const term = nameFilter.trim().toLowerCase();
    if (!term) return items;
    return items.filter((post) => post.name.toLowerCase().includes(term));
  },
);
