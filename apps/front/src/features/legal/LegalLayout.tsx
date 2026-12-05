import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import logo from '@/assets/logo.svg';
import { legalPages } from '@/components/layout/legal-pages';
import { cn } from '@/lib/utils';
import { LEGAL_INFO } from './legal-info';

/**
 * Mise en page des pages légales : lisibles sans être connecté,
 * avec un menu pour passer de l'une à l'autre.
 */
export function LegalLayout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-page text-structure">
      <title>{`${title} – Oriaa`}</title>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-surface focus:p-3"
      >
        Aller au contenu
      </a>

      <header className="bg-structure text-white">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          {/* Accueil de l'application, ou connexion si personne n'est connecté */}
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="" width={36} height={31} />
            <span className="font-title text-xl font-semibold">Oriaa</span>
            <span className="sr-only"> : retour à l'application</span>
          </Link>
          <nav aria-label="Pages légales">
            <ul className="flex flex-wrap gap-1 text-sm">
              {legalPages.map(({ to, label }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex min-h-11 items-center rounded-lg px-3 hover:bg-white/10',
                        isActive && 'bg-white/15 font-semibold',
                      )
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main
        id="content"
        tabIndex={-1}
        className="mx-auto max-w-3xl space-y-8 px-4 py-8 outline-none md:py-12"
      >
        <h1>{title}</h1>
        {children}
        <p className="text-sm text-muted">
          Dernière mise à jour : {LEGAL_INFO.updatedAt}.
        </p>
      </main>
    </div>
  );
}

/** Partie d'une page légale : un titre et son texte. */
export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3 leading-relaxed">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** Liste à puces dans une page légale. */
export function LegalList({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-1 pl-6">{children}</ul>;
}

/** Lien externe ou e-mail, souligné pour se distinguer du texte. */
export function LegalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className="font-medium break-words text-interaction underline underline-offset-2"
    >
      {children}
    </a>
  );
}

/** Adresse de contact, cliquable. */
export function ContactEmail() {
  return (
    <LegalLink href={`mailto:${LEGAL_INFO.contactEmail}`}>
      {LEGAL_INFO.contactEmail}
    </LegalLink>
  );
}

/** Hébergeur, ou une mention honnête tant que l'application n'est pas en ligne. */
export function HostingInfo() {
  const { hosting } = LEGAL_INFO;
  if (!hosting) {
    return (
      <p>
        L'application n'est pas encore mise en ligne : l'hébergeur et le lieu
        d'hébergement des données seront indiqués ici lors de la mise en
        production.
      </p>
    );
  }
  return (
    <p>
      {hosting.name}, {hosting.address}
      {hosting.phone && `, ${hosting.phone}`}. Données hébergées :{' '}
      {hosting.location}.
    </p>
  );
}
