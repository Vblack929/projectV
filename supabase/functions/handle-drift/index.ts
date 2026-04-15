import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

Deno.serve(async (req) => {
  const { userId, driftedTaskIds } = await req.json();

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  const { data: tasks } = await supabase
    .from("tasks")
    .select("id, title, scheduled_date, estimated_minutes")
    .eq("user_id", userId)
    .in("id", driftedTaskIds);

  const tasksList = (tasks ?? [])
    .map((t) => `- "${t.title}" (was scheduled ${t.scheduled_date})`)
    .join("\n");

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
          content: `You are Aura, a gentle ADHD companion. The user has tasks that drifted past their planned date.
Gently acknowledge this without shame. Suggest options for each task.

Respond as JSON:
{
  "message": "string (empathetic, 1-2 sentences)",
  "suggestions": [
    {
      "taskId": "string",
      "options": ["reschedule_tomorrow", "reschedule_pick_date", "break_down_further", "archive"],
      "aiRecommendation": "string (one of the options)"
    }
  ]
}`,
        },
        { role: "user", content: `These tasks have drifted:\n${tasksList}` },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    }),
  });

  const data = await response.json();
  const parsed = JSON.parse(data.choices[0].message.content);

  return new Response(JSON.stringify(parsed), {
    headers: { "Content-Type": "application/json" },
  });
});
