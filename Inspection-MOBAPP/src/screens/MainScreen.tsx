import { useMemo, useState } from "react";
import { View, Text, FlatList } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { ClipboardList } from "../icons";
import { SAMPLE_INSPECTIONS, QUALITY_REQUIREMENTS, type SampleInspection } from "../sampleContent";
import { InspectionCard } from "../components/InspectionCard";
import { TemplateCard } from "../components/TemplateCard";
import { SearchBar } from "../components/SearchBar";
import { FilterTabs } from "../components/FilterTabs";
import { TypeFilterButton } from "../components/TypeFilterButton";
import { SectionNav, type Section } from "../components/SectionNav";
import { CreateFab } from "../components/CreateFab";
import { AppBottomBar } from "../components/AppBottomBar";
import type { StackParamList } from "../navigation/types";

const VERIFIED_COUNT = SAMPLE_INSPECTIONS.filter(i => i.cardStatus === "verified").length;

function EmptyState({ text }: { text: string }) {
  return (
    <View className="items-center py-20">
      <View className="w-14 h-14 rounded-2xl bg-[#1a1d26] border border-[#2a2d35] items-center justify-center mb-4">
        <ClipboardList size={24} color="#3a3d45" />
      </View>
      <Text className="text-[#9ca3af] text-[15px] font-medium mb-1">Nothing found</Text>
      <Text className="text-[#6b7280] text-[13px]">{text}</Text>
    </View>
  );
}

