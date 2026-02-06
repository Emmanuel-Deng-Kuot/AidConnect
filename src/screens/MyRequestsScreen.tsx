import { DocumentData } from "firebase/firestore";
import React, { useContext, useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { AuthContext } from "../context/AuthContext";
import { listenToMyRequests } from "../services/requests.service";

const MyRequestsScreen = () => {
  const { user } = useContext(AuthContext) || {};
  const [activities, setActivities] = useState<DocumentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    const unsubscribe = listenToMyRequests(
      user.id,
      (snapshot) => {
        const newActivities = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setActivities(newActivities);
        setLoading(false);
        console.log(
          "[UI] MyRequestsScreen: requests count updated:",
          newActivities.length,
        );
      },
      (error) => {
        setLoading(false);
        console.log(
          "[UI] MyRequestsScreen: error updating requests:",
          error?.code,
          error?.message,
        );
      },
    );
    return () => unsubscribe();
  }, [user?.id]);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>My Requests</Text>
      {loading ? (
        <Text style={styles.text}>Loading...</Text>
      ) : activities.length === 0 ? (
        <Text style={styles.text}>No requests found.</Text>
      ) : (
        <FlatList
          data={activities}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.activityItem}>
              <Text style={styles.activityText}>
                {item.category || "Category"} - {item.urgency || "Urgency"}
              </Text>
              <Text style={styles.activityText}>
                {item.description || "No description"}
              </Text>
              <Text style={styles.activityTimestamp}>
                {item.createdAt?.toDate?.().toLocaleString?.() || ""}
              </Text>
              <Text style={styles.activityTimestamp}>
                Status: {item.status || "open"}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    backgroundColor: "#0a0f1a",
    paddingTop: 40,
    paddingHorizontal: 16,
  },
  text: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
  },
  activityItem: {
    backgroundColor: "#1a2233",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    width: "100%",
  },
  activityText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  activityTimestamp: {
    color: "#aaa",
    fontSize: 12,
    marginTop: 4,
  },
});

export default MyRequestsScreen;
