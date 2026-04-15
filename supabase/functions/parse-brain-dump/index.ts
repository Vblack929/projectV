import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY")!;

const SYSTEM_PROMPT = `You are Aura, an executive function assistant for people with ADHD.
The user has given you a raw, unstructured brain dump. Your job:

1. Identify distinct projects (logical groupings of related work).
2. Within each project, identify individual tasks.
3. Break each task into micro-steps (2-15 min each, verb-first phrasing).
4. Estimate minutes for each micro-step.
5. Suggest a scheduling priority (1 = most urgent) for each task.

Respond ONLY with JSON matching this exact schema:

{
  "projects": [
    {
      "title": "string",
      "emoji": "string (single emoji)",
      "tasks": [
        {
          "title": "string",
          "priority": "number (1-5)",
          "microSteps": [
            {
              "title": "string (verb-first, e.g. 'Draft the intro paragraph')",
              "estimatedMinutes": "number (2-15)"
            }
          ]
        }
      ]
    }
  ],
  "unstructuredNotes": "string (anything that didn't fit into a project)"
}

Rules:
- If the input is vague, infer reasonable structure. Do not ask questions.
- Keep micro-step titles under 60 characters.
- Micro-steps should be completable independently when possible.
- Never use shaming language. Frame everything positively.`;

Deno.serve(async (req) => {
  const { rawText, userId } = await req.json();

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
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Here is my brain dump:\n\n"""\n${rawText}\n"""`,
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
