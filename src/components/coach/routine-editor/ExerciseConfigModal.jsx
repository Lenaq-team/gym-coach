import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useUpsertExerciseConfig } from '@/hooks/useRoutines'

const EMPTY_FORM = {
  weight_kg: '',
  sets: '',
  reps_min: '',
  reps_max: '',
  intensity_min: '',
  intensity_max: '',
}

function toFormValues(config) {
  if (!config) return EMPTY_FORM
  return {
    weight_kg: config.weight_kg ?? '',
    sets: config.sets ?? '',
    reps_min: config.reps_min ?? '',
    reps_max: config.reps_max ?? '',
    intensity_min: config.intensity_min ?? '',
    intensity_max: config.intensity_max ?? '',
  }
}

/**
 * Per-client override of a base exercise prescription (weight/sets/reps/intensity)
 * without forking the underlying routine. Writes to client_exercise_config.
 */
export function ExerciseConfigModal({ isOpen, onClose, clientRoutineId, routineDayExerciseId, exerciseName, config }) {
  const [form, setForm] = useState(() => toFormValues(config))
  const upsertConfig = useUpsertExerciseConfig()

  useEffect(() => {
    if (isOpen) setForm(toFormValues(config))
  }, [isOpen, config])

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    upsertConfig.mutate(
      {
        client_routine_id: clientRoutineId,
        routine_day_exercise_id: routineDayExerciseId,
        weight_kg: form.weight_kg === '' ? null : Number(form.weight_kg),
        sets: form.sets === '' ? null : Number(form.sets),
        reps_min: form.reps_min === '' ? null : Number(form.reps_min),
        reps_max: form.reps_max === '' ? null : Number(form.reps_max),
        intensity_min: form.intensity_min === '' ? null : Number(form.intensity_min),
        intensity_max: form.intensity_max === '' ? null : Number(form.intensity_max),
      },
      { onSuccess: () => onClose() }
    )
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Personalizar para este cliente">
      <form onSubmit={handleSubmit} className="space-y-4">
        {exerciseName && (
          <p className="text-sm text-zinc-400 -mt-1">{exerciseName}</p>
        )}

        <Input
          label="Peso (kg)"
          type="number"
          min="0"
          step="0.5"
          placeholder="—"
          value={form.weight_kg}
          onChange={(e) => setField('weight_kg', e.target.value)}
        />

        <div className="grid grid-cols-3 gap-3">
          <Input
            label="Series"
            type="number"
            min="0"
            placeholder="—"
            value={form.sets}
            onChange={(e) => setField('sets', e.target.value)}
          />
          <Input
            label="Reps min"
            type="number"
            min="0"
            placeholder="—"
            value={form.reps_min}
            onChange={(e) => setField('reps_min', e.target.value)}
          />
          <Input
            label="Reps max"
            type="number"
            min="0"
            placeholder="—"
            value={form.reps_max}
            onChange={(e) => setField('reps_max', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Intensidad min (%)"
            type="number"
            min="0"
            max="100"
            placeholder="—"
            value={form.intensity_min}
            onChange={(e) => setField('intensity_min', e.target.value)}
          />
          <Input
            label="Intensidad max (%)"
            type="number"
            min="0"
            max="100"
            placeholder="—"
            value={form.intensity_max}
            onChange={(e) => setField('intensity_max', e.target.value)}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={upsertConfig.isPending}
        >
          {upsertConfig.isPending ? 'Guardando…' : 'Guardar para este cliente'}
        </Button>
      </form>
    </Modal>
  )
}
