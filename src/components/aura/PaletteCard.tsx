import { View, Text, Pressable } from "react-native";
import type { PaletteCatalogItem } from "../../constants/theme";

interface PaletteCardProps {
  item: PaletteCatalogItem;
  isUnlocked: boolean;
  isEquipped: boolean;
  canAfford: boolean;
  onBuy: () => void;
  onEquip: () => void;
}

const rarityLabel: Record<string, string> = {
  common: "Common",
  rare: "Rare",
  legendary: "Legendary",
};

const rarityBg: Record<string, string> = {
  common: "bg-muted/20",
  rare: "bg-accent/20",
  legendary: "bg-amber-500/20",
};

const rarityText: Record<string, string> = {
  common: "text-muted",
  rare: "text-accent",
  legendary: "text-amber-400",
};

export function PaletteCard({
  item,
  isUnlocked,
  isEquipped,
  canAfford,
  onBuy,
  onEquip,
}: PaletteCardProps) {
  const { colors } = item;

  return (
    <View
      className="mb-3 overflow-hidden rounded-2xl"
      style={{ backgroundColor: colors.card }}
    >
      {/* Color swatches */}
      <View className="flex-row">
        {[colors.background, colors.card, colors.accent, colors.accentMuted].map(
          (c, i) => (
            <View key={i} className="h-8 flex-1" style={{ backgroundColor: c }} />
          )
        )}
      </View>

      <View className="px-4 py-3">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text style={{ color: colors.text }} className="text-base font-semibold">
              {item.name}
            </Text>
            <Text style={{ color: colors.muted }} className="mt-0.5 text-xs">
              {item.description}
            </Text>
          </View>
          <View className={`rounded-md px-2 py-0.5 ${rarityBg[item.rarity]}`}>
            <Text className={`text-xs font-medium ${rarityText[item.rarity]}`}>
              {rarityLabel[item.rarity]}
            </Text>
          </View>
        </View>

        <View className="mt-3">
          {isEquipped ? (
            <View className="h-10 items-center justify-center rounded-xl bg-accent/20">
              <Text className="text-sm font-semibold text-accent">Equipped</Text>
            </View>
          ) : isUnlocked ? (
            <Pressable
              onPress={onEquip}
              className="h-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: colors.accent }}
            >
              <Text className="text-sm font-semibold text-white">Equip</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={canAfford ? onBuy : undefined}
              disabled={!canAfford}
              className={`h-10 flex-row items-center justify-center gap-1.5 rounded-xl ${
                canAfford ? "" : "opacity-40"
              }`}
              style={{ backgroundColor: canAfford ? colors.accent : colors.muted }}
            >
              <Text className="text-sm font-semibold text-white">
                {item.cost} FE
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}
