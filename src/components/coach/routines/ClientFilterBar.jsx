import { useEffect, useRef, useState } from 'react'
import { Search, ChevronDown, X } from 'lucide-react'
import { useClients } from '@/hooks/useAuth'
import { Avatar } from '@/components/ui/Avatar'
import { Input } from '@/components/ui/Input'

/**
 * Person filter for the Rutinas shell: search + dropdown over the coach's
 * clients. Selecting a client scopes both the Plan section and the chat panel.
 */
export function ClientFilterBar({ coachId, selectedClientId, onSelectClient }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef(null)

  const { data: clients, isLoading } = useClients(coachId)

  const selectedClient = clients?.find((c) => c.id === selectedClientId)
  const filtered = clients?.filter((c) =>
    c.full_name?.toLowerCase().includes(query.toLowerCase())
  ) ?? []

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSelect(client) {
    onSelectClient(client.id)
    setQuery('')
    setOpen(false)
  }

  function handleClear(e) {
    e.stopPropagation()
    onSelectClient(null)
    setQuery('')
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-left hover:border-zinc-700 transition-colors"
      >
        {selectedClient ? (
          <>
            <Avatar src={selectedClient.avatar_url} alt={selectedClient.full_name} size="sm" />
            <span className="flex-1 text-sm font-medium text-white truncate">
              {selectedClient.full_name || 'Sin nombre'}
            </span>
            <span
              role="button"
              onClick={handleClear}
              className="text-zinc-500 hover:text-white transition-colors"
              title="Quitar filtro"
            >
              <X className="w-4 h-4" />
            </span>
          </>
        ) : (
          <>
            <Search className="w-4 h-4 text-zinc-500 shrink-0" />
            <span className="flex-1 text-sm text-zinc-500">Filtrar por cliente…</span>
          </>
        )}
        <ChevronDown className="w-4 h-4 text-zinc-500 shrink-0" />
      </button>

      {open && (
        <div className="absolute z-20 mt-1 w-full bg-zinc-900 border border-zinc-800 rounded-lg shadow-lg overflow-hidden">
          <div className="p-2 border-b border-zinc-800">
            <Input
              autoFocus
              placeholder="Buscar cliente…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="max-h-64 overflow-y-auto">
            {isLoading && (
              <p className="text-sm text-zinc-500 text-center py-4">Cargando…</p>
            )}
            {!isLoading && filtered.length === 0 && (
              <p className="text-sm text-zinc-500 text-center py-4">Sin resultados</p>
            )}
            {filtered.map((client) => (
              <button
                key={client.id}
                type="button"
                onClick={() => handleSelect(client)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-zinc-800 transition-colors ${
                  client.id === selectedClientId ? 'bg-zinc-800/60' : ''
                }`}
              >
                <Avatar src={client.avatar_url} alt={client.full_name} size="sm" />
                <span className="text-sm font-medium text-white truncate">
                  {client.full_name || 'Sin nombre'}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
