import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Trash2, ChevronUp, ChevronDown } from 'lucide-react'
import { useDeleteRoutineDay } from '@/hooks/useRoutines'
import { sortSectionsCanonical } from '@/constants/routine.const'
import { SectionBlock } from './SectionBlock'
import { AddSectionModal } from './AddSectionModal'

/**
 * @param {object} day - routine_days row (with nested routine_day_sections)
 * @param {string} routineId
 * @param {string|null} clientRoutineId - when set, enables the per-client override layer:
 *   sections render in canonical order (warmup→core→main→cardio→cooldown→custom) and
 *   empty sections are hidden.
 * @param {object|null} configMap - client_exercise_config rows keyed by routine_day_exercise_id
 */
export function DayCard({ day, routineId, clientRoutineId = null, configMap = null }) {
  const [expanded, setExpanded] = useState(true)
  const [sectionModalOpen, setSectionModalOpen] = useState(false)
  const deleteDay = useDeleteRoutineDay()

  let sections = [...(day.routine_day_sections ?? [])].sort(
    (a, b) => a.order_index - b.order_index
  )

  if (clientRoutineId) {
    sections = sortSectionsCanonical(sections).filter(
      (section) => (section.routine_day_exercises ?? []).length > 0
    )
  }

  function handleDeleteDay() {
    if (!confirm(`¿Eliminar "${day.name}"? Se eliminarán todas sus secciones y ejercicios.`)) return
    deleteDay.mutate({ dayId: day.id, routineId })
  }

  return (
    <Card className="p-0 overflow-hidden">
      {/* Day header */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-bold text-white truncate">{day.name}</span>
          {day.estimated_duration_minutes && (
            <Badge className="shrink-0">{day.estimated_duration_minutes} min</Badge>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleDeleteDay() }}
            disabled={deleteDay.isPending}
            className="flex items-center gap-1 text-xs text-zinc-600 hover:text-red-400 px-2 py-1 rounded hover:bg-zinc-800 transition-colors"
            title="Eliminar día"
          >
            <Trash2 className="w-3.5 h-3.5" /> Eliminar
          </button>
          <span className="text-zinc-500">
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </div>
      </button>

      {/* Day body */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-zinc-800/60">
          {sections.length === 0 && (
            <p className="text-sm text-zinc-600 italic pt-3">Sin secciones aún</p>
          )}
          {sections.map((section) => (
            <SectionBlock
              key={section.id}
              section={section}
              routineId={routineId}
              dayId={day.id}
              clientRoutineId={clientRoutineId}
              configMap={configMap}
            />
          ))}

          {/* Add section */}
          <button
            type="button"
            onClick={() => setSectionModalOpen(true)}
            className="mt-4 w-full py-2 rounded-lg border border-dashed border-zinc-700 text-sm text-zinc-500 hover:border-zinc-500 hover:text-zinc-300 transition-colors"
          >
            + Agregar sección
          </button>
        </div>
      )}

      <AddSectionModal
        isOpen={sectionModalOpen}
        onClose={() => setSectionModalOpen(false)}
        routineId={routineId}
        dayId={day.id}
        currentSectionsCount={sections.length}
      />
    </Card>
  )
}
