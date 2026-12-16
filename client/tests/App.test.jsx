import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';
import { createFakeApi, renderWithStore } from './helpers';

const seed = [
  { id: 1, name: 'React', description: 'Librería de UI', createdAt: '2026-12-16T10:00:00.000Z' },
  { id: 2, name: 'Redux', description: 'Manejo de estado', createdAt: '2026-12-16T09:00:00.000Z' },
];

const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);

describe('App de Posts', () => {
  it('pide la lista una sola vez por carga, aunque se cree, filtre y elimine', async () => {
    const user = userEvent.setup();
    const { postsApi } = renderWithStore(<App />, { postsApi: createFakeApi(seed) });

    expect(screen.getByRole('status')).toHaveTextContent('Cargando posts');
    expect(await screen.findByText('React')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Nombre'), 'Vite');
    await user.type(screen.getByLabelText('Descripción'), 'Bundler');
    await user.click(screen.getByRole('button', { name: 'Crear' }));
    expect(await screen.findByText('Vite')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Filtro de nombre'), 're');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    await user.click(screen.getByRole('button', { name: 'Eliminar Redux' }));
    await waitFor(() => expect(screen.queryByText('Redux')).not.toBeInTheDocument());

    expect(postsApi.list).toHaveBeenCalledTimes(1);
  });

  it('crea un post con la respuesta de la API y limpia el formulario', async () => {
    const user = userEvent.setup();
    const { postsApi } = renderWithStore(<App />, { postsApi: createFakeApi(seed) });
    await screen.findByText('React');

    const createButton = screen.getByRole('button', { name: 'Crear' });
    expect(createButton).toBeDisabled();

    await user.type(screen.getByLabelText('Nombre'), '  Node  ');
    await user.type(screen.getByLabelText('Descripción'), 'Runtime');
    await user.click(createButton);

    await waitFor(() => expect(rows()[0]).toHaveTextContent('Node'));
    expect(postsApi.create).toHaveBeenCalledWith({ name: 'Node', description: 'Runtime' });
    expect(screen.getByLabelText('Nombre')).toHaveValue('');
    expect(screen.getByLabelText('Descripción')).toHaveValue('');
  });

  it('filtra por nombre localmente al pulsar Buscar, sin llamar a la API', async () => {
    const user = userEvent.setup();
    const { postsApi } = renderWithStore(<App />, { postsApi: createFakeApi(seed) });
    await screen.findByText('React');

    await user.type(screen.getByLabelText('Filtro de nombre'), 'RED');
    expect(rows()).toHaveLength(2); // aún no se aplica
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toHaveTextContent('Redux');

    await user.clear(screen.getByLabelText('Filtro de nombre'));
    await user.type(screen.getByLabelText('Filtro de nombre'), 'xyz{Enter}');
    expect(screen.getByText('Ningún post coincide con "xyz"')).toBeInTheDocument();

    expect(postsApi.list).toHaveBeenCalledTimes(1);
  });

  it('elimina usando el post que devuelve la API', async () => {
    const user = userEvent.setup();
    const { postsApi } = renderWithStore(<App />, { postsApi: createFakeApi(seed) });
    await screen.findByText('React');

    await user.click(screen.getByRole('button', { name: 'Eliminar React' }));

    await waitFor(() => expect(rows()).toHaveLength(1));
    expect(postsApi.remove).toHaveBeenCalledWith(1);
    expect(rows()[0]).toHaveTextContent('Redux');
  });

  it('muestra un estado vacío cuando no hay posts', async () => {
    renderWithStore(<App />, { postsApi: createFakeApi([]) });
    expect(await screen.findByText('Aún no hay posts')).toBeInTheDocument();
  });

  it('muestra el error de carga y permite reintentar', async () => {
    const user = userEvent.setup();
    const postsApi = createFakeApi(seed);
    postsApi.list.mockRejectedValueOnce(new Error('No se pudo conectar con el servidor'));
    renderWithStore(<App />, { postsApi });

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo conectar con el servidor');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('React')).toBeInTheDocument();
    expect(postsApi.list).toHaveBeenCalledTimes(2);
  });

  it('muestra el error de la API al crear y conserva lo escrito', async () => {
    const user = userEvent.setup();
    const postsApi = createFakeApi(seed);
    postsApi.create = vi.fn().mockRejectedValue(new Error('Datos inválidos'));
    renderWithStore(<App />, { postsApi });
    await screen.findByText('React');

    await user.type(screen.getByLabelText('Nombre'), 'X');
    await user.type(screen.getByLabelText('Descripción'), 'Y');
    await user.click(screen.getByRole('button', { name: 'Crear' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Datos inválidos');
    expect(screen.getByLabelText('Nombre')).toHaveValue('X');

    await user.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('muestra el error de la API al eliminar y mantiene el post', async () => {
    const user = userEvent.setup();
    const postsApi = createFakeApi(seed);
    postsApi.remove = vi.fn().mockRejectedValue(new Error('Post no encontrado'));
    renderWithStore(<App />, { postsApi });
    await screen.findByText('React');

    await user.click(screen.getByRole('button', { name: 'Eliminar React' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Post no encontrado');
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Eliminar React' })).toBeEnabled();
  });
});
