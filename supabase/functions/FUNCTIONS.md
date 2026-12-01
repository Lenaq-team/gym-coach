# Edge Functions

Server-side functions that require elevated privileges (service role).
Each function validates the caller's JWT before executing.

---

## `create-client`

**Added:** 2026-05-29  
**Purpose:** Allows a coach to create a new client account from the app.

Creating auth users requires the service role key, which cannot be exposed on the client side. This function handles the full creation flow atomically:

1. Verifies the caller is an authenticated coach.
2. Creates the Supabase auth user (email + password, confirmed immediately).
3. Inserts a record into `public.users` (email, full_name, phone).
4. Inserts a record into `public.clients` linked to the coach.
5. Rolls back the auth user if any step fails.

**Called from:** `src/hooks/useAuth.js` → `useCreateClient`

---

## `ai-chat`

**Added:** 2026-10-17  
**Purpose:** Powers the per-client AI chat in the "Entrenamiento" view, backed by the Anthropic Messages API with tool-calling. The coach can ask questions about the selected client and ask the assistant to directly edit that client's plan.

Requires the `ANTHROPIC_API_KEY` secret (set via `supabase secrets set ANTHROPIC_API_KEY=...` or the Dashboard's Edge Functions → Secrets page — never exposed to the frontend).

1. Verifies the caller is an authenticated coach and that `clientId` belongs to them.
2. Inserts the coach's message into `public.ai_chat_messages`.
3. Loads the last 20 messages for that `(coach_id, client_id)` pair as conversation history.
4. Calls the Anthropic Messages API with a system prompt scoped to the selected client and a tool catalog covering reads (`get_client_summary`, `get_client_active_plan`, `list_coach_routines`, `search_exercises`) and writes (`create_routine_for_client`, `assign_routine`, `deactivate_client_routine`, `add_routine_day`, `add_section`, `add_exercise_to_section`, `update_exercise`, `delete_exercise`, `delete_section`, `delete_routine_day`, `upsert_exercise_config`).
5. Loops on `stop_reason === 'tool_use'` (capped at 6 iterations), dispatching each tool call to a handler that re-validates ownership server-side before touching the database — write tools are scoped to routines already linked to this client via `client_routines`, never arbitrary templates.
6. Destructive tools (delete exercise/section/day) execute immediately, no confirmation step.
7. Inserts the assistant's final reply into `ai_chat_messages`, including a `tool_calls` JSON summary of what was executed (used by the UI's "Cambios realizados" chip), and returns it.

**Called from:** `src/hooks/useAiChat.js` → `useSendAiChatMessage`
