import { NavLink } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { coachNavItems, clientNavItems } from '@/constants/nav.const'

export const Sidebar = () => {
  const role = useAuthStore((state) => state.role)
  const isCoach = role === 'coach' || role === 'admin'

  const navItems = isCoach ? coachNavItems : clientNavItems

  return (
    <aside className="hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 md:w-60 md:bg-[#0F0F0F] md:border-r md:border-zinc-800 z-40">
      <div className="h-16 flex items-center px-6 border-b border-zinc-800">
        <img src="/logo.png" alt="Santiago Ruiz - Entrenador Personal" className="h-14 w-auto" />
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                isActive
                  ? 'bg-accent/10 text-accent font-semibold'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5" strokeWidth={2} />
            <span className="text-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
