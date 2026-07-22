import { View, TextInput } from "react-native";
import { Search } from "../icons";

export function SearchBar({ value, onChangeText, placeholder = "Search inspections…" }: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <View className="flex-row items-center bg-[#1a1d26] border border-[#2a2d35] rounded-xl px-3 h-11">
      <Search size={15} color="#6b7280" />
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder}
        placeholderTextColor="#4b5563"
        className="flex-1 ml-2 text-[14px] text-white" />
    </View>
  );
}
