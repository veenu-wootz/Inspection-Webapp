import { Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ArrowLeft } from "../icons";

// Shared back affordance for pushed screens (Detail / Point Detail / Report).
// A plain left arrow in a subtle bordered button, matching the app's other
// icon buttons. Modals use Cancel / X in their own chrome instead.
export function BackButton({ onPress }: { onPress?: () => void }) {
  const navigation = useNavigation();
  return (
    <Pressable onPress={onPress ?? (() => navigation.goBack())} hitSlop={6}
      className="p-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] active:bg-[#1e2130]">
      <ArrowLeft size={17} color="#9ca3af" />
    </Pressable>
  );
}
