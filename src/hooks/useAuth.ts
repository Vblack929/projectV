import { useEffect } from "react";
import { useAuthStore } from "../store/useAuthStore";

export function useAuth() {
  const session = useAuthStore((s) => s.session);
  const profile = useAuthStore((s) => s.profile);
  const isLoading = useAuthStore((s) => s.isLoading);
  const isOnboarded = useAuthStore((s) => s.isOnboarded);
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    initialize();
    return () => {
      useAuthStore.getState().cleanup();
    };
  }, [initialize]);

  return {
    session,
    profile,
    isLoading,
    isOnboarded,
    isAuthenticated: !!session || !!profile,
  };
}
