import { useState } from "react";
import { View, Text, Pressable, ScrollView, Alert } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { X, Upload, LayoutTemplate } from "../icons";
import { Field, TextField, SegmentedField, SelectField } from "../components/FormFields";
import { BackButton } from "../components/BackButton";
import { QUALITY_REQUIREMENTS, SAMPLE_INSPECTIONS } from "../sampleContent";
import type { StackParamList } from "../navigation/types";

const ASSEMBLIES = ["Cylinder Head A-209", "Crankshaft A-208", "Gearbox Assembly A-207", "Valve Train A-211", "Connecting Rod A-205"];
const VENDORS = ["Precision Parts Ltd.", "MetalForge Industries", "CastTech Foundries", "SpringWorks Co.", "ForgeMax Ltd."];
const TYPES = ["Client Sample", "Production Sample", "Supplier Sample"] as const;
const TYPE_LABELS = ["Client", "Production", "Supplier"];

// Mirrors CreateInspectionModal from the web app's Inspections.tsx. Lives as
// a root-level route (see RootNavigator.tsx) so it covers the tab bar like a
// real full-screen form rather than a sheet floating over it. This screen
// only previews the form — submitting shows a confirmation and goes back, it
// does not add to any list (see src/sampleContent.ts: no data layer here).
export function CreateInspectionScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackParamList>>();
  const route = useRoute<RouteProp<StackParamList, "CreateInspection">>();
  const prefillAssembly = route.params?.prefillAssembly;
  // Three modes: create (blank), template (prefilled from an assembly's
  // template), and edit (prefilled from an existing inspection — opened via
  // the pencil on the detail page).
  const editing = route.params?.editInspectionId
    ? SAMPLE_INSPECTIONS.find(i => i.id === route.params?.editInspectionId)
    : undefined;
  const isEdit = !!editing;
  // When opened from a template card, this is the assembly's template — its
  // parameters are surfaced up top so the screen doubles as a template detail.
  const template = prefillAssembly ? QUALITY_REQUIREMENTS.find(r => r.assemblyName === prefillAssembly) : undefined;

  const [title, setTitle] = useState(editing?.title ?? (prefillAssembly ? `${prefillAssembly} — Inspection` : ""));
  const [type, setType] = useState<typeof TYPES[number]>(editing?.type ?? "Production Sample");
  const [partNumber, setPartNumber] = useState(editing?.partNumber ?? "");
  const [assembly, setAssembly] = useState(editing?.assemblyName ?? prefillAssembly ?? "");
  const [vendor, setVendor] = useState(editing?.vendorName ?? "");
  const [customer, setCustomer] = useState(editing?.customerName ?? "");
  const [qty, setQty] = useState(editing?.qty !== undefined ? String(editing.qty) : "");
  const [totalSamples, setTotalSamples] = useState(editing?.totalSamples !== undefined ? String(editing.totalSamples) : "");
  const [itemCode, setItemCode] = useState(editing?.itemCode ?? "");
  const [rmGrade, setRmGrade] = useState(editing?.rmGrade ?? "");
  const [heatNo, setHeatNo] = useState(editing?.heatNo ?? "");
  const [uploading, setUploading] = useState(false);
  const [pdfName, setPdfName] = useState("");

  function fakeUpload() {
    setUploading(true);
    setTimeout(() => { setUploading(false); setPdfName("part-drawing.pdf"); }, 1200);
  }

  function submit() {
    if (!title || !assembly || !vendor || !qty || !itemCode || !rmGrade || !heatNo) {
      Alert.alert("Missing details", "Please fill in the required fields.");
      return;
    }
    Alert.alert(isEdit ? "Changes saved" : "Inspection created", title, [{ text: "OK", onPress: () => navigation.goBack() }]);
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#13161e]">
      {/* Header matches the Detail/Report pages: same title size, same
          padding rhythm, no leading/trailing button — Cancel below covers
          dismissal, so there's no redundant close affordance up here. */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }} className="px-4 pt-3 pb-2">
        <BackButton />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text className="text-white text-[18px] font-semibold">{isEdit ? "Edit Inspection" : "Create Inspection"}</Text>
          <Text className="text-[#6b7280] text-[13px] mt-0.5">
            {isEdit ? "Update the inspection details" : template ? "Fill in the details to use the template" : "Fill in the details to start a new inspection"}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 16 }}>
        {/* Template summary — what gets auto-created on Start, shown before the
            form so this page also serves as a read-through template detail. */}
        {template && (
          <View className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4 mb-5">
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }} className="mb-3">
              <LayoutTemplate size={15} color="#D99E02" />
              <Text className="text-white text-[13px] font-semibold">Included Parameters</Text>
              <Text className="text-[#6b7280] text-[13px]">({template.parameters.length})</Text>
            </View>
            {template.parameters.length === 0 ? (
              <Text className="text-[#6b7280] text-[13px]">No parameters defined yet.</Text>
            ) : (
              <View style={{ gap: 9 }}>
                {template.parameters.map(p => (
                  <View key={p.id} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#6b7280" }} />
                    <Text className="text-[#9ca3af] text-[13px]">{p.name}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        <Field label="Title">
          <TextField value={title} onChangeText={setTitle} placeholder="Inspection title" />
        </Field>

        <Field label="Sample Type" required>
          <SegmentedField options={TYPES as unknown as string[]} labels={TYPE_LABELS}
            value={type} onChange={v => setType(v as typeof TYPES[number])} />
        </Field>

        <Field label="Part Number">
          <TextField value={partNumber} onChangeText={setPartNumber} placeholder="e.g. CHA-2024-12" />
        </Field>
        <Field label="Customer Name">
          <TextField value={customer} onChangeText={setCustomer} placeholder="Customer" />
        </Field>

        <Field label="Part / Assembly" required>
          <SelectField value={assembly} placeholder="Select assembly…" options={ASSEMBLIES} onChange={setAssembly} />
        </Field>
        <Field label="Vendor Name" required>
          <SelectField value={vendor} placeholder="Select vendor…" options={VENDORS} onChange={setVendor} />
        </Field>

        <Field label="Part Drawing (PDF)">
          {pdfName ? (
            <View className="flex-row items-center gap-3 px-3.5 py-3 bg-[#0f1117] border border-green-500/30 rounded-lg">
              <View className="w-7 h-7 bg-red-500/20 rounded items-center justify-center">
                <Text className="text-red-400 text-[9px] font-bold">PDF</Text>
              </View>
              <Text className="text-[#9ca3af] text-[14px] flex-1">{pdfName}</Text>
              <Pressable onPress={() => setPdfName("")} hitSlop={8}><X size={15} color="#6b7280" /></Pressable>
            </View>
          ) : (
            <Pressable onPress={fakeUpload} disabled={uploading}
              className="flex-row items-center justify-center gap-2 px-3 py-4 bg-[#0f1117] border border-dashed border-[#2a2d35] rounded-lg active:border-[#D99E02]/40">
              <Upload size={15} color="#6b7280" />
              <Text className="text-[#6b7280] text-[14px]">{uploading ? "Uploading…" : "Tap to upload PDF"}</Text>
            </Pressable>
          )}
        </Field>

        <View className="flex-row gap-3">
          <View className="flex-1"><Field label="Qty" required><TextField value={qty} onChangeText={setQty} keyboardType="numeric" placeholder="0" /></Field></View>
          <View className="flex-1"><Field label="Total Samples"><TextField value={totalSamples} onChangeText={setTotalSamples} keyboardType="numeric" placeholder="0" /></Field></View>
        </View>

        <Field label="Item Code" required><TextField value={itemCode} onChangeText={setItemCode} placeholder="Item Code" /></Field>
        <Field label="RM Grade" required><TextField value={rmGrade} onChangeText={setRmGrade} placeholder="RM Grade" /></Field>
        <Field label="Heat No." required><TextField value={heatNo} onChangeText={setHeatNo} placeholder="Heat No." /></Field>
      </ScrollView>

      <View style={{ flexDirection: "row", gap: 12 }} className="px-4 py-4 border-t border-[#2a2d35]">
        <Pressable onPress={() => navigation.goBack()}
          style={{ flex: 1 }} className="py-3.5 rounded-xl border border-[#2a2d35] items-center active:bg-[#1e2130]">
          <Text className="text-[#9ca3af] text-[15px] font-medium">Cancel</Text>
        </Pressable>
        <Pressable onPress={submit}
          style={{ flex: 1 }} className="py-3.5 rounded-xl bg-[#D99E02] active:bg-[#E8B422] items-center">
          <Text className="text-[#0f1117] text-[15px] font-semibold">{isEdit ? "Save Changes" : "Create Inspection"}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
