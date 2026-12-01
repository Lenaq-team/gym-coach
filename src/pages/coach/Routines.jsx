import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MessageCircle, X } from 'lucide-react'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { useAuthStore } from '@/stores/authStore'
import { ClientFilterBar } from '@/components/coach/routines/ClientFilterBar'
import { PlanSection } from '@/components/coach/routines/PlanSection'
import { RoutinesSection } from '@/components/coach/routines/RoutinesSection'
import { ChatPanel } from '@/components/coach/routines/ChatPanel'

const SECTION_TABS = [
  { key: 'plan', label: 'Plan' },
  { key: 'routines', label: 'Rutinas' },
]

export default function CoachRoutines() {
  const coachId = useAuthStore((s) => s.coachId)
  const [searchParams, setSearchParams] = useSearchParams()
  const [mobileChatOpen, setMobileChatOpen] = useState(false)

  const selectedClientId = searchParams.get('client') || null
  const activeSection = searchParams.get('tab') === 'routines' ? 'routines' : 'plan'

  function setSelectedClientId(clientId) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (clientId) next.set('client', clientId)
      else next.delete('client')
      return next
    })
  }

  function setActiveSection(section) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.set('tab', section)
      return next
    })
  }

  return (
    <PageWrapper title="Entrenamiento" containerClassName="md:max-w-7xl">
      <div className="py-4 md:flex md:gap-6">
        <div className="flex-1 min-w-0 space-y-4">
          <ClientFilterBar
            coachId={coachId}
            selectedClientId={selectedClientId}
            onSelectClient={setSelectedClientId}
          />

          {/* Section tabs: Plan vs. Rutinas */}
          <div className="flex gap-1 bg-zinc-800 p-1 rounded-lg">
            {SECTION_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveSection(tab.key)}
                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  activeSection === tab.key
                    ? 'bg-zinc-700 text-white'
                    : 'text-zinc-400 hover:text-zinc-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeSection === 'plan' ? (
            <PlanSection clientId={selectedClientId} coachId={coachId} />
          ) : (
            <RoutinesSection coachId={coachId} />
          )}
        </div>

        {/* Chat panel column (desktop) */}
        <div className="hidden md:flex md:w-[380px] shrink-0 md:sticky md:top-4 md:self-start md:h-[calc(100vh-6rem)]">
          <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg p-3">
            <ChatPanel coachId={coachId} clientId={selectedClientId} />
          </div>
        </div>
      </div>

      {/* Chat panel (mobile): floating action button + full-screen sheet */}
      <button
        type="button"
        onClick={() => setMobileChatOpen(true)}
        className="md:hidden fixed bottom-20 right-4 z-30 w-12 h-12 rounded-full bg-accent text-black flex items-center justify-center shadow-lg"
        aria-label="Abrir chat de IA"
      >
        <MessageCircle className="w-5 h-5" />
      </button>

      {mobileChatOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
            <span className="text-sm font-semibold text-white">Asistente IA</span>
            <button
              type="button"
              onClick={() => setMobileChatOpen(false)}
              className="text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 min-h-0 p-3">
            <ChatPanel coachId={coachId} clientId={selectedClientId} />
          </div>
        </div>
      )}
    </PageWrapper>
  )
}
