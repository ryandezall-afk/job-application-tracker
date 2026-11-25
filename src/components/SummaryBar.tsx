import { StyleSheet, Text, View } from "react-native";
import { STATUS_THEME } from "@/constants/statusTheme";
import {
  APPLICATION_STATUSES,
  ApplicationStatus,
} from "@/types/application";

interface SummaryBarProps {
  total: number;
  counts: Record<ApplicationStatus, number>;
}

export function SummaryBar({ total, counts }: SummaryBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Overview</Text>
        <View style={styles.totalPill}>
          <Text style={styles.totalLabel}>Total: {total}</Text>
        </View>
      </View>

      <View style={styles.grid}>
        {APPLICATION_STATUSES.map((status) => {
          const tokens = STATUS_THEME[status];
          return (
            <View
              key={status}
              style={[
                styles.statCard,
                {
                  backgroundColor: tokens.background,
                  borderColor: tokens.border,
                },
              ]}
            >
              <Text style={[styles.countText, { color: tokens.text }]}>
                {counts[status]}
              </Text>
              <Text
                style={[styles.statusText, { color: tokens.text }]}
                numberOfLines={1}
              >
                {status}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  heading: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
  },
  totalPill: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
  },
  grid: {
    flexDirection: "row",
    gap: 8,
  },
  statCard: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: "center",
  },
  countText: {
    fontSize: 18,
    fontWeight: "800",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
});
