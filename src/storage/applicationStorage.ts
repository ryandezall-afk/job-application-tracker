import AsyncStorage from "@react-native-async-storage/async-storage";
import { APPLICATION_STATUSES, Application } from "@/types/application";

const STORAGE_KEY = "job_applications_v1";

function isValidStoredApplication(item: unknown): item is Application {
  if (typeof item !== "object" || item === null) {
    return false;
  }

  const record = item as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.company === "string" &&
    typeof record.jobTitle === "string" &&
    typeof record.location === "string" &&
    typeof record.dateApplied === "string" &&
    typeof record.status === "string" &&
    (APPLICATION_STATUSES as readonly string[]).includes(record.status) &&
    typeof record.salaryMin === "string" &&
    typeof record.salaryMax === "string" &&
    typeof record.interviewDate === "string" &&
    typeof record.offerAmount === "string" &&
    typeof record.contactEmail === "string" &&
    typeof record.notes === "string"
  );
}

export async function loadApplications(): Promise<Application[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidStoredApplication);
  } catch {
    return [];
  }
}

export async function saveApplications(
  applications: Application[]
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}
