import { supabase, isSupabaseConfigured } from "../lib/supabase";
import type {
  ParsedBrainDump,
  MorningSyncResponse,
  DriftResponse,
  SOSResponse,
} from "../types";

async function callEdgeFunction<T>(
  name: string,
  body: Record<string, unknown>
): Promise<T | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  const { data, error } = await supabase.functions.invoke(name, {
    body: JSON.stringify(body),
  });

  if (error) {
    console.warn(`Edge function ${name} error:`, error.message);
    return null;
  }

  return data as T;
}

export async function transcribeVoice(
  storagePath: string
): Promise<string | null> {
  const result = await callEdgeFunction<{ transcript: string }>(
    "transcribe-voice",
    { storagePath }
  );
  return result?.transcript ?? null;
}

export async function parseBrainDumpAI(
  rawText: string,
  userId: string
): Promise<ParsedBrainDump | null> {
  return callEdgeFunction<ParsedBrainDump>("parse-brain-dump", {
    rawText,
    userId,
  });
}

export async function generateMorningSync(
  userId: string,
  energyLevel?: string
): Promise<MorningSyncResponse | null> {
  return callEdgeFunction<MorningSyncResponse>("generate-morning-sync", {
    userId,
    energyLevel,
  });
}

export async function handleDrift(
  userId: string,
  driftedTaskIds: string[]
): Promise<DriftResponse | null> {
  return callEdgeFunction<DriftResponse>("handle-drift", {
    userId,
    driftedTaskIds,
  });
}

export async function handleSOS(
  userId: string
): Promise<SOSResponse | null> {
  return callEdgeFunction<SOSResponse>("handle-sos", { userId });
}
