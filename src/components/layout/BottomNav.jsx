import { NavLink } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { coachNavItems, clientNavItems } from '@/constants/nav.const'

export const BottomNav = () => {
  const role = useAuthStore((state) => state.role)
  const isCoach = role === 'coach' || role === 'admin'

  const navItems = isCoach ? coachNavItems : clientNavItems

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#1A1A1A] border-t border-zinc-800 safe-bottom">
      <div className="max-w-mobile mx-auto flex justify-around">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-2 px-3 min-h-[48px] flex-1 ${
                isActive ? 'text-accent' : 'text-zinc-400'
              }`
            }
          >
            <item.icon className="w-5 h-5 mb-0.5" strokeWidth={2} />
            <span className="text-xs">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
