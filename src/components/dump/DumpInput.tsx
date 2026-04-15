import { useState } from "react";
import { View, Text, TextInput, KeyboardAvoidingView, Platform } from "react-native";
import { Button } from "../ui/Button";

interface DumpInputProps {
  onProcess: (text: string) => void;
}

const PLACEHOLDERS = [
  "What's on your mind? Just let it out...",
  "No structure needed. Aura will sort it out.",
  "Type everything swirling in your head...",
];

export function DumpInput({ onProcess }: DumpInputProps) {
  const [text, setText] = useState("");
  const [placeholder] = useState(
    () => PLACEHOLDERS[Math.floor(Math.random() * PLACEHOLDERS.length)]
  );

  const handleProcess = () => {
    if (!text.trim()) return;
    onProcess(text.trim());
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
      keyboardVerticalOffset={120}
    >
      <View className="flex-1 px-5 pt-4">
        <Text className="text-2xl font-bold tracking-tight text-text">
          Brain Dump
        </Text>
        <Text className="mt-1 text-sm text-muted">
          Get it all out. Use # for project headings.
        </Text>

        <View className="mt-4 flex-1 rounded-2xl bg-card p-4">
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={placeholder}
            placeholderTextColor="#71717A"
            multiline
            textAlignVertical="top"
            className="flex-1 text-base leading-6 text-text"
            autoFocus
          />
        </View>

        <View className="mb-4 mt-4">
          <Button
            title="Process"
            onPress={handleProcess}
            disabled={!text.trim()}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
