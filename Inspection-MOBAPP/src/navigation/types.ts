// A single root stack. The former bottom-tab sections (Mine / All /
// Template) now live inside one Main screen, switched by an in-page
// segmented control rather than a tab navigator.
export type StackParamList = {
  Main: undefined;
  InspectionDetail: { inspectionId: string };
  PointDetail: { inspectionId: string; pointId: string };
  InspectionReport: { inspectionId: string };
  CreateInspection: { prefillAssembly?: string; editInspectionId?: string } | undefined;
  EditParameter: { inspectionId: string; pointId?: string };
  CaptureObservations: { parameterName: string };
};
