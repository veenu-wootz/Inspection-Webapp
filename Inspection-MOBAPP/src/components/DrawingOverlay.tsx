import { View, Text, Pressable, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { X } from "../icons";
import { DrawingViewer } from "./DrawingViewer";

// Full-screen PDF overlay: a titled bar with a close X over a scrollable,
// zoomable viewer. Shared by the drawing attachment and the Test/Reports
// report preview so both expand to the same full-size experience.
export function DrawingOverlay({ visible, url, title = "Drawing", onClose }: {
  visible: boolean; url: string; title?: string; onClose: () => void;
}) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#13161e]">
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
          className="px-4 py-3 border-b border-[#2a2d35]">
          <Text className="text-white text-[16px] font-semibold">{title}</Text>
          <Pressable onPress={onClose} hitSlop={10}
            className="w-9 h-9 rounded-full bg-[#1a1d26] border border-[#3a3f4c] items-center justify-center">
            <X size={18} color="#9ca3af" />
          </Pressable>
        </View>
        <View style={{ flex: 1 }}>
          <DrawingViewer url={url} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}
