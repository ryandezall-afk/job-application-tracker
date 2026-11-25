import { Stack } from "expo-router";
import { ApplicationsProvider } from "@/context/ApplicationsContext";

export default function RootLayout() {
  return (
    <ApplicationsProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#FFFFFF" },
          headerTintColor: "#0F172A",
          headerTitleStyle: { fontWeight: "700" },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: "Job Applications" }}
        />
        <Stack.Screen
          name="application-form"
          options={{ title: "Application" }}
        />
      </Stack>
    </ApplicationsProvider>
  );
}
