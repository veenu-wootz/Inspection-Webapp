import { useState } from "react";
import { View, Text, Pressable, ScrollView, Alert } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { X, Ruler, Eye, FlaskConical, Camera, Plus } from "../icons";
import { Field, TextField, SegmentedField } from "../components/FormFields";
import { pointStatusStyle, type PointStatus } from "../theme";
import { SAMPLE_INSPECTIONS, type PointType } from "../sampleContent";
import type { StackParamList } from "../navigation/types";

const TYPES: PointType[] = ["Dimension", "Visual", "Test/Reports"];
const STATUSES: PointStatus[] = ["Pass", "Doubt", "Fail", "N/R"];
const typeIcon = { Dimension: Ruler, Visual: Eye, "Test/Reports": FlaskConical };

// Mirrors AddInspectionPointModal from the web app's InspectionDetail.tsx —
// used for both "Add Inspection Parameter" (no pointId param) and "Edit"
// (pointId present, form pre-filled from sample content). As with Create
// Inspection, Save shows a confirmation and goes back rather than writing
// anywhere — see src/sampleContent.ts.
export function EditParameterScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackParamList>>();
  const route = useRoute<RouteProp<StackParamList, "EditParameter">>();
  const inspection = SAMPLE_INSPECTIONS.find(i => i.id === route.params?.inspectionId);
  const existing = inspection?.points.find(p => p.id === route.params?.pointId);
  const isEdit = !!existing;

  const [pointType, setPointType] = useState<PointType>(existing?.type ?? "Dimension");
  const [name, setName] = useState(existing?.parameterName ?? "");
  const [instrument, setInstrument] = useState(existing?.instrument ?? "");
  const [minReq, setMinReq] = useState(existing?.minRequired !== undefined ? String(existing.minRequired) : "");
  const [maxReq, setMaxReq] = useState(existing?.maxRequired !== undefined ? String(existing.maxRequired) : "");
  const [status, setStatus] = useState<PointStatus>(existing?.status ?? "Doubt");
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [showAllSamples, setShowAllSamples] = useState(false);
  const observations = existing?.observations?.slice(0, showAllSamples ? 10 : 5) ?? Array(showAllSamples ? 10 : 5).fill(null);

  function save() {
    if (!name.trim()) { Alert.alert("Missing name", "Parameter name is required."); return; }
    Alert.alert(isEdit ? "Changes saved" : "Parameter added", name, [{ text: "OK", onPress: () => navigation.goBack() }]);
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#1a1d26]">
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-[#2a2d35]">
        <View>
          <Text className="text-white text-[17px] font-semibold">{isEdit ? "Edit Inspection Parameter" : "Add Inspection Parameter"}</Text>
          <Text className="text-[#6b7280] text-[12px] mt-0.5">{isEdit ? "Update this measurement or check point" : "Define a new measurement or check point"}</Text>
        </View>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} className="p-1.5 rounded-lg active:bg-[#2a2d35]">
          <X size={20} color="#6b7280" />
        </Pressable>
      </View>

      <ScrollView className="flex-1 px-5 pt-5" contentContainerStyle={{ paddingBottom: 16 }}>
        <Field label="Point Type">
          <View className="flex-row gap-2">
            {TYPES.map(t => {
              const Icon = typeIcon[t];
              const active = t === pointType;
              return (
                <Pressable key={t} onPress={() => setPointType(t)}
                  className={`flex-1 items-center gap-1.5 py-3 rounded-lg border ${active ? "bg-[#D99E02]/15 border-[#D99E02]/40" : "bg-[#13161e] border-[#2a2d35]"}`}>
                  <Icon size={15} color={active ? "#D99E02" : "#6b7280"} />
                  <Text className={`text-[11px] ${active ? "text-[#D99E02]" : "text-[#6b7280]"}`} numberOfLines={1}>{t}</Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="Parameter Name" required>
          <TextField value={name} onChangeText={setName} placeholder="e.g. Bore Diameter" />
        </Field>

        {pointType !== "Test/Reports" && (
          <Field label="Instrument">
            <TextField value={instrument} onChangeText={setInstrument} placeholder="e.g. Vernier Caliper" />
          </Field>
        )}

        {pointType === "Dimension" && (
          <>
            <View className="flex-row gap-3">
              <View className="flex-1"><Field label="Min Required" required><TextField value={minReq} onChangeText={setMinReq} keyboardType="numeric" placeholder="0.00" /></Field></View>
              <View className="flex-1"><Field label="Max Required" required><TextField value={maxReq} onChangeText={setMaxReq} keyboardType="numeric" placeholder="0.00" /></Field></View>
            </View>

            <Text className="text-[#9ca3af] text-[13px] mb-1.5">Observations (Samples 1–{showAllSamples ? 10 : 5})</Text>
            <View className="flex-row flex-wrap gap-2 mb-2">
              {observations.map((o, i) => (
                <View key={i} style={{ width: "18%" }}>
                  <Text className="text-[#6b7280] text-[10px] mb-1 text-center">S{i + 1}</Text>
                  <View className="bg-[#0f1117] border border-[#2a2d35] rounded-lg py-2 items-center">
                    <Text className="text-white text-[13px]">{o ?? "—"}</Text>
                  </View>
                </View>
              ))}
            </View>
            {!showAllSamples && (
              <Pressable onPress={() => setShowAllSamples(true)} className="flex-row items-center gap-1 self-end mb-4">
                <Plus size={11} color="#6b7280" />
                <Text className="text-[#6b7280] text-[12px]">Add samples 6–10</Text>
              </Pressable>
            )}
          </>
        )}

        {pointType === "Visual" && (
          <Field label="Photo">
            <Pressable className="flex-row items-center justify-center gap-2 px-3 py-4 bg-[#0f1117] border border-dashed border-[#2a2d35] rounded-lg active:border-[#D99E02]/40">
              <Camera size={15} color="#6b7280" />
              <Text className="text-[#6b7280] text-[14px]">Upload photo</Text>
            </Pressable>
          </Field>
        )}

        <Field label="Status">
          <View className="flex-row flex-wrap gap-2">
            {STATUSES.map(s => {
              const c = pointStatusStyle[s];
              const active = s === status;
              return (
                <Pressable key={s} onPress={() => setStatus(s)}
                  className={`flex-1 py-2.5 rounded-lg border items-center ${active ? `${c.bg} ${c.border}` : "bg-[#13161e] border-[#2a2d35]"}`} style={{ minWidth: 70 }}>
                  <Text className={`text-[12px] ${active ? c.text : "text-[#6b7280]"}`}>{s}</Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="Comment">
          <TextField value={comment} onChangeText={setComment} placeholder="Optional notes…" multiline />
        </Field>
      </ScrollView>

      <View className="px-5 py-4 border-t border-[#2a2d35]">
        <Pressable onPress={save} className="py-3.5 rounded-xl bg-[#D99E02] active:bg-[#E8B422] items-center">
          <Text className="text-[#0f1117] text-[15px] font-semibold">{isEdit ? "Save Changes" : "Add Point"}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
