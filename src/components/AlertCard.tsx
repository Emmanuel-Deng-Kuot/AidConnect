import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Card } from "./Card";

interface AlertCardProps {
  title: string;
  description: string;
  time?: string;
  severity: "info" | "warning" | "critical";
  onPress?: () => void;
}

export const AlertCard: React.FC<AlertCardProps> = ({
  title,
  description,
  time,
  severity,
  onPress,
}) => {
  const getSeverityColor = () => {
    switch (severity) {
      case "critical":
        return "#FF3B30";
      case "warning":
        return "#FF9500";
      default:
        return "#007AFF";
    }
  };

  const getSeverityIcon = () => {
    switch (severity) {
      case "critical":
        return "alert-circle";
      case "warning":
        return "warning";
      default:
        return "information-circle";
    }
  };

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={{ ...styles.card, borderLeftColor: getSeverityColor() }}>
        <View style={styles.header}>
          <Ionicons
            name={getSeverityIcon()}
            size={24}
            color={getSeverityColor()}
          />
          <Text style={styles.title}>{title}</Text>
          {time && <Text style={styles.time}>{time}</Text>}
        </View>
        <Text style={styles.description}>{description}</Text>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderLeftWidth: 4,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    flex: 1,
    marginLeft: 8,
  },
  time: {
    fontSize: 12,
    color: "#999",
  },
  description: {
    fontSize: 14,
    color: "#666",
    marginLeft: 32,
  },
});
