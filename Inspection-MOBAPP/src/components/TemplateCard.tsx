import { Pressable, View, Text, Image } from "react-native";
import { LayoutTemplate } from "../icons";
import { thumbnail, QUALITY_REQUIREMENTS } from "../sampleContent";

type Requirement = (typeof QUALITY_REQUIREMENTS)[number];

// Template (assembly) card for the Template section. Same visual language as
// InspectionCard. The whole card is tappable — it opens the template detail /
// start-inspection screen, so there's no explicit action button. Only the
// "No Inspection" state is tagged; a template that has an inspection needs no
// tag (its presence is the norm), which keeps the row quiet.
export function TemplateCard({ req, onPress }: { req: Requirement; onPress: () => void }) {
  const created = req.templateCreated;
  return (
    <Pressable onPress={onPress}
      style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
      className="px-4 py-3.5 bg-[#1a1d26] border border-[#2a2d35] rounded-xl active:bg-[#1e2130]">
      <View style={{ position: "relative" }}
        className="w-11 h-11 rounded-xl overflow-hidden items-center justify-center border bg-[#D99E02]/10 border-[#D99E02]/20 shrink-0">
        <LayoutTemplate size={18} color="#D99E02" />
        <Image source={{ uri: thumbnail(req.assemblyName) }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
          resizeMode="cover" />
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text className="text-white text-[15px] font-medium mb-0.5">{req.assemblyName}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <Text className="text-[#6b7280] text-[12px]">{req.parameters.length} parameters</Text>
          {!created && (
            <View className="px-2 py-px rounded-full border bg-[#2a2d35] border-[#3a3d45]">
              <Text className="text-[11px] font-medium text-[#9ca3af]">No Inspection</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}
