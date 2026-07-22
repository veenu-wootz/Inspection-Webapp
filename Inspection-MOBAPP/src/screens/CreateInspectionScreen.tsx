import { useState } from "react";
import { View, Text, Pressable, ScrollView, Alert } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { X, Upload } from "../icons";
import { Field, TextField, SegmentedField, SelectField } from "../components/FormFields";
import type { StackParamList } from "../navigation/types";

const ASSEMBLIES = ["Cylinder Head A-209", "Crankshaft A-208", "Gearbox Assembly A-207", "Valve Train A-211", "Connecting Rod A-205"];
const VENDORS = ["Precision Parts Ltd.", "MetalForge Industries", "CastTech Foundries", "SpringWorks Co.", "ForgeMax Ltd."];
const TYPES = ["Client Sample", "Production Sample", "Supplier Sample"] as const;

// Mirrors CreateInspectionModal from the web app's Inspections.tsx, as a
// full-screen modal route rather than a centred dialog. This screen only
// previews the form — submitting shows a confirmation and goes back, it
// does not add to any list (see src/sampleContent.ts: no data layer here).
export function CreateInspectionScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackParamList>>();
  const route = useRoute<RouteProp<StackParamList, "CreateInspection">>();
  const prefillAssembly = route.params?.prefillAssembly;

  const [title, setTitle] = useState(prefillAssembly ? `${prefillAssembly} — Inspection` : "");
  const [type, setType] = useState<typeof TYPES[number]>("Production Sample");
  const [partNumber, setPartNumber] = useState("");
  const [assembly, setAssembly] = useState(prefillAssembly ?? "");
  const [vendor, setVendor] = useState("");
  const [customer, setCustomer] = useState("");
  const [qty, setQty] = useState("");
  const [totalSamples, setTotalSamples] = useState("");
  const [itemCode, setItemCode] = useState("");
  const [rmGrade, setRmGrade] = useState("");
  const [heatNo, setHeatNo] = useState("");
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
    Alert.alert("Inspection created", title, [{ text: "OK", onPress: () => navigation.goBack() }]);
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#1a1d26]">
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-[#2a2d35]">
        <View>
          <Text className="text-white text-[17px] font-semibold">Create New Inspection</Text>
          <Text className="text-[#6b7280] text-[12px] mt-0.5">Fill in the details to start a new inspection</Text>
        </View>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} className="p-1.5 rounded-lg active:bg-[#2a2d35]">
          <X size={20} color="#6b7280" />
        </Pressable>
      </View>

      <ScrollView className="flex-1 px-5 pt-5" contentContainerStyle={{ paddingBottom: 16 }}>
        <Field label="Title">
          <TextField value={title} onChangeText={setTitle} placeholder="Inspection title" />
        </Field>

        <Field label="Type" required>
          <SegmentedField options={TYPES as unknown as string[]} value={type} onChange={v => setType(v as typeof TYPES[number])} />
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

      <View className="px-5 py-4 border-t border-[#2a2d35] gap-3">
        <Text className="text-[#6b7280] text-[11px]"><Text className="text-red-400">*</Text> Required fields</Text>
        <Pressable onPress={submit} className="py-3.5 rounded-xl bg-[#D99E02] active:bg-[#E8B422] items-center">
          <Text className="text-[#0f1117] text-[15px] font-semibold">Create Inspection</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
