import { Outlet, useNavigation } from 'react-router';
import { LegalLinks } from './LegalLinks';
import { AppHeader } from './AppHeader';
import { Sidebar } from './Sidebar';

/** Structure commune des pages de l'application. */
export function AppLayout() {
  // Page chargée à la demande (lazy) : son code est en cours de téléchargement
  const isLoadingPage = useNavigation().state === 'loading';
  return (
    <div className="flex min-h-dvh flex-col bg-structure">
      {isLoadingPage && (
        <div
          className="fixed inset-x-0 top-0 z-30 h-1 bg-accent motion-safe:animate-pulse"
          aria-hidden="true"
        />
      )}
      <p role="status" className="sr-only">
        {isLoadingPage ? 'Chargement de la page…' : ''}
      </p>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-surface focus:p-3 focus:text-structure"
      >
        Aller au contenu
      </a>
      <AppHeader />
      <div className="flex flex-1 flex-col md:flex-row">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col bg-page pb-16 text-structure md:mr-3 md:rounded-t-2xl md:pb-0">
          <main id="content" tabIndex={-1} className="flex-1 p-4 md:p-8">
            <Outlet />
          </main>
          <footer className="space-y-1 p-4 text-center text-sm text-interaction">
            <LegalLinks />
            <p>© {new Date().getFullYear()} Oriaa</p>
          </footer>
        </div>
      </div>
    </div>
  );
}
