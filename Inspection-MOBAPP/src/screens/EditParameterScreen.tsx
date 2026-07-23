import { useEffect, useState, useSyncExternalStore } from "react";
import { View, Text, Pressable, ScrollView, Alert, Image, TextInput } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ruler, Eye, FlaskConical, Camera, Plus, X } from "../icons";
import { Field, TextField, CreatableSelectField } from "../components/FormFields";
import { BackButton } from "../components/BackButton";
import { PhotoLightbox, type Tone } from "../components/PhotoLightbox";
import { pointStatusStyle, type PointStatus } from "../theme";
import { SAMPLE_INSPECTIONS, INSTRUMENTS, samplePhotoFor, type PointType } from "../sampleContent";
import { observationStore, type CapturedSample } from "../observationStore";
import type { StackParamList } from "../navigation/types";

const TYPES: PointType[] = ["Dimension", "Visual", "Test/Reports"];
const STATUSES: PointStatus[] = ["Pass", "Doubt", "Fail", "N/A"];
const typeIcon = { Dimension: Ruler, Visual: Eye, "Test/Reports": FlaskConical };

interface InlineRow { value: string; photo?: string }

// Mirrors AddInspectionPointModal from the web app's InspectionDetail.tsx —
// used for both "Add Inspection Parameter" and "Edit". Observations are shown
// two ways on purpose, for comparison (see the Observations section):
//   • Inline entry (Variant B): editable rows right on this screen.
//   • Guided capture (Variant A): a one-sample-at-a-time overlay.
// The two keep independent state so neither affects the other.
export function EditParameterScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackParamList>>();
  const route = useRoute<RouteProp<StackParamList, "EditParameter">>();
  const inspection = SAMPLE_INSPECTIONS.find(i => i.id === route.params?.inspectionId);
  const existing = inspection?.points.find(p => p.id === route.params?.pointId);
  const isEdit = !!existing;

  const [pointType, setPointType] = useState<PointType>(existing?.type ?? "Dimension");
  const [name, setName] = useState(existing?.parameterName ?? "");
  const [instrument, setInstrument] = useState(existing?.instrument ?? "");
  const [minReq, setMinReq] = useState(existing?.minRequired !== undefined ? String(existing.minRequired) : "");
  const [maxReq, setMaxReq] = useState(existing?.maxRequired !== undefined ? String(existing.maxRequired) : "");
  const [status, setStatus] = useState<PointStatus>(existing?.status ?? "Doubt");
  const [comment, setComment] = useState(existing?.comment ?? "");

  // ── Variant A (guided capture) state — shared with the capture overlay ──
  const captured = useSyncExternalStore(observationStore.subscribe, observationStore.get);
  const [lightbox, setLightbox] = useState<{ uri: string; label: string; value: string; tone: Tone } | null>(null);
  useEffect(() => {
    const seed: CapturedSample[] = [];
    existing?.observations?.forEach((o, idx) => {
      if (o !== null && o !== undefined) seed.push({ index: idx, value: String(o), photo: existing.photos?.[idx] });
    });
    observationStore.set(seed);
    return () => observationStore.set([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Variant B (inline entry) state — independent local rows, default 5 ──
  const [inlineRows, setInlineRows] = useState<InlineRow[]>(() => {
    const obs = existing?.observations ?? [];
    const photos = existing?.photos ?? [];
    const count = Math.min(10, Math.max(5, obs.length));
    return Array.from({ length: count }, (_, i) => ({ value: obs[i] != null ? String(obs[i]) : "", photo: photos[i] }));
  });
  const [inlineLightbox, setInlineLightbox] = useState<number | null>(null);
  const setRowValue = (i: number, v: string) => setInlineRows(rows => rows.map((r, idx) => idx === i ? { ...r, value: v } : r));
  const setRowPhoto = (i: number, photo?: string) => setInlineRows(rows => rows.map((r, idx) => idx === i ? { ...r, photo } : r));
  const removeRow = (i: number) => setInlineRows(rows => rows.filter((_, idx) => idx !== i));
  const addRow = () => setInlineRows(rows => rows.length < 10 ? [...rows, { value: "" }] : rows);
  const pickRowPhoto = (i: number) => {
    const attach = () => setRowPhoto(i, samplePhotoFor(`${name}-inline-s${i + 1}-${Date.now()}`));
    Alert.alert("Add Photo", undefined, [
      { text: "Take Photo", onPress: attach },
      { text: "Choose from Library", onPress: attach },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const min = parseFloat(minReq);
  const max = parseFloat(maxReq);
  function toneFor(v: string): Tone {
    const n = parseFloat(v);
    if (Number.isNaN(n) || Number.isNaN(min) || Number.isNaN(max)) return "none";
    return n >= min && n <= max ? "in" : "out";
  }
  const toneColor = (v: string) => { const t = toneFor(v); return t === "in" ? "#34d399" : t === "out" ? "#f87171" : "#ffffff"; };
  const valueClass = (v: string) => { const t = toneFor(v); return t === "in" ? "text-green-400" : t === "out" ? "text-red-400" : "text-white"; };

  function openCapture() {
    navigation.navigate("CaptureObservations", { parameterName: name.trim() || "New Parameter" });
  }
  function removeCaptured(index: number) {
    observationStore.set(captured.filter(c => c.index !== index));
  }

  function save() {
    if (!name.trim()) { Alert.alert("Missing name", "Parameter name is required."); return; }
    Alert.alert(isEdit ? "Changes saved" : "Parameter added", name, [{ text: "OK", onPress: () => navigation.goBack() }]);
  }

  const photoBtn = { width: 34, height: 34, borderRadius: 6 } as const;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#13161e]">
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }} className="px-4 pt-3 pb-2">
        <BackButton />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text className="text-white text-[18px] font-semibold">{isEdit ? "Edit Inspection Parameter" : "Add Inspection Parameter"}</Text>
          <Text className="text-[#6b7280] text-[13px] mt-0.5">{isEdit ? "Update this measurement or check point" : "Define a new measurement or check point"}</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
        <Field label="Type">
          <View style={{ flexDirection: "row", gap: 8 }}>
            {TYPES.map(t => {
              const Icon = typeIcon[t];
              const active = t === pointType;
              return (
                <Pressable key={t} onPress={() => setPointType(t)}
                  className={`flex-1 items-center gap-1.5 py-3 rounded-lg border ${active ? "bg-[#D99E02]/15 border-[#D99E02]/40" : "bg-[#13161e] border-[#2a2d35]"}`}>
                  <Icon size={15} color={active ? "#D99E02" : "#6b7280"} />
                  <Text className={`text-[11px] ${active ? "text-[#D99E02]" : "text-[#6b7280]"}`} numberOfLines={1}>{t}</Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="Parameter Name" required>
          <TextField value={name} onChangeText={setName} placeholder="e.g. Bore Diameter" />
        </Field>

        {pointType !== "Test/Reports" && (
          <Field label="Instrument">
            <CreatableSelectField value={instrument} placeholder="Select or add instrument…"
              initialOptions={INSTRUMENTS} onChange={setInstrument} />
          </Field>
        )}

        {pointType === "Dimension" && (
          <>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}><Field label="Min Required" required><TextField value={minReq} onChangeText={setMinReq} keyboardType="numeric" placeholder="0.00" /></Field></View>
              <View style={{ flex: 1 }}><Field label="Max Required" required><TextField value={maxReq} onChangeText={setMaxReq} keyboardType="numeric" placeholder="0.00" /></Field></View>
            </View>

            <View className="mb-4">
              <Text className="text-[#9ca3af] text-[13px] mb-2">Observations</Text>

              {/* ── Variant B: inline editable rows ────────────────────── */}
              <Text className="text-[#4b5563] text-[11px] font-semibold uppercase tracking-wider mb-1.5">Inline entry</Text>
              <View className="bg-[#0f1117] border border-[#2a2d35] rounded-lg overflow-hidden">
                {inlineRows.map((r, i) => (
                  <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
                    className={`px-3 py-2 ${i < inlineRows.length - 1 ? "border-b border-[#1a1d26]" : ""}`}>
                    <Text className="text-[#9ca3af] text-[13px]" style={{ width: 30 }}>S{i + 1}</Text>
                    <TextInput value={r.value} onChangeText={v => setRowValue(i, v)} keyboardType="numeric"
                      placeholder="Value" placeholderTextColor="#4b5563"
                      style={{ flex: 1, color: toneColor(r.value), backgroundColor: "#13161e", borderWidth: 1, borderColor: "#2a2d35", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, fontSize: 14 }} />
                    {r.photo ? (
                      <Pressable onPress={() => setInlineLightbox(i)}>
                        <Image source={{ uri: r.photo }} style={photoBtn} resizeMode="cover" />
                      </Pressable>
                    ) : (
                      <Pressable onPress={() => pickRowPhoto(i)} style={photoBtn}
                        className="bg-[#13161e] border border-[#2a2d35] items-center justify-center active:border-[#D99E02]/40">
                        <Camera size={15} color="#6b7280" />
                      </Pressable>
                    )}
                    <Pressable onPress={() => removeRow(i)} hitSlop={8} className="p-1 rounded-lg active:bg-[#2a2d35]">
                      <X size={16} color="#6b7280" />
                    </Pressable>
                  </View>
                ))}
              </View>
              <Pressable onPress={addRow} disabled={inlineRows.length >= 10}
                style={{ alignSelf: "flex-end", opacity: inlineRows.length >= 10 ? 0.4 : 1 }}
                className="flex-row items-center gap-1 mt-2 py-1">
                <Plus size={12} color="#D99E02" />
                <Text className="text-[#D99E02] text-[13px] font-medium">Add row</Text>
              </Pressable>

              <View className="h-px bg-[#2a2d35] my-4" />

              {/* ── Variant A: guided capture (overlay) ────────────────── */}
              <Text className="text-[#4b5563] text-[11px] font-semibold uppercase tracking-wider mb-1.5">Guided capture</Text>
              {captured.length === 0 ? (
                <Pressable onPress={openCapture} style={{ alignSelf: "flex-start" }}
                  className="flex-row items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#D99E02] active:bg-[#E8B422]">
                  <Plus size={15} color="#0f1117" />
                  <Text className="text-[#0f1117] text-[14px] font-semibold">Add</Text>
                </Pressable>
              ) : (
                <>
                  <View className="bg-[#0f1117] border border-[#2a2d35] rounded-lg overflow-hidden">
                    {captured.map((s, idx) => (
                      <Pressable key={s.index}
                        onPress={s.photo ? () => setLightbox({ uri: s.photo!, label: `S${s.index + 1}`, value: s.value, tone: toneFor(s.value) }) : undefined}
                        style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
                        className={`px-3 py-2.5 ${idx < captured.length - 1 ? "border-b border-[#1a1d26]" : ""}`}>
                        <Text className="text-[#9ca3af] text-[13px]" style={{ width: 30 }}>S{s.index + 1}</Text>
                        <Text className={`text-[14px] font-medium ${valueClass(s.value)}`} style={{ flex: 1 }}>{s.value || "—"}</Text>
                        {s.photo ? (
                          <Image source={{ uri: s.photo }} style={photoBtn} resizeMode="cover" />
                        ) : (
                          <View style={photoBtn} className="bg-[#13161e] border border-[#2a2d35] items-center justify-center">
                            <Camera size={14} color="#3a3d45" />
                          </View>
                        )}
                        <Pressable onPress={() => removeCaptured(s.index)} hitSlop={8} className="p-1 rounded-lg active:bg-[#2a2d35]">
                          <X size={16} color="#6b7280" />
                        </Pressable>
                      </Pressable>
                    ))}
                  </View>
                  <Pressable onPress={openCapture} style={{ alignSelf: "flex-end" }} className="flex-row items-center gap-1 mt-2 py-1">
                    <Plus size={12} color="#D99E02" />
                    <Text className="text-[#D99E02] text-[13px] font-medium">Add / edit samples</Text>
                  </Pressable>
                </>
              )}
            </View>
          </>
        )}

        {pointType === "Visual" && (
          <Field label="Photo">
            <Pressable className="flex-row items-center justify-center gap-2 px-3 py-4 bg-[#0f1117] border border-dashed border-[#2a2d35] rounded-lg active:border-[#D99E02]/40">
              <Camera size={15} color="#6b7280" />
              <Text className="text-[#6b7280] text-[14px]">Upload photo</Text>
            </Pressable>
          </Field>
        )}

        <Field label="Status">
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {STATUSES.map(s => {
              const c = pointStatusStyle[s];
              const active = s === status;
              return (
                <Pressable key={s} onPress={() => setStatus(s)}
                  className={`flex-1 py-2.5 rounded-lg border items-center ${active ? `${c.bg} ${c.border}` : "bg-[#13161e] border-[#2a2d35]"}`} style={{ minWidth: 70 }}>
                  <Text className={`text-[13px] ${active ? c.text : "text-[#6b7280]"}`}>{s}</Text>
                </Pressable>
              );
            })}
          </View>
        </Field>

        <Field label="Comment">
          <TextField value={comment} onChangeText={setComment} placeholder="Optional notes…" multiline />
        </Field>
      </ScrollView>

      <View style={{ flexDirection: "row", gap: 12 }} className="px-4 py-4 border-t border-[#2a2d35]">
        <Pressable onPress={() => navigation.goBack()}
          style={{ flex: 1 }} className="py-3.5 rounded-xl border border-[#2a2d35] items-center active:bg-[#1e2130]">
          <Text className="text-[#9ca3af] text-[15px] font-medium">Cancel</Text>
        </Pressable>
        <Pressable onPress={save}
          style={{ flex: 1 }} className="py-3.5 rounded-xl bg-[#D99E02] active:bg-[#E8B422] items-center">
          <Text className="text-[#0f1117] text-[15px] font-semibold">{isEdit ? "Save Changes" : "Add Point"}</Text>
        </Pressable>
      </View>

      {/* Variant A list viewer (read-only) */}
      <PhotoLightbox uri={lightbox?.uri ?? null} label={lightbox?.label ?? ""}
        valueText={lightbox?.value} tone={lightbox?.tone ?? "none"} onClose={() => setLightbox(null)} />

      {/* Variant B viewer, with replace/remove */}
      <PhotoLightbox
        uri={inlineLightbox !== null ? inlineRows[inlineLightbox]?.photo ?? null : null}
        label={inlineLightbox !== null ? `S${inlineLightbox + 1}` : ""}
        valueText={inlineLightbox !== null ? inlineRows[inlineLightbox]?.value || undefined : undefined}
        tone={inlineLightbox !== null ? toneFor(inlineRows[inlineLightbox]?.value ?? "") : "none"}
        onClose={() => setInlineLightbox(null)}
        onReplace={() => { if (inlineLightbox !== null) pickRowPhoto(inlineLightbox); }}
        onRemove={() => { if (inlineLightbox !== null) { setRowPhoto(inlineLightbox, undefined); setInlineLightbox(null); } }}
      />
    </SafeAreaView>
  );
}
