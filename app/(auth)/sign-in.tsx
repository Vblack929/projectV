import { useState, useEffect } from "react";
import { View, Text, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { router } from "expo-router";
import { SafeArea } from "../../src/components/ui/SafeArea";
import { Button } from "../../src/components/ui/Button";
import { Input } from "../../src/components/ui/Input";
import { useAuthStore } from "../../src/store/useAuthStore";
import { isSupabaseConfigured } from "../../src/lib/supabase";

export default function SignInScreen() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const signIn = useAuthStore((s) => s.signIn);
  const signUp = useAuthStore((s) => s.signUp);
  const enterLocalMode = useAuthStore((s) => s.enterLocalMode);
  const session = useAuthStore((s) => s.session);
  const isOnboarded = useAuthStore((s) => s.isOnboarded);

  useEffect(() => {
    if (session) {
      if (isOnboarded) {
        router.replace("/(tabs)/home");
      } else {
        router.replace("/(auth)/onboarding");
      }
    }
  }, [session, isOnboarded]);

  const handleGetStarted = () => {
    enterLocalMode();
    router.replace("/(auth)/onboarding");
  };

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      if (isSignUp) {
        await signUp(email.trim(), password);
      } else {
        await signIn(email.trim(), password);
      }
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Something went wrong.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <SafeArea>
        <View className="flex-1 justify-center px-6">
          <Text className="text-center text-4xl font-bold tracking-tight text-text">
            Aura
          </Text>
          <Text className="mt-3 text-center text-base leading-6 text-muted">
            Your ADHD-friendly companion that turns chaos into tiny, sparkable
            steps.
          </Text>
          <View className="mt-12">
            <Button title="Get Started" onPress={handleGetStarted} />
          </View>
          <Text className="mt-6 text-center text-xs text-muted/60">
            All data stays on your device
          </Text>
        </View>
      </SafeArea>
    );
  }

  return (
    <SafeArea>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1 justify-center px-6">
          <Text className="text-center text-4xl font-bold tracking-tight text-text">
            Aura
          </Text>
          <Text className="mt-2 text-center text-base text-muted">
            {isSignUp ? "Create your account" : "Welcome back"}
          </Text>

          <View className="mt-10 gap-4">
            <Input
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            <Input
              label="Password"
              placeholder="Your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete={isSignUp ? "new-password" : "current-password"}
            />
          </View>

          {error ? (
            <Text className="mt-4 text-center text-sm text-amber-400">
              {error}
            </Text>
          ) : null}

          <View className="mt-8">
            <Button
              title={isSignUp ? "Create Account" : "Sign In"}
              loading={loading}
              onPress={handleSubmit}
            />
          </View>

          <Pressable onPress={() => setIsSignUp((v) => !v)} className="mt-6">
            <Text className="text-center text-sm text-muted">
              {isSignUp
                ? "Already have an account? Sign in"
                : "Don't have an account? Create one"}
            </Text>
          </Pressable>

          <Pressable onPress={handleGetStarted} className="mt-4">
            <Text className="text-center text-sm text-muted/60">
              or continue without an account
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeArea>
  );
}
