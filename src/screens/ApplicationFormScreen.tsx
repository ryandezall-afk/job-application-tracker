import { useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormField } from "@/components/FormField";
import { STATUS_THEME } from "@/constants/statusTheme";
import { useApplications } from "@/context/ApplicationsContext";
import {
  applicationSchema,
  getTodayDateString,
} from "@/schemas/applicationSchema";
import {
  APPLICATION_STATUSES,
  ApplicationFormValues,
} from "@/types/application";

function getEmptyDefaults(): ApplicationFormValues {
  return {
    company: "",
    jobTitle: "",
    location: "",
    dateApplied: getTodayDateString(),
    status: "Applied",
    salaryMin: "",
    salaryMax: "",
    interviewDate: "",
    offerAmount: "",
    contactEmail: "",
    notes: "",
  };
}

export function ApplicationFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const normalizedId = Array.isArray(id) ? id[0] : id;

  const {
    isLoading,
    getApplicationById,
    addApplication,
    updateApplication,
    deleteApplication,
  } = useApplications();

  const existingApplication = normalizedId
    ? getApplicationById(normalizedId)
    : undefined;
  const isEditMode = Boolean(normalizedId && existingApplication);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: existingApplication ?? getEmptyDefaults(),
  });

  useEffect(() => {
    if (existingApplication) {
      reset(existingApplication);
    }
  }, [existingApplication, reset]);

  const currentStatus = useWatch({ control, name: "status" });
  const notesValue = useWatch({ control, name: "notes" }) ?? "";

  const showInterviewDate =
    currentStatus === "Interview" || Boolean(errors.interviewDate);
  const showOfferAmount =
    currentStatus === "Offer" || Boolean(errors.offerAmount);

  const onSubmit = async (values: ApplicationFormValues) => {
    try {
      if (isEditMode && existingApplication) {
        await updateApplication(existingApplication.id, values);
      } else {
        await addApplication(values);
      }
      router.back();
    } catch {
      Alert.alert(
        "Could not save",
        "Something went wrong while saving this application. Please try again."
      );
    }
  };

  const handleDeletePress = () => {
    if (!existingApplication) {
      return;
    }

    Alert.alert("Delete application?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteApplication(existingApplication.id);
            router.back();
          } catch {
            Alert.alert(
              "Could not delete",
              "Something went wrong while deleting this application."
            );
          }
        },
      },
    ]);
  };

  if (normalizedId && isLoading) {
    return (
      <SafeAreaView style={styles.centered} edges={["bottom"]}>
        <Stack.Screen options={{ title: "Edit Application" }} />
        <ActivityIndicator size="large" color="#2563EB" />
      </SafeAreaView>
    );
  }

  if (normalizedId && !existingApplication) {
    return (
      <SafeAreaView style={styles.centered} edges={["bottom"]}>
        <Stack.Screen options={{ title: "Application Not Found" }} />
        <Text style={styles.notFoundTitle}>Application not found</Text>
        <Text style={styles.notFoundBody}>
          This application may have been deleted.
        </Text>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <Stack.Screen
        options={{
          title: isEditMode ? "Edit Application" : "Add Application",
        }}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Controller
            control={control}
            name="company"
            render={({ field: { value, onChange, onBlur } }) => (
              <FormField
                label="Company"
                required
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.company?.message}
                placeholder="e.g. Shopify"
              />
            )}
          />

          <Controller
            control={control}
            name="jobTitle"
            render={({ field: { value, onChange, onBlur } }) => (
              <FormField
                label="Job Title"
                required
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.jobTitle?.message}
                placeholder="e.g. Junior Mobile Developer"
              />
            )}
          />

          <Controller
            control={control}
            name="location"
            render={({ field: { value, onChange, onBlur } }) => (
              <FormField
                label="Location"
                required
                hint='City or "Remote"'
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.location?.message}
                placeholder='e.g. Calgary, AB or Remote'
              />
            )}
          />

          <Controller
            control={control}
            name="dateApplied"
            render={({ field: { value, onChange, onBlur } }) => (
              <FormField
                label="Date Applied"
                required
                hint="YYYY-MM-DD"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.dateApplied?.message}
                placeholder="2026-11-25"
                autoCapitalize="none"
                autoCorrect={false}
              />
            )}
          />

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              Status<Text style={styles.requiredMark}> *</Text>
            </Text>
            <Controller
              control={control}
              name="status"
              render={({ field: { value, onChange } }) => (
                <View style={styles.statusRow}>
                  {APPLICATION_STATUSES.map((statusOption) => {
                    const isSelected = value === statusOption;
                    const tokens = STATUS_THEME[statusOption];

                    return (
                      <Pressable
                        key={statusOption}
                        onPress={() => onChange(statusOption)}
                        style={({ pressed }) => [
                          styles.statusButton,
                          {
                            backgroundColor: isSelected
                              ? tokens.accent
                              : "#FFFFFF",
                            borderColor: isSelected
                              ? tokens.accent
                              : "#CBD5E1",
                          },
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusButtonText,
                            {
                              color: isSelected ? "#FFFFFF" : tokens.text,
                            },
                          ]}
                        >
                          {statusOption}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            />
            {errors.status?.message ? (
              <Text style={styles.errorText}>{errors.status.message}</Text>
            ) : null}
          </View>

          {showInterviewDate ? (
            <Controller
              control={control}
              name="interviewDate"
              render={({ field: { value, onChange, onBlur } }) => (
                <FormField
                  label="Interview Date"
                  required={currentStatus === "Interview"}
                  hint="YYYY-MM-DD"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.interviewDate?.message}
                  placeholder="2026-12-01"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              )}
            />
          ) : null}

          {showOfferAmount ? (
            <Controller
              control={control}
              name="offerAmount"
              render={({ field: { value, onChange, onBlur } }) => (
                <FormField
                  label="Offer Amount"
                  required={currentStatus === "Offer"}
                  hint="Whole number, no $ or commas"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.offerAmount?.message}
                  placeholder="e.g. 85000"
                  keyboardType="number-pad"
                />
              )}
            />
          ) : null}

          <View style={styles.salaryRow}>
            <View style={styles.salaryCol}>
              <Controller
                control={control}
                name="salaryMin"
                render={({ field: { value, onChange, onBlur } }) => (
                  <FormField
                    label="Salary Min"
                    hint="Optional"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.salaryMin?.message}
                    placeholder="e.g. 65000"
                    keyboardType="number-pad"
                  />
                )}
              />
            </View>

            <View style={styles.salaryCol}>
              <Controller
                control={control}
                name="salaryMax"
                render={({ field: { value, onChange, onBlur } }) => (
                  <FormField
                    label="Salary Max"
                    hint="Optional"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.salaryMax?.message}
                    placeholder="e.g. 85000"
                    keyboardType="number-pad"
                  />
                )}
              />
            </View>
          </View>

          <Controller
            control={control}
            name="contactEmail"
            render={({ field: { value, onChange, onBlur } }) => (
              <FormField
                label="Contact Email"
                hint="Optional"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.contactEmail?.message}
                placeholder="recruiter@company.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            )}
          />

          <Controller
            control={control}
            name="notes"
            render={({ field: { value, onChange, onBlur } }) => (
              <FormField
                label="Notes"
                hint={`${notesValue.length}/500`}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.notes?.message}
                placeholder="Interviewers, referral info, follow-up reminders..."
                multiline
              />
            )}
          />

          <View style={styles.actionsSection}>
            <Pressable
              onPress={() => {
                void handleSubmit(onSubmit)();
              }}
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.saveButton,
                isSubmitting && styles.disabledButton,
                pressed && !isSubmitting && styles.pressed,
              ]}
            >
              <Text style={styles.saveButtonText}>
                {isSubmitting
                  ? "Saving..."
                  : isEditMode
                    ? "Save Changes"
                    : "Save Application"}
              </Text>
            </Pressable>

            {isEditMode ? (
              <Pressable
                onPress={handleDeletePress}
                disabled={isSubmitting}
                style={({ pressed }) => [
                  styles.deleteButton,
                  pressed && !isSubmitting && styles.pressed,
                ]}
              >
                <Text style={styles.deleteButtonText}>Delete Application</Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  centered: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 10,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  notFoundBody: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },
  backButton: {
    marginTop: 6,
    backgroundColor: "#2563EB",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 14,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
  },
  requiredMark: {
    color: "#DC2626",
  },
  statusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statusButton: {
    flex: 1,
    minWidth: "45%",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: "700",
  },
  errorText: {
    fontSize: 12.5,
    color: "#DC2626",
    fontWeight: "600",
  },
  salaryRow: {
    flexDirection: "row",
    gap: 10,
  },
  salaryCol: {
    flex: 1,
  },
  actionsSection: {
    marginTop: 8,
    gap: 10,
  },
  saveButton: {
    backgroundColor: "#2563EB",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  deleteButton: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1.5,
    borderColor: "#FCA5A5",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#DC2626",
    fontSize: 15,
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.82,
  },
});
