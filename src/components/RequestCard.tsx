import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Card } from "./Card";

interface RequestCardProps {
  title: string;
  description: string;
  distance?: string;
  priority: "low" | "medium" | "high" | "urgent";
  type: string;
  onRespond?: () => void;
}

export const RequestCard: React.FC<RequestCardProps> = ({
  title,
  description,
  distance,
  priority,
  type,
  onRespond,
}) => {
  const getPriorityColor = () => {
    switch (priority) {
      case "urgent":
        return "#FF3B30";
      case "high":
        return "#FF9500";
      case "medium":
        return "#FFCC00";
      default:
        return "#34C759";
    }
  };

  return (
    <Card>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {distance && (
            <View style={styles.distanceContainer}>
              <Ionicons name="location" size={14} color="#007AFF" />
              <Text style={styles.distance}>{distance}</Text>
            </View>
          )}
        </View>
        <View
          style={[
            styles.priorityBadge,
            { backgroundColor: getPriorityColor() },
          ]}
        >
          <Text style={styles.priorityText}>{priority.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.typeContainer}>
        <Ionicons name="flag" size={16} color="#666" />
        <Text style={styles.type}>{type}</Text>
      </View>

      <Text style={styles.description} numberOfLines={2}>
        {description}
      </Text>

      {onRespond && (
        <TouchableOpacity style={styles.respondButton} onPress={onRespond}>
          <Text style={styles.respondText}>Respond</Text>
          <Ionicons name="arrow-forward" size={16} color="#FFF" />
        </TouchableOpacity>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    flex: 1,
  },
  distanceContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
  },
  distance: {
    fontSize: 12,
    color: "#007AFF",
    marginLeft: 2,
  },
  priorityBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 4,
  },
  priorityText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "700",
  },
  typeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  type: {
    fontSize: 13,
    color: "#666",
    marginLeft: 4,
  },
  description: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
    lineHeight: 20,
  },
  respondButton: {
    backgroundColor: "#007AFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    marginTop: 8,
  },
  respondText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
    marginRight: 6,
  },
});
