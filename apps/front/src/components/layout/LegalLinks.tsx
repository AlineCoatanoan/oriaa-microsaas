import { Link } from 'react-router';
import { legalPages } from './legal-pages';

/** Liens vers les pages légales, en pied de page. */
export function LegalLinks({ className }: { className?: string }) {
  return (
    <nav aria-label="Informations légales" className={className}>
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {legalPages.map(({ to, label }) => (
          <li key={to}>
            <Link
              to={to}
              className="inline-flex min-h-6 items-center underline-offset-2 hover:underline"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
