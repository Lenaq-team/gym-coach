import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const ANTHROPIC_MODEL = 'claude-sonnet-4-6'
const MAX_TOOL_ITERATIONS = 6
const HISTORY_LIMIT = 20

// ============================================================
// Tool catalog (Anthropic Messages API tool-calling format)
// ============================================================

const TOOL_DEFINITIONS = [
  {
    name: 'get_client_summary',
    description: 'Obtiene los datos generales del cliente: nombre, objetivos, lesiones, condiciones médicas, nivel de fitness, género, peso y altura.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'get_client_active_plan',
    description: 'Obtiene el/los planes (rutinas) activos del cliente, con días, secciones y ejercicios, incluyendo cualquier configuración personalizada (peso, series, reps) ya definida para este cliente.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'list_coach_routines',
    description: 'Lista las rutinas (plantillas y propias) del coach, para elegir una que asignar al cliente.',
    input_schema: { type: 'object', properties: {} },
  },
  {
    name: 'search_exercises',
    description: 'Busca ejercicios del catálogo por nombre (coincidencia parcial).',
    input_schema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Texto a buscar en el nombre del ejercicio' } },
      required: ['query'],
    },
  },
  {
    name: 'create_routine_for_client',
    description: 'Crea una rutina nueva (no plantilla) para el coach y la asigna inmediatamente a este cliente como plan activo. Úsalo cuando el coach pida armar un plan desde cero para este cliente.',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        description: { type: 'string' },
        goal: { type: 'string' },
        difficulty_level: { type: 'string', enum: ['beginner', 'intermediate', 'advanced'] },
        days_per_week: { type: 'integer' },
        start_date: { type: 'string', description: 'Fecha ISO (YYYY-MM-DD), opcional, por defecto hoy' },
      },
      required: ['name'],
    },
  },
  {
    name: 'assign_routine',
    description: 'Asigna una rutina existente del coach (plantilla o propia) a este cliente.',
    input_schema: {
      type: 'object',
      properties: {
        routine_id: { type: 'string' },
        start_date: { type: 'string' },
        end_date: { type: 'string' },
        notes: { type: 'string' },
      },
      required: ['routine_id'],
    },
  },
  {
    name: 'deactivate_client_routine',
    description: 'Desactiva una asignación de rutina de este cliente (marca is_active=false y cierra la fecha).',
    input_schema: {
      type: 'object',
      properties: { client_routine_id: { type: 'string' } },
      required: ['client_routine_id'],
    },
  },
  {
    name: 'add_routine_day',
    description: 'Agrega un día nuevo a una rutina ya asignada a este cliente.',
    input_schema: {
      type: 'object',
      properties: {
        routine_id: { type: 'string' },
        name: { type: 'string' },
        order_index: { type: 'integer' },
        estimated_duration_minutes: { type: 'integer' },
        notes: { type: 'string' },
      },
      required: ['routine_id', 'name', 'order_index'],
    },
  },
  {
    name: 'add_section',
    description: 'Agrega una sección (warmup, core, main, cardio, cooldown o custom) a un día de una rutina asignada a este cliente.',
    input_schema: {
      type: 'object',
      properties: {
        routine_day_id: { type: 'string' },
        name: { type: 'string' },
        section_type: { type: 'string', enum: ['warmup', 'core', 'main', 'cardio', 'cooldown', 'custom'] },
        order_index: { type: 'integer' },
      },
      required: ['routine_day_id', 'name', 'order_index'],
    },
  },
  {
    name: 'add_exercise_to_section',
    description: 'Agrega un ejercicio a una sección de una rutina asignada a este cliente.',
    input_schema: {
      type: 'object',
      properties: {
        section_id: { type: 'string' },
        exercise_id: { type: 'string' },
        order_index: { type: 'integer' },
        sets: { type: 'integer' },
        reps_min: { type: 'integer' },
        reps_max: { type: 'integer' },
        reps_note: { type: 'string' },
        to_failure: { type: 'boolean' },
        intensity_min: { type: 'number' },
        intensity_max: { type: 'number' },
        intensity_type: { type: 'string', enum: ['percent_rm', 'rpe_10', 'none'] },
        duration_minutes: { type: 'integer' },
        duration_note: { type: 'string' },
        notes: { type: 'string' },
      },
      required: ['section_id', 'exercise_id', 'order_index'],
    },
  },
  {
    name: 'update_exercise',
    description: 'Actualiza los campos de un ejercicio (sets, reps, intensidad, etc.) dentro de una rutina asignada a este cliente.',
    input_schema: {
      type: 'object',
      properties: {
        routine_day_exercise_id: { type: 'string' },
        updates: {
          type: 'object',
          description: 'Mapa de columnas a actualizar, ej: { "sets": 4, "reps_min": 8, "reps_max": 12 }',
        },
      },
      required: ['routine_day_exercise_id', 'updates'],
    },
  },
  {
    name: 'delete_exercise',
    description: 'Elimina un ejercicio de una rutina asignada a este cliente. Acción destructiva, se ejecuta de inmediato.',
    input_schema: {
      type: 'object',
      properties: { routine_day_exercise_id: { type: 'string' } },
      required: ['routine_day_exercise_id'],
    },
  },
  {
    name: 'delete_section',
    description: 'Elimina una sección (y sus ejercicios) de una rutina asignada a este cliente. Acción destructiva, se ejecuta de inmediato.',
    input_schema: {
      type: 'object',
      properties: { section_id: { type: 'string' } },
      required: ['section_id'],
    },
  },
  {
    name: 'delete_routine_day',
    description: 'Elimina un día completo (con sus secciones y ejercicios) de una rutina asignada a este cliente. Acción destructiva, se ejecuta de inmediato.',
    input_schema: {
      type: 'object',
      properties: { routine_day_id: { type: 'string' } },
      required: ['routine_day_id'],
    },
  },
  {
    name: 'upsert_exercise_config',
    description: 'Define o actualiza la configuración personalizada de un ejercicio para este cliente (peso, series, reps, intensidad), sin afectar la rutina base.',
    input_schema: {
      type: 'object',
      properties: {
        client_routine_id: { type: 'string' },
        routine_day_exercise_id: { type: 'string' },
        weight_kg: { type: 'number' },
        sets: { type: 'integer' },
        reps_min: { type: 'integer' },
        reps_max: { type: 'integer' },
        intensity_min: { type: 'number' },
        intensity_max: { type: 'number' },
        notes: { type: 'string' },
      },
      required: ['client_routine_id', 'routine_day_exercise_id'],
    },
  },
]

