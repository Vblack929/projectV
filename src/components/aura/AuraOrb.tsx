import { useMemo, useEffect } from "react";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

interface AuraOrbProps {
  hue: number;
  size: number;
  seed?: number;
  animated?: boolean;
  level?: number;
  pulseSpeed?: number;
  flash?: boolean;
}

function hsl(h: number, s: number, l: number): string {
  return `hsl(${h}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

export function AuraOrb({
  hue,
  size,
  seed = 42,
  animated = true,
  level = 1,
  pulseSpeed = 1,
  flash = false,
}: AuraOrbProps) {
  const center = size / 2;

  const levelScale = Math.min(1 + (level - 1) * 0.06, 1.5);
  const coreRadius = size * 0.22 * levelScale;
  const glowRadius = size * 0.38 * levelScale;
  const outerRadius = glowRadius * 1.4;

  const coreColor = useMemo(() => hsl(hue, 0.85, 0.6), [hue]);
  const glowColor = useMemo(() => hsl(hue, 0.7, 0.5), [hue]);
  const outerGlow = useMemo(() => hsl(hue, 0.6, 0.35), [hue]);

  const glowOpacity = Math.min(0.15 + level * 0.03, 0.4);
  const midOpacity = Math.min(0.35 + level * 0.04, 0.65);

  const scale = useSharedValue(1);

  useEffect(() => {
    if (!animated) {
      scale.value = 1;
      return;
    }

    const seedOffset = (seed % 500) / 1000;
    const baseDuration = 2800 + (seed % 400);
    const duration = Math.max(baseDuration / pulseSpeed, 800);

    scale.value = withRepeat(
      withTiming(1.12 + seedOffset * 0.08, {
        duration,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true,
    );
  }, [animated, seed, scale, pulseSpeed]);

  useEffect(() => {
    if (flash && animated) {
      scale.value = withSequence(
        withTiming(1.3, { duration: 150, easing: Easing.out(Easing.exp) }),
        withTiming(1, { duration: 300, easing: Easing.inOut(Easing.sin) }),
      );
    }
  }, [flash, animated, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        { width: size, height: size },
        animated ? animatedStyle : undefined,
      ]}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Defs>
          <RadialGradient id="outerGrad" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={outerGlow} stopOpacity={glowOpacity} />
            <Stop offset="100%" stopColor={outerGlow} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="midGrad" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={glowColor} stopOpacity={midOpacity} />
            <Stop offset="85%" stopColor={glowColor} stopOpacity={midOpacity * 0.3} />
            <Stop offset="100%" stopColor={glowColor} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="coreGrad" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.9} />
            <Stop offset="30%" stopColor={coreColor} stopOpacity={1} />
            <Stop offset="100%" stopColor={coreColor} stopOpacity={0.85} />
          </RadialGradient>
        </Defs>

        {/* Outer glow */}
        <Circle cx={center} cy={center} r={outerRadius} fill="url(#outerGrad)" />

        {/* Mid glow */}
        <Circle cx={center} cy={center} r={glowRadius} fill="url(#midGrad)" />

        {/* Core */}
        <Circle cx={center} cy={center} r={coreRadius} fill="url(#coreGrad)" />
      </Svg>
    </Animated.View>
  );
}
