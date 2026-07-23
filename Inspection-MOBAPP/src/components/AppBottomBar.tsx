import { View, Text, Pressable } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Home, Briefcase, Boxes, Activity } from "../icons";

// App-level bottom navigation. The inspection system is one area of a larger
// product, so this bar carries the *app's* top-level destinations, not the
// inspection sub-views (those are the segmented Mine/All/Template control
// inside the screen). Presentational only for now — the items don't navigate
// anywhere yet; "My Work" is shown active since that's where inspections live.
const ITEMS: { key: string; label: string; icon: LucideIcon }[] = [
  { key: "home", label: "Home", icon: Home },
  { key: "work", label: "My Work", icon: Briefcase },
  { key: "assemblies", label: "Assemblies", icon: Boxes },
  { key: "activity", label: "Activity", icon: Activity },
];

const ACTIVE = "work";

export function AppBottomBar() {
  return (
    <View style={{ flexDirection: "row", borderTopWidth: 1 }}
      className="border-[#2a2d35] bg-[#1a1d26] pt-2 pb-6">
      {ITEMS.map(it => {
        const active = it.key === ACTIVE;
        const color = active ? "#D99E02" : "#6b7280";
        const Icon = it.icon;
        return (
          <Pressable key={it.key} style={{ flex: 1 }} className="items-center gap-1 py-1">
            <Icon size={22} color={color} />
            <Text style={{ color }} className="text-[11px] font-medium">{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
