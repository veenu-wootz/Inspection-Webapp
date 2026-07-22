import { ScrollView, Pressable, Text, View } from "react-native";

export interface FilterTab {
  value: string;
  label: string;
  count: number;
}

// Horizontal scrolling underline tabs with a count badge — mirrors the
// status-filter row used on both list screens and inside Inspection Detail
// (the web's `border-b-2` underline-tab pattern).
export function FilterTabs({
  tabs, active, onChange,
}: {
  tabs: FilterTab[];
  active: string;
  onChange: (value: string) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4 px-4 mb-4">
      <View className="flex-row items-center gap-1 border-b border-[#2a2d35]">
        {tabs.map(t => {
          const isActive = t.value === active;
          return (
            <Pressable key={t.value} onPress={() => onChange(t.value)}
              className={`flex-row items-center gap-1.5 px-3 py-3 border-b-2 ${isActive ? "border-[#D99E02]" : "border-transparent"}`}>
              <Text className={`text-[14px] font-semibold ${isActive ? "text-[#D99E02]" : "text-[#6b7280]"}`}>{t.label}</Text>
              <View className={`rounded-full px-1.5 py-0.5 ${isActive ? "bg-[#D99E02]/10" : "bg-[#2a2d35]"}`}>
                <Text className={`text-[10px] font-bold ${isActive ? "text-[#D99E02]" : "text-[#6b7280]"}`}>{t.count}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
