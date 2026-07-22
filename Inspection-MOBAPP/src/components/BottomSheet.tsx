import { Modal, Pressable, View, Text, KeyboardAvoidingView, Platform } from "react-native";
import { X } from "../icons";

// Generic bottom sheet: dark backdrop, rounded-top card sliding up from the
// bottom, header with title/subtitle + close button, scrollable body via
// `children`, optional footer. Reused for every modal in the web app
// (Create Inspection, Add/Edit Parameter, Send for Review) since on a phone
// a bottom sheet reads more naturally than a centred desktop dialog.
export function BottomSheet({
  visible, onClose, title, subtitle, children, footer, maxHeightPct = 90,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxHeightPct?: number;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1 justify-end">
        <Pressable className="absolute inset-0 bg-black/60" onPress={onClose} />
        <View style={{ maxHeight: `${maxHeightPct}%` }} className="bg-[#1a1d26] border-t border-[#2a2d35] rounded-t-2xl">
          <View className="flex-row items-center justify-between px-5 py-4 border-b border-[#2a2d35]">
            <View className="flex-1 pr-3">
              <Text className="text-white text-[16px] font-semibold">{title}</Text>
              {subtitle && <Text className="text-[#6b7280] text-[12px] mt-0.5">{subtitle}</Text>}
            </View>
            <Pressable onPress={onClose} hitSlop={10} className="p-1.5 rounded-lg active:bg-[#2a2d35]">
              <X size={19} color="#6b7280" />
            </Pressable>
          </View>
          {children}
          {footer && <View className="px-5 py-4 border-t border-[#2a2d35]">{footer}</View>}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
