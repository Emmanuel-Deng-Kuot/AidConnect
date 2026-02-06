import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { logger } from "../debug/logger";
import { AlertsMapScreen } from "../screens/AlertsMapScreen";
import HelpSupportScreen from "../screens/HelpSupportScreen";
import { MapScreen } from "../screens/MapScreen";
import MyRequestsScreen from "../screens/MyRequestsScreen";
import NotificationsScreen from "../screens/NotificationsScreen";
import PrivacySecurityScreen from "../screens/PrivacySecurityScreen";
import { RequestAssistanceScreen } from "../screens/RequestAssistanceScreen";
import SafetyDetailScreen from "../screens/SafetyDetailScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import ViewPastActivitiesScreen from "../screens/ViewPastActivitiesScreen";
import VolunteerHistoryScreen from "../screens/VolunteerHistoryScreen";
import { VolunteerResponseScreen } from "../screens/VolunteerResponseScreen";
import { TabNavigator } from "./TabNavigator";

const Stack = createNativeStackNavigator();

export const MainNavigator = () => {
  React.useEffect(() => {
    logger.info("MainNavigator mounted");
  }, []);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen name="Requests" component={RequestAssistanceScreen} />
      <Stack.Screen
        name="VolunteerResponse"
        component={VolunteerResponseScreen}
      />
      <Stack.Screen name="AlertsMap" component={AlertsMapScreen} />
      <Stack.Screen name="Map" component={MapScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen
        name="ViewPastActivities"
        component={ViewPastActivitiesScreen}
      />
      <Stack.Screen name="MyRequests" component={MyRequestsScreen} />
      <Stack.Screen
        name="VolunteerHistory"
        component={VolunteerHistoryScreen}
      />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="PrivacySecurity" component={PrivacySecurityScreen} />
      <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
      <Stack.Screen
        name="SafetyDetail"
        // Use a wrapper to inject route prop
        component={(props: any) => (
          <SafetyDetailScreen {...props} route={props.route} />
        )}
      />
    </Stack.Navigator>
  );
};
