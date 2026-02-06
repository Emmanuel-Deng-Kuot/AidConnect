import React from "react";
import {
    Platform,
    Switch
} from "react-native";

interface ToggleSwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  value,
  onValueChange,
  disabled = false,
}) => {
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      trackColor={{ false: "#D1D1D6", true: "#34C759" }}
      thumbColor={
        Platform.OS === "ios" ? "#FFFFFF" : value ? "#FFFFFF" : "#F4F3F4"
      }
      ios_backgroundColor="#D1D1D6"
    />
  );
};
