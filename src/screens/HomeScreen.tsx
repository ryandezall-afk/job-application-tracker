import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ApplicationCard } from "@/components/ApplicationCard";
import {
  FilterOption,
  StatusFilterBar,
} from "@/components/StatusFilterBar";
import { SummaryBar } from "@/components/SummaryBar";
import { useApplications } from "@/context/ApplicationsContext";
import { Application, ApplicationStatus } from "@/types/application";

export function HomeScreen() {
  const router = useRouter();
  const { applications, isLoading } = useApplications();
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>("All");

  const statusCounts = useMemo<Record<ApplicationStatus, number>>(() => {
    const counts: Record<ApplicationStatus, number> = {
      Applied: 0,
      Interview: 0,
      Offer: 0,
      Rejected: 0,
    };

    for (const app of applications) {
      counts[app.status] += 1;
    }

    return counts;
  }, [applications]);

  const sortedApplications = useMemo(() => {
    return [...applications].sort((a, b) => {
      const dateOrder = b.dateApplied.localeCompare(a.dateApplied);
      if (dateOrder !== 0) {
        return dateOrder;
      }
      return Number(b.id) - Number(a.id);
    });
  }, [applications]);

  const filteredApplications = useMemo(() => {
    if (selectedFilter === "All") {
      return sortedApplications;
    }
    return sortedApplications.filter((app) => app.status === selectedFilter);
  }, [sortedApplications, selectedFilter]);

  const handleOpenNew = () => {
    router.push("/application-form");
  };

  const handleOpenEdit = (application: Application) => {
    router.push({
      pathname: "/application-form",
      params: { id: application.id },
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered} edges={["bottom"]}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Loading applications...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <View style={styles.topSection}>
        <SummaryBar total={applications.length} counts={statusCounts} />
        <StatusFilterBar
          selected={selectedFilter}
          onSelect={setSelectedFilter}
        />
      </View>

      <FlatList
        data={filteredApplications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          filteredApplications.length === 0
            ? styles.emptyListContent
            : styles.listContent
        }
        renderItem={({ item }) => (
          <ApplicationCard application={item} onPress={handleOpenEdit} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            {applications.length === 0 ? (
              <>
                <Text style={styles.emptyTitle}>No applications yet</Text>
                <Text style={styles.emptyBody}>
                  Tap "+ Add Application" below to record your first job
                  application and track its progress.
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.emptyTitle}>
                  No {selectedFilter} applications
                </Text>
                <Text style={styles.emptyBody}>
                  None of your saved applications currently have the "
                  {selectedFilter}" status.
                </Text>
                <Pressable
                  onPress={() => setSelectedFilter("All")}
                  style={({ pressed }) => [
                    styles.resetFilterBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.resetFilterText}>Show All</Text>
                </Pressable>
              </>
            )}
          </View>
        }
      />

      <View style={styles.footer}>
        <Pressable
          onPress={handleOpenNew}
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.addButtonText}>+ Add Application</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  centered: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
  },
  topSection: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 12,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 16,
    gap: 10,
  },
  emptyListContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  emptyState: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "center",
  },
  emptyBody: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 20,
  },
  resetFilterBtn: {
    marginTop: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  resetFilterText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1D4ED8",
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  addButton: {
    backgroundColor: "#2563EB",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.85,
  },
});
