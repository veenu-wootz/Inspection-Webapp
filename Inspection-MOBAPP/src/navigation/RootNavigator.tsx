import { NavigationContainer, DarkTheme, type Theme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { User, ClipboardList, ShieldCheck } from "../icons";
import { MyInspectionsScreen } from "../screens/MyInspectionsScreen";
import { AllInspectionsScreen } from "../screens/AllInspectionsScreen";
import { QualityRequirementsScreen } from "../screens/QualityRequirementsScreen";
import { InspectionDetailScreen } from "../screens/InspectionDetailScreen";
import { PointDetailScreen } from "../screens/PointDetailScreen";
import { InspectionReportScreen } from "../screens/InspectionReportScreen";
import { CreateInspectionScreen } from "../screens/CreateInspectionScreen";
import { EditParameterScreen } from "../screens/EditParameterScreen";
import type { StackParamList, TabParamList } from "./types";

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<StackParamList>();

const screenOptions = { headerShown: false, contentStyle: { backgroundColor: "#13161e" } };

// Screens reachable from every tab (Detail -> Point Detail -> Report, plus
// the two form modals) are registered identically in each tab's own Stack,
// so the back button always returns to the tab you drilled in from — the
// same "flow" the web app has across its routes, just nested per tab.
function SharedStackScreens() {
  return (
    <>
      <Stack.Screen name="InspectionDetail" component={InspectionDetailScreen} />
      <Stack.Screen name="PointDetail" component={PointDetailScreen} />
      <Stack.Screen name="InspectionReport" component={InspectionReportScreen} />
      <Stack.Screen name="CreateInspection" component={CreateInspectionScreen} options={{ presentation: "modal" }} />
      <Stack.Screen name="EditParameter" component={EditParameterScreen} options={{ presentation: "modal" }} />
    </>
  );
}

function MyInspectionsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="MyInspectionsList" component={MyInspectionsScreen} />
      {SharedStackScreens()}
    </Stack.Navigator>
  );
}

function AllInspectionsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="AllInspectionsList" component={AllInspectionsScreen} />
      {SharedStackScreens()}
    </Stack.Navigator>
  );
}

function QualityRequirementsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="QualityRequirementsList" component={QualityRequirementsScreen} />
      {SharedStackScreens()}
    </Stack.Navigator>
  );
}

// Dark navigation theme so screen-transition backgrounds and the tab bar
// match the app's palette instead of React Navigation's default white/light.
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

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        initialRouteName="AllTab"
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: "#D99E02",
          tabBarInactiveTintColor: "#6b7280",
          tabBarStyle: { backgroundColor: "#1a1d26", borderTopColor: "#2a2d35" },
        }}>
        <Tab.Screen name="MyTab" component={MyInspectionsStack}
          options={{ title: "My Inspections", tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }} />
        <Tab.Screen name="AllTab" component={AllInspectionsStack}
          options={{ title: "All Inspections", tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} /> }} />
        <Tab.Screen name="QualityTab" component={QualityRequirementsStack}
          options={{ title: "Quality", tabBarIcon: ({ color, size }) => <ShieldCheck color={color} size={size} /> }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