// ============================================================
// Scope-check helpers — every mutation re-validates ownership
// server-side before touching the database.
// ============================================================

async function assertRoutineScoped(ctx, routineId) {
  const { data, error } = await ctx.admin
    .from('client_routines')
    .select('id')
    .eq('routine_id', routineId)
    .eq('client_id', ctx.clientId)
    .eq('coach_id', ctx.coachId)
    .limit(1)

  if (error) throw new Error(error.message)
  if (!data || data.length === 0) {
    throw new Error('Esta rutina no está asignada a este cliente; no se puede modificar desde este chat.')
  }
}

async function routineIdFromDay(ctx, dayId) {
  const { data, error } = await ctx.admin
    .from('routine_days')
    .select('routine_id')
    .eq('id', dayId)
    .single()

  if (error || !data) throw new Error('Día de rutina no encontrado')
  return data.routine_id
}

async function routineIdFromSection(ctx, sectionId) {
  const { data, error } = await ctx.admin
    .from('routine_day_sections')
    .select('routine_day:routine_days(routine_id)')
    .eq('id', sectionId)
    .single()

  if (error || !data) throw new Error('Sección no encontrada')
  return data.routine_day.routine_id
}

async function routineIdFromExercise(ctx, exerciseId) {
  const { data, error } = await ctx.admin
    .from('routine_day_exercises')
    .select('section:routine_day_sections(routine_day:routine_days(routine_id))')
    .eq('id', exerciseId)
    .single()

  if (error || !data) throw new Error('Ejercicio no encontrado')
  return data.section.routine_day.routine_id
}

