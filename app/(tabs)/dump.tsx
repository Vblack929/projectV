import { useState, useCallback } from "react";
import { SafeArea } from "../../src/components/ui/SafeArea";
import { DumpInput } from "../../src/components/dump/DumpInput";
import { ParsePreview } from "../../src/components/dump/ParsePreview";
import { useTaskStore } from "../../src/store/useTaskStore";
import { useAuthStore } from "../../src/store/useAuthStore";
import {
  parseBrainDumpLocal,
  materializeBrainDump,
} from "../../src/services/tasks";
import type { ParsedBrainDump } from "../../src/types";
import { router } from "expo-router";

export default function DumpScreen() {
  const [parsed, setParsed] = useState<ParsedBrainDump | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const commitBrainDump = useTaskStore((s) => s.commitBrainDump);
  const userId = useAuthStore((s) => s.profile?.id ?? "local");

  const handleProcess = useCallback((text: string) => {
    const result = parseBrainDumpLocal(text);
    if (result.projects.length > 0) {
      setParsed(result);
      setShowPreview(true);
    }
  }, []);

  const handleConfirm = useCallback(
    (edited: ParsedBrainDump) => {
      const materialized = materializeBrainDump(edited, userId);
      commitBrainDump(materialized);
      setShowPreview(false);
      setParsed(null);
      router.navigate("/(tabs)/tasks");
    },
    [userId, commitBrainDump]
  );

  const handleCancel = useCallback(() => {
    setShowPreview(false);
  }, []);

  return (
    <SafeArea>
      <DumpInput onProcess={handleProcess} />
      {parsed && (
        <ParsePreview
          parsed={parsed}
          visible={showPreview}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      )}
    </SafeArea>
  );
}
