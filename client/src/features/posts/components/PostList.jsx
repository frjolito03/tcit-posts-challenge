import { useDispatch, useSelector } from 'react-redux';
import { deletePost, fetchPosts, selectPostsState, selectVisiblePosts } from '../postsSlice';

export default function PostList() {
  const dispatch = useDispatch();
  const { listStatus, listError, deletingIds, nameFilter, items } = useSelector(selectPostsState);
  const posts = useSelector(selectVisiblePosts);

  if (listStatus === 'idle' || listStatus === 'loading') {
    return <p className="status" role="status">Cargando posts…</p>;
  }

  if (listStatus === 'failed') {
    return (
      <div className="alert" role="alert">
        <span>No se pudieron cargar los posts: {listError}</span>
        <button type="button" onClick={() => dispatch(fetchPosts())}>
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Nombre</th>
          <th scope="col">Descripción</th>
          <th scope="col">Acción</th>
        </tr>
      </thead>
      <tbody>
        {posts.length === 0 ? (
          <tr>
            <td colSpan={3} className="empty">
              {items.length === 0 ? 'Aún no hay posts' : `Ningún post coincide con "${nameFilter}"`}
            </td>
          </tr>
        ) : (
          posts.map((post) => {
            const deleting = deletingIds.includes(post.id);
            return (
              <tr key={post.id}>
                <td>{post.name}</td>
                <td>{post.description}</td>
                <td>
                  <button
                    type="button"
                    className="danger"
                    aria-label={`Eliminar ${post.name}`}
                    disabled={deleting}
                    onClick={() => dispatch(deletePost(post.id))}
                  >
                    {deleting ? 'Eliminando…' : 'Eliminar'}
                  </button>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
}
