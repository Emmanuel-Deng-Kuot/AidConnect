import React from "react";
import { StatusBar } from "react-native";
import { AppProvider } from "./src/context/AppContext";
import { AuthProvider } from "./src/context/AuthContext";
import { AppNavigator } from "./src/navigation/AppNavigator";

export default function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
        <AppNavigator />
      </AuthProvider>
    </AppProvider>
  );
}
