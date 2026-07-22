import { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { Plus, ChevronRight, Ruler, Eye, FlaskConical, Link2 } from "../icons";
import { QUALITY_REQUIREMENTS } from "../sampleContent";
import type { StackParamList } from "../navigation/types";

function typeBadgeStyle(t: "Dimension" | "Visual" | "Test/Reports") {
  if (t === "Dimension") return "bg-[#D99E02]/10 border-[#D99E02]/20 text-[#D99E02]";
  if (t === "Visual") return "bg-cyan-500/10 border-cyan-500/20 text-cyan-400";
  return "bg-amber-500/10 border-amber-500/20 text-amber-400";
}
function typeIcon(t: "Dimension" | "Visual" | "Test/Reports") {
  return t === "Dimension" ? Ruler : t === "Visual" ? Eye : FlaskConical;
}

// Mirrors QualityRequirementsTab from the web app — expandable assembly
// cards listing the parameters a template defines, with a shortcut into
// Create Inspection prefilled for that assembly.
export function QualityRequirementsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackParamList>>();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#13161e]">
      <View className="px-4 pt-3 pb-4">
        <Text className="text-white text-[24px] font-semibold">Quality Requirements</Text>
        <Text className="text-[#6b7280] text-[13px] mt-0.5">Assembly templates and their inspection parameters</Text>
      </View>

      <ScrollView className="px-4" contentContainerStyle={{ paddingBottom: 24, gap: 12 }}>
        {QUALITY_REQUIREMENTS.map(req => {
          const expanded = expandedId === req.id;
          return (
            <View key={req.id} className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl overflow-hidden">
              <Pressable onPress={() => setExpandedId(expanded ? null : req.id)} className="flex-row items-center gap-3 px-4 py-4">
                <View className="flex-1 min-w-0">
                  <View className="flex-row items-center gap-2 mb-1 flex-wrap">
                    <Text className="text-white text-[15px] font-medium">{req.assemblyName}</Text>
                    <View className={`px-2 py-0.5 rounded-full border ${req.templateCreated ? "bg-green-500/10 border-green-500/20" : "bg-[#2a2d35] border-[#3a3d45]"}`}>
                      <Text className={`text-[10px] ${req.templateCreated ? "text-green-400" : "text-[#6b7280]"}`}>
                        {req.templateCreated ? "Template Created" : "No Template"}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-[#6b7280] text-[12px]">
                    {req.parameters.length} parameters{req.lastSynced ? ` · Last synced ${req.lastSynced}` : ""}
                  </Text>
                </View>
                <ChevronRight size={16} color="#6b7280" style={{ transform: [{ rotate: expanded ? "90deg" : "0deg" }] }} />
              </Pressable>

              <View className="px-4 pb-4">
                <Pressable onPress={() => navigation.navigate("CreateInspection", { prefillAssembly: req.assemblyName })}
                  className="flex-row items-center justify-center gap-1.5 py-2.5 bg-[#D99E02]/10 border border-[#D99E02]/20 rounded-lg active:bg-[#D99E02]/20">
                  <Plus size={13} color="#D99E02" />
                  <Text className="text-[#D99E02] text-[13px] font-medium">Start Inspection</Text>
                </Pressable>
              </View>

              {expanded && (
                <View className="border-t border-[#2a2d35] px-4 py-4 gap-2">
                  <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-1">Parameters</Text>
                  {req.parameters.length === 0 ? (
                    <Text className="text-[#6b7280] text-[14px] text-center py-4">No parameters defined yet.</Text>
                  ) : req.parameters.map(p => {
                    const Icon = typeIcon(p.type);
                    return (
                      <View key={p.id} className="flex-row items-center gap-3 px-3 py-3 bg-[#13161e] border border-[#2a2d35] rounded-xl">
                        <Icon size={15} color="#6b7280" />
                        <View className="flex-1 min-w-0">
                          <View className="flex-row items-center gap-2 mb-0.5 flex-wrap">
                            <Text className="text-[#d1d5db] text-[14px]">{p.name}</Text>
                            <View className={`px-1.5 py-0.5 rounded border ${typeBadgeStyle(p.type)}`}>
                              <Text className={`text-[10px] ${typeBadgeStyle(p.type).split(" ").pop()}`}>{p.type}</Text>
                            </View>
                          </View>
                          <Text className="text-[#6b7280] text-[12px]">
                            {p.type === "Dimension" && p.min !== undefined ? `Min: ${p.min} · Max: ${p.max}${p.instrument ? " · " : ""}` : ""}
                            {p.instrument ?? ""}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                  <View className="flex-row items-center gap-3 p-3 bg-[#13161e] border border-[#2a2d35] rounded-xl mt-1">
                    <View className="w-9 h-9 rounded-xl bg-[#D99E02]/10 border border-[#D99E02]/20 items-center justify-center">
                      <Link2 size={15} color="#D99E02" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-white text-[13px] font-medium">Checkin Integration</Text>
                      <Text className="text-[#6b7280] text-[11px]">Pulls data from upstream system.</Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
