import { useMemo, useState } from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { Plus, ClipboardList } from "../icons";
import { SAMPLE_INSPECTIONS, type SampleInspection } from "../sampleContent";
import { InspectionCard } from "../components/InspectionCard";
import { SearchBar } from "../components/SearchBar";
import { FilterTabs } from "../components/FilterTabs";
import type { StackParamList } from "../navigation/types";

type Filter = "all" | "pending" | "rework" | "awaiting" | "unverified" | "verified";

function matches(ins: SampleInspection, filter: Filter) {
  switch (filter) {
    case "all": return true;
    case "pending": return ins.assignedToMe;
    case "rework": return ins.stageTag === "Rework";
    case "awaiting": return ins.stageTag === "Awaiting Review";
    case "unverified": return ins.cardStatus === "unverified";
    case "verified": return ins.cardStatus === "verified";
  }
}

// Mirrors MyInspectionsTab from the web app's Inspections.tsx: a pinned
// "In Review" group (anything assigned to you, or sitting at Awaiting
// Review) above the rest of the list, regardless of recency.
export function MyInspectionsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackParamList>>();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const tabs = useMemo(() => ([
    { value: "all", label: "All", count: SAMPLE_INSPECTIONS.length },
    { value: "pending", label: "Pending Review", count: SAMPLE_INSPECTIONS.filter(i => i.assignedToMe).length },
    { value: "rework", label: "Rework", count: SAMPLE_INSPECTIONS.filter(i => i.stageTag === "Rework").length },
    { value: "awaiting", label: "Awaiting Review", count: SAMPLE_INSPECTIONS.filter(i => i.stageTag === "Awaiting Review").length },
    { value: "unverified", label: "Unverified", count: SAMPLE_INSPECTIONS.filter(i => i.cardStatus === "unverified").length },
    { value: "verified", label: "Verified", count: SAMPLE_INSPECTIONS.filter(i => i.cardStatus === "verified").length },
  ]), []);

  const filtered = SAMPLE_INSPECTIONS.filter(ins =>
    matches(ins, filter) &&
    (!search || ins.title.toLowerCase().includes(search.toLowerCase()) || ins.assemblyName.toLowerCase().includes(search.toLowerCase()))
  );
  const pinned = filtered.filter(ins => ins.assignedToMe || ins.stageTag === "Awaiting Review");
  const rest = filtered.filter(ins => !(ins.assignedToMe || ins.stageTag === "Awaiting Review"));

  function openInspection(ins: SampleInspection) {
    navigation.navigate("InspectionDetail", { inspectionId: ins.id });
  }

  const sections: { key: string; heading?: string; data: SampleInspection[] }[] = [
    ...(pinned.length > 0 ? [{ key: "pinned", heading: `In Review (${pinned.length})`, data: pinned }] : []),
    ...(rest.length > 0 || pinned.length === 0 ? [{ key: "rest", data: rest }] : []),
  ];

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#13161e]">
      <View className="flex-1 px-4">
        <View className="flex-row items-center justify-between pt-3 pb-4">
          <View>
            <Text className="text-white text-[24px] font-semibold">My Inspections</Text>
            <Text className="text-[#6b7280] text-[13px] mt-0.5">Your reports and assigned reviews</Text>
          </View>
          <Pressable onPress={() => navigation.navigate("CreateInspection")}
            className="w-11 h-11 rounded-xl bg-[#D99E02] active:bg-[#E8B422] items-center justify-center">
            <Plus size={19} color="#0f1117" />
          </Pressable>
        </View>

        <View className="mb-3">
          <SearchBar value={search} onChangeText={setSearch} />
        </View>
        <FilterTabs tabs={tabs} active={filter} onChange={v => setFilter(v as Filter)} />

        <FlatList
          data={sections}
          keyExtractor={s => s.key}
          contentContainerStyle={{ paddingBottom: 24 }}
          ListEmptyComponent={
            <View className="items-center py-20">
              <View className="w-14 h-14 rounded-2xl bg-[#1a1d26] border border-[#2a2d35] items-center justify-center mb-4">
                <ClipboardList size={24} color="#3a3d45" />
              </View>
              <Text className="text-[#9ca3af] text-[15px] font-medium mb-1">No inspections found</Text>
              <Text className="text-[#6b7280] text-[13px]">Try a different search or filter.</Text>
            </View>
          }
          renderItem={({ item: section }) => (
            <View className="mb-1">
              {section.heading && (
                <Text className="text-[#6b7280] text-[12px] font-semibold uppercase tracking-wider mb-2">{section.heading}</Text>
              )}
              <View className="gap-3">
                {section.data.map(ins => (
                  <InspectionCard key={ins.id} inspection={ins} onPress={() => openInspection(ins)}
                    showPendingReview={ins.assignedToMe} />
                ))}
              </View>
              {section.key === "pinned" && rest.length > 0 && <View className="h-px bg-[#2a2d35] my-5" />}
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}
