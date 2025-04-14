import React from "react";
import { View, ScrollView, StyleSheet, TouchableOpacity } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";

export default function TabDetailsScreen() {
  const params = useLocalSearchParams<{ jsonData: string }>();
  const router = useRouter();

  const jsonData = params.jsonData
    ? JSON.parse(decodeURIComponent(params.jsonData))
    : null;

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => router.back()}
        >
          <ThemedText style={styles.closeButtonText}>Close</ThemedText>
        </TouchableOpacity>
        <ThemedText style={styles.title}>Tab Details</ThemedText>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <ThemedText style={styles.jsonText}>
          {jsonData ? JSON.stringify(jsonData, null, 2) : "No data available"}
        </ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Medium",
  },
  title: {
    fontSize: 18,
    fontFamily: "Inter_18pt-SemiBold",
  },
  placeholder: {
    width: 50,
  },
  content: {
    flex: 1,
    marginTop: 16,
  },
  jsonText: {
    fontFamily: "Inter_18pt-Regular",
    fontSize: 14,
  },
});
