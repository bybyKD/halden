import {NavLink, Outlet, useLocation} from 'react-router-dom';
import {
  Building2,
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Settings,
  SquareKanban,
  Users,
} from 'lucide-react';
import {useAuth} from '../../lib/auth';
import {LogoMark} from '../../components/brand/Logo';
import {Avatar} from '../../components/ui/Avatar';
import {ROLE_LABEL} from '../../lib/format';
import {cn} from '../../lib/cn';

const NAV = [
  {to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true},
  {to: '/app/contacts', label: 'Contacts', icon: Users, end: false},
  {to: '/app/companies', label: 'Companies', icon: Building2, end: false},
  {to: '/app/deals', label: 'Deals', icon: SquareKanban, end: false},
  {to: '/app/activities', label: 'Activities', icon: CalendarCheck, end: false},
  {to: '/app/settings', label: 'Settings', icon: Settings, end: false},
];

const TITLES: Record<string, string> = {
  '/app': 'Dashboard',
  '/app/contacts': 'Contacts',
  '/app/companies': 'Companies',
  '/app/deals': 'Deals',
  '/app/activities': 'Activities',
  '/app/settings': 'Settings',
};

function navClass(active: boolean) {
  return cn(
    'flex items-center gap-3 border-l-2 px-5 py-2.5 text-[14px] font-medium transition-colors duration-200 ease-halden',
    active
      ? 'border-blue bg-[#f3f8fe] text-ink'
      : 'border-transparent text-muted hover:bg-[#f7f8fa] hover:text-ink'
  );
}

export function AppShell() {
  const {user, logout} = useAuth();
  const location = useLocation();
  const title = TITLES[location.pathname] ?? 'Halden';

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-hairline bg-paper md:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-hairline px-5">
          <LogoMark />
          <span className="text-[20px] font-medium tracking-[-0.03em] text-ink">Halden</span>
          <span className="ml-auto border border-hairline px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
            CRM
          </span>
        </div>

        <nav className="mt-3 flex flex-1 flex-col gap-0.5">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({isActive}) => navClass(isActive)}>
              <item.icon size={17} strokeWidth={1.8} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-hairline p-4">
          <div className="flex items-center gap-3">
            <Avatar name={user?.fullName ?? 'User'} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-medium text-ink">{user?.fullName}</p>
              <p className="truncate text-[12px] text-muted">{user ? ROLE_LABEL[user.role] : ''}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              aria-label="Sign out"
              className="grid h-8 w-8 place-items-center border border-hairline text-muted transition-colors duration-200 ease-halden hover:bg-[#f4f5f7] hover:text-ink"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      <div className="md:pl-[248px]">
        <header className="sticky top-0 z-30 border-b border-hairline bg-paper/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-4 px-5 md:px-7">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 md:hidden">
                <LogoMark />
                <span className="text-[18px] font-medium tracking-[-0.03em] text-ink">Halden</span>
              </div>
              <h1 className="hidden font-serif text-[24px] font-normal tracking-[-0.02em] text-ink md:block">
                {title}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-[13px] font-medium leading-tight text-ink">{user?.fullName}</p>
                <p className="text-[11.5px] leading-tight text-muted">{user ? ROLE_LABEL[user.role] : ''}</p>
              </div>
              <Avatar name={user?.fullName ?? 'User'} size="sm" />
              <button
                type="button"
                onClick={logout}
                className="border border-hairline px-3 py-1.5 text-[13px] font-medium text-ink transition-colors duration-200 ease-halden hover:bg-[#f4f5f7] md:hidden"
              >
                Sign out
              </button>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto border-t border-hairline px-3 py-2 md:hidden">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({isActive}) =>
                  cn(
                    'whitespace-nowrap px-3 py-1.5 text-[13px] font-medium transition-colors duration-200 ease-halden',
                    isActive ? 'bg-blue text-white' : 'text-muted hover:text-ink'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-[1400px] px-5 py-6 md:px-7 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
