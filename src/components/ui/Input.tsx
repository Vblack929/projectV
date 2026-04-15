import { View, Text, TextInput, type TextInputProps } from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = "", ...rest }: InputProps) {
  return (
    <View className="w-full">
      {label && (
        <Text className="mb-2 text-sm font-medium text-muted">{label}</Text>
      )}
      <TextInput
        placeholderTextColor="#71717A"
        className={`h-14 rounded-2xl bg-card px-4 text-base text-text ${error ? "border border-red-400" : "border border-transparent"} ${className}`}
        {...rest}
      />
      {error && (
        <Text className="mt-1 text-sm text-red-400">{error}</Text>
      )}
    </View>
  );
}
