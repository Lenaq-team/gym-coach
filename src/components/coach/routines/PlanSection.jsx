import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ClipboardList, Users, ChevronDown, ChevronUp } from 'lucide-react'
import {
  useClientRoutines,
  useRoutine,
  useClientExerciseConfigs,
  useUpdateClientRoutine,
} from '@/hooks/useRoutines'
import { AssignRoutineModal } from '@/components/coach/AssignRoutineModal'
import { DayCard } from '@/components/coach/routine-editor/DayCard'
import { formatDate } from '@/utils/formatDate'
import { GOAL_LABELS } from '@/constants/routine.const'

/**
 * Per-client plan: assigned routine(s), fully editable in-place via the shared
 * DayCard/SectionBlock/ExerciseRow editor components (with the per-client
 * override layer enabled).
 */
export function PlanSection({ clientId, coachId }) {
  const [assignOpen, setAssignOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [selectedIdx, setSelectedIdx] = useState(0)

  const { data: clientRoutines, isLoading } = useClientRoutines(clientId)

  if (!clientId) {
    return (
      <EmptyState
        icon={Users}
        title="Selecciona un cliente"
        description="Elige un cliente arriba para ver y editar su plan"
      />
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    )
  }

  const activeRoutines = clientRoutines?.filter((cr) => cr.is_active) ?? []
  const pastRoutines = clientRoutines?.filter((cr) => !cr.is_active) ?? []
  const safeIdx = Math.min(selectedIdx, Math.max(0, activeRoutines.length - 1))
  const selected = activeRoutines[safeIdx]

  return (
    <div className="space-y-4">
      {activeRoutines.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Sin plan activo"
          description="Asigna una rutina a este cliente para comenzar a construir su plan"
          action={
            <Button variant="primary" onClick={() => setAssignOpen(true)}>
              + Asignar rutina
            </Button>
          }
        />
      ) : (
        <>
          {activeRoutines.length > 1 && (
            <div className="flex gap-1 bg-zinc-800 p-1 rounded-xl overflow-x-auto">
              {activeRoutines.map((cr, idx) => (
                <button
                  key={cr.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`flex-1 min-w-0 py-1.5 px-3 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    idx === safeIdx
                      ? 'bg-zinc-700 text-white'
                      : 'text-zinc-400 hover:text-zinc-300'
                  }`}
                >
                  {cr.routine?.name ?? `Rutina ${idx + 1}`}
                </button>
              ))}
            </div>
          )}

          <ClientRoutineEditor clientRoutine={selected} />

          <div className="flex justify-end">
            <Button variant="secondary" size="sm" onClick={() => setAssignOpen(true)}>
              + Asignar otra rutina
            </Button>
          </div>
        </>
      )}

      {pastRoutines.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setHistoryOpen((v) => !v)}
            className="flex items-center gap-1 text-sm text-zinc-500 hover:text-white transition-colors"
          >
            Historial ({pastRoutines.length})
            {historyOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {historyOpen && (
            <div className="space-y-2 mt-2">
              {pastRoutines.map((cr) => (
                <Card key={cr.id}>
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-zinc-300">{cr.routine?.name}</div>
                      {cr.start_date && (
                        <div className="text-xs text-zinc-500 mt-1">{formatDate(cr.start_date)}</div>
                      )}
                    </div>
                    <Badge variant="default">Inactiva</Badge>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      <AssignRoutineModal
        isOpen={assignOpen}
        onClose={() => setAssignOpen(false)}
        clientId={clientId}
        coachId={coachId}
      />
    </div>
  )
}

function ClientRoutineEditor({ clientRoutine }) {
  const { data: routine, isLoading: routineLoading } = useRoutine(clientRoutine.routine_id)
  const { data: configs, isLoading: configLoading } = useClientExerciseConfigs(clientRoutine.id)
  const updateClientRoutine = useUpdateClientRoutine()

  const configMap = {}
  configs?.forEach((c) => {
    configMap[c.routine_day_exercise_id] = c
  })

  function handleDeactivate() {
    if (!confirm('¿Desactivar esta rutina para el cliente?')) return
    updateClientRoutine.mutate({
      clientRoutineId: clientRoutine.id,
      updates: { is_active: false },
      clientId: clientRoutine.client_id,
    })
  }

  if (routineLoading || configLoading) {
    return (
      <div className="space-y-3">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    )
  }

  const days = [...(routine?.routine_days ?? [])].sort((a, b) => a.order_index - b.order_index)

  return (
    <div className="space-y-3">
      <Card className="bg-zinc-800/60">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-white">{routine?.name}</h3>
            {clientRoutine.notes && (
              <p className="text-sm text-zinc-400 mt-1">{clientRoutine.notes}</p>
            )}
          </div>
          {routine?.goal && (
            <Badge variant="success" className="shrink-0">
              {GOAL_LABELS[routine.goal] ?? routine.goal}
            </Badge>
          )}
        </div>

        {clientRoutine.start_date && (
          <p className="text-xs text-zinc-500 mt-2">Desde {formatDate(clientRoutine.start_date)}</p>
        )}

        <div className="pt-2">
          <button
            type="button"
            onClick={handleDeactivate}
            disabled={updateClientRoutine.isPending}
            className="text-xs text-zinc-500 hover:text-red-400 transition-colors"
          >
            Desactivar rutina
          </button>
        </div>
      </Card>

      {days.length === 0 ? (
        <p className="text-sm text-zinc-600 italic py-2">Sin días configurados</p>
      ) : (
        <div className="space-y-3">
          {days.map((day) => (
            <DayCard
              key={day.id}
              day={day}
              routineId={routine.id}
              clientRoutineId={clientRoutine.id}
              configMap={configMap}
            />
          ))}
        </div>
      )}
    </div>
  )
}
