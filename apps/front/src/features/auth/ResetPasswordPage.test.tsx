import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { ResetPasswordPage } from './ResetPasswordPage';

const NEW_PASSWORD = 'NouveauMotDePasse1!';

/** Page de connexion simplifiée : affiche le message reçu. */
function LoginStub() {
  const state = useLocation().state as { message?: string } | null;
  return <p>{state?.message}</p>;
}

function renderPage(url = '/reset-password?token=jeton-de-test') {
  const router = createMemoryRouter(
    [
      { path: '/reset-password', element: <ResetPasswordPage /> },
      { path: '/login', element: <LoginStub /> },
    ],
    { initialEntries: [url] },
  );

  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

function submit(password: string, confirm: string) {
  fireEvent.change(screen.getByLabelText('Nouveau mot de passe'), {
    target: { value: password },
  });
  fireEvent.change(screen.getByLabelText('Confirmer le nouveau mot de passe'), {
    target: { value: confirm },
  });
  fireEvent.click(
    screen.getByRole('button', { name: 'Enregistrer le mot de passe' }),
  );
}

describe('ResetPasswordPage', () => {
  it('signale un lien sans jeton et propose une nouvelle demande', () => {
    renderPage('/reset-password');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Ce lien est incomplet.',
    );
    expect(
      screen.getByRole('link', { name: 'Faire une nouvelle demande' }),
    ).toHaveAttribute('href', '/forgot-password');
    expect(
      screen.queryByLabelText('Nouveau mot de passe'),
    ).not.toBeInTheDocument();
  });

  it("refuse un mot de passe trop court ou une confirmation différente sans appeler l'API", () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    renderPage();

    submit('Court1!', 'Autre1!');

    expect(
      screen.getByText('Le mot de passe doit contenir au moins 12 caractères.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Les deux mots de passe ne correspondent pas.'),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('envoie le jeton du lien et renvoie vers la connexion avec un message', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 204 }));
    renderPage();

    submit(NEW_PASSWORD, NEW_PASSWORD);

    expect(
      await screen.findByText(
        'Votre mot de passe a été modifié. Vous pouvez vous connecter.',
      ),
    ).toBeInTheDocument();
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/auth/reset-password');
    expect(JSON.parse(options?.body as string)).toEqual({
      token: 'jeton-de-test',
      password: NEW_PASSWORD,
    });
  });

  it("affiche l'erreur d'un lien expiré ou déjà utilisé", async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          error: {
            message:
              "Ce lien n'est plus valide. Faites une nouvelle demande de mot de passe oublié.",
          },
        }),
        { status: 400 },
      ),
    );
    renderPage();

    submit(NEW_PASSWORD, NEW_PASSWORD);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "Ce lien n'est plus valide. Faites une nouvelle demande de mot de passe oublié.",
    );
  });
});
