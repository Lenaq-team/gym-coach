import { useState } from 'react'
import { Circle } from 'lucide-react'
import { useDeleteSection } from '@/hooks/useRoutines'
import { ExerciseRow } from './ExerciseRow'
import { ExercisePickerModal } from './ExercisePickerModal'

/**
 * @param {object} section - routine_day_sections row (with nested routine_day_exercises)
 * @param {string} routineId
 * @param {string} dayId
 * @param {string|null} clientRoutineId - when set, enables the per-client override layer
 * @param {object|null} configMap - client_exercise_config rows keyed by routine_day_exercise_id
 */
export function SectionBlock({ section, routineId, dayId, clientRoutineId = null, configMap = null }) {
  const [pickerOpen, setPickerOpen] = useState(false)
  const deleteSection = useDeleteSection()

  const exercises = [...(section.routine_day_exercises ?? [])].sort(
    (a, b) => a.order_index - b.order_index
  )

  function handleDeleteSection() {
    if (!confirm(`¿Eliminar la sección "${section.name}"?`)) return
    deleteSection.mutate({ sectionId: section.id, routineId })
  }

  return (
    <div className="mt-4 first:mt-0">
      {/* Section header with horizontal divider */}
      <div className="flex items-center gap-3 mb-3">
        <Circle className="w-2 h-2 text-zinc-500 fill-current shrink-0" />
        <span className="text-xs font-bold uppercase tracking-[0.15em] text-zinc-300 whitespace-nowrap">
          {section.name}
        </span>
        <div className="flex-1 h-px bg-zinc-800" />
        <button
          type="button"
          onClick={handleDeleteSection}
          disabled={deleteSection.isPending}
          className="text-xs text-zinc-600 hover:text-red-400 transition-colors shrink-0"
        >
          Eliminar
        </button>
      </div>

      {/* Exercises */}
      {exercises.length > 0 ? (
        <div className="space-y-2">
          {exercises.map((ex, idx) => (
            <ExerciseRow
              key={ex.id}
              ex={ex}
              routineId={routineId}
              orderIndex={idx}
              clientRoutineId={clientRoutineId}
              config={configMap?.[ex.id] ?? null}
            />
          ))}
        </div>
      ) : (
        <p className="text-sm text-zinc-600 italic py-1">Sin ejercicios aún</p>
      )}

      {/* Add exercise */}
      <button
        type="button"
        onClick={() => setPickerOpen(true)}
        className="mt-2 text-sm text-accent hover:text-accent/80 transition-colors"
      >
        + Agregar ejercicio
      </button>

      <ExercisePickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        routineId={routineId}
        sectionId={section.id}
        sectionType={section.section_type}
        currentExerciseCount={exercises.length}
      />
    </div>
  )
}
