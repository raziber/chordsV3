import { Stack } from "expo-router";
import React from "react";

export default function LibraryLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="playlist-detail"
        options={{
          headerShown: false,
          presentation: "card",
        }}
      />
    </Stack>
  );
}
