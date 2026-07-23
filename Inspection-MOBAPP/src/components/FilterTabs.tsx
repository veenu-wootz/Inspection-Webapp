import { ScrollView, Pressable, Text, View } from "react-native";

export interface FilterTab {
  value: string;
  label: string;
  count: number;
}

// Horizontal scrolling underline tabs with a count badge — mirrors the
// status-filter row used on both list screens and inside Inspection Detail
// (the web's `border-b-2` underline-tab pattern).
//
// Deliberately conservative RN layout choices here, since this row was
// previously unstable (collapsing/resizing depending on sibling content):
// - A fixed `height` on the ScrollView so it can never be measured
//   differently depending on what else is on screen.
// - No negative-margin "bleed" trick — that requires this component's
//   layout to agree with an ancestor's padding on every render, which is
//   exactly the kind of cross-component timing this bug came from.
// - Plain `marginRight` between items instead of RN's flexbox `gap`, which
//   has a history of inconsistent behaviour inside ScrollView content
//   containers on Android.
export function FilterTabs({
  tabs, active, onChange,
}: {
  tabs: FilterTab[];
  active: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={{ height: 46, marginBottom: 16 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ flexDirection: "row", alignItems: "center" }}>
        {tabs.map((t, i) => {
          const isActive = t.value === active;
          return (
            <Pressable key={t.value} onPress={() => onChange(t.value)}
              style={{
                flexDirection: "row", alignItems: "center",
                paddingHorizontal: 12, height: 46,
                borderBottomWidth: 2, borderBottomColor: isActive ? "#D99E02" : "transparent",
                marginRight: i === tabs.length - 1 ? 0 : 4,
              }}>
              <Text className={`text-[14px] font-semibold ${isActive ? "text-[#D99E02]" : "text-[#6b7280]"}`}>{t.label}</Text>
              <View style={{ marginLeft: 6 }} className={`rounded-full px-1.5 py-0.5 ${isActive ? "bg-[#D99E02]/10" : "bg-[#2a2d35]"}`}>
                <Text className={`text-[10px] font-bold ${isActive ? "text-[#D99E02]" : "text-[#6b7280]"}`}>{t.count}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
