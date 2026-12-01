import { PageWrapper } from '@/components/layout/PageWrapper'
import { EmptyState } from '@/components/ui/EmptyState'
import { MessageCircle } from 'lucide-react'

export default function CoachMessages() {
  return (
    <PageWrapper title="Mensajes">
      <div className="py-4">
        <EmptyState
          icon={MessageCircle}
          title="Mensajes"
          description="Próximamente: sistema de mensajería con tus clientes"
        />
      </div>
    </PageWrapper>
  )
}
