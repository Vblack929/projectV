import { View, Text } from "react-native";
import { PaletteCard } from "./PaletteCard";
import { paletteCatalog } from "../../constants/theme";
import { useUIStore } from "../../store/useUIStore";
import { useGameStore } from "../../store/useGameStore";
import { buyPalette, equipPalette } from "../../services/rewards";

export function RewardsShop() {
  const focusEnergy = useGameStore((s) => s.focusEnergy);
  const unlockedIds = useUIStore((s) => s.unlockedPaletteIds);
  const activePaletteId = useUIStore((s) => s.activePaletteId);

  return (
    <View className="mt-6 px-5">
      <Text className="text-lg font-bold text-text">Rewards Shop</Text>
      <Text className="mt-1 mb-4 text-sm text-muted">
        Spend Focus Energy to unlock new themes
      </Text>

      {paletteCatalog.map((item) => (
        <PaletteCard
          key={item.id}
          item={item}
          isUnlocked={unlockedIds.includes(item.id)}
          isEquipped={activePaletteId === item.id}
          canAfford={focusEnergy >= item.cost}
          onBuy={() => buyPalette(item.id)}
          onEquip={() => equipPalette(item.id)}
        />
      ))}
    </View>
  );
}
