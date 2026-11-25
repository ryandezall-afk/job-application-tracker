import { Pressable, StyleSheet, Text, View } from "react-native";
import { STATUS_THEME } from "@/constants/statusTheme";
import { Application } from "@/types/application";
import { StatusBadge } from "@/components/StatusBadge";

interface ApplicationCardProps {
  application: Application;
  onPress: (application: Application) => void;
}

export function ApplicationCard({
  application,
  onPress,
}: ApplicationCardProps) {
  const accentColor = STATUS_THEME[application.status].accent;

  return (
    <Pressable
      onPress={() => onPress(application)}
      style={({ pressed }) => [
        styles.card,
        { borderLeftColor: accentColor },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.company} numberOfLines={1}>
            {application.company}
          </Text>
          <Text style={styles.jobTitle} numberOfLines={1}>
            {application.jobTitle}
          </Text>
        </View>
        <StatusBadge status={application.status} />
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.dateText}>Applied {application.dateApplied}</Text>
        <Text style={styles.editHint}>Tap to edit</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderLeftWidth: 4,
    gap: 10,
  },
  pressed: {
    opacity: 0.78,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  company: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  jobTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: "#475569",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateText: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  editHint: {
    fontSize: 12,
    color: "#94A3B8",
    fontWeight: "600",
  },
});
