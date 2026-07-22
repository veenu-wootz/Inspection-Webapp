import { useState } from "react";
import { View, Text, Pressable, ScrollView, Image, Modal } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft, ChevronLeft, ChevronRight, Ruler, Eye, FlaskConical,
  Camera, MessageSquare, X, ListTree, Pencil,
} from "../icons";
import { SAMPLE_INSPECTIONS, SAMPLE_DRAWING_URL, type SamplePoint, type PointType } from "../sampleContent";
import { pointStatusStyle } from "../theme";
import { Pill } from "../components/Pill";
import { DrawingViewer } from "../components/DrawingViewer";
import { BottomSheet } from "../components/BottomSheet";
import { ToleranceChart } from "../components/ToleranceChart";
import type { StackParamList } from "../navigation/types";

const typeIconFor = { Dimension: Ruler, Visual: Eye, "Test/Reports": FlaskConical } as const;
const POINT_TYPES: PointType[] = ["Dimension", "Visual", "Test/Reports"];

// Mirrors PointDetail from the web app: drawing/report viewer, the
// tolerance chart + photo grid for Dimension points, prev/next stepping,
// a jump-to-any-parameter sheet, and a full-screen photo lightbox.
export function PointDetailScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackParamList>>();
  const route = useRoute<RouteProp<StackParamList, "PointDetail">>();
  const inspection = SAMPLE_INSPECTIONS.find(i => i.id === route.params.inspectionId);
  const pointIndex = inspection?.points.findIndex(p => p.id === route.params.pointId) ?? -1;
  const point = inspection && pointIndex >= 0 ? inspection.points[pointIndex] : undefined;

  const [showIndex, setShowIndex] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; label: string; value: number | null; inRange: boolean } | null>(null);

  if (!inspection || !point) {
    return (
      <SafeAreaView className="flex-1 bg-[#13161e] items-center justify-center">
        <Text className="text-[#9ca3af] text-[15px]">Inspection point not found</Text>
      </SafeAreaView>
    );
  }

  const pc = pointStatusStyle[point.status];
  const TypeIcon = typeIconFor[point.type];
  const prevPoint = pointIndex > 0 ? inspection.points[pointIndex - 1] : null;
  const nextPoint = pointIndex < inspection.points.length - 1 ? inspection.points[pointIndex + 1] : null;

  const hasReport = point.type === "Test/Reports";
  const docUrl = SAMPLE_DRAWING_URL;

  function goTo(p: SamplePoint) {
    setShowIndex(false);
    navigation.setParams({ pointId: p.id });
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#13161e]">
      <View className="flex-row items-center gap-3 px-4 pt-3 pb-2">
        <Pressable onPress={() => navigation.goBack()} className="p-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] active:bg-[#1e2130]">
          <ArrowLeft size={17} color="#9ca3af" />
        </Pressable>
        <View className="w-8 h-8 rounded-lg items-center justify-center border bg-[#1a1d26] border-[#2a2d35]">
          <TypeIcon size={15} color={point.type === "Dimension" ? "#D99E02" : point.type === "Visual" ? "#22d3ee" : "#fbbf24"} />
        </View>
        <View className="flex-1 min-w-0">
          <Text numberOfLines={1} className="text-white text-[17px] font-semibold">{point.parameterName}</Text>
          <Text className="text-[#6b7280] text-[12px]">{point.type} · {inspection.assemblyName}</Text>
        </View>
      </View>

      {/* Nav row: All Parameters + Prev/Next */}
      <View className="flex-row items-center justify-between px-4 pb-3 gap-2">
        <Pressable onPress={() => setShowIndex(true)}
          className="flex-row items-center gap-1.5 px-3 py-2 rounded-xl active:bg-[#1a1d26]">
          <ListTree size={15} color="#9ca3af" />
          <Text className="text-[#9ca3af] text-[13px] font-medium">All Parameters</Text>
        </Pressable>
        <View className="flex-row items-center rounded-xl border border-[#3a3f4c] bg-[#232733] overflow-hidden">
          <Pressable disabled={!prevPoint} onPress={() => prevPoint && goTo(prevPoint)}
            className={`flex-row items-center gap-1 pl-2 pr-3 py-2.5 border-r border-[#3a3f4c] ${!prevPoint ? "opacity-25" : "active:bg-[#2f3542]"}`}>
            <ChevronLeft size={16} color="#fff" />
            <Text className="text-white text-[13px] font-medium">Prev</Text>
          </Pressable>
          <Text className="px-3 text-[13px] text-[#9ca3af]">{pointIndex + 1}/{inspection.points.length}</Text>
          <Pressable disabled={!nextPoint} onPress={() => nextPoint && goTo(nextPoint)}
            className={`flex-row items-center gap-1 pl-3 pr-2 py-2.5 border-l border-[#3a3f4c] ${!nextPoint ? "opacity-25" : "active:bg-[#2f3542]"}`}>
            <Text className="text-white text-[13px] font-medium">Next</Text>
            <ChevronRight size={16} color="#fff" />
          </Pressable>
        </View>
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Drawing / report */}
        <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl overflow-hidden mb-4">
          <DrawingViewer url={docUrl} height={260} />
          <View className="px-4 py-3 border-t border-[#2a2d35]">
            <Text numberOfLines={1} className="text-[#6b7280] text-[12px]">
              {hasReport ? `${point.parameterName.toLowerCase().replace(/\s+/g, "-")}-report.pdf` : `part-drawing-${inspection.partNumber}.pdf`}
            </Text>
          </View>
        </View>

        {point.type === "Dimension" && (
          <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4 mb-4">
            <View className="flex-row items-center justify-between gap-3 mb-1">
              <View className="flex-row items-center gap-2.5 flex-1 min-w-0">
                <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider">Observations</Text>
                <Pill label={point.status} bg={pc.bg} text={pc.text} border={pc.border} dotColor={pc.dot} size="sm" />
              </View>
              <Pressable onPress={() => navigation.navigate("EditParameter", { inspectionId: inspection.id, pointId: point.id })}
                className="flex-row items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#232733] border border-[#3a3f4c] active:bg-[#2f3542]">
                <Pencil size={12} color="#D99E02" />
                <Text className="text-[#d1d5db] text-[11px] font-medium">Edit</Text>
              </Pressable>
            </View>

            <View className="self-start flex-row items-center gap-1.5 mt-2 px-2 py-0.5 rounded-full bg-[#13161e] border border-[#2a2d35]">
              <Ruler size={10} color="#D99E02" />
              <Text className="text-[#6b7280] text-[10px]">{point.instrument || "—"}</Text>
            </View>

            <View className="mt-4">
              <ToleranceChart point={point} />
            </View>

            {point.comment && (
              <View className="flex-row items-start gap-2 mt-2">
                <MessageSquare size={13} color="#6b7280" style={{ marginTop: 2 }} />
                <Text className="text-[#9ca3af] text-[13px] flex-1">{point.comment}</Text>
              </View>
            )}

            <Text className="text-[#6b7280] text-[11px] mt-4 mb-2">Samples</Text>
            <View className="flex-row flex-wrap gap-2">
              {(point.observations ?? []).map((o, i) => {
                const photo = point.photos?.[i];
                const min = point.minRequired ?? 0, max = point.maxRequired ?? 0;
                const inRange = o !== null && o !== undefined && o >= min && o <= max;
                return (
                  <View key={i} style={{ width: "31%" }} className="bg-[#13161e] border border-[#2a2d35] rounded-lg overflow-hidden">
                    {photo ? (
                      <Pressable onPress={() => setLightbox({ src: photo, label: `Sample ${i + 1}`, value: o ?? null, inRange })}>
                        <Image source={{ uri: photo }} style={{ width: "100%", height: 72 }} resizeMode="cover" />
                      </Pressable>
                    ) : (
                      <View style={{ height: 72 }} className="items-center justify-center bg-[#0f1117]">
                        <Camera size={16} color="#3a3d45" />
                      </View>
                    )}
                    <View className="flex-row items-center justify-between px-2 py-1">
                      <Text className="text-[#6b7280] text-[10px]">S{i + 1}</Text>
                      <Text className={`text-[11px] font-medium ${o === null || o === undefined ? "text-[#3a3d45]" : inRange ? "text-green-400" : "text-red-400"}`}>
                        {o ?? "—"}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {point.type === "Visual" && (
          <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4 mb-4">
            <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Visual Check</Text>
            <View className="px-3 py-2.5 bg-[#13161e] border border-[#2a2d35] rounded-lg mb-2">
              <Text className="text-[#6b7280] text-[10px] mb-1">Instrument</Text>
              <Text className="text-white text-[14px]">{point.instrument || "—"}</Text>
            </View>
            <View className="flex-row items-center gap-2 px-3 py-2.5 bg-[#13161e] border border-[#2a2d35] rounded-lg">
              <Camera size={14} color="#6b7280" />
              <Text className="text-[#6b7280] text-[13px]">No photo</Text>
            </View>
          </View>
        )}

        {point.type === "Test/Reports" && point.nrReason && (
          <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4 mb-4">
            <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Test / Reports</Text>
            <View className="px-3 py-2.5 bg-amber-500/5 border border-amber-500/20 rounded-lg">
              <Text className="text-[#6b7280] text-[10px] mb-1">N/R Reason</Text>
              <Text className="text-amber-400 text-[13px]">{point.nrReason}</Text>
            </View>
          </View>
        )}

        {point.type !== "Dimension" && point.comment && (
          <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4 mb-4">
            <Text className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Comment</Text>
            <View className="flex-row items-start gap-2">
              <MessageSquare size={13} color="#6b7280" style={{ marginTop: 2 }} />
              <Text className="text-[#9ca3af] text-[13px] flex-1">{point.comment}</Text>
            </View>
          </View>
        )}
      </ScrollView>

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

      {/* Photo lightbox */}
      <Modal visible={!!lightbox} transparent animationType="fade" onRequestClose={() => setLightbox(null)}>
        <Pressable onPress={() => setLightbox(null)} className="flex-1 bg-black/90 items-center justify-center p-6">
          {lightbox && (
            <View className="w-full">
              <Image source={{ uri: lightbox.src }} style={{ width: "100%", height: 340, borderRadius: 12 }} resizeMode="contain" />
              <View className="flex-row items-center justify-between mt-3">
                <View className="flex-row items-center gap-2">
                  <Text className="text-[#9ca3af] text-[14px]">{lightbox.label}</Text>
                  <View className={`px-2 py-0.5 rounded-full border ${lightbox.value === null ? "bg-[#1a1d26] border-[#2a2d35]" : lightbox.inRange ? "bg-green-500/10 border-green-500/20" : "bg-red-500/10 border-red-500/20"}`}>
                    <Text className={`text-[12px] font-semibold ${lightbox.value === null ? "text-[#6b7280]" : lightbox.inRange ? "text-green-400" : "text-red-400"}`}>
                      {lightbox.value === null ? "Not measured" : lightbox.value}
                    </Text>
                  </View>
                </View>
                <Pressable onPress={() => setLightbox(null)} hitSlop={10} className="w-9 h-9 rounded-full bg-[#1a1d26] border border-[#3a3f4c] items-center justify-center">
                  <X size={17} color="#9ca3af" />
                </Pressable>
              </View>
            </View>
          )}
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
