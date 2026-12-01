import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

export const useAiChatMessages = (coachId, clientId) => {
  return useQuery({
    queryKey: ['aiChatMessages', coachId, clientId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ai_chat_messages')
        .select('*')
        .eq('coach_id', coachId)
        .eq('client_id', clientId)
        .order('created_at', { ascending: true })

      if (error) throw error
      return data
    },
    enabled: !!coachId && !!clientId,
  })
}

export const useSendAiChatMessage = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ coachId, clientId, message }) => {
      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: { clientId, message },
      })

      if (error) {
        if (error.context instanceof Response) {
          try {
            const body = await error.context.json()
            if (body?.error) throw new Error(body.error)
          } catch (parseErr) {
            if (parseErr !== error) throw parseErr
          }
        }
        throw error
      }
      if (data?.error) throw new Error(data.error)

      return { ...data, coachId, clientId }
    },
    onSuccess: ({ coachId, clientId }) => {
      queryClient.invalidateQueries({ queryKey: ['aiChatMessages', coachId, clientId] })
      queryClient.invalidateQueries({ queryKey: ['clientRoutines', clientId] })
      queryClient.invalidateQueries({ queryKey: ['client', clientId] })
      queryClient.invalidateQueries({ queryKey: ['routine'] })
      queryClient.invalidateQueries({ queryKey: ['routines'] })
    },
  })
}
