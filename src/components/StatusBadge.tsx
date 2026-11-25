import { StyleSheet, Text, View } from "react-native";
import { STATUS_THEME } from "@/constants/statusTheme";
import { ApplicationStatus } from "@/types/application";

interface StatusBadgeProps {
  status: ApplicationStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const tokens = STATUS_THEME[status];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: tokens.background,
          borderColor: tokens.border,
        },
      ]}
    >
      <Text style={[styles.label, { color: tokens.text }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
  },
});
