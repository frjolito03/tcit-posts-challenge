import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createPost, selectPostsState } from '../postsSlice';

// Mismos límites que valida la API.
const NAME_MAX = 100;
const DESCRIPTION_MAX = 500;

export default function PostForm() {
  const dispatch = useDispatch();
  const { creating } = useSelector(selectPostsState);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const canSubmit = name.trim() !== '' && description.trim() !== '' && !creating;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit) return;

    const result = await dispatch(
      createPost({ name: name.trim(), description: description.trim() }),
    );
    if (createPost.fulfilled.match(result)) {
      setName('');
      setDescription('');
    }
  }

  return (
    <form className="row" aria-label="Crear post" onSubmit={handleSubmit}>
      <input
        aria-label="Nombre"
        placeholder="Nombre"
        maxLength={NAME_MAX}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <input
        aria-label="Descripción"
        placeholder="Descripción"
        maxLength={DESCRIPTION_MAX}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <button type="submit" disabled={!canSubmit}>
        {creating ? 'Creando…' : 'Crear'}
      </button>
    </form>
  );
}
