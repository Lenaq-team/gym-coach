import { useNavigate, useSearchParams } from 'react-router-dom'
import { useRoutines } from '@/hooks/useRoutines'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ClipboardList } from 'lucide-react'
import { DIFFICULTY_LABELS } from '@/constants/routine.const'

const LIBRARY_TABS = [
  { key: 'mine', label: 'Mis Rutinas' },
  { key: 'templates', label: 'Plantillas' },
]

/**
 * Routine template library (the coach's own "Mis Rutinas" + "Plantillas").
 * Rendered inside the Rutinas shell's "Rutinas" tab.
 */
export function RoutinesSection({ coachId }) {
  const navigate = useNavigate()
  const { data: routines, isLoading } = useRoutines(coachId)
  const [searchParams, setSearchParams] = useSearchParams()

  const libraryTab = searchParams.get('library') === 'templates' ? 'templates' : 'mine'

  function setLibraryTab(tab) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.set('library', tab)
      return next
    })
  }

  const filtered = routines?.filter((r) =>
    libraryTab === 'templates' ? r.is_template : !r.is_template
  )

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Rutinas</h2>
        <Button size="sm" onClick={() => navigate('/coach/routines/new')}>
          + Nueva Rutina
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-zinc-800 p-1 rounded-lg">
        {LIBRARY_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setLibraryTab(tab.key)}
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
              libraryTab === tab.key
                ? 'bg-zinc-700 text-white'
                : 'text-zinc-400 hover:text-zinc-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {isLoading && (
        <>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </>
      )}

      {/* Empty state */}
      {!isLoading && filtered?.length === 0 && (
        <EmptyState
          icon={ClipboardList}
          title={libraryTab === 'templates' ? 'Sin plantillas' : 'Sin rutinas'}
          description={
            libraryTab === 'templates'
              ? 'Aún no tienes plantillas. Crea una rutina y márcala como plantilla.'
              : 'Crea tu primera rutina con el botón + Nueva Rutina.'
          }
          action={
            <Button size="sm" onClick={() => navigate('/coach/routines/new')}>
              + Nueva Rutina
            </Button>
          }
        />
      )}

      {/* Routine cards */}
      {!isLoading && filtered?.length > 0 && (
        <div className="space-y-3 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-3">
          {filtered.map((routine) => (
            <Card
              key={routine.id}
              className="cursor-pointer hover:bg-zinc-800/50 transition-colors"
              onClick={() => navigate(`/coach/routines/${routine.id}`)}
            >
              <div className="space-y-2">
                <h3 className="font-semibold text-white">{routine.name}</h3>
                {routine.goal && (
                  <p className="text-sm text-zinc-400">{routine.goal}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  {routine.difficulty_level && (
                    <Badge variant="default">
                      {DIFFICULTY_LABELS[routine.difficulty_level] ?? routine.difficulty_level}
                    </Badge>
                  )}
                  {routine.days_per_week && (
                    <Badge variant="default">{routine.days_per_week} días/sem</Badge>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
