import React, { forwardRef } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { TextInputInstance, TextInputProps } from "react-native";
import { useTheme } from "@/theme";

export interface FormFieldProps extends Omit<TextInputProps, "style"> {
  label: string;
  error?: string;
  rightAccessory?: React.ReactNode;
}

export const FormField = forwardRef<TextInputInstance, FormFieldProps>(
  function FormField({ label, error, rightAccessory, ...inputProps }, ref) {
    const { colors, spacing, radius, typography } = useTheme();

    return (
      <View style={{ marginBottom: spacing.lg }}>
        <Text
          style={[
            typography.small,
            { color: colors.text, marginBottom: spacing.xs },
          ]}
        >
          {label}
        </Text>

        <View
          style={[
            styles.inputWrapper,
            {
              backgroundColor: colors.surface,
              borderColor: error ? colors.danger : colors.border,
              borderRadius: radius.md,
              paddingHorizontal: spacing.md,
            },
          ]}
        >
          <TextInput
            ref={ref}
            style={[
              typography.body,
              { color: colors.text, flex: 1, paddingVertical: spacing.md },
            ]}
            placeholderTextColor={colors.textMuted}
            {...inputProps}
          />
          {rightAccessory ? (
            <View style={{ marginLeft: spacing.xs }}>{rightAccessory}</View>
          ) : null}
        </View>

        {error ? (
          <Text
            style={[
              typography.small,
              { color: colors.danger, marginTop: spacing.xs },
            ]}
          >
            {error}
          </Text>
        ) : null}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
  },
});