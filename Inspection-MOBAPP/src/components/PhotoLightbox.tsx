import { Modal, Pressable, View, Text, Image } from "react-native";
import { X, Camera, Trash2 } from "../icons";

export type Tone = "in" | "out" | "none";

const toneStyle: Record<Tone, { box: string; text: string }> = {
  in: { box: "bg-green-500/10 border-green-500/20", text: "text-green-400" },
  out: { box: "bg-red-500/10 border-red-500/20", text: "text-red-400" },
  none: { box: "bg-[#1a1d26] border-[#2a2d35]", text: "text-[#6b7280]" },
};

// Full-screen photo viewer with a caption pill (sample label + observation
// value, coloured by tolerance). Extracted from PointDetailScreen so the
// same viewer is used there, in the Edit Parameter observation list, and in
// the Capture screen — one implementation, identical behaviour everywhere.
// Optional onReplace/onRemove render inline actions so a photo can be
// changed or cleared without leaving the viewer.
export function PhotoLightbox({
  uri, label, valueText, tone = "none", onClose, onReplace, onRemove,
}: {
  uri: string | null;
  label: string;
  valueText?: string;
  tone?: Tone;
  onClose: () => void;
  onReplace?: () => void;
  onRemove?: () => void;
}) {
  const t = toneStyle[tone];
  return (
    <Modal visible={!!uri} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} className="flex-1 bg-black/90 items-center justify-center p-6">
        {/* Close — fixed top-right of the overlay */}
        <Pressable onPress={onClose} hitSlop={10}
          style={{ position: "absolute", top: 48, right: 20 }}
          className="w-9 h-9 rounded-full bg-[#1a1d26] border border-[#3a3f4c] items-center justify-center">
          <X size={18} color="#9ca3af" />
        </Pressable>
        {uri && (
          <Pressable onPress={() => {}} className="w-full">
            <Image source={{ uri }} style={{ width: "100%", height: 340, borderRadius: 12 }} resizeMode="contain" />
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }} className="mt-3">
              <Text className="text-[#9ca3af] text-[14px]">{label}</Text>
              {valueText !== undefined && (
                <View className={`px-2 py-0.5 rounded-full border ${t.box}`}>
                  <Text className={`text-[12px] font-semibold ${t.text}`}>{valueText}</Text>
                </View>
              )}
            </View>
            {(onReplace || onRemove) && (
              <View style={{ flexDirection: "row", gap: 10 }} className="mt-3">
                {onReplace && (
                  <Pressable onPress={onReplace} style={{ flex: 1 }}
                    className="flex-row items-center justify-center gap-2 py-2.5 rounded-lg bg-[#1a1d26] border border-[#3a3f4c] active:bg-[#232733]">
                    <Camera size={15} color="#D99E02" />
                    <Text className="text-[#d1d5db] text-[13px] font-medium">Replace photo</Text>
                  </Pressable>
                )}
                {onRemove && (
                  <Pressable onPress={onRemove} style={{ flex: 1 }}
                    className="flex-row items-center justify-center gap-2 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20 active:bg-red-500/20">
                    <Trash2 size={15} color="#f87171" />
                    <Text className="text-red-400 text-[13px] font-medium">Remove</Text>
                  </Pressable>
                )}
              </View>
            )}
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );
}
