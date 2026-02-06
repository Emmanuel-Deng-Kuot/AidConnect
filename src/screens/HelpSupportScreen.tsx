import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Button } from "../components/Button";
import { Input } from "../components/Input";

const FAQS = [
  {
    question: "How do I reset my password?",
    answer:
      "Go to the Login screen and tap 'Forgot Password'. Follow the instructions sent to your email.",
  },
  {
    question: "How can I become a volunteer?",
    answer:
      "Register as a volunteer in your Profile settings. You will be able to respond to requests after approval.",
  },
  {
    question: "Who can I contact for urgent help?",
    answer:
      "Use the 'Request Assistance' feature or call local emergency services if you are in immediate danger.",
  },
];

const HelpSupportScreen = () => {
  const navigation = useNavigation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!name || !email || !message) {
      Alert.alert("Please fill in all fields.");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setName("");
      setEmail("");
      setMessage("");
      Alert.alert("Support request sent!", "Our team will contact you soon.");
    }, 1200);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.headerRow}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          hitSlop={{ top: 10, left: 10, bottom: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.header}>Help & Support</Text>
      </View>
      <Text style={styles.sectionTitle}>Contact Support</Text>
      <Input
        placeholder="Your Name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />
      <Input
        placeholder="Your Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
      />
      <Input
        placeholder="How can we help you?"
        value={message}
        onChangeText={setMessage}
        multiline
        style={{ ...styles.input, minHeight: 80 }}
      />
      <Button
        title={submitting ? "Sending..." : "Submit Request"}
        onPress={handleSubmit}
        disabled={submitting}
        style={styles.button}
      />

      <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
      {FAQS.map((faq, idx) => (
        <View key={idx} style={styles.faqItem}>
          <Text style={styles.faqQ}>{faq.question}</Text>
          <Text style={styles.faqA}>{faq.answer}</Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Contact Information</Text>
      <Text style={styles.contactText}>Email: support@aidconnect.com</Text>
      <Text style={styles.contactText}>Phone: +62-82310798436</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#0a0f1a",
    padding: 24,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 52,
    marginBottom: 24,
    position: "relative",
  },
  backButton: {
    position: "absolute",
    left: 0,
    zIndex: 1,
    padding: 2,
  },
  header: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    flex: 1,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 18,
    marginBottom: 8,
  },
  input: {
    marginBottom: 12,
  },
  button: {
    marginBottom: 18,
  },
  faqItem: {
    backgroundColor: "#181f2e",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  faqQ: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
    marginBottom: 2,
  },
  faqA: {
    color: "#cfd8dc",
    fontSize: 14,
  },
  contactText: {
    color: "#cfd8dc",
    fontSize: 15,
    marginBottom: 2,
  },
});

export default HelpSupportScreen;
