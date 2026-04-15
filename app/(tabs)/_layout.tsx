import { Tabs } from "expo-router";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useUIStore } from "../../src/store/useUIStore";

function TabIcon({
  name,
  focused,
  accentColor,
  mutedColor,
}: {
  name: string;
  focused: boolean;
  accentColor: string;
  mutedColor: string;
}) {
  const color = focused ? accentColor : mutedColor;
  const paths: Record<string, string> = {
    home: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1h-2z",
    dump: "M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m-4-4h8m-4-8a3 3 0 110-6 3 3 0 010 6z",
    tasks:
      "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
    aura: "M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z",
  };

  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
        <Path
          d={paths[name] ?? paths.home}
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

export default function TabsLayout() {
  const palette = useUIStore((s) => s.activePalette);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: palette.background,
          borderTopColor: palette.card,
          borderTopWidth: 0.5,
          height: 88,
          paddingTop: 8,
        },
        tabBarActiveTintColor: palette.accent,
        tabBarInactiveTintColor: palette.muted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "500",
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name="home"
              focused={focused}
              accentColor={palette.accent}
              mutedColor={palette.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="dump"
        options={{
          title: "Dump",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name="dump"
              focused={focused}
              accentColor={palette.accent}
              mutedColor={palette.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: "Tasks",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name="tasks"
              focused={focused}
              accentColor={palette.accent}
              mutedColor={palette.muted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="aura"
        options={{
          title: "Aura",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name="aura"
              focused={focused}
              accentColor={palette.accent}
              mutedColor={palette.muted}
            />
          ),
        }}
      />
    </Tabs>
  );
}
