import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  getFirestore,
} from "firebase/firestore";
import { firebaseApp } from "../firebase"; // Adjust the path as needed
import React, { useRef, useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";
import { logger } from "../debug/logger";
import { useAuth } from "../hooks/useAuth";

const db = getFirestore(firebaseApp);

interface Message {
  id: string;
  text: string;
  senderId: string;
  type: "text";
  createdAt: any;
}

export const ChatScreen = ({ route, navigation }: any) => {
  const { user } = useAuth();
  // Simulate chat user data (replace with real user data as needed)
  const chatUser = route.params?.user || {
    name: "John Doe",
    phone: "1234567890",
  };
  const [messages, setMessages] = useState<Message[]>([]);
  // No keyboard event listeners needed; KeyboardAvoidingView handles Messenger-style input bar
  const chatId = route.params?.chatId;

  // Block user state
  const [isBlocked] = useState(false); // Used to disable sending messages if user is blocked

  React.useEffect(() => {
    if (!chatId) return;
    const q = query(
      collection(db, `chats/${chatId}/messages`),
      orderBy("createdAt", "asc"),
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs: Message[] = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          text: data.text,
          senderId: data.senderId,
          type: data.type,
          createdAt: data.createdAt,
        };
      });
      setMessages(msgs);
    });
    return () => unsubscribe();
  }, [chatId]);
  const [messageText, setMessageText] = useState("");
  const flatListRef = useRef<FlatList<any>>(null);

  const sendMessage = async () => {
    if (!messageText.trim() || !chatId || !user) return;
    try {
      await addDoc(collection(db, `chats/${chatId}/messages`), {
        senderId: user.id,
        text: messageText,
        type: "text",
        createdAt: serverTimestamp(),
      });
      setMessageText("");
      logger.info("Message sent:", messageText);
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (err) {
      logger.error("Failed to send message", err);
      Alert.alert(
        "Failed to send message",
        "There was a problem sending your message. Would you like to contact a real user for help?",
        [
          {
            text: "Contact Support",
            onPress: () => {
              Linking.openURL(
                "mailto:support@example.com?subject=Chat%20Issue",
              );
            },
          },
          { text: "Cancel", style: "cancel" },
        ],
      );
    }
  };
  const formatTime = (date: Date) => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = user && item.senderId === user.id;
    return (
      <View
        style={[
          styles.messageContainer,
          isMe ? styles.myMessage : styles.otherMessage,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            isMe ? styles.myMessageBubble : styles.otherMessageBubble,
          ]}
        >
          <Text style={styles.messageText}>{item.text}</Text>
          <Text style={styles.timestamp}>
            {item.createdAt?.toDate ? formatTime(item.createdAt.toDate()) : ""}
          </Text>
        </View>
      </View>
    );
  };

  // Call actions
  const handleCallPress = () => {
    Vibration.vibrate(10);
    if (chatUser.phone) {
      Linking.openURL(`tel:${chatUser.phone}`).catch(() => {
        Alert.alert(
          "Unable to initiate call",
          "There was a problem starting the call. Would you like to contact a real user for help?",
          [
            {
              text: "Contact Support",
              onPress: () => {
                Linking.openURL(
                  "mailto:support@example.com?subject=Call%20Issue",
                );
              },
            },
            { text: "Cancel", style: "cancel" },
          ],
        );
      });
    } else {
      Alert.alert(
        "Call not available",
        "Call not available for this user. Would you like to contact a real user for help?",
        [
          {
            text: "Contact Support",
            onPress: () => {
              Linking.openURL(
                "mailto:support@example.com?subject=Call%20Issue",
              );
            },
          },
          { text: "Cancel", style: "cancel" },
        ],
      );
    }
  };

  // Handler for three dots (menu) icon
  const handleMenuPress = () => {
    Vibration.vibrate(10);
    // You can replace Alert with ActionSheet for more options
    Alert.alert("Menu", "Select an action", [
      {
        text: "View Profile",
        onPress: () => Alert.alert("TODO", "View Profile action"),
      },
      {
        text: "Block User",
        onPress: () => Alert.alert("TODO", "Block User action"),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />
      <LinearGradient
        colors={["#1a237e", "#0d1b3e", "#0a1628"]}
        style={styles.header}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <View style={styles.avatarSmall}>
            <Ionicons name="person" size={20} color="#ec4899" />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerName}>{chatUser.name || "John Doe"}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.moreButton} onPress={handleCallPress}>
          <Ionicons name="call" size={22} color="#ec4899" />
        </TouchableOpacity>
        {/* Video call icon removed */}
        <TouchableOpacity style={styles.moreButton} onPress={handleMenuPress}>
          <Ionicons name="ellipsis-vertical" size={22} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: false })
          }
        />
        <View style={styles.inputContainer}>
          <TouchableOpacity
            style={styles.attachButton}
            onPress={async () => {
              Vibration.vibrate(10);
              Alert.alert("Add Attachment", "Choose an option", [
                {
                  text: "Photo",
                  onPress: async () => {
                    // Request permission
                    const { status } =
                      await ImagePicker.requestMediaLibraryPermissionsAsync();
                    if (status !== "granted") {
                      Alert.alert(
                        "Permission required",
                        "Permission to access gallery is required!",
                      );
                      return;
                    }
                    // Launch image picker
                    const result = await ImagePicker.launchImageLibraryAsync({
                      mediaTypes: ImagePicker.MediaTypeOptions.Images,
                      allowsEditing: true,
                      quality: 0.7,
                    });
                    if (
                      !result.canceled &&
                      result.assets &&
                      result.assets.length > 0
                    ) {
                      // Placeholder: show selected image URI
                      Alert.alert("Selected Image", result.assets[0].uri);
                      // TODO: handle image upload/send
                    }
                  },
                },
                {
                  text: "File",
                  onPress: async () => {
                    // Launch file picker
                    const result = await DocumentPicker.getDocumentAsync({
                      type: "*/*",
                      copyToCacheDirectory: true,
                      multiple: false,
                    });
                    if (
                      !result.canceled &&
                      result.assets &&
                      result.assets.length > 0
                    ) {
                      // Placeholder: show selected file URI
                      Alert.alert("Selected File", result.assets[0].uri);
                      // TODO: handle file upload/send
                    }
                  },
                },
                { text: "Cancel", style: "cancel" },
              ]);
            }}
          >
            <Ionicons name="add-circle" size={28} color="#ec4899" />
          </TouchableOpacity>
          <TextInput
            style={[
              styles.input,
              isBlocked && { backgroundColor: "#2d3748", color: "#6b7280" },
            ]}
            placeholder={
              isBlocked ? "You have blocked this user" : "Type a message..."
            }
            placeholderTextColor="#6b7280"
            value={messageText}
            onChangeText={isBlocked ? undefined : setMessageText}
            multiline
            maxLength={500}
            editable={!isBlocked}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!messageText.trim() || isBlocked) && styles.sendButtonDisabled,
            ]}
            onPress={() => {
              if (messageText.trim() && !isBlocked) {
                Vibration.vibrate(10);
                sendMessage();
              }
            }}
            disabled={!messageText.trim() || isBlocked}
            activeOpacity={messageText.trim() && !isBlocked ? 0.7 : 1}
          >
            <Ionicons name="send" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  systemMessageContainer: {
    alignSelf: "center",
    backgroundColor: "#232946",
    borderRadius: 12,
    marginVertical: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    maxWidth: "85%",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  systemMessageText: {
    color: "#facc15",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  systemTimestamp: {
    fontSize: 10,
    color: "#bdbdbd",
    marginTop: 2,
    textAlign: "center",
  },
  locationBubble: {
    borderWidth: 1,
    borderColor: "#22d3ee",
    backgroundColor: "#0e223a",
  },
  locationText: {
    color: "#22d3ee",
    fontWeight: "500",
    fontSize: 15,
    marginBottom: 2,
  },
  container: {
    flex: 1,
    backgroundColor: "#0a0f1a",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 12 : 50,
    paddingBottom: 12,
    paddingHorizontal: 12,
  },
  backButton: {
    padding: 4,
  },
  headerInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
  },
  avatarSmall: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(236, 72, 153, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTextContainer: {
    marginLeft: 10,
  },
  headerName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  onlineIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10b981",
    marginRight: 6,
  },
  headerStatus: {
    fontSize: 12,
    color: "#9ca3af",
  },
  moreButton: {
    padding: 8,
  },
  messagesList: {
    padding: 16,
  },
  messageContainer: {
    marginBottom: 12,
    maxWidth: "80%",
  },
  myMessage: {
    alignSelf: "flex-end",
  },
  otherMessage: {
    alignSelf: "flex-start",
  },
  messageBubble: {
    padding: 12,
    borderRadius: 16,
  },
  myMessageBubble: {
    backgroundColor: "#60a5fa", // modern blue for sent messages
    borderBottomRightRadius: 4,
  },
  otherMessageBubble: {
    backgroundColor: "#e5e7eb", // modern soft gray for received messages
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    color: "#111827", // dark text for modern look
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 10,
    color: "rgba(255,255,255,0.6)",
    marginTop: 4,
    alignSelf: "flex-end",
  },
  statusIcon: {
    marginTop: 2,
    alignSelf: "flex-end",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: 12,
    backgroundColor: "#1a1f2e",
    borderTopWidth: 1,
    borderTopColor: "#2d3748",
  },
  attachButton: {
    padding: 4,
    marginRight: 8,
  },
  input: {
    flex: 1,
    backgroundColor: "#0a0f1a",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
    color: "#fff",
    borderWidth: 1,
    borderColor: "#2d3748",
  },
  sendButton: {
    backgroundColor: "#ec4899",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  sendButtonDisabled: {
    backgroundColor: "#374151",
  },
});
