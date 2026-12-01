-- ============================================================
-- Migration: AI Chat Messages
-- Stores the transcript of the per-client AI chat (coach <-> assistant).
-- All writes happen through the `ai-chat` Edge Function using the
-- service-role client; coaches only ever read their own rows.
-- ============================================================

CREATE TABLE public.ai_chat_messages (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id   UUID        NOT NULL REFERENCES public.coaches(id) ON DELETE CASCADE,
  client_id  UUID        NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  role       TEXT        NOT NULL CHECK (role IN ('user', 'assistant')),
  content    TEXT        NOT NULL,
  tool_calls JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ai_chat_messages_coach_client
  ON public.ai_chat_messages(coach_id, client_id, created_at);

ALTER TABLE public.ai_chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Coaches can view their own ai chat messages" ON public.ai_chat_messages
  FOR SELECT USING (
    coach_id IN (SELECT id FROM public.coaches WHERE user_id = auth.uid())
  );

-- No INSERT/UPDATE/DELETE policy: all writes go through the ai-chat
-- Edge Function via the service-role client.
