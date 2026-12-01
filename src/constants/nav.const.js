import { Home, Users, ClipboardList, MessageCircle, User, Dumbbell, Calendar, BarChart3 } from 'lucide-react'

export const coachNavItems = [
  { path: '/coach/dashboard', label: 'Inicio', icon: Home },
  { path: '/coach/clients', label: 'Clientes', icon: Users },
  { path: '/coach/routines', label: 'Entrenamiento', icon: ClipboardList },
  { path: '/coach/messages', label: 'Mensajes', icon: MessageCircle },
  { path: '/coach/profile', label: 'Perfil', icon: User },
]

export const clientNavItems = [
  { path: '/client/home', label: 'Hoy', icon: Dumbbell },
  { path: '/client/plan', label: 'Mi Plan', icon: Calendar },
  { path: '/client/metrics', label: 'Métricas', icon: BarChart3 },
  { path: '/client/messages', label: 'Mensajes', icon: MessageCircle },
  { path: '/client/profile', label: 'Perfil', icon: User },
]
