import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { STATUS_THEME } from "@/constants/statusTheme";
import {
  APPLICATION_STATUSES,
  ApplicationStatus,
} from "@/types/application";

export type FilterOption = "All" | ApplicationStatus;

const FILTER_OPTIONS: FilterOption[] = ["All", ...APPLICATION_STATUSES];

interface StatusFilterBarProps {
  selected: FilterOption;
  onSelect: (option: FilterOption) => void;
}

export function StatusFilterBar({ selected, onSelect }: StatusFilterBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      style={styles.scroll}
    >
      {FILTER_OPTIONS.map((option) => {
        const isActive = selected === option;
        const statusTokens = option === "All" ? null : STATUS_THEME[option];

        const backgroundColor = isActive
          ? (statusTokens?.accent ?? "#0F172A")
          : "#FFFFFF";
        const borderColor = isActive
          ? (statusTokens?.accent ?? "#0F172A")
          : "#CBD5E1";
        const textColor = isActive
          ? "#FFFFFF"
          : (statusTokens?.text ?? "#334155");

        return (
          <Pressable
            key={option}
            onPress={() => onSelect(option)}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor,
                borderColor,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text style={[styles.chipLabel, { color: textColor }]}>
              {option}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
  },
  row: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipLabel: {
    fontSize: 13,
    fontWeight: "700",
  },
});
