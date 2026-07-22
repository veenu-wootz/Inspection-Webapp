import { Pressable, View, Text, Image } from "react-native";
import { ClipboardList, Calendar, ChevronRight, CircleCheck, CircleHelp } from "../icons";
import { cardStatusStyle, stageTagStyle, hex } from "../theme";
import { thumbnail, type SampleInspection } from "../sampleContent";
import { Pill } from "./Pill";

// The inspection row shown on My Inspections / All Inspections — thumbnail,
// title + metadata line, stage tag, status pill, chevron. Mirrors
// InspectionRow in the web app's Inspections.tsx / MyInspections.tsx.
export function InspectionCard({
  inspection, onPress, showPendingReview,
}: {
  inspection: SampleInspection;
  onPress: () => void;
  showPendingReview?: boolean;
}) {
  const sc = cardStatusStyle[inspection.cardStatus];
  const tag = inspection.stageTag ? stageTagStyle[inspection.stageTag] : null;
  const StatusIcon = inspection.cardStatus === "verified" ? CircleCheck : CircleHelp;
  const statusIconColor = inspection.cardStatus === "verified" ? "#34d399" : "#6b7280";

  return (
    <Pressable onPress={onPress}
      className="flex-row items-center gap-3 px-4 py-4 bg-[#1a1d26] border border-[#2a2d35] rounded-xl active:bg-[#1e2130]">
      <View className={`relative w-11 h-11 rounded-xl overflow-hidden items-center justify-center border ${
        inspection.stageTag === "Awaiting Review" ? "bg-amber-500/10 border-amber-500/20" : "bg-[#D99E02]/10 border-[#D99E02]/20"}`}>
        <ClipboardList size={19} color={inspection.stageTag === "Awaiting Review" ? "#fbbf24" : hex.accent} />
        <Image source={{ uri: thumbnail(inspection.partNumber) }}
          className="absolute inset-0 w-full h-full" resizeMode="cover" />
      </View>

      <View className="flex-1 min-w-0">
        <Text numberOfLines={1} className="text-white text-[15px] font-medium mb-1">{inspection.title}</Text>
        <View className="flex-row items-center flex-wrap gap-x-2 gap-y-1">
          <Text className="text-[#6b7280] text-[12px]">{inspection.assemblyName}</Text>
          <Text className="text-[#2a2d35] text-[12px]">·</Text>
          <Text className="text-[#9ca3af] text-[12px]">{inspection.type}</Text>
          <Text className="text-[#2a2d35] text-[12px]">·</Text>
          <View className="flex-row items-center gap-1">
            <Calendar size={10} color="#6b7280" />
            <Text className="text-[#6b7280] text-[12px]">{inspection.date}</Text>
          </View>
          {tag && (
            <Pill size="sm" label={showPendingReview ? "Pending Review" : inspection.stageTag!}
              bg={tag.bg} text={tag.text} border={tag.border}
              dotColor={inspection.stageTag === "Rework" ? "#fb7185" : "#fbbf24"} />
          )}
        </View>
      </View>

      <View className="items-end gap-2 shrink-0">
        <Pill label={inspection.cardStatus === "verified" ? "Verified" : "Unverified"}
          bg={sc.bg} text={sc.text} border={sc.border} icon={StatusIcon} dotColor={statusIconColor} />
      </View>
      <ChevronRight size={16} color="#3a3d45" />
    </Pressable>
  );
}
