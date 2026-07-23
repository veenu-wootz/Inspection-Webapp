import { NavigationContainer, DarkTheme, type Theme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MainScreen } from "../screens/MainScreen";
import { InspectionDetailScreen } from "../screens/InspectionDetailScreen";
import { PointDetailScreen } from "../screens/PointDetailScreen";
import { InspectionReportScreen } from "../screens/InspectionReportScreen";
import { CreateInspectionScreen } from "../screens/CreateInspectionScreen";
import { EditParameterScreen } from "../screens/EditParameterScreen";
import { CaptureObservationScreen } from "../screens/CaptureObservationScreen";
import type { StackParamList } from "./types";

const Stack = createNativeStackNavigator<StackParamList>();

const screenOptions = { headerShown: false, contentStyle: { backgroundColor: "#13161e" } };

// Dark navigation theme so screen-transition backgrounds match the palette
// instead of React Navigation's default white/light.
const navTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: "#13161e",
    card: "#1a1d26",
    border: "#2a2d35",
    primary: "#D99E02",
    text: "#ffffff",
  },
};

// A single root stack. Main holds the section switch (Mine/All/Template) and
// the app-level bottom bar; Detail → Point Detail → Report push as cards on
// top of it (no bottom bar); the three forms present as modals.
export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name="Main" component={MainScreen} />
        <Stack.Screen name="InspectionDetail" component={InspectionDetailScreen} />
        <Stack.Screen name="PointDetail" component={PointDetailScreen} />
        <Stack.Screen name="InspectionReport" component={InspectionReportScreen} />
        <Stack.Screen name="CreateInspection" component={CreateInspectionScreen} options={{ presentation: "modal" }} />
        <Stack.Screen name="EditParameter" component={EditParameterScreen} options={{ presentation: "modal" }} />
        <Stack.Screen name="CaptureObservations" component={CaptureObservationScreen} options={{ presentation: "modal" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
