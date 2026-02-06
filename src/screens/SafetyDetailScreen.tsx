import React from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import safetyTips, { SafetyTipCategory } from "../utils/safetyTips";

const Card: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={styles.card}>{children}</View>
);

type SafetyType = keyof typeof safetyTips;

interface SafetyDetailScreenProps {
  route: {
    params?: {
      type: string;
    };
  };
}

const SafetyDetailScreen: React.FC<SafetyDetailScreenProps> = ({ route }) => {
  const { type } = route.params || {};
  console.log("SafetyDetailScreen type param:", type);
  const validTypes: SafetyType[] = Object.keys(safetyTips) as SafetyType[];
  const data: SafetyTipCategory | undefined =
    type && validTypes.includes(type as SafetyType)
      ? safetyTips[type as SafetyType]
      : undefined;

  const [modalVisible, setModalVisible] = React.useState(false);
  const [selectedTip, setSelectedTip] = React.useState<string | null>(null);

  const handleTipPress = (tip: string) => {
    setSelectedTip(tip);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedTip(null);
  };

  if (!data) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Safety Tips</Text>
        <Text style={styles.description}>
          {type
            ? `No tips found for type "${type}". Valid types: ${validTypes.join(", ")}`
            : "No tips found for this category."}
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{
          padding: 20,
          paddingTop: 24,
          paddingBottom: 32,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ marginTop: 18 }} />
        <Card>
          <Text style={styles.title}>{data.title}</Text>
          <Text style={styles.description}>{data.description}</Text>
        </Card>
        <Text style={styles.tipsHeader}>Tips</Text>
        <View style={styles.tipsList}>
          {data.tips && data.tips.length > 0 ? (
            data.tips.map((tip: string, idx: number) => (
              <Pressable key={idx} onPress={() => handleTipPress(tip)}>
                <Card>
                  <Text style={styles.tipText}>{`• ${tip}`}</Text>
                </Card>
              </Pressable>
            ))
          ) : (
            <Text style={styles.noTipsText}>
              No safety tips available for this category.
            </Text>
          )}
        </View>
      </ScrollView>
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <Pressable style={styles.modalOverlay} onPress={handleCloseModal}>
          <Pressable
            style={styles.modalContent}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={styles.modalTitle}>Safety Tip</Text>
            <Text style={styles.modalTip}>{selectedTip}</Text>
            <Pressable style={styles.closeButton} onPress={handleCloseModal}>
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  noTipsText: {
    color: "#ffbaba",
    fontSize: 16,
    fontStyle: "italic",
    textAlign: "center",
    marginVertical: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#181f2a",
    borderRadius: 20,
    padding: 24,
    minWidth: 260,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },
  modalTip: {
    color: "#e0e6ed",
    fontSize: 16,
    marginBottom: 18,
    textAlign: "center",
  },
  closeButton: {
    backgroundColor: "#0a0f1a",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 24,
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  container: {
    flex: 1,
    backgroundColor: "#0a0f1a",
  },
  card: {
    backgroundColor: "#181f2a",
    borderRadius: 20,
    minHeight: 56,
    paddingVertical: 18,
    paddingHorizontal: 18,
    marginBottom: 16,
    shadowColor: Platform.OS === "android" ? "#222" : "#000",
    shadowOpacity: 0.13,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    justifyContent: "center",
  },
  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
    letterSpacing: 0.1,
  },
  description: {
    color: "#b0b8c1",
    fontSize: 16,
    marginBottom: 4,
  },
  tipsHeader: {
    color: "#fff",
    fontSize: 19,
    fontWeight: "700",
    marginTop: 32,
    marginBottom: 18,
    letterSpacing: 0.2,
  },
  tipsList: {
    marginTop: 4,
    marginBottom: 8,
  },
  tipText: {
    color: "#e0e6ed",
    fontSize: 16,
    lineHeight: 25,
    fontWeight: "500",
    letterSpacing: 0.1,
  },
});

export default SafetyDetailScreen;
