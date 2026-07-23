import { Pressable, View, Text, Image } from "react-native";
import { ClipboardList, Calendar, CircleCheck, CircleHelp } from "../icons";
import { stageTagStyle, hex } from "../theme";
import { thumbnail, type SampleInspection } from "../sampleContent";
import { Pill } from "./Pill";

// The inspection row shown on My Inspections / All Inspections. Rightmost is a
// verified/unverified icon (green check / grey question). The workflow
// sub-state — Pending Review / Awaiting Review / Rework — rides along as a
// small pill on the meta line; a plain unverified inspection shows no pill.
export function InspectionCard({
  inspection, onPress, showPendingReview,
}: {
  inspection: SampleInspection;
  onPress: () => void;
  showPendingReview?: boolean;
}) {
  const tag = inspection.stageTag ? stageTagStyle[inspection.stageTag] : null;
  const verified = inspection.cardStatus === "verified";

  return (
    <Pressable onPress={onPress}
      style={{ position: "relative", flexDirection: "row", alignItems: "center", gap: 12 }}
      className="px-4 py-3.5 bg-[#1a1d26] border border-[#2a2d35] rounded-xl active:bg-[#1e2130]">
      <View style={{ position: "relative" }}
        className={`w-11 h-11 rounded-xl overflow-hidden items-center justify-center border shrink-0 ${
        inspection.stageTag === "Awaiting Review" ? "bg-amber-500/10 border-amber-500/20" : "bg-[#D99E02]/10 border-[#D99E02]/20"}`}>
        <ClipboardList size={19} color={inspection.stageTag === "Awaiting Review" ? "#fbbf24" : hex.accent} />
        <Image source={{ uri: thumbnail(inspection.partNumber) }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
          resizeMode="cover" />
      </View>

      <View style={{ flex: 1, minWidth: 0, paddingRight: 26 }}>
        <Text className="text-white text-[15px] font-medium mb-0.5">{inspection.title}</Text>
        <Text className="text-[#9ca3af] text-[13px] mb-1.5">{inspection.assemblyName}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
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

      {/* Verified / unverified — a green check or a grey question. */}
      <View style={{ position: "absolute", top: 12, right: 12 }}>
        {verified
          ? <CircleCheck size={22} color="#34d399" />
          : <CircleHelp size={22} color="#6b7280" />}
      </View>
    </Pressable>
  );
}
