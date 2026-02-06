import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { logger } from "../debug/logger";
import { ChatScreen } from "../screens/ChatScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { ProfileScreen } from "../screens/ProfileScreen";

const Tab = createBottomTabNavigator();

interface TabScreenOptions {
  name: string;
  component: React.ComponentType<any>;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconFocused: keyof typeof Ionicons.glyphMap;
}

const ChatStack = createNativeStackNavigator();

function ChatStackScreen() {
  return (
    <ChatStack.Navigator>
      <ChatStack.Screen
        name="ChatScreen"
        component={ChatScreen}
        options={{ headerShown: false }}
      />
    </ChatStack.Navigator>
  );
}

const screenOptions: TabScreenOptions[] = [
  {
    name: "Home",
    component: HomeScreen,
    label: "Home",
    icon: "home-outline" as keyof typeof Ionicons.glyphMap,
    iconFocused: "home" as keyof typeof Ionicons.glyphMap,
  },
  {
    name: "Chat",
    component: ChatStackScreen,
    label: "Messages",
    icon: "chatbubble-ellipses-outline" as keyof typeof Ionicons.glyphMap,
    iconFocused: "chatbubble-ellipses" as keyof typeof Ionicons.glyphMap,
  },

  {
    name: "Profile",
    component: ProfileScreen,
    label: "Profile",
    icon: "person-circle-outline" as keyof typeof Ionicons.glyphMap,
    iconFocused: "person-circle" as keyof typeof Ionicons.glyphMap,
  },
];

export const TabNavigator = () => {
  React.useEffect(() => {
    logger.info("TabNavigator mounted - user authenticated");
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({
        route,
      }: {
        route: {
          name: string;
          state?: { routes?: { name: string }[]; index?: number };
        };
      }) => {
        // Hide tab bar only on ChatScreen inside ChatStack
        const isChatScreen =
          route.name === "Chat" &&
          route.state?.routes?.[route.state.index || 0]?.name === "ChatScreen";
        return {
          headerShown: false,
          tabBarActiveTintColor: "#22d3ee",
          tabBarInactiveTintColor: "#6b7280",
          tabBarStyle: isChatScreen
            ? { display: "none" }
            : {
                backgroundColor: "#0a0f1a",
                borderTopColor: "#1a1f2e",
                borderTopWidth: 1,
                paddingBottom: 8,
                paddingTop: 8,
                height: 65,
              },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: "500",
            marginTop: 2,
          },
          tabBarIcon: ({
            color,
            size,
            focused,
          }: {
            color: string;
            size: number;
            focused: boolean;
          }) => {
            const screen = screenOptions.find((s) => s.name === route.name);
            if (!screen) return null;
            const iconName = focused ? screen.iconFocused : screen.icon;
            return <Ionicons name={iconName} size={24} color={color} />;
          },
        };
      }}
    >
      {screenOptions.map((screen) => (
        <Tab.Screen
          key={screen.name}
          name={screen.name}
          component={screen.component}
          options={{
            tabBarLabel: screen.label,
            title: screen.label,
          }}
        />
      ))}
    </Tab.Navigator>
  );
};
