import React from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect, type Href } from "expo-router";
import { useTheme } from "@/theme";
import { useStudent } from "@/features/profile/StudentContext";

export default function Index() {
  const { colors } = useTheme();
  const { isHydrated, isAuthenticated, profile } = useStudent();

  if (!isHydrated) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href={"/login" as Href} />;
  }

  if (!profile) {
    return <Redirect href={"/profile-setup" as Href} />;
  }

  return <Redirect href="/(student)" />;
}