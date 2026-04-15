import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

Deno.serve(async (req) => {
  const { userId } = await req.json();

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  const { data: activeTasks } = await supabase
    .from("tasks")
    .select("id")
    .eq("user_id", userId)
    .in("status", ["pending", "active"]);

  const { data: steps } = await supabase
    .from("micro_steps")
    .select("id, title, estimated_minutes, task_id")
    .eq("user_id", userId)
    .eq("status", "pending")
    .order("estimated_minutes", { ascending: true })
    .limit(1);

  const tasksCollapsed = activeTasks?.length ?? 0;
  const tinyStep = steps?.[0] ?? null;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are Aura. The user is overwhelmed and triggered SOS mode. Be extremely gentle and validating.
Respond as JSON:
{
  "validationMessage": "string (2-3 sentences, deeply empathetic, no productivity guilt)",
  "suggestion": "rest" or "tiny_task"
}
If a tiny task is available, suggest "tiny_task". Otherwise suggest "rest".`,
        },
        {
          role: "user",
          content: `I have ${tasksCollapsed} active tasks. ${tinyStep ? `Shortest step: "${tinyStep.title}" (${tinyStep.estimated_minutes}min)` : "No pending steps."}`,
        },
      ],
      temperature: 0.8,
      max_tokens: 300,
    }),
  });

  const data = await response.json();
  const parsed = JSON.parse(data.choices[0].message.content);

  const result = {
    validationMessage: parsed.validationMessage,
    suggestion: parsed.suggestion,
    tinyTask: tinyStep
      ? {
          microStepId: tinyStep.id,
          title: tinyStep.title,
          estimatedMinutes: tinyStep.estimated_minutes,
        }
      : null,
    tasksCollapsed,
  };

  return new Response(JSON.stringify(result), {
    headers: { "Content-Type": "application/json" },
  });
});
