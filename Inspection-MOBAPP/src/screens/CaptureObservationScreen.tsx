import { useState } from "react";
import { View, Text, Pressable, ScrollView, Image, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, ChevronRight, Camera, X } from "../icons";
import { Field, TextField } from "../components/FormFields";
import { BackButton } from "../components/BackButton";
import { PhotoLightbox } from "../components/PhotoLightbox";
import { observationStore, type CapturedSample } from "../observationStore";
import { samplePhotoFor } from "../sampleContent";
import type { StackParamList } from "../navigation/types";

const TOTAL = 10;

interface Slot { value: string; photo?: string }

function buildSlots(captured: CapturedSample[]): Slot[] {
  const slots: Slot[] = Array.from({ length: TOTAL }, () => ({ value: "" }));
  captured.forEach(c => {
    if (c.index >= 0 && c.index < TOTAL) slots[c.index] = { value: c.value, photo: c.photo };
  });
  return slots;
}

// Variant A — the guided, one-sample-at-a-time capture overlay. Parameter
// name + sample name on top, an optional Photo and a required Observation in
// the middle flanked by circular Prev/Next arrows (shown only when there's a
// sample to move to), and Save / Save & Next at the bottom. On the last
// sample the footer collapses to a single primary Save.
//
// State: `slots` holds committed samples; the on-screen fields are the
// current sample's uncommitted edits. Arrows and Save & Next commit-then-move
// so nothing is lost. Save writes everything back and closes; the top X
// closes WITHOUT committing the current sample (others are kept).
export function CaptureObservationScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackParamList>>();
  const route = useRoute<RouteProp<StackParamList, "CaptureObservations">>();
  const { parameterName } = route.params;

  const [slots, setSlots] = useState<Slot[]>(() => buildSlots(observationStore.get()));
  const [i, setI] = useState(() => {
    const initial = buildSlots(observationStore.get());
    const firstEmpty = initial.findIndex(s => !s.value && !s.photo);
    return firstEmpty === -1 ? 0 : firstEmpty;
  });
  const [curValue, setCurValue] = useState(slots[i].value);
  const [curPhoto, setCurPhoto] = useState<string | undefined>(slots[i].photo);
  const [lightbox, setLightbox] = useState(false);

  const hasPrev = i > 0;
  const hasNext = i < TOTAL - 1;

  function withCurrentCommitted(): Slot[] {
    const copy = [...slots];
    copy[i] = { value: curValue, photo: curPhoto };
    return copy;
  }
  function goTo(next: number) {
    const committed = withCurrentCommitted();
    setSlots(committed);
    setI(next);
    setCurValue(committed[next].value);
    setCurPhoto(committed[next].photo);
  }
  function toCaptured(source: Slot[]): CapturedSample[] {
    return source.map((s, idx) => ({ index: idx, value: s.value, photo: s.photo }));
  }
  function save() {
    observationStore.set(toCaptured(withCurrentCommitted()));
    navigation.goBack();
  }
  function saveAndNext() {
    if (hasNext) goTo(i + 1);
    else save();
  }
  function cancel() {
    observationStore.set(toCaptured(slots)); // current sample intentionally not committed
    navigation.goBack();
  }

  // Photo capture is simulated for now (no camera/gallery module wired up).
  function addPhoto() {
    const attach = () => setCurPhoto(samplePhotoFor(`${parameterName}-s${i + 1}-${Date.now()}`));
    Alert.alert("Add Photo", undefined, [
      { text: "Take Photo", onPress: attach },
      { text: "Choose from Library", onPress: attach },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  const isLast = i === TOTAL - 1;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#13161e]">
      {/* Top: back (cancels the current sample), parameter name + sample name */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }} className="px-4 pt-3 pb-3 border-b border-[#2a2d35]">
        <BackButton onPress={cancel} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text numberOfLines={1} className="text-white text-[18px] font-semibold">{parameterName}</Text>
          <Text className="text-[#9ca3af] text-[13px] mt-0.5">Sample {i + 1} <Text className="text-[#6b7280]">of {TOTAL}</Text></Text>
        </View>
      </View>

      {/* Middle: fields inset into a gutter; circular arrows centred in the gutters */}
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 48, paddingVertical: 16 }}
            keyboardShouldPersistTaps="handled">
            <Field label="Photo">
              {curPhoto ? (
                <View className="relative">
                  <Pressable onPress={() => setLightbox(true)}>
                    <Image source={{ uri: curPhoto }} style={{ width: "100%", height: 200, borderRadius: 12 }} resizeMode="cover" />
                  </Pressable>
                  <Pressable onPress={() => setCurPhoto(undefined)} hitSlop={8}
                    style={{ position: "absolute", top: 8, right: 8 }}
                    className="w-8 h-8 rounded-full bg-black/60 border border-[#3a3f4c] items-center justify-center">
                    <X size={16} color="#fff" />
                  </Pressable>
                </View>
              ) : (
                <Pressable onPress={addPhoto}
                  className="items-center justify-center gap-2 px-3 py-8 bg-[#0f1117] border border-dashed border-[#2a2d35] rounded-lg active:border-[#D99E02]/40">
                  <Camera size={22} color="#6b7280" />
                  <Text className="text-[#6b7280] text-[14px]">Tap to add a photo</Text>
                </Pressable>
              )}
            </Field>

            <Field label="Observation" required>
              <TextField value={curValue} onChangeText={setCurValue} keyboardType="numeric" placeholder="Enter measured value" />
            </Field>
          </ScrollView>

          {/* Side navigation arrows — centred vertically, only when reachable */}
          {hasPrev && (
            <Pressable onPress={() => goTo(i - 1)}
              style={{ position: "absolute", left: 4, top: "50%", marginTop: -20 }}
              className="w-10 h-10 rounded-full bg-[#1a1d26] border border-[#3a3f4c] items-center justify-center active:bg-[#232733]">
              <ChevronLeft size={20} color="#fff" />
            </Pressable>
          )}
          {hasNext && (
            <Pressable onPress={() => goTo(i + 1)}
              style={{ position: "absolute", right: 4, top: "50%", marginTop: -20 }}
              className="w-10 h-10 rounded-full bg-[#1a1d26] border border-[#3a3f4c] items-center justify-center active:bg-[#232733]">
              <ChevronRight size={20} color="#fff" />
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>

      {/* Footer: Save + Save & Next, collapsing to a single primary Save on the last sample */}
      <View style={{ flexDirection: "row", gap: 12 }} className="px-4 py-4 border-t border-[#2a2d35]">
        {isLast ? (
          <Pressable onPress={save} style={{ flex: 1 }} className="py-3.5 rounded-xl bg-[#D99E02] active:bg-[#E8B422] items-center">
            <Text className="text-[#0f1117] text-[15px] font-semibold">Save</Text>
          </Pressable>
        ) : (
          <>
            <Pressable onPress={save} style={{ flex: 1 }} className="py-3.5 rounded-xl border border-[#2a2d35] items-center active:bg-[#1e2130]">
              <Text className="text-[#9ca3af] text-[15px] font-medium">Save</Text>
            </Pressable>
            <Pressable onPress={saveAndNext} style={{ flex: 1 }} className="py-3.5 rounded-xl bg-[#D99E02] active:bg-[#E8B422] items-center">
              <Text className="text-[#0f1117] text-[15px] font-semibold">Save &amp; Next</Text>
            </Pressable>
          </>
        )}
      </View>

      <PhotoLightbox uri={lightbox ? curPhoto ?? null : null} label={`Sample ${i + 1}`}
        valueText={curValue || undefined} onClose={() => setLightbox(false)}
        onReplace={() => { setLightbox(false); addPhoto(); }}
        onRemove={() => { setCurPhoto(undefined); setLightbox(false); }} />
    </SafeAreaView>
  );
}
