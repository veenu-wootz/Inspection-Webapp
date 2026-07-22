import { useMemo, useState } from "react";
import { View, Text, Pressable, ScrollView, Alert } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft, Send, Copy, MoreVertical, Plus, FileText, Trash2,
  ChevronRight, MessageSquare, CircleCheck, CircleHelp,
} from "../icons";
import { SAMPLE_INSPECTIONS, SAMPLE_DRAWING_URL, REVIEWERS, type SamplePoint, type PointType } from "../sampleContent";
import { cardStatusStyle, stageTagStyle, pointStatusStyle, type PointStatus } from "../theme";
import { Pill } from "../components/Pill";
import { DrawingViewer } from "../components/DrawingViewer";
import { BottomSheet } from "../components/BottomSheet";
import { SelectField, TextField, Field } from "../components/FormFields";
import type { StackParamList } from "../navigation/types";

const POINT_TYPES: PointType[] = ["Dimension", "Visual", "Test/Reports"];

function PointRow({ point, onPress }: { point: SamplePoint; onPress: () => void }) {
  const pc = pointStatusStyle[point.status];
  return (
    <Pressable onPress={onPress}
      className="flex-row items-center gap-3 px-4 py-3.5 border border-[#2a2d35] rounded-xl active:bg-[#1e2130]">
      <View className="flex-1 min-w-0">
        <Text className="text-white text-[14px] font-medium">{point.parameterName}</Text>
        <Text className="text-[#6b7280] text-[12px] mt-0.5">{point.type}</Text>
      </View>
      <Pill label={point.status} bg={pc.bg} text={pc.text} border={pc.border} dotColor={pc.dot} size="sm" />
      <ChevronRight size={15} color="#6b7280" />
    </Pressable>
  );
}

