import { View, Text, Pressable, ScrollView, Alert } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, Download, Printer, CheckCircle, XCircle } from "../icons";
import { SAMPLE_INSPECTIONS, type SamplePoint } from "../sampleContent";
import { cardStatusStyle, pointStatusStyle, type PointStatus } from "../theme";
import { Pill } from "../components/Pill";
import type { StackParamList } from "../navigation/types";

// Mirrors InspectionReport from the web app. The web version lays each
// parameter type out as a wide table (Parameter | Min | Max | S1..S5 |
// Status | Comment) — unreadable at phone width, so each row becomes a
// stacked card instead: same fields, same section headers, same summary
// footer, just read top-to-bottom rather than left-to-right.
export function InspectionReportScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackParamList>>();
  const route = useRoute<RouteProp<StackParamList, "InspectionReport">>();
  const inspection = SAMPLE_INSPECTIONS.find(i => i.id === route.params.inspectionId);

  if (!inspection) {
    return (
      <SafeAreaView className="flex-1 bg-[#13161e] items-center justify-center">
        <Text className="text-[#9ca3af] text-[15px]">Inspection not found</Text>
      </SafeAreaView>
    );
  }

  const sc = cardStatusStyle[inspection.cardStatus];
  const dims = inspection.points.filter(p => p.type === "Dimension");
  const visuals = inspection.points.filter(p => p.type === "Visual");
  const tests = inspection.points.filter(p => p.type === "Test/Reports");

  function ParamCard({ p }: { p: SamplePoint }) {
    const pc = pointStatusStyle[p.status];
    return (
      <View className="bg-[#13161e] border border-[#2a2d35] rounded-xl p-3.5 mb-2">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-[#d1d5db] text-[14px] font-medium flex-1 pr-2">{p.parameterName}</Text>
          <Pill label={p.status} bg={pc.bg} text={pc.text} border={pc.border} dotColor={pc.dot} size="sm" />
        </View>
        <View className="flex-row flex-wrap gap-x-4 gap-y-1.5">
          {p.minRequired !== undefined && <Text className="text-[#6b7280] text-[12px]">Min <Text className="text-[#9ca3af]">{p.minRequired}</Text></Text>}
          {p.maxRequired !== undefined && <Text className="text-[#6b7280] text-[12px]">Max <Text className="text-[#9ca3af]">{p.maxRequired}</Text></Text>}
          {p.instrument && <Text className="text-[#6b7280] text-[12px]">Instrument <Text className="text-[#9ca3af]">{p.instrument}</Text></Text>}
        </View>
        {p.observations && (
          <View className="flex-row flex-wrap gap-2 mt-2">
            {p.observations.map((o, i) => {
              const inRange = o !== null && o !== undefined && p.minRequired !== undefined && p.maxRequired !== undefined && o >= p.minRequired && o <= p.maxRequired;
              return (
                <View key={i} className="px-2 py-1 bg-[#0f1117] border border-[#2a2d35] rounded">
                  <Text className="text-[#6b7280] text-[9px] text-center">S{i + 1}</Text>
                  <Text className={`text-[11px] text-center ${o === null || o === undefined ? "text-[#3a3d45]" : inRange ? "text-green-400" : "text-red-400"}`}>{o ?? "—"}</Text>
                </View>
              );
            })}
          </View>
        )}
        {p.nrReason && <Text className="text-[#6b7280] text-[12px] mt-2">N/R Reason: <Text className="text-amber-400">{p.nrReason}</Text></Text>}
        {p.comment && <Text className="text-[#6b7280] text-[12px] mt-2">{p.comment}</Text>}
      </View>
    );
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#13161e]">
      <View className="flex-row items-center justify-between px-4 pt-3 pb-2">
        <View className="flex-row items-center gap-3 flex-1 min-w-0">
          <Pressable onPress={() => navigation.goBack()} className="p-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] active:bg-[#1e2130]">
            <ArrowLeft size={17} color="#9ca3af" />
          </Pressable>
          <Text className="text-white text-[18px] font-semibold">Inspection Report</Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Pressable onPress={() => Alert.alert("Print", "Would open the print dialog.")}
            className="p-2.5 rounded-xl bg-[#1a1d26] border border-[#2a2d35] active:bg-[#1e2130]">
            <Printer size={15} color="#9ca3af" />
          </Pressable>
          <Pressable onPress={() => Alert.alert("Download", "Would download this report as a PDF.")}
            className="p-2.5 rounded-xl bg-[#D99E02] active:bg-[#E8B422]">
            <Download size={15} color="#0f1117" />
          </Pressable>
        </View>
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl overflow-hidden mt-2">
          {/* Report header */}
          <View className="bg-[#D99E02]/10 border-b border-[#D99E02]/20 px-5 py-5">
            <Text className="text-white text-[18px] font-semibold">{inspection.title}</Text>
            <Text className="text-[#9ca3af] text-[13px] mt-0.5 mb-3">{inspection.id}</Text>
            <Pill label={inspection.cardStatus === "verified" ? "Verified" : "Unverified"} bg={sc.bg} text={sc.text} border={sc.border} dotColor="#6b7280" />
          </View>

          {/* Meta grid */}
          <View className="px-5 py-5 border-b border-[#2a2d35]">
            <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Inspection Details</Text>
            <View className="flex-row flex-wrap">
              {[
                { label: "Assembly Name", value: inspection.assemblyName },
                { label: "Part Number", value: inspection.partNumber },
                { label: "Inspection Type", value: inspection.type },
                { label: "Vendor", value: inspection.vendorName ?? "—" },
                { label: "Customer", value: inspection.customerName ?? "—" },
                { label: "Quantity", value: `${inspection.qty} pcs` },
                { label: "Item Code", value: inspection.itemCode },
                { label: "RM Grade", value: inspection.rmGrade },
                { label: "Heat No.", value: inspection.heatNo },
                { label: "Created By", value: inspection.createdBy },
                { label: "Created At", value: inspection.createdAt },
              ].map(({ label, value }) => (
                <View key={label} style={{ width: "50%" }} className="mb-2.5 pr-2">
                  <Text className="text-[#6b7280] text-[10px] mb-0.5">{label}</Text>
                  <Text numberOfLines={1} className="text-[#d1d5db] text-[13px]">{value}</Text>
                </View>
              ))}
            </View>
          </View>

          {dims.length > 0 && (
            <View className="px-5 py-5 border-b border-[#2a2d35]">
              <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Dimensional Inspection</Text>
              {dims.map(p => <ParamCard key={p.id} p={p} />)}
            </View>
          )}
          {visuals.length > 0 && (
            <View className="px-5 py-5 border-b border-[#2a2d35]">
              <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Visual Inspection</Text>
              {visuals.map(p => <ParamCard key={p.id} p={p} />)}
            </View>
          )}
          {tests.length > 0 && (
            <View className="px-5 py-5 border-b border-[#2a2d35]">
              <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Test Reports</Text>
              {tests.map(p => <ParamCard key={p.id} p={p} />)}
            </View>
          )}

          {/* Summary footer */}
          <View className="px-5 py-5">
            <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Inspection Summary</Text>
            <View className="flex-row flex-wrap gap-4 mb-4">
              {(["Pass", "Doubt", "Fail", "N/R"] as PointStatus[]).map(s => {
                const pc = pointStatusStyle[s];
                return (
                  <View key={s} className="flex-row items-center gap-1.5">
                    <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: pc.dot }} />
                    <Text className={`text-[14px] font-semibold ${pc.text}`}>{inspection.points.filter(p => p.status === s).length}</Text>
                    <Text className="text-[#6b7280] text-[13px]">{s}</Text>
                  </View>
                );
              })}
            </View>

            {inspection.reviewOutcome && (
              <View className={`flex-row items-start gap-3 px-4 py-3 rounded-xl border ${inspection.reviewOutcome === "verified" ? "bg-green-500/5 border-green-500/20" : "bg-red-500/5 border-red-500/20"}`}>
                {inspection.reviewOutcome === "verified"
                  ? <CheckCircle size={16} color="#4ade80" style={{ marginTop: 2 }} />
                  : <XCircle size={16} color="#f87171" style={{ marginTop: 2 }} />}
                <View className="flex-1">
                  <Text className={`text-[13px] font-semibold mb-0.5 ${inspection.reviewOutcome === "verified" ? "text-green-400" : "text-red-400"}`}>
                    {inspection.reviewOutcome === "verified" ? "Verified" : "Rework Required"} · {inspection.reviewer}
                  </Text>
                  {inspection.reviewerComment && <Text className="text-[#9ca3af] text-[13px]">{inspection.reviewerComment}</Text>}
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
