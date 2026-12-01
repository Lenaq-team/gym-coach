import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAddRoutineDay } from '@/hooks/useRoutines'

export function AddDayModal({ isOpen, onClose, routineId, currentDaysCount }) {
  const [name, setName] = useState('')
  const [duration, setDuration] = useState('')
  const addDay = useAddRoutineDay()

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    addDay.mutate(
      {
        routineId,
        name: name.trim(),
        order_index: currentDaysCount,
        estimated_duration_minutes: duration ? Number(duration) : null,
      },
      {
        onSuccess: () => {
          setName('')
          setDuration('')
          onClose()
        },
      }
    )
  }

  function handleClose() {
    setName('')
    setDuration('')
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Agregar Día">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Nombre del día"
          placeholder='Ej: "DÍA 4 — PIERNA (ÉNFASIS POSTERIOR)"'
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
        <Input
          label="Duración estimada (min, opcional)"
          type="number"
          min="1"
          placeholder="60"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={!name.trim() || addDay.isPending}
        >
          {addDay.isPending ? 'Guardando…' : 'Agregar día'}
        </Button>
      </form>
    </Modal>
  )
}
