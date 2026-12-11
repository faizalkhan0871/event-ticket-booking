import { NavLink } from 'react-router';
import { useAuth } from '../auth/AuthContext';

export function Header() {
  const { user, signOut } = useAuth();

  return (
    <header className="bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4">
        <NavLink to="/" className="font-display text-2xl font-extrabold">
          Stubbed
        </NavLink>
        {user && (
          <>
            <nav className="flex flex-wrap gap-1">
              <NavLink to="/" end className="nav-link">
                Events
              </NavLink>
              <NavLink to="/bookings" className="nav-link">
                My bookings
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className="nav-link">
                  Manage events
                </NavLink>
              )}
            </nav>
            <div className="ml-auto flex items-center gap-3">
              <span className="text-white/80">{user.name}</span>
              <button type="button" className="nav-link" onClick={signOut}>
                Log out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
