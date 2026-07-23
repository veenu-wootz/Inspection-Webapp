import { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { SlidersHorizontal, Check } from "../icons";
import { BottomSheet } from "./BottomSheet";
import type { SampleInspection } from "../sampleContent";

const ALL_TYPES: SampleInspection["type"][] = ["Client Sample", "Production Sample", "Supplier Sample"];

// Mirrors TypeFilterDropdown from the web app's Inspections.tsx — same
// icon-only trigger, same multi-select list, opened as a bottom sheet
// instead of a popover.
export function TypeFilterButton({ selected, onChange }: {
  selected: SampleInspection["type"][];
  onChange: (types: SampleInspection["type"][]) => void;
}) {
  const [open, setOpen] = useState(false);
  const active = selected.length > 0;

  function toggle(t: SampleInspection["type"]) {
    onChange(selected.includes(t) ? selected.filter(x => x !== t) : [...selected, t]);
  }

  return (
    <>
      <Pressable onPress={() => setOpen(true)}
        className={`w-11 h-11 rounded-xl border items-center justify-center ${
          active ? "bg-[#D99E02]/10 border-[#D99E02]/30" : "bg-[#1a1d26] border-[#2a2d35]"}`}>
        <SlidersHorizontal size={16} color={active ? "#D99E02" : "#9ca3af"} />
      </Pressable>
      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Filter by Type" maxHeightPct={50}>
        <ScrollView className="px-2 py-2">
          <Pressable onPress={() => onChange([])}
            className="flex-row items-center justify-between px-3.5 py-3.5 rounded-lg active:bg-[#1e2130]">
            <Text className={`text-[15px] ${selected.length === 0 ? "text-[#D99E02]" : "text-[#d1d5db]"}`}>All Types</Text>
            {selected.length === 0 && <Check size={16} color="#D99E02" />}
          </Pressable>
          <View className="h-px bg-[#2a2d35] my-1" />
          {ALL_TYPES.map(t => (
            <Pressable key={t} onPress={() => toggle(t)}
              className="flex-row items-center gap-3 px-3.5 py-3.5 rounded-lg active:bg-[#1e2130]">
              <View className={`w-5 h-5 rounded border items-center justify-center ${
                selected.includes(t) ? "bg-[#D99E02] border-[#D99E02]" : "border-[#3a3d45]"}`}>
                {selected.includes(t) && <Check size={13} color="#0f1117" />}
              </View>
              <Text className="text-[#d1d5db] text-[15px]">{t}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </BottomSheet>
    </>
  );
}
