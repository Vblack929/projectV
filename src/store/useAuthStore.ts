import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Session } from "@supabase/supabase-js";
import type { Profile } from "../types";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { fetchAura } from "../services/auth";
import { useAuraStore } from "./useAuraStore";

let authSubscription: { unsubscribe: () => void } | null = null;

interface AuthState {
  session: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  isOnboarded: boolean;
  isLocalMode: boolean;

  initialize: () => Promise<void>;
  cleanup: () => void;
  enterLocalMode: () => void;
  setSession: (session: Session | null) => void;
  setProfile: (profile: Profile | null) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  fetchProfile: (userId: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      session: null,
      profile: null,
      isLoading: true,
      isOnboarded: false,
      isLocalMode: false,

      initialize: async () => {
        const state = get();
        if (state.isLocalMode && state.profile) {
          set({ isLoading: false, isOnboarded: state.profile.onboarding_completed ?? false });
          return;
        }

        if (!isSupabaseConfigured || !supabase) {
          set({ isLoading: false });
          return;
        }

        const {
          data: { session },
        } = await supabase.auth.getSession();
        set({ session });

        if (session?.user) {
          await get().fetchProfile(session.user.id);
          const aura = await fetchAura(session.user.id);
          if (aura) useAuraStore.getState().setAura(aura);
        }

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
          set({ session: newSession });
          if (newSession?.user) {
            await get().fetchProfile(newSession.user.id);
            const aura = await fetchAura(newSession.user.id);
            if (aura) useAuraStore.getState().setAura(aura);
          } else {
            set({ profile: null, isOnboarded: false });
            useAuraStore.getState().clearAura();
          }
        });

        authSubscription = subscription;
        set({ isLoading: false });
      },

      cleanup: () => {
        authSubscription?.unsubscribe();
        authSubscription = null;
      },

      enterLocalMode: () => {
        set({ isLocalMode: true });
      },

      setSession: (session) => set({ session }),
      setProfile: (profile) =>
        set({
          profile,
          isOnboarded: profile?.onboarding_completed ?? false,
        }),

      signIn: async (email, password) => {
        if (!supabase) return;
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      },

      signUp: async (email, password) => {
        if (!supabase) return;
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      },

      signOut: async () => {
        if (get().isLocalMode) {
          set({ session: null, profile: null, isOnboarded: false, isLocalMode: false });
          useAuraStore.getState().clearAura();
          return;
        }
        if (!supabase) return;
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        set({ session: null, profile: null, isOnboarded: false });
        useAuraStore.getState().clearAura();
      },

      fetchProfile: async (userId) => {
        if (!supabase) return;
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single();

        if (error || !data) {
          set({ profile: null, isOnboarded: false });
          return;
        }
        set({
          profile: data as Profile,
          isOnboarded: data.onboarding_completed ?? false,
        });
      },

      updateProfile: async (updates) => {
        const state = get();
        if (state.isLocalMode && state.profile) {
          const updated = { ...state.profile, ...updates, updated_at: new Date().toISOString() };
          set({ profile: updated, isOnboarded: updated.onboarding_completed ?? false });
          return;
        }
        if (!supabase || !state.session?.user) return;

        const { data, error } = await supabase
          .from("profiles")
          .update(updates)
          .eq("id", state.session.user.id)
          .select()
          .single();

        if (error) throw error;
        if (data) {
          set({
            profile: data as Profile,
            isOnboarded: data.onboarding_completed ?? false,
          });
        }
      },
    }),
    {
      name: "aura-auth-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        profile: state.profile,
        isOnboarded: state.isOnboarded,
        isLocalMode: state.isLocalMode,
      }),
    },
  ),
);
