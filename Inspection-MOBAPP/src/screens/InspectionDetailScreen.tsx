import { useMemo, useState } from "react";
import { View, Text, Pressable, ScrollView, Alert } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Send, MoreVertical, Plus, Download, Trash2, Copy, Pencil,
  ChevronRight, MessageSquare, CircleCheck, CircleHelp,
} from "../icons";
import { SAMPLE_INSPECTIONS, SAMPLE_DRAWING_URL, REVIEWERS, thumbnail, type SamplePoint, type PointType } from "../sampleContent";
import { displayStatus, pointStatusStyle, type PointStatus } from "../theme";
import { Pill } from "../components/Pill";
import { BackButton } from "../components/BackButton";
import { DrawingPreview } from "../components/DrawingPreview";
import { BottomSheet } from "../components/BottomSheet";
import { SelectField, TextField, Field } from "../components/FormFields";
import type { StackParamList } from "../navigation/types";

const POINT_TYPES: PointType[] = ["Dimension", "Visual", "Test/Reports"];

// Parameter row — the whole row opens the point's detail; the trailing pencil
// jumps straight into editing that parameter. Read-only inspections show a
// plain chevron instead of the pencil.
function PointRow({ point, onPress, onEdit, canEdit }: {
  point: SamplePoint; onPress: () => void; onEdit: () => void; canEdit: boolean;
}) {
  const pc = pointStatusStyle[point.status];
  return (
    <Pressable onPress={onPress}
      style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
      className="px-4 py-3.5 border border-[#2a2d35] rounded-xl active:bg-[#1e2130]">
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text className="text-white text-[14px] font-medium">{point.parameterName}</Text>
        <Text className="text-[#6b7280] text-[12px] mt-0.5">{point.type}</Text>
      </View>
      <Pill label={point.status} bg={pc.bg} text={pc.text} border={pc.border} dotColor={pc.dot} size="sm" />
      {canEdit ? (
        <Pressable onPress={onEdit} hitSlop={6} className="p-1.5 rounded-lg bg-[#232733] border border-[#3a3f4c] active:bg-[#2f3542]">
          <Pencil size={14} color="#D99E02" />
        </Pressable>
      ) : (
        <ChevronRight size={15} color="#6b7280" />
      )}
    </Pressable>
  );
}

