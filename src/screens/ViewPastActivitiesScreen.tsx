import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../hooks/useAuth";
import { listenToMyRequests } from "../services/requests.service";
import { listenToMyVolunteerOffers } from "../services/volunteers.service";

const ViewPastActivitiesScreen = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setActivities([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    let reqs: any[] = [];
    let vols: any[] = [];
    let reqsLoaded = false;
    let volsLoaded = false;
    const unsubRequests = listenToMyRequests(
      user.id,
      (snapshot) => {
        reqs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          _type: "request",
        }));
        reqsLoaded = true;
        updateActivities();
      },
      () => {
        reqsLoaded = true;
        updateActivities();
      },
    );
    const unsubVols = listenToMyVolunteerOffers(
      user.id,
      (snapshot) => {
        vols = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          _type: "volunteer",
        }));
        volsLoaded = true;
        updateActivities();
      },
      () => {
        volsLoaded = true;
        updateActivities();
      },
    );
    function updateActivities() {
      if (reqsLoaded && volsLoaded) {
        const merged = [...reqs, ...vols].sort((a, b) => {
          const aTime = a.createdAt?.toDate?.() || a.createdAt || 0;
          const bTime = b.createdAt?.toDate?.() || b.createdAt || 0;
          return bTime - aTime;
        });
        setActivities(merged);
        setLoading(false);
      }
    }
    return () => {
      unsubRequests();
      unsubVols();
    };
  }, [user?.id]);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>View Past Activities</Text>
      {loading ? (
        <Text style={styles.text}>Loading...</Text>
      ) : activities.length === 0 ? (
        <Text style={styles.text}>No activities found.</Text>
      ) : (
        <FlatList
          data={activities}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.activityItem}>
              <Text style={styles.activityText}>
                {item._type === "request"
                  ? `Request: ${item.category || "Help"}`
                  : `Offered Help: ${(item.skills || []).join(", ")}`}
              </Text>
              <Text style={styles.activityTimestamp}>
                {item.createdAt?.toDate?.().toLocaleString?.() || ""}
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

export default ViewPastActivitiesScreen;
