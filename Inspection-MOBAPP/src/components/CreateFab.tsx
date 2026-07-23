import { Pressable } from "react-native";
import { Plus } from "../icons";

// Floating action button, bottom-right — standard mobile placement for the
// primary "create" action, replacing the header button (which crowded the
// title on narrow screens).
export function CreateFab({ onPress, bottom = 20 }: { onPress: () => void; bottom?: number }) {
  return (
    <Pressable onPress={onPress}
      style={{
        position: "absolute", right: 20, bottom,
        shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
        elevation: 6,
      }}
      className="w-14 h-14 rounded-full bg-[#D99E02] active:bg-[#E8B422] items-center justify-center">
      <Plus size={24} color="#0f1117" />
    </Pressable>
  );
}