// The single main screen. A segmented control (Mine / All / Template) chooses
// the section; the search bar and type filter sit above it and persist across
// sections; a per-section row of status-filter tabs sits below it. This
// replaces the old bottom-tab navigator — the bottom bar here is the *app's*
// top-level nav (Home / My Work / …), shown only on this screen.
export function MainScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<StackParamList>>();
  const [section, setSection] = useState<Section>("all");
  const [search, setSearch] = useState("");
  const [typeFilters, setTypeFilters] = useState<SampleInspection["type"][]>([]);
  const [statusFilter, setStatusFilter] = useState("all");

  function changeSection(s: Section) {
    setSection(s);
    setStatusFilter("all"); // filter sets differ per section; reset to a valid one
  }

  const statusTabs = useMemo(() => {
    if (section === "template") {
      return [
        { value: "all", label: "All", count: QUALITY_REQUIREMENTS.length },
        { value: "none", label: "No Inspection", count: QUALITY_REQUIREMENTS.filter(r => !r.templateCreated).length },
        { value: "created", label: "Inspection Created", count: QUALITY_REQUIREMENTS.filter(r => r.templateCreated).length },
      ];
    }
    return [
      { value: "all", label: "All", count: SAMPLE_INSPECTIONS.length },
      ...(section === "mine" ? [{ value: "pending", label: "Pending Review", count: SAMPLE_INSPECTIONS.filter(i => i.assignedToMe).length }] : []),
      { value: "rework", label: "Rework", count: SAMPLE_INSPECTIONS.filter(i => i.stageTag === "Rework").length },
      { value: "awaiting", label: "Awaiting Review", count: SAMPLE_INSPECTIONS.filter(i => i.stageTag === "Awaiting Review").length },
      { value: "unverified", label: "Unverified", count: SAMPLE_INSPECTIONS.filter(i => i.cardStatus === "unverified").length },
      { value: "verified", label: "Verified", count: SAMPLE_INSPECTIONS.filter(i => i.cardStatus === "verified").length },
    ];
  }, [section]);

  function matchInspection(ins: SampleInspection) {
    const statusOk =
      statusFilter === "all" ? true :
      statusFilter === "pending" ? ins.assignedToMe :
      statusFilter === "rework" ? ins.stageTag === "Rework" :
      statusFilter === "awaiting" ? ins.stageTag === "Awaiting Review" :
      statusFilter === "unverified" ? ins.cardStatus === "unverified" :
      statusFilter === "verified" ? ins.cardStatus === "verified" : true;
    const typeOk = typeFilters.length === 0 || typeFilters.includes(ins.type);
    const searchOk = !search || ins.title.toLowerCase().includes(search.toLowerCase()) || ins.assemblyName.toLowerCase().includes(search.toLowerCase());
    return statusOk && typeOk && searchOk;
  }

  const inspections = SAMPLE_INSPECTIONS.filter(matchInspection);
  const templates = QUALITY_REQUIREMENTS.filter(req => {
    const statusOk = statusFilter === "all" ? true : statusFilter === "created" ? req.templateCreated : statusFilter === "none" ? !req.templateCreated : true;
    const searchOk = !search || req.assemblyName.toLowerCase().includes(search.toLowerCase());
    return statusOk && searchOk;
  });

  // Mine pins the "In Review" group (assigned to you / awaiting review) on top.
  const pinned = inspections.filter(i => i.assignedToMe || i.stageTag === "Awaiting Review");
  const rest = inspections.filter(i => !(i.assignedToMe || i.stageTag === "Awaiting Review"));
  const mineSections: { key: string; heading?: string; data: SampleInspection[] }[] = [
    ...(pinned.length > 0 ? [{ key: "pinned", heading: `In Review (${pinned.length})`, data: pinned }] : []),
    ...(rest.length > 0 || pinned.length === 0 ? [{ key: "rest", data: rest }] : []),
  ];

  const subtitle = section === "template"
    ? `${QUALITY_REQUIREMENTS.length} assemblies`
    : `${SAMPLE_INSPECTIONS.length} total · ${VERIFIED_COUNT} verified`;

  const openInspection = (id: string) => navigation.navigate("InspectionDetail", { inspectionId: id });
  const startFromTemplate = (assemblyName: string) => navigation.navigate("CreateInspection", { prefillAssembly: assemblyName });

  function renderList() {
    if (section === "template") {
      return (
        <FlatList style={{ flex: 1 }} data={templates} keyExtractor={r => r.id}
          contentContainerStyle={{ paddingBottom: 24, gap: 12 }}
          ListEmptyComponent={<EmptyState text="No assemblies match your search or filter." />}
          renderItem={({ item }) => <TemplateCard req={item} onPress={() => startFromTemplate(item.assemblyName)} />} />
      );
    }
    if (section === "mine") {
      return (
        <FlatList style={{ flex: 1 }} data={mineSections} keyExtractor={s => s.key}
          contentContainerStyle={{ paddingBottom: 96 }}
          ListEmptyComponent={<EmptyState text="No inspections match your search or filter." />}
          renderItem={({ item: sec }) => (
            <View className="mb-1">
              {sec.heading && <Text className="text-[#6b7280] text-[12px] font-semibold uppercase tracking-wider mb-2">{sec.heading}</Text>}
              <View className="gap-3">
                {sec.data.map(ins => (
                  <InspectionCard key={ins.id} inspection={ins} onPress={() => openInspection(ins.id)} showPendingReview={ins.assignedToMe} />
                ))}
              </View>
              {sec.key === "pinned" && rest.length > 0 && <View className="h-px bg-[#2a2d35] my-5" />}
            </View>
          )} />
      );
    }
    return (
      <FlatList style={{ flex: 1 }} data={inspections} keyExtractor={i => i.id}
        contentContainerStyle={{ paddingBottom: 96, gap: 12 }}
        ListEmptyComponent={<EmptyState text="No inspections match your search or filter." />}
        renderItem={({ item }) => <InspectionCard inspection={item} onPress={() => openInspection(item.id)} />} />
    );
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#13161e]">
      <View className="flex-1 px-4">
        <View className="pt-3 pb-3">
          <Text className="text-white text-[24px] font-semibold">Inspections</Text>
          <Text className="text-[#6b7280] text-[13px] mt-0.5">{subtitle}</Text>
        </View>

        {/* Search + type filter — persistent across sections */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }} className="mb-3">
          <View style={{ flex: 1 }}>
            <SearchBar value={search} onChangeText={setSearch} placeholder={section === "template" ? "Search assemblies…" : "Search inspections…"} />
          </View>
          {section !== "template" && <TypeFilterButton selected={typeFilters} onChange={setTypeFilters} />}
        </View>

        {/* Section switch */}
        <View className="mb-3">
          <SectionNav value={section} onChange={changeSection} />
        </View>

        {/* Per-section status filters */}
        <FilterTabs tabs={statusTabs} active={statusFilter} onChange={setStatusFilter} />

        {renderList()}
      </View>

      {section !== "template" && <CreateFab bottom={92} onPress={() => navigation.navigate("CreateInspection")} />}
      <AppBottomBar />
    </SafeAreaView>
  );
}
