import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchPosts } from './features/posts/postsSlice';
import PostFilter from './features/posts/components/PostFilter';
import PostList from './features/posts/components/PostList';
import PostForm from './features/posts/components/PostForm';
import ActionError from './features/posts/components/ActionError';

export default function App() {
  const dispatch = useDispatch();

  // La lista se pide una sola vez al cargar la vista.
  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  return (
    <main className="container">
      <h1>Posts</h1>
      <PostFilter />
      <ActionError />
      <PostList />
      <PostForm />
    </main>
  );
}
