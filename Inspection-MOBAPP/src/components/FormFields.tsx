import { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView } from "react-native";
import { ChevronDown, Check } from "../icons";
import { BottomSheet } from "./BottomSheet";

const inputBase = "w-full bg-[#0f1117] border border-[#2a2d35] rounded-lg px-3.5 py-3 text-[15px] text-white";

export function Field({ label, required, error, children }: {
  label: string; required?: boolean; error?: string; children: React.ReactNode;
}) {
  return (
    <View className="mb-4">
      <Text className="text-[#9ca3af] text-[13px] mb-1.5">
        {label} {required && <Text className="text-red-400">*</Text>}
      </Text>
      {children}
      {error && <Text className="text-red-400 text-[12px] mt-1">{error}</Text>}
    </View>
  );
}

export function TextField({ value, onChangeText, placeholder, keyboardType, multiline, error }: {
  value: string; onChangeText: (v: string) => void; placeholder?: string;
  keyboardType?: "default" | "numeric"; multiline?: boolean; error?: boolean;
}) {
  return (
    <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder}
      placeholderTextColor="#4b5563" keyboardType={keyboardType} multiline={multiline}
      numberOfLines={multiline ? 3 : undefined}
      style={multiline ? { minHeight: 76, textAlignVertical: "top" } : undefined}
      className={`${inputBase} ${error ? "border-red-500/60" : ""}`} />
  );
}

// Segmented choice row — mirrors the web's Point Type / Inspection Type
// button groups (bg-accent/15 when selected).
export function SegmentedField<T extends string>({ options, value, onChange }: {
  options: T[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <View className="flex-row gap-2">
      {options.map(o => {
        const active = o === value;
        return (
          <Pressable key={o} onPress={() => onChange(o)}
            className={`flex-1 py-2.5 rounded-lg border items-center ${
              active ? "bg-[#D99E02]/15 border-[#D99E02]/40" : "bg-[#13161e] border-[#2a2d35]"}`}>
            <Text className={`text-[12px] ${active ? "text-[#D99E02]" : "text-[#6b7280]"}`} numberOfLines={1}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// "Select" field that opens a bottom sheet list of options — the mobile
// equivalent of the web's <select>.
export function SelectField({ value, placeholder, options, onChange, error }: {
  value: string; placeholder: string; options: string[]; onChange: (v: string) => void; error?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable onPress={() => setOpen(true)}
        className={`${inputBase} flex-row items-center justify-between ${error ? "border-red-500/60" : ""}`}>
        <Text className={value ? "text-white text-[15px]" : "text-[#4b5563] text-[15px]"}>{value || placeholder}</Text>
        <ChevronDown size={16} color="#6b7280" />
      </Pressable>
      <BottomSheet visible={open} onClose={() => setOpen(false)} title={placeholder} maxHeightPct={60}>
        <ScrollView className="px-2 py-2">
          {options.map(o => (
            <Pressable key={o} onPress={() => { onChange(o); setOpen(false); }}
              className="flex-row items-center justify-between px-3.5 py-3.5 rounded-lg active:bg-[#1e2130]">
              <Text className={`text-[15px] ${o === value ? "text-[#D99E02]" : "text-[#d1d5db]"}`}>{o}</Text>
              {o === value && <Check size={16} color="#D99E02" />}
            </Pressable>
          ))}
        </ScrollView>
      </BottomSheet>
    </>
  );
}
