import { useState } from "react";
import { View, Text, Pressable, ScrollView, Image } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ChevronLeft, ChevronRight, Ruler, Camera, MessageSquare, ListTree, Pencil, Maximize2,
} from "../icons";
import { SAMPLE_INSPECTIONS, SAMPLE_DRAWING_URL, SAMPLE_REPORT_URL, samplePhotoFor, type SamplePoint, type PointType } from "../sampleContent";
import { pointStatusStyle } from "../theme";
import { Pill } from "../components/Pill";
import { BackButton } from "../components/BackButton";
import { DrawingViewer } from "../components/DrawingViewer";
import { DrawingOverlay } from "../components/DrawingOverlay";
import { BottomSheet } from "../components/BottomSheet";
import { ToleranceChart } from "../components/ToleranceChart";
import { PhotoLightbox, type Tone } from "../components/PhotoLightbox";
import type { StackParamList } from "../navigation/types";

const POINT_TYPES: PointType[] = ["Dimension", "Visual", "Test/Reports"];

// A quiet pill showing the instrument used — shown for every parameter type.
function InstrumentPill({ instrument }: { instrument?: string }) {
  return (
    <View className="self-start flex-row items-center gap-1.5 mt-2 px-2 py-0.5 rounded-full bg-[#13161e] border border-[#2a2d35]">
      <Ruler size={10} color="#D99E02" />
      <Text className="text-[#6b7280] text-[10px]">{instrument || "—"}</Text>
    </View>
  );
}

// A bordered comment box — same treatment for every type so a note reads
// clearly rather than as a faint caption.
function CommentBox({ text }: { text: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}
      className="mt-3 px-3 py-2.5 bg-[#13161e] border border-[#2a2d35] rounded-lg">
      <MessageSquare size={14} color="#6b7280" style={{ marginTop: 1 }} />
      <Text className="text-[#9ca3af] text-[13px]" style={{ flex: 1 }}>{text}</Text>
    </View>
  );
}

function NAReasonBox({ reason }: { reason?: string }) {
  return (
    <View className="mt-3 px-3 py-2.5 bg-amber-500/5 border border-amber-500/20 rounded-lg">
      <Text className="text-[#6b7280] text-[10px] mb-1">N/A Reason</Text>
      <Text className="text-amber-400 text-[13px]">{reason || "Not recorded."}</Text>
    </View>
  );
}

