import {
  Pressable,
  Text,
  ActivityIndicator,
  type PressableProps,
} from "react-native";
import * as Haptics from "expo-haptics";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps extends Omit<PressableProps, "children"> {
  title: string;
  variant?: ButtonVariant;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-accent",
  secondary: "bg-card border border-muted/30",
  ghost: "bg-transparent",
};

const textClasses: Record<ButtonVariant, string> = {
  primary: "text-white",
  secondary: "text-text",
  ghost: "text-accent",
};

export function Button({
  title,
  variant = "primary",
  loading = false,
  disabled,
  onPress,
  className = "",
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const handlePress = async (e: any) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.(e);
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      className={`h-14 items-center justify-center rounded-2xl px-6 ${variantClasses[variant]} ${isDisabled ? "opacity-50" : ""} ${className}`}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color="#F4F4F5" />
      ) : (
        <Text
          className={`text-base font-semibold ${textClasses[variant]}`}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}
