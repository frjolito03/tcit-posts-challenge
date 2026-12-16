import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { nameFilterChanged, selectNameFilter } from '../postsSlice';

export default function PostFilter() {
  const dispatch = useDispatch();
  const [term, setTerm] = useState(useSelector(selectNameFilter));

  function handleSubmit(event) {
    event.preventDefault();
    dispatch(nameFilterChanged(term));
  }

  return (
    <form className="row" role="search" onSubmit={handleSubmit}>
      <input
        type="search"
        aria-label="Filtro de nombre"
        placeholder="Filtro de Nombre"
        value={term}
        onChange={(event) => setTerm(event.target.value)}
      />
      <button type="submit">Buscar</button>
    </form>
  );
}
