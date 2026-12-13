import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { ForgotPasswordPage } from './ForgotPasswordPage';

function renderPage() {
  const router = createMemoryRouter(
    [{ path: '/forgot-password', element: <ForgotPasswordPage /> }],
    { initialEntries: ['/forgot-password'] },
  );

  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

function submit(email: string) {
  fireEvent.change(screen.getByLabelText('Adresse e-mail'), {
    target: { value: email },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Recevoir le lien' }));
}

describe('ForgotPasswordPage', () => {
  it("refuse une adresse invalide sans appeler l'API", () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    renderPage();

    submit('pas-une-adresse');

    expect(
      screen.getByText('Saisissez une adresse e-mail valide.'),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('confirme la demande et place le focus sur le nouveau titre', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        new Response(JSON.stringify({ message: 'ok' }), { status: 200 }),
      );
    renderPage();

    submit('marie@oriaa.test');

    const heading = await screen.findByRole('heading', {
      name: 'Vérifiez vos e-mails',
    });
    expect(heading).toHaveFocus();
    expect(screen.getByText('marie@oriaa.test')).toBeInTheDocument();
    // Le formulaire a disparu
    expect(screen.queryByLabelText('Adresse e-mail')).not.toBeInTheDocument();

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/auth/forgot-password');
    expect(JSON.parse(options?.body as string)).toEqual({
      email: 'marie@oriaa.test',
    });
  });

  it("affiche l'erreur renvoyée par l'API", async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          error: { message: 'Trop de demandes. Réessayez dans 15 minutes.' },
        }),
        { status: 429 },
      ),
    );
    renderPage();

    submit('marie@oriaa.test');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Trop de demandes. Réessayez dans 15 minutes.',
    );
    // Le formulaire reste affiché pour réessayer plus tard
    expect(screen.getByLabelText('Adresse e-mail')).toBeInTheDocument();
  });
});
