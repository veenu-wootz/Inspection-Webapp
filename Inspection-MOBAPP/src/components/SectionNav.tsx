import { View, Text, Pressable } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { User, ClipboardList, LayoutTemplate } from "../icons";

export type Section = "mine" | "all" | "template";

const ITEMS: { key: Section; label: string; icon: LucideIcon }[] = [
  { key: "mine", label: "Mine", icon: User },
  { key: "all", label: "All", icon: ClipboardList },
  { key: "template", label: "Template", icon: LayoutTemplate },
];

// Top-level section switch (Mine / All / Template). Deliberately a filled
// segmented control — a different shape from the underline status-filter
// tabs directly below it — so the two rows never read as one, and it's clear
// this row picks the section while the next row filters within it.
export function SectionNav({ value, onChange }: { value: Section; onChange: (s: Section) => void }) {
  return (
    <View style={{ flexDirection: "row", gap: 4 }} className="bg-[#1a1d26] border border-[#2a2d35] rounded-xl p-1">
      {ITEMS.map(it => {
        const active = it.key === value;
        const Icon = it.icon;
        return (
          <Pressable key={it.key} onPress={() => onChange(it.key)} style={{ flex: 1 }}
            className={`flex-row items-center justify-center gap-1.5 py-2 rounded-lg ${active ? "bg-[#D99E02]" : "active:bg-[#232733]"}`}>
            <Icon size={15} color={active ? "#0f1117" : "#9ca3af"} />
            <Text className={`text-[13px] font-semibold ${active ? "text-[#0f1117]" : "text-[#9ca3af]"}`}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
