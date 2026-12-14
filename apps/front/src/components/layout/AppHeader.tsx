import { UserRound } from 'lucide-react';
import { Link } from 'react-router';
import logo from '@/assets/logo.svg';

export function AppHeader() {
  return (
    <header className="flex h-16 items-center justify-between gap-4 bg-structure px-4 text-white md:sticky md:top-0 md:z-20">
      <Link to="/" className="flex shrink-0 items-center gap-2 md:w-60">
        <img src={logo} alt="" width={66} height={57} />
        <span className="font-title text-2xl font-semibold">Oriaa</span>
      </Link>

      <div className="flex min-w-0 items-center gap-4">
        <Link
          to="/profile"
          aria-label="Mon profil"
          className="flex size-10 items-center justify-center rounded-full hover:bg-interaction"
        >
          <UserRound className="size-6" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
