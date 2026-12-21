import React from "react";
import { Text, View } from "react-native";
import { useTheme } from "@/theme";
import type { VerificationStatus } from "../catalogue/types";

interface EvidenceBadgeProps {
  status: VerificationStatus;
}

const LABELS: Record<VerificationStatus, string> = {
  official: "Official ADUN",
  credible_secondary: "Secondary — verify",
  nuc_reference: "NUC reference",
  needs_confirmation: "Needs confirmation",
};

export function EvidenceBadge({ status }: EvidenceBadgeProps) {
  const { colors, spacing, radius, typography } = useTheme();

  const color =
    status === "official"
      ? colors.success
      : status === "credible_secondary"
      ? colors.warning
      : colors.textMuted;

  return (
    <View
      style={{
        backgroundColor: `${color}15`,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: radius.pill,
        alignSelf: "flex-start",
      }}
    >
      <Text style={[typography.small, { color, fontWeight: "700" }]}>
        {LABELS[status]}
      </Text>
    </View>
  );
}