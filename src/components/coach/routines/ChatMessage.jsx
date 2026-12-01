import { useState } from 'react'
import { ChevronDown, ChevronRight, Wrench } from 'lucide-react'

const TOOL_LABELS = {
  get_client_summary: 'Consultó datos del cliente',
  get_client_active_plan: 'Consultó el plan activo',
  list_coach_routines: 'Listó tus rutinas',
  search_exercises: 'Buscó ejercicios',
  create_routine_for_client: 'Creó una rutina nueva',
  assign_routine: 'Asignó una rutina',
  deactivate_client_routine: 'Desactivó una rutina',
  add_routine_day: 'Agregó un día',
  add_section: 'Agregó una sección',
  add_exercise_to_section: 'Agregó un ejercicio',
  update_exercise: 'Actualizó un ejercicio',
  delete_exercise: 'Eliminó un ejercicio',
  delete_section: 'Eliminó una sección',
  delete_routine_day: 'Eliminó un día',
  upsert_exercise_config: 'Ajustó la configuración del cliente',
}

function ToolCallsChip({ toolCalls }) {
  const [open, setOpen] = useState(false)
  if (!toolCalls || toolCalls.length === 0) return null

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-300 transition-colors"
      >
        <Wrench className="w-3 h-3" />
        Cambios realizados ({toolCalls.length})
        {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
      </button>
      {open && (
        <ul className="mt-1.5 space-y-1 border-l border-zinc-700 pl-2">
          {toolCalls.map((call, i) => (
            <li key={i} className="text-xs text-zinc-500">
              {call.ok === false ? (
                <span className="text-red-400">
                  Error en {TOOL_LABELS[call.name] ?? call.name}: {call.error}
                </span>
              ) : (
                TOOL_LABELS[call.name] ?? call.name
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function ChatMessage({ message }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-xl px-3 py-2 text-sm whitespace-pre-wrap ${
          isUser ? 'bg-accent text-black' : 'bg-zinc-800 text-zinc-100'
        }`}
      >
        {message.content}
        {!isUser && <ToolCallsChip toolCalls={message.tool_calls} />}
      </div>
    </div>
  )
}
