import { useEffect, useRef, useState } from 'react'
import { Send, Sparkles } from 'lucide-react'
import { useClient } from '@/hooks/useAuth'
import { useAiChatMessages, useSendAiChatMessage } from '@/hooks/useAiChat'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { ChatMessage } from '@/components/coach/routines/ChatMessage'

/**
 * Claude-like chat scoped to the selected client: can answer questions
 * about them and perform real edits to their plan via tool-calling
 * (see supabase/functions/ai-chat).
 */
export function ChatPanel({ coachId, clientId }) {
  const { data: client } = useClient(clientId)
  const { data: messages, isLoading } = useAiChatMessages(coachId, clientId)
  const sendMessage = useSendAiChatMessage()

  const [input, setInput] = useState('')
  const [pendingText, setPendingText] = useState(null)
  const scrollRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, pendingText])

  if (!clientId) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Chat de IA"
        description="Selecciona un cliente para chatear sobre su plan y pedirle a la IA que lo edite."
      />
    )
  }

  function handleSend(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text || sendMessage.isPending) return

    setPendingText(text)
    setInput('')
    sendMessage.mutate(
      { coachId, clientId, message: text },
      { onSettled: () => setPendingText(null) }
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-1 pb-2">
        <h3 className="text-sm font-semibold text-white">Asistente IA</h3>
        <p className="text-xs text-zinc-500">
          {client?.full_name ? `Sobre ${client.full_name}` : 'Cargando cliente…'}
        </p>
      </div>

      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto space-y-2 py-2">
        {isLoading && <p className="text-sm text-zinc-500 text-center py-4">Cargando conversación…</p>}

        {!isLoading && (!messages || messages.length === 0) && !pendingText && (
          <p className="text-sm text-zinc-500 text-center py-4">
            Pregúntale algo sobre este cliente o pídele que ajuste su plan.
          </p>
        )}

        {messages?.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {pendingText && (
          <ChatMessage message={{ id: 'pending-user', role: 'user', content: pendingText }} />
        )}

        {sendMessage.isPending && (
          <div className="flex justify-start">
            <div className="bg-zinc-800 text-zinc-400 rounded-xl px-3 py-2 text-sm">Pensando…</div>
          </div>
        )}

        {sendMessage.isError && (
          <p className="text-sm text-red-400 text-center py-2">
            {sendMessage.error?.message || 'Ocurrió un error enviando el mensaje'}
          </p>
        )}
      </div>

      <form onSubmit={handleSend} className="flex items-end gap-2 pt-2">
        <div className="flex-1">
          <Input
            placeholder="Escribe un mensaje…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sendMessage.isPending}
          />
        </div>
        <Button type="submit" size="md" disabled={!input.trim() || sendMessage.isPending}>
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  )
}
