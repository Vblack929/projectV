import { type ReactNode } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUIStore } from "../../store/useUIStore";

interface SafeAreaProps {
  children: ReactNode;
  className?: string;
}

export function SafeArea({ children, className = "" }: SafeAreaProps) {
  const bg = useUIStore((s) => s.activePalette.background);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: bg }}
      className={className}
    >
      {children}
    </SafeAreaView>
  );
}