// Mirrors InspectionDetail from the web app: meta grid, drawing viewer,
// 4-column status summary, and a grouped/filterable parameter list. Layout
// is collapsed to a single scrolling column (the web's 2/3 + 1/3 grid has no
// equivalent on a phone-width screen).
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

  const sc = cardStatusStyle[inspection.cardStatus];
  const isReadOnly = inspection.cardStatus === "verified" || inspection.stageTag === "Awaiting Review";
  const StatusIcon = inspection.cardStatus === "verified" ? CircleCheck : CircleHelp;

  const statusTabs: { value: PointStatus | "all"; label: string }[] = [
    { value: "all", label: "All" }, { value: "Pass", label: "Pass" }, { value: "Doubt", label: "Doubt" },
    { value: "Fail", label: "Fail" }, { value: "N/R", label: "N/R" },
  ];

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#13161e]">
      <View className="flex-row items-center gap-3 px-4 pt-3 pb-2">
        <Pressable onPress={() => navigation.goBack()} className="p-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] active:bg-[#1e2130]">
          <ArrowLeft size={17} color="#9ca3af" />
        </Pressable>
        <View className="flex-1 min-w-0">
          <Text numberOfLines={1} className="text-white text-[18px] font-semibold">{inspection.title}</Text>
          <View className="flex-row items-center gap-2 mt-1">
            <Text className="text-[#6b7280] text-[13px]">{inspection.id} · {inspection.assemblyName}</Text>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="flex-row items-center flex-wrap gap-2 mb-4">
          <Pill label={inspection.cardStatus === "verified" ? "Verified" : "Unverified"}
            bg={sc.bg} text={sc.text} border={sc.border} icon={StatusIcon}
            dotColor={inspection.cardStatus === "verified" ? "#34d399" : "#6b7280"} />
          {!isReadOnly && (
            <>
              <Pressable onPress={() => setShowSendReview(true)}
                className="flex-row items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] active:bg-[#1e2130]">
                <Send size={13} color="#9ca3af" />
                <Text className="text-[#9ca3af] text-[12px] font-medium">Send for Review</Text>
              </Pressable>
              <Pressable onPress={() => Alert.alert("Duplicated", "A copy of this inspection would be created.")}
                className="flex-row items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] active:bg-[#1e2130]">
                <Copy size={13} color="#9ca3af" />
                <Text className="text-[#9ca3af] text-[12px] font-medium">Duplicate</Text>
              </Pressable>
            </>
          )}
          <Pressable onPress={() => setShowMenu(true)} className="p-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] active:bg-[#1e2130]">
            <MoreVertical size={16} color="#6b7280" />
          </Pressable>
        </View>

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

        {/* Inspection Details */}
        <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4 mb-4">
          <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Inspection Details</Text>
          <View className="flex-row flex-wrap">
            {[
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
              { label: "Created At", value: inspection.createdAt },
              { label: "Reviewer", value: inspection.reviewer ?? "—" },
            ].map(({ label, value }) => (
              <View key={label} style={{ width: "50%" }} className="mb-3 pr-2">
                <Text className="text-[#6b7280] text-[11px] mb-0.5">{label}</Text>
                <Text numberOfLines={1} className="text-[#d1d5db] text-[13px]">{value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Drawing */}
        <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl overflow-hidden mb-4">
          <DrawingViewer url={SAMPLE_DRAWING_URL} height={320} />
          <View className="flex-row items-center justify-between px-4 py-3 border-t border-[#2a2d35]">
            <Text numberOfLines={1} className="text-[#6b7280] text-[12px] flex-1">part-drawing-{inspection.partNumber}.pdf</Text>
          </View>
        </View>

        {/* Summary */}
        <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4 mb-4">
          <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">
            Summary <Text className="normal-case text-[#6b7280]">({inspection.points.length})</Text>
          </Text>
          <View className="flex-row">
            {(["Pass", "Doubt", "Fail", "N/R"] as PointStatus[]).map(s => {
              const count = inspection.points.filter(p => p.status === s).length;
              const pc = pointStatusStyle[s];
              return (
                <View key={s} className="flex-1 items-center">
                  <Text className="text-[#9ca3af] text-[12px]">{s}</Text>
                  <Text className={`text-[15px] font-semibold mt-0.5 ${pc.text}`}>{count}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Inspection Parameters */}
        <View className="flex-row items-center justify-between mb-3">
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

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1 mb-4">
          <View className="flex-row gap-1 px-1">
            {statusTabs.map(t => {
              const count = t.value === "all" ? inspection.points.length : inspection.points.filter(p => p.status === t.value).length;
              const active = pointFilter === t.value;
              return (
                <Pressable key={t.value} onPress={() => setPointFilter(t.value)}
                  className={`flex-row items-center gap-1.5 px-3 py-2.5 border-b-2 ${active ? "border-[#D99E02]" : "border-transparent"}`}>
                  <Text className={`text-[13px] font-semibold ${active ? "text-[#D99E02]" : "text-[#6b7280]"}`}>{t.label}</Text>
                  <View className={`rounded-full px-1.5 py-0.5 ${active ? "bg-[#D99E02]/10" : "bg-[#2a2d35]"}`}>
                    <Text className={`text-[10px] font-bold ${active ? "text-[#D99E02]" : "text-[#6b7280]"}`}>{count}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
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
                    <PointRow key={p.id} point={p}
                      onPress={() => navigation.navigate("PointDetail", { inspectionId: inspection.id, pointId: p.id })} />
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Overflow menu */}
      <BottomSheet visible={showMenu} onClose={() => setShowMenu(false)} title="Inspection actions" maxHeightPct={45}>
        <View className="px-2 py-2">
          {!isReadOnly && (
            <Pressable onPress={() => { setShowMenu(false); navigation.navigate("EditParameter", { inspectionId: inspection.id }); }}
              className="flex-row items-center gap-3 px-3.5 py-3.5 rounded-lg active:bg-[#1e2130]">
              <Plus size={16} color="#D99E02" />
              <Text className="text-[#d1d5db] text-[15px]">Add Inspection Points</Text>
            </Pressable>
          )}
          <Pressable onPress={() => { setShowMenu(false); navigation.navigate("InspectionReport", { inspectionId: inspection.id }); }}
            className="flex-row items-center gap-3 px-3.5 py-3.5 rounded-lg active:bg-[#1e2130]">
            <FileText size={16} color="#9ca3af" />
            <Text className="text-[#d1d5db] text-[15px]">Export Report</Text>
          </Pressable>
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