// Display-only samples table (the same shape as the parameter form's list):
// S# · observation value (coloured by tolerance) · photo thumbnail. Tapping a
// row with a photo opens it.
function SamplesTable({ point, onOpen }: { point: SamplePoint; onOpen: (i: number) => void }) {
  const min = point.minRequired ?? 0;
  const max = point.maxRequired ?? 0;
  const obs = point.observations ?? [];
  return (
    <View className="mt-2 bg-[#13161e] border border-[#2a2d35] rounded-lg overflow-hidden">
      {obs.map((o, i) => {
        const photo = point.photos?.[i];
        const has = o !== null && o !== undefined;
        const inRange = has && o >= min && o <= max;
        const color = !has ? "text-[#3a3d45]" : inRange ? "text-green-400" : "text-red-400";
        return (
          <Pressable key={i} onPress={photo ? () => onOpen(i) : undefined}
            style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            className={`px-3 py-2.5 ${i < obs.length - 1 ? "border-b border-[#1a1d26]" : ""}`}>
            <Text style={{ width: 30 }} className="text-[#9ca3af] text-[13px]">S{i + 1}</Text>
            <Text style={{ flex: 1 }} className={`text-[14px] font-medium ${color}`}>{has ? o : "—"}</Text>
            {photo ? (
              <Image source={{ uri: photo }} style={{ width: 34, height: 34, borderRadius: 6 }} resizeMode="cover" />
            ) : (
              <View style={{ width: 34, height: 34, borderRadius: 6 }} className="bg-[#0f1117] border border-[#2a2d35] items-center justify-center">
                <Camera size={14} color="#3a3d45" />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export function PointDetailScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackParamList>>();
  const route = useRoute<RouteProp<StackParamList, "PointDetail">>();
  const inspection = SAMPLE_INSPECTIONS.find(i => i.id === route.params.inspectionId);
  const pointIndex = inspection?.points.findIndex(p => p.id === route.params.pointId) ?? -1;
  const point = inspection && pointIndex >= 0 ? inspection.points[pointIndex] : undefined;

  const [showIndex, setShowIndex] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{ uri: string; label: string; valueText?: string; tone: Tone } | null>(null);

  if (!inspection || !point) {
    return (
      <SafeAreaView className="flex-1 bg-[#13161e] items-center justify-center">
        <Text className="text-[#9ca3af] text-[15px]">Inspection point not found</Text>
      </SafeAreaView>
    );
  }

  const pc = pointStatusStyle[point.status];
  const prevPoint = pointIndex > 0 ? inspection.points[pointIndex - 1] : null;
  const nextPoint = pointIndex < inspection.points.length - 1 ? inspection.points[pointIndex + 1] : null;
  const isNA = point.status === "N/A";
  const typeLabel = point.type === "Dimension" ? "Observations" : point.type === "Visual" ? "Visual Check" : "Test / Reports";
  // Visual points carry no stored photo in the sample data, so stand one in.
  const visualPhoto = point.type === "Visual" ? samplePhotoFor(point.parameterName) : "";

  function goTo(p: SamplePoint) {
    setShowIndex(false);
    navigation.setParams({ pointId: p.id });
  }

  function openSample(i: number) {
    const p = point!;
    const photo = p.photos?.[i];
    if (!photo) return;
    const o = p.observations?.[i];
    const has = o !== null && o !== undefined;
    const min = p.minRequired ?? 0, max = p.maxRequired ?? 0;
    const tone: Tone = !has ? "none" : (o! >= min && o! <= max ? "in" : "out");
    setLightbox({ uri: photo, label: `Sample ${i + 1}`, valueText: has ? String(o) : "Not measured", tone });
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#13161e]">
      {/* Header: back · title/subtitle · All Parameters (top-right) */}
      <View className="flex-row items-center gap-3 px-4 pt-3 pb-3">
        <BackButton />
        <View className="flex-1 min-w-0">
          <Text numberOfLines={1} className="text-white text-[17px] font-semibold">{point.parameterName}</Text>
          <Text className="text-[#6b7280] text-[12px]">{point.type} · {inspection.assemblyName}</Text>
        </View>
        <Pressable onPress={() => setShowIndex(true)}
          className="flex-row items-center gap-1.5 px-2.5 py-2 rounded-xl active:bg-[#1a1d26]">
          <ListTree size={15} color="#9ca3af" />
          <Text className="text-[#9ca3af] text-[13px] font-medium">All Parameters</Text>
        </Pressable>
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Assembly drawing — inline, scrollable & zoomable, with light padding */}
        <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-2 mb-4">
          <View className="rounded-xl overflow-hidden">
            <DrawingViewer url={SAMPLE_DRAWING_URL} height={300} />
          </View>
        </View>

        {/* Unified parameter card — header + instrument + content (or N/A) + comment */}
        <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4 mb-4">
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
              <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider">{typeLabel}</Text>
              <Pill label={point.status} bg={pc.bg} text={pc.text} border={pc.border} dotColor={pc.dot} size="sm" />
            </View>
            <Pressable onPress={() => navigation.navigate("EditParameter", { inspectionId: inspection.id, pointId: point.id })}
              className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D99E02] active:bg-[#E8B422]">
              <Pencil size={12} color="#0f1117" />
              <Text className="text-[#0f1117] text-[12px] font-semibold">Edit</Text>
            </Pressable>
          </View>

          <InstrumentPill instrument={point.instrument} />

          {isNA ? (
            <NAReasonBox reason={point.nrReason} />
          ) : point.type === "Dimension" ? (
            <>
              <View className="mt-4">
                <ToleranceChart point={point} />
              </View>
              <Text className="text-[#6b7280] text-[11px] mt-4 mb-1">Samples</Text>
              <SamplesTable point={point} onOpen={openSample} />
            </>
          ) : point.type === "Visual" ? (
            <Pressable className="mt-3" onPress={() => setLightbox({ uri: visualPhoto, label: point.parameterName, tone: "none" })}>
              <Image source={{ uri: visualPhoto }} style={{ width: "100%", height: 190, borderRadius: 12 }} resizeMode="cover" />
            </Pressable>
          ) : (
            <View className="mt-3">
              <Text className="text-[#6b7280] text-[11px] mb-2">Report</Text>
              <View style={{ position: "relative" }} className="bg-[#13161e] border border-[#2a2d35] rounded-lg p-1.5">
                <View className="rounded-md overflow-hidden">
                  <DrawingViewer url={SAMPLE_REPORT_URL} height={180} />
                </View>
                <Pressable onPress={() => setReportOpen(true)} hitSlop={8}
                  style={{ position: "absolute", top: 10, right: 10 }}
                  className="w-8 h-8 rounded-lg bg-black/50 border border-[#3a3f4c] items-center justify-center">
                  <Maximize2 size={15} color="#fff" />
                </Pressable>
              </View>
            </View>
          )}

          {!isNA && point.comment ? <CommentBox text={point.comment} /> : null}
        </View>
      </ScrollView>

      {/* Prev / Next — subtle centred pager at the bottom, like an image viewer */}
      {inspection.points.length > 1 && (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 28 }} className="px-4 py-3">
          <Pressable disabled={!prevPoint} onPress={() => prevPoint && goTo(prevPoint)}
            style={{ opacity: prevPoint ? 1 : 0.3, flexDirection: "row", alignItems: "center", gap: 5, paddingVertical: 4, paddingHorizontal: 6 }} hitSlop={10}>
            <ChevronLeft size={19} color="#d1d5db" />
            <Text className="text-[#d1d5db] text-[14px] font-medium">Prev</Text>
          </Pressable>
          <Text className="text-[#9ca3af] text-[13px]">{pointIndex + 1} / {inspection.points.length}</Text>
          <Pressable disabled={!nextPoint} onPress={() => nextPoint && goTo(nextPoint)}
            style={{ opacity: nextPoint ? 1 : 0.3, flexDirection: "row", alignItems: "center", gap: 5, paddingVertical: 4, paddingHorizontal: 6 }} hitSlop={10}>
            <Text className="text-[#d1d5db] text-[14px] font-medium">Next</Text>
            <ChevronRight size={19} color="#d1d5db" />
          </Pressable>
        </View>
      )}

      {/* Parameter index */}
      <BottomSheet visible={showIndex} onClose={() => setShowIndex(false)} title="All Parameters" maxHeightPct={70}>
        <ScrollView className="px-2 py-2">
          {POINT_TYPES.filter(t => inspection.points.some(p => p.type === t)).map(type => (
            <View key={type} className="mb-1">
              <Text className="px-3.5 py-1.5 text-[#6b7280] text-[11px] font-semibold uppercase tracking-wider">{type}</Text>
              {inspection.points.map((p, i) => p.type === type ? (
                <Pressable key={p.id} onPress={() => goTo(p)}
                  className={`flex-row items-center gap-2.5 pl-6 pr-3.5 py-3 rounded-lg ${p.id === point.id ? "bg-[#D99E02]/10" : "active:bg-[#1e2130]"}`}>
                  <Text className={`w-6 text-[12px] ${p.id === point.id ? "text-[#D99E02]" : "text-[#6b7280]"}`}>{i + 1}.</Text>
                  <Text className={`flex-1 text-[14px] ${p.id === point.id ? "text-[#D99E02]" : "text-[#d1d5db]"}`}>{p.parameterName}</Text>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: pointStatusStyle[p.status].dot }} />
                </Pressable>
              ) : null)}
            </View>
          ))}
        </ScrollView>
      </BottomSheet>

      {/* Photo lightbox (samples + visual) */}
      <PhotoLightbox uri={lightbox?.uri ?? null} label={lightbox?.label ?? ""}
        valueText={lightbox?.valueText} tone={lightbox?.tone ?? "none"} onClose={() => setLightbox(null)} />

      {/* Full-size report overlay */}
      <DrawingOverlay visible={reportOpen} url={SAMPLE_REPORT_URL} title="Report" onClose={() => setReportOpen(false)} />
    </SafeAreaView>
  );
}
