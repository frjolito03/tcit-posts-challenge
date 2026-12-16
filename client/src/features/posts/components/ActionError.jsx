import { useDispatch, useSelector } from 'react-redux';
import { actionErrorDismissed, selectPostsState } from '../postsSlice';

export default function ActionError() {
  const dispatch = useDispatch();
  const { actionError } = useSelector(selectPostsState);
  if (!actionError) return null;

  return (
    <div className="alert" role="alert">
      <span>{actionError}</span>
      <button type="button" className="link" onClick={() => dispatch(actionErrorDismissed())}>
        Cerrar
      </button>
    </div>
  );
}
