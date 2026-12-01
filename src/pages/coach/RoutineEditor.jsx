import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { AlertTriangle, Calendar, ArrowLeft } from 'lucide-react'
import { useRoutine } from '@/hooks/useRoutines'
import { GOAL_LABELS, DIFFICULTY_LABELS } from '@/constants/routine.const'
import { DayCard } from '@/components/coach/routine-editor/DayCard'
import { AddDayModal } from '@/components/coach/routine-editor/AddDayModal'

export default function RoutineEditor() {
  const { routineId } = useParams()
  const navigate = useNavigate()
  const [dayModalOpen, setDayModalOpen] = useState(false)

  const { data: routine, isLoading, isError } = useRoutine(routineId)

  const days = [...(routine?.routine_days ?? [])].sort((a, b) => a.order_index - b.order_index)

  if (isLoading) {
    return (
      <PageWrapper title="Editor de rutina" showNav={false} containerClassName="md:max-w-2xl">
        <div className="space-y-4 pt-2">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </PageWrapper>
    )
  }

  if (isError || !routine) {
    return (
      <PageWrapper title="Editor de rutina" showNav={false} containerClassName="md:max-w-2xl">
        <EmptyState
          icon={AlertTriangle}
          title="No se pudo cargar la rutina"
          description="Intenta de nuevo o regresa al listado."
          action={
            <Button variant="secondary" onClick={() => navigate('/coach/routines')}>
              Volver
            </Button>
          }
        />
      </PageWrapper>
    )
  }

  return (
    <PageWrapper title="Editor de rutina" showNav={false} containerClassName="md:max-w-2xl">
      {/* Back + routine meta */}
      <div className="pt-2 pb-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-sm text-zinc-400 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>

        <h2 className="text-xl font-bold text-white leading-snug">{routine.name}</h2>
        {routine.description && (
          <p className="text-sm text-zinc-400 mt-1">{routine.description}</p>
        )}

        <div className="flex flex-wrap gap-2 mt-2">
          {routine.goal && (
            <Badge variant="success">{GOAL_LABELS[routine.goal] ?? routine.goal}</Badge>
          )}
          {routine.difficulty_level && (
            <Badge variant="warning">
              {DIFFICULTY_LABELS[routine.difficulty_level] ?? routine.difficulty_level}
            </Badge>
          )}
          {routine.days_per_week && (
            <Badge>{routine.days_per_week} días/semana</Badge>
          )}
          {routine.is_template && (
            <Badge variant="default">Plantilla</Badge>
          )}
        </div>
      </div>

      {/* Days */}
      {days.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="Sin días aún"
          description="Agrega el primer día para comenzar a construir la rutina."
          action={
            <Button variant="primary" onClick={() => setDayModalOpen(true)}>
              Agregar primer día
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {days.map((day) => (
            <DayCard key={day.id} day={day} routineId={routineId} />
          ))}

          {/* Add day button */}
          <button
            type="button"
            onClick={() => setDayModalOpen(true)}
            className="w-full py-3 rounded-xl border border-dashed border-zinc-700 text-sm text-zinc-500 hover:border-accent hover:text-accent transition-colors"
          >
            + Agregar Día
          </button>
        </div>
      )}

      <AddDayModal
        isOpen={dayModalOpen}
        onClose={() => setDayModalOpen(false)}
        routineId={routineId}
        currentDaysCount={days.length}
      />
    </PageWrapper>
  )
}