export function InspectionDetailScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackParamList>>();
  const route = useRoute<RouteProp<StackParamList, "InspectionDetail">>();
  const inspection = SAMPLE_INSPECTIONS.find(i => i.id === route.params.inspectionId);

  const [showMenu, setShowMenu] = useState(false);
  const [showSendReview, setShowSendReview] = useState(false);
  const [reviewerId, setReviewerId] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [pointFilter, setPointFilter] = useState<PointStatus | "all">("all");

  const byType = useMemo(() => {
    if (!inspection) return {} as Record<PointType, SamplePoint[]>;
    const filtered = inspection.points.filter(p => pointFilter === "all" || p.status === pointFilter);
    return {
      Dimension: filtered.filter(p => p.type === "Dimension"),
      Visual: filtered.filter(p => p.type === "Visual"),
      "Test/Reports": filtered.filter(p => p.type === "Test/Reports"),
    };
  }, [inspection, pointFilter]);

  if (!inspection) {
    return (
      <SafeAreaView className="flex-1 bg-[#13161e] items-center justify-center">
        <Text className="text-[#9ca3af] text-[15px]">Inspection not found</Text>
      </SafeAreaView>
    );
  }

  const verified = inspection.cardStatus === "verified";
  const isReadOnly = verified || inspection.stageTag === "Awaiting Review";
  const ds = displayStatus(inspection.cardStatus, inspection.stageTag);
  // Awaiting-review inspections assigned to the current user read "Pending
  // Review". Verified/Unverified carry an icon; sub-states carry a dot.
  const statusLabel = ds.kind === "awaiting" && inspection.assignedToMe ? "Pending Review" : ds.label;
  const statusIcon = ds.kind === "verified" ? CircleCheck : ds.kind === "unverified" ? CircleHelp : undefined;

  const editInspection = () => navigation.navigate("CreateInspection", { editInspectionId: inspection.id });

  const statusTabs: { value: PointStatus | "all"; label: string }[] = [
    { value: "all", label: "All" }, { value: "Pass", label: "Pass" }, { value: "Doubt", label: "Doubt" },
    { value: "Fail", label: "Fail" }, { value: "N/A", label: "N/A" },
  ];

  const fields: { label: string; value: string }[] = [
    { label: "Assembly", value: inspection.assemblyName },
    { label: "Part Number", value: inspection.partNumber },
    { label: "Type", value: inspection.type },
    { label: "Vendor", value: inspection.vendorName ?? "—" },
    { label: "Customer", value: inspection.customerName ?? "—" },
    { label: "Qty / Samples", value: `${inspection.qty} / ${inspection.totalSamples}` },
    { label: "Item Code", value: inspection.itemCode },
    { label: "RM Grade", value: inspection.rmGrade },
    { label: "Heat No.", value: inspection.heatNo },
    { label: "Created By", value: inspection.createdBy },
    { label: "Updated At", value: inspection.date },
    { label: "Reviewer", value: inspection.reviewer ?? "—" },
  ];

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#13161e]">
      {/* Header: back · cropped title + created date · send · overflow */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }} className="px-4 pt-3 pb-3">
        <BackButton />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text numberOfLines={1} className="text-white text-[17px] font-semibold">{inspection.title}</Text>
          <Text className="text-[#6b7280] text-[12px] mt-0.5">Created {inspection.createdAt}</Text>
        </View>
        {!isReadOnly && (
          <Pressable onPress={() => setShowSendReview(true)} hitSlop={6}
            className="p-2 rounded-xl bg-[#D99E02]/10 border border-[#D99E02]/25 active:bg-[#D99E02]/20">
            <Send size={17} color="#D99E02" />
          </Pressable>
        )}
        <Pressable onPress={() => setShowMenu(true)} hitSlop={6}
          className="p-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] active:bg-[#1e2130]">
          <MoreVertical size={17} color="#9ca3af" />
        </Pressable>
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 32 }}>
        {inspection.reviewerComment && (
          <View className={`flex-row items-start gap-3 px-4 py-3 rounded-xl border mb-4 ${inspection.reviewOutcome === "rework" ? "bg-red-500/5 border-red-500/20" : "bg-green-500/5 border-green-500/20"}`}>
            <MessageSquare size={15} color={inspection.reviewOutcome === "rework" ? "#f87171" : "#4ade80"} style={{ marginTop: 2 }} />
            <View className="flex-1">
              <Text className={`text-[12px] font-semibold mb-0.5 ${inspection.reviewOutcome === "rework" ? "text-red-400" : "text-green-400"}`}>
                Reviewer's Comment · {inspection.reviewer}
              </Text>
              <Text className="text-[#d1d5db] text-[14px]">{inspection.reviewerComment}</Text>
            </View>
          </View>
        )}

        {/* Inspection details — status pill + edit on top, then full title, then fields */}
        <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4 mb-4">
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }} className="mb-3">
            <Pill label={statusLabel} bg={ds.bg} text={ds.text} border={ds.border}
              dotColor={ds.dot} icon={statusIcon} />
            {!isReadOnly && (
              <Pressable onPress={editInspection} hitSlop={6}
                className="flex-row items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#232733] border border-[#3a3f4c] active:bg-[#2f3542]">
                <Pencil size={13} color="#D99E02" />
                <Text className="text-[#d1d5db] text-[12px] font-medium">Edit</Text>
              </Pressable>
            )}
          </View>

          <Text className="text-white text-[16px] font-semibold mb-3">{inspection.title}</Text>

          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {fields.map(({ label, value }) => (
              <View key={label} style={{ width: "50%", paddingRight: 8 }} className="mb-3">
                <Text className="text-[#6b7280] text-[11px] mb-0.5">{label}</Text>
                <Text className="text-[#d1d5db] text-[13px]">{value}</Text>
              </View>
            ))}
          </View>

          {/* Drawing attachment — last item in the card, opens full PDF overlay */}
          <View style={{ borderTopWidth: 1 }} className="border-[#2a2d35] pt-3 mt-1">
            <DrawingPreview url={SAMPLE_DRAWING_URL} fileName={`part-drawing-${inspection.partNumber}.pdf`}
              thumbnailUri={thumbnail(inspection.partNumber)} />
          </View>
        </View>

        {/* Inspection Parameters */}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }} className="mb-3">
          <Text className="text-white text-[17px] font-semibold">
            Inspection Parameters <Text className="text-[#6b7280] text-[14px] font-normal">({inspection.points.length})</Text>
          </Text>
          {!isReadOnly && (
            <Pressable onPress={() => navigation.navigate("EditParameter", { inspectionId: inspection.id })}
              className="flex-row items-center gap-1.5 px-3 py-2 bg-[#D99E02] active:bg-[#E8B422] rounded-lg">
              <Plus size={14} color="#0f1117" />
              <Text className="text-[#0f1117] text-[13px] font-semibold">Add</Text>
            </Pressable>
          )}
        </View>

        {/* Summary — counts only (the total lives in the heading above) */}
        <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4 mb-4">
          <View style={{ flexDirection: "row" }}>
            {(["Pass", "Doubt", "Fail", "N/A"] as PointStatus[]).map(s => {
              const count = inspection.points.filter(p => p.status === s).length;
              const pc = pointStatusStyle[s];
              return (
                <View key={s} style={{ flex: 1, alignItems: "center" }}>
                  <Text className="text-[#9ca3af] text-[12px]">{s}</Text>
                  <Text className={`text-[15px] font-semibold mt-0.5 ${pc.text}`}>{count}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Status filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}
          contentContainerStyle={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          {statusTabs.map(t => {
            const count = t.value === "all" ? inspection.points.length : inspection.points.filter(p => p.status === t.value).length;
            const active = pointFilter === t.value;
            return (
              <Pressable key={t.value} onPress={() => setPointFilter(t.value)}
                style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: active ? "#D99E02" : "transparent" }}>
                <Text className={`text-[13px] font-semibold ${active ? "text-[#D99E02]" : "text-[#6b7280]"}`}>{t.label}</Text>
                <View className={`rounded-full px-1.5 py-0.5 ${active ? "bg-[#D99E02]/10" : "bg-[#2a2d35]"}`}>
                  <Text className={`text-[10px] font-bold ${active ? "text-[#D99E02]" : "text-[#6b7280]"}`}>{count}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {inspection.points.length === 0 ? (
          <View className="items-center py-12 bg-[#1a1d26] border border-[#2a2d35] rounded-2xl">
            <Text className="text-[#9ca3af] text-[14px]">No inspection points yet</Text>
          </View>
        ) : (
          <View className="gap-4">
            {POINT_TYPES.filter(t => byType[t]?.length > 0).map(type => (
              <View key={type}>
                <Text className="text-[#6b7280] text-[11px] font-semibold uppercase tracking-wider mb-2">{type} ({byType[type].length})</Text>
                <View className="gap-2">
                  {byType[type].map(p => (
                    <PointRow key={p.id} point={p} canEdit={!isReadOnly}
                      onPress={() => navigation.navigate("PointDetail", { inspectionId: inspection.id, pointId: p.id })}
                      onEdit={() => navigation.navigate("EditParameter", { inspectionId: inspection.id, pointId: p.id })} />
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Overflow menu */}
      <BottomSheet visible={showMenu} onClose={() => setShowMenu(false)} title="Inspection actions" maxHeightPct={55}>
        <View className="px-2 py-2">
          {!isReadOnly && (
            <Pressable onPress={() => { setShowMenu(false); navigation.navigate("EditParameter", { inspectionId: inspection.id }); }}
              className="flex-row items-center gap-3 px-3.5 py-3.5 rounded-lg active:bg-[#1e2130]">
              <Plus size={16} color="#D99E02" />
              <Text className="text-[#d1d5db] text-[15px]">Add Inspection Points</Text>
            </Pressable>
          )}
          {!isReadOnly && (
            <Pressable onPress={() => { setShowMenu(false); editInspection(); }}
              className="flex-row items-center gap-3 px-3.5 py-3.5 rounded-lg active:bg-[#1e2130]">
              <Pencil size={16} color="#9ca3af" />
              <Text className="text-[#d1d5db] text-[15px]">Edit Inspection</Text>
            </Pressable>
          )}
          <Pressable onPress={() => { setShowMenu(false); navigation.navigate("InspectionReport", { inspectionId: inspection.id }); }}
            className="flex-row items-center gap-3 px-3.5 py-3.5 rounded-lg active:bg-[#1e2130]">
            <Download size={16} color="#9ca3af" />
            <Text className="text-[#d1d5db] text-[15px]">Export Report</Text>
          </Pressable>
          {!isReadOnly && (
            <Pressable onPress={() => { setShowMenu(false); Alert.alert("Duplicated", "A copy of this inspection would be created."); }}
              className="flex-row items-center gap-3 px-3.5 py-3.5 rounded-lg active:bg-[#1e2130]">
              <Copy size={16} color="#9ca3af" />
              <Text className="text-[#d1d5db] text-[15px]">Duplicate Inspection</Text>
            </Pressable>
          )}
          {!isReadOnly && (
            <Pressable onPress={() => setShowMenu(false)} className="flex-row items-center gap-3 px-3.5 py-3.5 rounded-lg active:bg-red-500/10">
              <Trash2 size={16} color="#f87171" />
              <Text className="text-red-400 text-[15px]">Delete Inspection</Text>
            </Pressable>
          )}
        </View>
      </BottomSheet>

      {/* Send for Review */}
      <BottomSheet visible={showSendReview} onClose={() => setShowSendReview(false)}
        title="Send for Review" subtitle="Assign this inspection to a reviewer" maxHeightPct={70}
        footer={
          <View className="flex-row gap-3">
            <Pressable onPress={() => setShowSendReview(false)} className="flex-1 py-3 rounded-lg border border-[#2a2d35] items-center active:bg-[#1e2130]">
              <Text className="text-[#9ca3af] text-[14px]">Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                if (!reviewerId) { Alert.alert("Select a reviewer"); return; }
                setShowSendReview(false);
                Alert.alert("Sent for review", `Assigned to ${reviewerId}.`);
              }}
              className="flex-1 flex-row items-center justify-center gap-2 py-3 rounded-lg bg-[#D99E02] active:bg-[#E8B422]">
              <Send size={13} color="#0f1117" />
              <Text className="text-[#0f1117] text-[14px] font-semibold">Send</Text>
            </Pressable>
          </View>
        }>
        <View className="px-5 py-5">
          <Field label="Select Reviewer" required>
            <SelectField value={reviewerId} placeholder="Choose a reviewer…" options={REVIEWERS.map(r => `${r.name} — ${r.role}`)} onChange={setReviewerId} />
          </Field>
          <Field label="Comment (optional)">
            <TextField value={reviewComment} onChangeText={setReviewComment} placeholder="Add a note for the reviewer…" multiline />
          </Field>
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
