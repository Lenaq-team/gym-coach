import { useState } from 'react'
import { Play, Lightbulb, X, Pencil } from 'lucide-react'
import { useDeleteRoutineDayExercise } from '@/hooks/useRoutines'
import { CATEGORY_LABEL, EXERCISE_COLORS } from '@/constants/routine.const'
import { ExerciseConfigModal } from './ExerciseConfigModal'

/**
 * @param {object} ex - the base routine_day_exercise row (with nested `exercise`)
 * @param {string} routineId
 * @param {number} orderIndex
 * @param {string|null} clientRoutineId - when set, enables the per-client override layer
 * @param {object|null} config - this exercise's client_exercise_config row, if any
 */
export function ExerciseRow({ ex, routineId, orderIndex, clientRoutineId = null, config = null }) {
  const [configModalOpen, setConfigModalOpen] = useState(false)
  const deleteExercise = useDeleteRoutineDayExercise()
  const exercise = ex.exercise
  const color = EXERCISE_COLORS[orderIndex % EXERCISE_COLORS.length]

  // Effective values: per-client override merged over the base prescription.
  const sets = config?.sets ?? ex.sets
  const repsMin = config?.reps_min ?? ex.reps_min
  const repsMax = config?.reps_max ?? ex.reps_max
  const intensityMin = config?.intensity_min ?? ex.intensity_min
  const intensityMax = config?.intensity_max ?? ex.intensity_max

  const hasOverride = !!config && (
    config.weight_kg != null || config.sets != null || config.reps_min != null ||
    config.reps_max != null || config.intensity_min != null || config.intensity_max != null
  )

  let setsBadge = null
  if (ex.duration_minutes) {
    setsBadge = sets ? `${sets} × ${ex.duration_minutes} min` : `${ex.duration_minutes} min`
  } else if (sets) {
    if (ex.to_failure) {
      setsBadge = `${sets} × al fallo`
    } else if (repsMin != null && repsMax != null && repsMin !== repsMax) {
      setsBadge = `${sets} × ${repsMin}-${repsMax}`
    } else if (repsMin != null) {
      setsBadge = `${sets} × ${repsMin}`
    } else {
      setsBadge = `${sets} series`
    }
  }

  let rpeBadge = null
  if (intensityMin != null) {
    if (intensityMax != null && intensityMax !== intensityMin) {
      rpeBadge = `RPE ${intensityMin}-${intensityMax}%`
    } else {
      rpeBadge = `RPE ${intensityMin}%`
    }
  }

  const muscleLabel =
    exercise?.muscle_groups?.[0]
      ? exercise.muscle_groups[0].toUpperCase()
      : (CATEGORY_LABEL[exercise?.category] ?? 'GENERAL')

  const paddedIndex = String(orderIndex + 1).padStart(2, '0')

  const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    (exercise?.name ?? '') + ' ejercicio shorts'
  )}`

  function handleDelete() {
    if (!confirm(`¿Eliminar "${exercise?.name}"?`)) return
    deleteExercise.mutate({ exerciseId: ex.id, routineId })
  }

  function handleYouTube() {
    window.open(ytUrl, '_blank', 'noopener')
  }

  return (
    <div className={`bg-zinc-900 rounded-xl border-l-4 ${color} p-4 space-y-2`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
            {paddedIndex} · {muscleLabel}
          </div>
          <div className="text-base font-bold text-white leading-tight">
            {exercise?.name ?? '—'}
          </div>
        </div>
        <div className="flex flex-col gap-1 items-end shrink-0">
          {setsBadge && (
            <span className="bg-zinc-800 text-white text-xs px-2.5 py-1 rounded-full">
              {setsBadge}
            </span>
          )}
          {rpeBadge && (
            <span className="bg-zinc-800 text-accent text-xs px-2.5 py-1 rounded-full">
              {rpeBadge}
            </span>
          )}
          {hasOverride && (
            <span className="bg-accent/20 text-accent text-xs px-2.5 py-1 rounded-full">
              Personalizado
            </span>
          )}
          <div className="flex items-center gap-2 mt-1">
            {clientRoutineId && (
              <button
                type="button"
                onClick={() => setConfigModalOpen(true)}
                className="text-zinc-600 hover:text-accent text-xs transition-colors"
                title="Editar para este cliente"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleteExercise.isPending}
              className="text-zinc-600 hover:text-red-400 text-xs transition-colors"
              title="Eliminar ejercicio"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {config?.weight_kg != null && (
        <p className="text-sm text-accent">Peso: {config.weight_kg}kg</p>
      )}

      <a
        href={ytUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 text-accent text-sm"
        onClick={(e) => { e.preventDefault(); handleYouTube() }}
      >
        <Play className="w-4 h-4" /> Ver técnica
      </a>

      {ex.notes && (
        <p className="flex items-start gap-1.5 text-sm italic text-zinc-400">
          <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" /> {ex.notes}
        </p>
      )}

      {clientRoutineId && (
        <ExerciseConfigModal
          isOpen={configModalOpen}
          onClose={() => setConfigModalOpen(false)}
          clientRoutineId={clientRoutineId}
          routineDayExerciseId={ex.id}
          exerciseName={exercise?.name}
          config={config}
        />
      )}
    </div>
  )
}