// ============================================================
// Tool handlers
// ============================================================

const TOOL_HANDLERS = {
  async get_client_summary(ctx) {
    const { data, error } = await ctx.admin
      .from('clients')
      .select('*, user:users(full_name, email)')
      .eq('id', ctx.clientId)
      .single()
    if (error) throw new Error(error.message)
    const { user, ...client } = data
    return { ...client, full_name: user?.full_name, email: user?.email }
  },

  async get_client_active_plan(ctx) {
    const { data: clientRoutines, error } = await ctx.admin
      .from('client_routines')
      .select(`
        id, routine_id, start_date, end_date, is_active, notes,
        routine:routines (
          id, name, description, goal, difficulty_level, days_per_week,
          routine_days (
            id, name, order_index, estimated_duration_minutes, notes,
            routine_day_sections (
              id, name, section_type, order_index,
              routine_day_exercises (
                id, order_index, sets, reps_min, reps_max, reps_note, to_failure,
                intensity_min, intensity_max, intensity_type, duration_minutes, duration_note, notes,
                exercise:exercises (id, name, category, muscle_groups)
              )
            )
          )
        )
      `)
      .eq('client_id', ctx.clientId)
      .eq('coach_id', ctx.coachId)
      .eq('is_active', true)

    if (error) throw new Error(error.message)

    for (const cr of clientRoutines ?? []) {
      const { data: configs } = await ctx.admin
        .from('client_exercise_config')
        .select('*')
        .eq('client_routine_id', cr.id)
      const configMap = Object.fromEntries((configs ?? []).map((c) => [c.routine_day_exercise_id, c]))
      for (const day of cr.routine?.routine_days ?? []) {
        for (const section of day.routine_day_sections ?? []) {
          for (const ex of section.routine_day_exercises ?? []) {
            ex.client_override = configMap[ex.id] ?? null
          }
        }
      }
    }

    return { active_plans: clientRoutines }
  },

  async list_coach_routines(ctx) {
    const { data, error } = await ctx.admin
      .from('routines')
      .select('id, name, description, goal, difficulty_level, days_per_week, is_template')
      .eq('coach_id', ctx.coachId)
      .order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return { routines: data }
  },

  async search_exercises(ctx, input) {
    const { data, error } = await ctx.admin
      .from('exercises')
      .select('id, name, category, muscle_groups, difficulty_level')
      .ilike('name', `%${input.query}%`)
      .order('name', { ascending: true })
      .limit(20)
    if (error) throw new Error(error.message)
    return { exercises: data }
  },

  async create_routine_for_client(ctx, input) {
    const { data: routine, error: routineError } = await ctx.admin
      .from('routines')
      .insert({
        coach_id: ctx.coachId,
        name: input.name,
        description: input.description ?? null,
        goal: input.goal ?? null,
        difficulty_level: input.difficulty_level ?? null,
        days_per_week: input.days_per_week ?? null,
        is_template: false,
      })
      .select()
      .single()
    if (routineError) throw new Error(routineError.message)

    const { data: clientRoutine, error: linkError } = await ctx.admin
      .from('client_routines')
      .insert({
        client_id: ctx.clientId,
        coach_id: ctx.coachId,
        routine_id: routine.id,
        start_date: input.start_date ?? new Date().toISOString().slice(0, 10),
        is_active: true,
      })
      .select()
      .single()
    if (linkError) throw new Error(linkError.message)

    return { routine, client_routine: clientRoutine }
  },

  async assign_routine(ctx, input) {
    const { data: routine, error: routineError } = await ctx.admin
      .from('routines')
      .select('id')
      .eq('id', input.routine_id)
      .eq('coach_id', ctx.coachId)
      .single()
    if (routineError || !routine) throw new Error('Rutina no encontrada o no pertenece a este coach')

    const { data, error } = await ctx.admin
      .from('client_routines')
      .insert({
        client_id: ctx.clientId,
        coach_id: ctx.coachId,
        routine_id: input.routine_id,
        start_date: input.start_date ?? new Date().toISOString().slice(0, 10),
        end_date: input.end_date ?? null,
        notes: input.notes ?? null,
        is_active: true,
      })
      .select()
      .single()
    if (error) throw new Error(error.message)
    return { client_routine: data }
  },

  async deactivate_client_routine(ctx, input) {
    const { data: cr, error: findError } = await ctx.admin
      .from('client_routines')
      .select('id')
      .eq('id', input.client_routine_id)
      .eq('client_id', ctx.clientId)
      .eq('coach_id', ctx.coachId)
      .single()
    if (findError || !cr) throw new Error('Asignación no encontrada para este cliente')

    const { data, error } = await ctx.admin
      .from('client_routines')
      .update({ is_active: false, end_date: new Date().toISOString().slice(0, 10) })
      .eq('id', input.client_routine_id)
      .select()
      .single()
    if (error) throw new Error(error.message)
    return { client_routine: data }
  },

  async add_routine_day(ctx, input) {
    await assertRoutineScoped(ctx, input.routine_id)
    const { data, error } = await ctx.admin
      .from('routine_days')
      .insert({
        routine_id: input.routine_id,
        name: input.name,
        order_index: input.order_index,
        estimated_duration_minutes: input.estimated_duration_minutes ?? null,
        notes: input.notes ?? null,
      })
      .select()
      .single()
    if (error) throw new Error(error.message)
    return { day: data }
  },

  async add_section(ctx, input) {
    const routineId = await routineIdFromDay(ctx, input.routine_day_id)
    await assertRoutineScoped(ctx, routineId)
    const { data, error } = await ctx.admin
      .from('routine_day_sections')
      .insert({
        routine_day_id: input.routine_day_id,
        name: input.name,
        section_type: input.section_type ?? 'custom',
        order_index: input.order_index,
      })
      .select()
      .single()
    if (error) throw new Error(error.message)
    return { section: data }
  },

  async add_exercise_to_section(ctx, input) {
    const routineId = await routineIdFromSection(ctx, input.section_id)
    await assertRoutineScoped(ctx, routineId)
    const { data, error } = await ctx.admin
      .from('routine_day_exercises')
      .insert({
        section_id: input.section_id,
        exercise_id: input.exercise_id,
        order_index: input.order_index,
        sets: input.sets ?? null,
        reps_min: input.reps_min ?? null,
        reps_max: input.reps_max ?? null,
        reps_note: input.reps_note ?? null,
        to_failure: input.to_failure ?? false,
        intensity_min: input.intensity_min ?? null,
        intensity_max: input.intensity_max ?? null,
        intensity_type: input.intensity_type ?? 'none',
        duration_minutes: input.duration_minutes ?? null,
        duration_note: input.duration_note ?? null,
        notes: input.notes ?? null,
      })
      .select()
      .single()
    if (error) throw new Error(error.message)
    return { exercise: data }
  },

  async update_exercise(ctx, input) {
    const routineId = await routineIdFromExercise(ctx, input.routine_day_exercise_id)
    await assertRoutineScoped(ctx, routineId)
    const { data, error } = await ctx.admin
      .from('routine_day_exercises')
      .update(input.updates ?? {})
      .eq('id', input.routine_day_exercise_id)
      .select()
      .single()
    if (error) throw new Error(error.message)
    return { exercise: data }
  },

  async delete_exercise(ctx, input) {
    const routineId = await routineIdFromExercise(ctx, input.routine_day_exercise_id)
    await assertRoutineScoped(ctx, routineId)
    const { error } = await ctx.admin
      .from('routine_day_exercises')
      .delete()
      .eq('id', input.routine_day_exercise_id)
    if (error) throw new Error(error.message)
    return { deleted: true }
  },

  async delete_section(ctx, input) {
    const routineId = await routineIdFromSection(ctx, input.section_id)
    await assertRoutineScoped(ctx, routineId)
    const { error } = await ctx.admin
      .from('routine_day_sections')
      .delete()
      .eq('id', input.section_id)
    if (error) throw new Error(error.message)
    return { deleted: true }
  },

  async delete_routine_day(ctx, input) {
    const routineId = await routineIdFromDay(ctx, input.routine_day_id)
    await assertRoutineScoped(ctx, routineId)
    const { error } = await ctx.admin
      .from('routine_days')
      .delete()
      .eq('id', input.routine_day_id)
    if (error) throw new Error(error.message)
    return { deleted: true }
  },

  async upsert_exercise_config(ctx, input) {
    const { data: cr, error: findError } = await ctx.admin
      .from('client_routines')
      .select('id')
      .eq('id', input.client_routine_id)
      .eq('client_id', ctx.clientId)
      .eq('coach_id', ctx.coachId)
      .single()
    if (findError || !cr) throw new Error('Asignación no encontrada para este cliente')

    const { data, error } = await ctx.admin
      .from('client_exercise_config')
      .upsert(
        {
          client_routine_id: input.client_routine_id,
          routine_day_exercise_id: input.routine_day_exercise_id,
          weight_kg: input.weight_kg ?? null,
          sets: input.sets ?? null,
          reps_min: input.reps_min ?? null,
          reps_max: input.reps_max ?? null,
          intensity_min: input.intensity_min ?? null,
          intensity_max: input.intensity_max ?? null,
          notes: input.notes ?? null,
        },
        { onConflict: 'client_routine_id,routine_day_exercise_id' }
      )
      .select()
      .single()
    if (error) throw new Error(error.message)
    return { config: data }
  },
}

