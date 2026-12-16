import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App';
import { setupStore } from './app/store';
import { createPostsApi } from './api/postsApi';
import './styles.css';

const store = setupStore({
  postsApi: createPostsApi({ baseUrl: import.meta.env.VITE_API_URL ?? '/api' }),
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
