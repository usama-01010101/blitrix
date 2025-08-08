import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import Avatar from '../ui/Avatar'
import { useTheme } from '../../theme/ThemeContext'
import { getDisplayName } from '../../data/profile'

function NavItem({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
          isActive
            ? 'bg-[var(--sidebar-active-bg)] text-primary'
            : 'text-[var(--sidebar-text)] hover:bg-[var(--sidebar-active-bg)] hover:text-primary'
        }`
      }
      end
    >
      {children}
    </NavLink>
  )
}

export default function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true, state: { from: location } })
  }

  const displayName = getDisplayName()

  return (
    <div className="fixed inset-0 overflow-hidden grid grid-cols-[260px_1fr] bg-app">
      <aside className="h-full overflow-y-auto border-r p-4 flex flex-col gap-4" style={{ background: 'var(--sidebar-surface)', borderColor: 'var(--sidebar-border)', color: 'var(--sidebar-text)' }}>
        <div className="flex items-center justify-center">
          <img src="/src/assets/logo.png" alt="Builtrix" className="h-14 w-18 w-auto logo-shadow" />
        </div>
        <nav className="flex flex-col gap-1 mt-2">
          <NavItem to="/">Dashboard</NavItem>
          <NavItem to="/profile">User Profile</NavItem>
        </nav>
        <div className="mt-auto flex items-center justify-between gap-3 px-2">
          <div className="flex items-center gap-2">
            <Avatar name={displayName} size={36} />
            <div className="leading-tight">
              <div className="text-sm text-primary font-medium truncate max-w-[120px]">{displayName}</div>
              <div className="text-xs text-muted truncate max-w-[140px]">{user?.email}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="text-xs text-muted hover:text-primary cursor-pointer">Logout</button>
        </div>
      </aside>
      <main className="relative h-full overflow-y-auto p-0">
        <header className="sticky top-0 z-10 flex items-center justify-between px-6 py-3 border-b" style={{ borderColor: 'var(--app-border)', background: 'var(--header-surface)' }}>
          <button
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs border-app text-muted hover:text-primary hover:bg-white/10"
            aria-label="Toggle theme"
            title="Toggle theme"
          >
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <div className="absolute left-1/2 -translate-x-1/2 text-sm">
            <span className="text-primary font-medium">Welcome</span>
            <span className="text-muted">, {displayName}</span>
          </div>
        </header>
        <div className="pr-2 pl-2 md:pt-5">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

