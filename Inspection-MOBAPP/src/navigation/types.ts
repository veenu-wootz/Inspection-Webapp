// Screens shared by all three tab stacks (Inspection Detail, Point Detail,
// Report, Create) plus the tab-specific list screen. Kept as one param list
// per stack since screen names are unique app-wide.
export type StackParamList = {
  MyInspectionsList: undefined;
  AllInspectionsList: undefined;
  QualityRequirementsList: undefined;
  InspectionDetail: { inspectionId: string };
  PointDetail: { inspectionId: string; pointId: string };
  InspectionReport: { inspectionId: string };
  CreateInspection: { prefillAssembly?: string } | undefined;
  EditParameter: { inspectionId: string; pointId?: string };
};

export type TabParamList = {
  MyTab: undefined;
  AllTab: undefined;
  QualityTab: undefined;
};
