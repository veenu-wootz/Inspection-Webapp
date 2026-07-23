import { View, Text } from "react-native";
import type { LucideIcon } from "lucide-react-native";

// Generic status pill: coloured background/border + either a dot or an icon,
// then a label. Used for card status, point status, and stage tags —
// mirrors the `<span className="inline-flex items-center gap-1.5 px-2.5
// py-1 rounded-full ...">` pattern repeated across the web app.
export function Pill({
  label, bg, text, border, dotColor, icon: Icon, size = "md",
}: {
  label: string;
  bg: string;
  text: string;
  border: string;
  dotColor?: string;
  icon?: LucideIcon;
  size?: "sm" | "md";
}) {
  const pad = size === "sm" ? "px-2 py-0.5" : "px-2.5 py-1";
  const fontSize = size === "sm" ? "text-[11px]" : "text-[12px]";
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
      className={`${pad} rounded-full border ${bg} ${border}`}>
      {Icon ? (
        <Icon size={size === "sm" ? 12 : 14} color={dotColor} />
      ) : dotColor ? (
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: dotColor }} />
      ) : null}
      <Text className={`${fontSize} font-medium ${text}`}>{label}</Text>
    </View>
  );
}
