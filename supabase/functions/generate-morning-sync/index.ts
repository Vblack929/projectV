import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

Deno.serve(async (req) => {
  const { userId, energyLevel = "balanced" } = await req.json();

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  const { data: tasks } = await supabase
    .from("tasks")
    .select("id, title, status, estimated_minutes, scheduled_date")
    .eq("user_id", userId)
    .in("status", ["pending", "active"]);

  const { data: steps } = await supabase
    .from("micro_steps")
    .select("id, task_id, title, estimated_minutes, status")
    .eq("user_id", userId)
    .eq("status", "pending");

  const tasksSummary = (tasks ?? [])
    .map((t) => `- ${t.title} (${t.estimated_minutes ?? "?"}min)`)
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
          content: `You are Aura, a warm ADHD productivity companion. Create a realistic daily timeline.
Rules:
- For "low" energy: max 3 tasks, generous breaks, shorter focus blocks.
- For "balanced": 4-6 tasks with standard pacing.
- For "high": pack more in but still include breaks.
- Include at least one break every 90 minutes.
- Be encouraging, not demanding.

Respond as JSON:
{
  "greeting": "string (short, warm greeting)",
  "timelineBlocks": [
    {
      "taskId": "string",
      "microStepIds": ["string"],
      "startTime": "HH:mm",
      "endTime": "HH:mm",
      "suggestedPulseMinutes": number,
      "label": "string (friendly description)"
    }
  ],
  "totalEstimatedMinutes": number,
  "encouragement": "string (closing motivational line)"
}`,
        },
        {
          role: "user",
          content: `Energy level: ${energyLevel}\n\nPending tasks:\n${tasksSummary}\n\nPending micro-steps: ${JSON.stringify(steps)}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });

  const data = await response.json();
  const parsed = JSON.parse(data.choices[0].message.content);

  return new Response(JSON.stringify(parsed), {
    headers: { "Content-Type": "application/json" },
  });
});