async function executeTool(ctx, name, input) {
  const handler = TOOL_HANDLERS[name]
  if (!handler) throw new Error(`Herramienta desconocida: ${name}`)
  return handler(ctx, input ?? {})
}

// ============================================================
// Anthropic Messages API
// ============================================================

async function callAnthropic(apiKey, system, messages) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: 2048,
      system,
      messages,
      tools: TOOL_DEFINITIONS,
    }),
  })

  const data = await res.json()
  if (!res.ok) {
    throw new Error(data?.error?.message ?? 'Error llamando a Anthropic')
  }
  return data
}

function extractText(content) {
  return (content ?? [])
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n')
    .trim()
}

// ============================================================
// Request handler
// ============================================================

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY')
    if (!anthropicKey) {
      return errorResponse('ANTHROPIC_API_KEY no está configurada en las secrets del proyecto', 500)
    }

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return errorResponse('No autorizado', 401)
    }

    const callerClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user: callerUser }, error: callerError } = await callerClient.auth.getUser()
    if (callerError || !callerUser) {
      return errorResponse('No autorizado', 401)
    }

    const { data: coachData, error: coachError } = await adminClient
      .from('coaches')
      .select('id')
      .eq('user_id', callerUser.id)
      .single()

    if (coachError || !coachData) {
      return errorResponse('Solo los entrenadores pueden usar el chat de IA', 403)
    }

    const body = await req.json()
    const { clientId, message } = body

    if (!clientId || !message) {
      return errorResponse('clientId y message son obligatorios', 400)
    }

    // Verify this client belongs to the authenticated coach.
    const { data: clientRow, error: clientError } = await adminClient
      .from('clients')
      .select('id, user:users(full_name)')
      .eq('id', clientId)
      .eq('coach_id', coachData.id)
      .single()

    if (clientError || !clientRow) {
      return errorResponse('Cliente no encontrado para este coach', 404)
    }

    const ctx = { admin: adminClient, clientId, coachId: coachData.id }

    // Persist the coach's message first.
    const { error: insertUserError } = await adminClient
      .from('ai_chat_messages')
      .insert({ coach_id: coachData.id, client_id: clientId, role: 'user', content: message })

    if (insertUserError) {
      return errorResponse(insertUserError.message, 400)
    }

    // Load recent history for conversation context.
    const { data: history, error: historyError } = await adminClient
      .from('ai_chat_messages')
      .select('role, content, created_at')
      .eq('coach_id', coachData.id)
      .eq('client_id', clientId)
      .order('created_at', { ascending: false })
      .limit(HISTORY_LIMIT)

    if (historyError) {
      return errorResponse(historyError.message, 400)
    }

    const orderedHistory = [...(history ?? [])].reverse()
    const clientName = clientRow.user?.full_name ?? 'este cliente'

    const systemPrompt = `Eres el asistente de IA de un entrenador personal dentro de una app de gestión de clientes.
Estás trabajando exclusivamente sobre el cliente "${clientName}" (id interno ${clientId}) del coach autenticado.

Puedes responder preguntas sobre este cliente (objetivos, lesiones, condiciones médicas, plan activo) usando las herramientas de lectura, y también modificar su plan de entrenamiento usando las herramientas de escritura: crear o asignar rutinas, agregar/editar/eliminar días, secciones y ejercicios, y definir configuraciones personalizadas (peso, series, reps) específicas para este cliente.

Reglas importantes:
- Solo puedes modificar rutinas que ya estén asignadas a este cliente (vía client_routines). No puedes editar plantillas u otras rutinas que no estén asignadas a este cliente.
- Si el coach pide crear un plan desde cero, usa create_routine_for_client (crea y asigna en un solo paso), luego agrega días/secciones/ejercicios sobre esa rutina.
- Las acciones destructivas (eliminar ejercicio, sección o día) se ejecutan de inmediato sin pedir confirmación adicional — asegúrate de tener el id correcto antes de llamarlas.
- Responde siempre en español, de forma breve y concreta. Cuando hagas cambios, resume al final qué modificaste.`

    const messages = orderedHistory.map((m) => ({ role: m.role, content: m.content }))

    const toolCallsSummary = []
    let finalText = ''

    for (let i = 0; i < MAX_TOOL_ITERATIONS; i++) {
      const response = await callAnthropic(anthropicKey, systemPrompt, messages)

      if (response.stop_reason !== 'tool_use') {
        finalText = extractText(response.content)
        break
      }

      messages.push({ role: 'assistant', content: response.content })

      const toolResults = []
      for (const block of response.content) {
        if (block.type !== 'tool_use') continue

        let resultPayload
        try {
          const result = await executeTool(ctx, block.name, block.input)
          resultPayload = result
          toolCallsSummary.push({ name: block.name, input: block.input, result, ok: true })
        } catch (toolError) {
          resultPayload = { error: toolError instanceof Error ? toolError.message : 'Error ejecutando la herramienta' }
          toolCallsSummary.push({ name: block.name, input: block.input, error: resultPayload.error, ok: false })
        }

        toolResults.push({
          type: 'tool_result',
          tool_use_id: block.id,
          content: JSON.stringify(resultPayload),
        })
      }

      messages.push({ role: 'user', content: toolResults })

      if (i === MAX_TOOL_ITERATIONS - 1) {
        finalText = extractText(response.content) || 'Realicé las acciones solicitadas.'
      }
    }

    const { data: assistantMessage, error: insertAssistantError } = await adminClient
      .from('ai_chat_messages')
      .insert({
        coach_id: coachData.id,
        client_id: clientId,
        role: 'assistant',
        content: finalText || 'No tengo una respuesta para eso.',
        tool_calls: toolCallsSummary.length > 0 ? toolCallsSummary : null,
      })
      .select()
      .single()

    if (insertAssistantError) {
      return errorResponse(insertAssistantError.message, 400)
    }

    return new Response(
      JSON.stringify({ message: assistantMessage }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'Error inesperado', 500)
  }
})

function errorResponse(message: string, status: number) {
  return new Response(
    JSON.stringify({ error: message }),
    { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}
