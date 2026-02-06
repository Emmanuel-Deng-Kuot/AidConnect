import { NavigationContainer } from "@react-navigation/native";
import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { logger } from "../debug/logger";
import { useAuth } from "../hooks/useAuth";
import { AuthNavigator } from "./AuthNavigator";
import { MainNavigator } from "./MainNavigator";

export const AppNavigator = () => {
  const { isLoggedIn } = useAuth();
  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    logger.info(`AppNavigator: Auth state changed - isLoggedIn: ${isLoggedIn}`);
    setIsReady(true);
  }, [isLoggedIn]);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isLoggedIn ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};
