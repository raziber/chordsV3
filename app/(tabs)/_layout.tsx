import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";

import { HapticTab } from "@/components/HapticTab";
import { IconSymbol } from "@/components/ui/IconSymbol";
import TabBarBackground from "@/components/ui/TabBarBackground";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useAccentColor } from "@/contexts/AccentColorContext";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { accentColor } = useAccentColor();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: accentColor,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarHideOnKeyboard: true,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: "absolute",
          },
          default: {},
        }),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="house.fill" color={color} />
          ),
          tabBarLabelStyle: {
            fontFamily: "Inter_18pt-Italic",
            fontSize: 10,
            lineHeight: 16,
            marginBottom: 4,
            marginTop: 0,
            padding: 0,
            paddingBottom: 0,
            paddingTop: 0,
            textAlign: "center",
            textAlignVertical: "center",
          },
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: "Search",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="magnifyingglass" color={color} />
          ),
          tabBarLabelStyle: {
            fontFamily: "Inter_18pt-Italic",
            fontSize: 10,
            lineHeight: 16,
            marginBottom: 4,
            marginTop: 0,
            padding: 0,
            paddingBottom: 0,
            paddingTop: 0,
            textAlign: "center",
            textAlignVertical: "center",
          },
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: "Library",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="books.vertical.fill" color={color} />
          ),
          tabBarLabelStyle: {
            fontFamily: "Inter_18pt-Italic",
            fontSize: 10,
            lineHeight: 16,
            marginBottom: 4,
            marginTop: 0,
            padding: 0,
            paddingBottom: 0,
            paddingTop: 0,
            textAlign: "center",
            textAlignVertical: "center",
          },
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="person.fill" color={color} />
          ),
          tabBarLabelStyle: {
            fontFamily: "Inter_18pt-Italic",
            fontSize: 10,
            lineHeight: 16,
            marginBottom: 4,
            marginTop: 0,
            padding: 0,
            paddingBottom: 0,
            paddingTop: 0,
            textAlign: "center",
            textAlignVertical: "center",
          },
        }}
      />
      <Tabs.Screen
        name="TunerScreen"
        options={{
          title: "Tuner",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="tuningfork" color={color} />
          ),
          tabBarLabelStyle: {
            fontFamily: "Inter_18pt-Italic",
            fontSize: 10,
            lineHeight: 16,
            marginBottom: 4,
            marginTop: 0,
            padding: 0,
            paddingBottom: 0,
            paddingTop: 0,
            textAlign: "center",
            textAlignVertical: "center",
          },
        }}
      />
      <Tabs.Screen
        name="testing"
        options={{
          title: "Testing",
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="flask.fill" color={color} />
          ),
          tabBarLabelStyle: {
            fontFamily: "Inter_18pt-Italic",
            fontSize: 10,
            lineHeight: 16,
            marginBottom: 4,
            marginTop: 0,
            padding: 0,
            paddingBottom: 0,
            paddingTop: 0,
            textAlign: "center",
            textAlignVertical: "center",
          },
        }}
      />
    </Tabs>
  );
}
