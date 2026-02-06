import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export const AvatarPicker = ({
  uri,
  onChange,
  size = 100,
}: {
  uri?: string | null;
  onChange: (uri: string | null) => void;
  size?: number;
}) => {
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      onChange(result.assets[0].uri ?? null);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") return;

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      onChange(result.assets[0].uri ?? null);
    }
  };

  return (
    <View style={{ alignItems: "center" }}>
      <View
        style={{
          width: size,
          height: size,
        }}
      >
        <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
          <LinearGradient
            colors={["#ff5aa8", "#8a39ff"]}
            start={[0, 0]}
            end={[1, 1]}
            style={[
              styles.gradientRing,
              { width: size, height: size, borderRadius: size / 2 },
            ]}
          >
            <View
              style={[
                styles.innerWrap,
                {
                  width: size - Math.round(size * 0.2),
                  height: size - Math.round(size * 0.2),
                  borderRadius: (size - Math.round(size * 0.2)) / 2,
                },
              ]}
            >
              {uri ? (
                <Image source={{ uri }} style={styles.innerImage} />
              ) : (
                <View style={styles.pillContainer}>
                  <View style={styles.pill} />
                  <Ionicons
                    name="person"
                    size={Math.round(size * 0.28)}
                    color="#fff"
                    style={styles.personIcon}
                  />
                </View>
              )}
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* green online dot */}
        <View
          pointerEvents="none"
          style={[
            styles.onlineDot,
            {
              top: Math.max(6, Math.round(size * 0.06)),
              right: Math.max(6, Math.round(size * 0.06)),
            },
          ]}
        />

        {/* camera overlay button */}
        <TouchableOpacity
          onPress={takePhoto}
          style={[
            styles.cameraButton,
            {
              width: Math.round(size * 0.28),
              height: Math.round(size * 0.28),
              borderRadius: Math.round(size * 0.28) / 2,
              right: Math.max(2, Math.round(size * 0.04)),
              bottom: Math.max(2, Math.round(size * 0.04)),
            },
          ]}
        >
          <Ionicons name="camera" size={Math.round(size * 0.14)} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.buttonsRow}>
        <TouchableOpacity onPress={pickImage} style={styles.smallButton}>
          <Text style={styles.smallButtonText}>Choose</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => onChange(null)}
          style={[
            styles.smallButton,
            {
              marginLeft: 8,
              backgroundColor: "transparent",
              borderWidth: 1,
              borderColor: "#fff",
            },
          ]}
        >
          <Text style={styles.smallButtonText}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  gradientRing: {
    justifyContent: "center",
    alignItems: "center",
    padding: 6,
  },
  innerWrap: {
    overflow: "hidden",
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
  },
  innerImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  pillContainer: {
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  pill: {
    position: "absolute",
    width: "36%",
    height: "78%",
    backgroundColor: "#0b1220",
    borderRadius: 999,
    top: "11%",
  },
  personIcon: {
    elevation: 2,
  },
  onlineDot: {
    position: "absolute",
    width: 16,
    height: 16,
    borderRadius: 16,
    backgroundColor: "#00d46a",
    borderWidth: 4,
    borderColor: "#0b1220",
  },
  cameraButton: {
    position: "absolute",
    backgroundColor: "#ff5aa8",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 6,
    borderColor: "#0b1220",
    elevation: 6,
  },
  buttonsRow: {
    flexDirection: "row",
    marginTop: 10,
  },
  smallButton: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  smallButtonText: {
    color: "#fff",
    fontSize: 13,
  },
});
