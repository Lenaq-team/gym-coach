import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAddSection } from '@/hooks/useRoutines'
import { SECTION_TYPE_LABELS, SECTION_TYPE_DEFAULT_NAMES } from '@/constants/routine.const'

export function AddSectionModal({ isOpen, onClose, routineId, dayId, currentSectionsCount }) {
  const [sectionType, setSectionType] = useState('main')
  const [name, setName] = useState(SECTION_TYPE_DEFAULT_NAMES['main'])
  const addSection = useAddSection()

  function handleTypeChange(type) {
    setSectionType(type)
    setName(SECTION_TYPE_DEFAULT_NAMES[type])
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    addSection.mutate(
      {
        routineDayId: dayId,
        name: name.trim(),
        section_type: sectionType,
        order_index: currentSectionsCount,
        routineId,
      },
      {
        onSuccess: () => {
          setSectionType('main')
          setName(SECTION_TYPE_DEFAULT_NAMES['main'])
          onClose()
        },
      }
    )
  }

  function handleClose() {
    setSectionType('main')
    setName(SECTION_TYPE_DEFAULT_NAMES['main'])
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Agregar Sección">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="block text-sm font-medium text-zinc-300">Tipo de sección</label>
          <select
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-accent"
            value={sectionType}
            onChange={(e) => handleTypeChange(e.target.value)}
          >
            {Object.entries(SECTION_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <Input
          label="Nombre de la sección"
          placeholder="NOMBRE DE LA SECCIÓN"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={!name.trim() || addSection.isPending}
        >
          {addSection.isPending ? 'Guardando…' : 'Agregar sección'}
        </Button>
      </form>
    </Modal>
  )
}
