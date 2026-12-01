import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { ArrowLeft } from 'lucide-react'
import { useExerciseSearch, useExercises, useAddExerciseToSection } from '@/hooks/useRoutines'

const EMPTY_CONFIG = {
  sets: '',
  reps_min: '',
  reps_max: '',
  reps_note: '',
  to_failure: false,
  intensity_min: '',
  intensity_max: '',
  intensity_type: 'percent_rm',
  duration_minutes: '',
  duration_note: '',
  notes: '',
}

export function ExercisePickerModal({ isOpen, onClose, routineId, sectionId, sectionType, currentExerciseCount }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedExercise, setSelectedExercise] = useState(null)
  const [config, setConfig] = useState(EMPTY_CONFIG)

  const { data: searchResults, isFetching: searching } = useExerciseSearch(searchQuery)
  const { data: allExercises, isFetching: loadingAll } = useExercises()
  const addExercise = useAddExerciseToSection()

  const exercises = searchQuery.length >= 2 ? (searchResults ?? []) : (allExercises ?? [])
  const isLoading = searchQuery.length >= 2 ? searching : loadingAll

  function handleSelectExercise(ex) {
    setSelectedExercise(ex)
  }

  function handleBack() {
    setSelectedExercise(null)
    setConfig(EMPTY_CONFIG)
  }

  function handleClose() {
    setSelectedExercise(null)
    setSearchQuery('')
    setConfig(EMPTY_CONFIG)
    onClose()
  }

  function setField(field, value) {
    setConfig((prev) => ({ ...prev, [field]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!selectedExercise) return

    const payload = {
      sectionId,
      exercise_id: selectedExercise.id,
      order_index: currentExerciseCount,
      routineId,
      notes: config.notes || null,
      sets: config.sets ? Number(config.sets) : null,
      reps_min: config.reps_min ? Number(config.reps_min) : null,
      reps_max: config.reps_max ? Number(config.reps_max) : null,
      reps_note: config.reps_note || null,
      to_failure: config.to_failure || false,
      intensity_min: config.intensity_min ? Number(config.intensity_min) : null,
      intensity_max: config.intensity_max ? Number(config.intensity_max) : null,
      intensity_type: config.intensity_min ? config.intensity_type : null,
      duration_minutes: config.duration_minutes ? Number(config.duration_minutes) : null,
      duration_note: config.duration_note || null,
    }

    addExercise.mutate(payload, {
      onSuccess: () => {
        handleClose()
      },
    })
  }

  const isWarmupOrCooldown = sectionType === 'warmup' || sectionType === 'cooldown'
  const isMain = sectionType === 'main'
  const isCardio = sectionType === 'cardio'
  const isCoreOrCustom = sectionType === 'core' || sectionType === 'custom'

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={selectedExercise ? 'Configurar ejercicio' : 'Seleccionar ejercicio'}
    >
      {!selectedExercise ? (
        <div className="space-y-3">
          <Input
            placeholder="Buscar ejercicio…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
          <div className="max-h-64 overflow-y-auto space-y-1 -mx-1 px-1">
            {isLoading && (
              <p className="text-sm text-zinc-500 text-center py-4">Buscando…</p>
            )}
            {!isLoading && exercises.length === 0 && (
              <p className="text-sm text-zinc-500 text-center py-4">
                {searchQuery.length >= 2 ? 'Sin resultados' : 'No hay ejercicios disponibles'}
              </p>
            )}
            {exercises.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => handleSelectExercise(ex)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-left transition-colors"
              >
                <span className="text-sm font-medium text-white">{ex.name}</span>
                {ex.category && (
                  <Badge className="ml-2 shrink-0">{ex.category}</Badge>
                )}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-zinc-800">
            <button
              type="button"
              onClick={handleBack}
              className="flex items-center gap-1 text-zinc-400 hover:text-white text-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Volver
            </button>
            <span className="text-sm font-semibold text-white truncate">{selectedExercise.name}</span>
          </div>

          {/* warmup / cooldown */}
          {isWarmupOrCooldown && (
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Repeticiones"
                type="number"
                min="0"
                placeholder="10"
                value={config.reps_min}
                onChange={(e) => setField('reps_min', e.target.value)}
              />
              <Input
                label="Nota (ej: por lado)"
                placeholder="por lado"
                value={config.reps_note}
                onChange={(e) => setField('reps_note', e.target.value)}
              />
            </div>
          )}

          {/* main */}
          {isMain && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Series"
                  type="number"
                  min="1"
                  placeholder="4"
                  value={config.sets}
                  onChange={(e) => setField('sets', e.target.value)}
                />
                <Input
                  label="Reps min"
                  type="number"
                  min="0"
                  placeholder="8"
                  value={config.reps_min}
                  onChange={(e) => setField('reps_min', e.target.value)}
                  disabled={config.to_failure}
                />
                <Input
                  label="Reps max"
                  type="number"
                  min="0"
                  placeholder="10"
                  value={config.reps_max}
                  onChange={(e) => setField('reps_max', e.target.value)}
                  disabled={config.to_failure}
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.to_failure}
                  onChange={(e) => setField('to_failure', e.target.checked)}
                  className="w-4 h-4 rounded accent-accent"
                />
                <span className="text-sm text-zinc-300">Al fallo</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Intensidad min"
                  type="number"
                  min="0"
                  placeholder="50"
                  value={config.intensity_min}
                  onChange={(e) => setField('intensity_min', e.target.value)}
                />
                <Input
                  label="Intensidad max"
                  type="number"
                  min="0"
                  placeholder="60"
                  value={config.intensity_max}
                  onChange={(e) => setField('intensity_max', e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-medium text-zinc-300">Tipo de intensidad</label>
                <select
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  value={config.intensity_type}
                  onChange={(e) => setField('intensity_type', e.target.value)}
                >
                  <option value="percent_rm">% RM</option>
                  <option value="rpe_10">RPE (0-10)</option>
                </select>
              </div>
            </>
          )}

          {/* cardio */}
          {isCardio && (
            <>
              <Input
                label="Duración (min)"
                type="number"
                min="1"
                placeholder="20"
                value={config.duration_minutes}
                onChange={(e) => setField('duration_minutes', e.target.value)}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Intensidad min"
                  type="number"
                  min="0"
                  placeholder="60"
                  value={config.intensity_min}
                  onChange={(e) => setField('intensity_min', e.target.value)}
                />
                <Input
                  label="Intensidad max"
                  type="number"
                  min="0"
                  placeholder="75"
                  value={config.intensity_max}
                  onChange={(e) => setField('intensity_max', e.target.value)}
                />
              </div>
            </>
          )}

          {/* core / custom */}
          {isCoreOrCustom && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Series"
                  type="number"
                  min="1"
                  placeholder="3"
                  value={config.sets}
                  onChange={(e) => setField('sets', e.target.value)}
                />
                <Input
                  label="Reps min"
                  type="number"
                  min="0"
                  placeholder="12"
                  value={config.reps_min}
                  onChange={(e) => setField('reps_min', e.target.value)}
                  disabled={config.to_failure}
                />
                <Input
                  label="Reps max"
                  type="number"
                  min="0"
                  placeholder="15"
                  value={config.reps_max}
                  onChange={(e) => setField('reps_max', e.target.value)}
                  disabled={config.to_failure}
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.to_failure}
                  onChange={(e) => setField('to_failure', e.target.checked)}
                  className="w-4 h-4 rounded accent-accent"
                />
                <span className="text-sm text-zinc-300">Al fallo</span>
              </label>
            </>
          )}

          {/* notes — always */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-zinc-300">Notas (opcional)</label>
            <textarea
              rows={2}
              placeholder="Indicaciones adicionales…"
              value={config.notes}
              onChange={(e) => setField('notes', e.target.value)}
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-accent resize-none"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={addExercise.isPending}
          >
            {addExercise.isPending ? 'Agregando…' : 'Agregar ejercicio'}
          </Button>
        </form>
      )}
    </Modal>
  )
}
