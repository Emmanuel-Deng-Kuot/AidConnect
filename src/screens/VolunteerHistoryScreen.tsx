import { DocumentData } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../hooks/useAuth";
import { listenToMyVolunteerOffers } from "../services/volunteers.service";

const VolunteerHistoryScreen = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<DocumentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setActivities([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsubscribe = listenToMyVolunteerOffers(
      user.id,
      (snapshot) => {
        const docs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setActivities(docs);
        setLoading(false);
        console.log(
          "[UI] VolunteerHistoryScreen: volunteered count updated:",
          docs.length,
        );
      },
      (error) => {
        setLoading(false);
        console.log(
          "[UI] VolunteerHistoryScreen: error updating volunteered:",
          error?.code,
          error?.message,
        );
      },
    );
    return () => unsubscribe();
  }, [user?.id]);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Volunteer History</Text>
      {loading ? (
        <Text style={styles.text}>Loading...</Text>
      ) : activities.length === 0 ? (
        <Text style={styles.text}>No volunteer history found.</Text>
      ) : (
        <FlatList
          data={activities}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.activityItem}>
              <Text style={styles.activityText}>
                {item.userName || "Volunteer"}
              </Text>
              <Text style={styles.activityText}>
                Skills: {(item.skills || []).join(", ")}
              </Text>
              <Text style={styles.activityTimestamp}>
                {item.createdAt?.toDate?.().toLocaleString?.() || ""}
              </Text>
              <Text style={styles.activityTimestamp}>
                Availability: {item.availability ? "Available" : "Unavailable"}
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

export default VolunteerHistoryScreen;
