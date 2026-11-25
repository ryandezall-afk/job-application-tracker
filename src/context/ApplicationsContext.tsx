import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Application, ApplicationFormValues } from "@/types/application";
import {
  loadApplications,
  saveApplications,
} from "@/storage/applicationStorage";

interface ApplicationsContextValue {
  applications: Application[];
  isLoading: boolean;
  addApplication: (values: ApplicationFormValues) => Promise<void>;
  updateApplication: (id: string, values: ApplicationFormValues) => Promise<void>;
  deleteApplication: (id: string) => Promise<void>;
  getApplicationById: (id: string) => Application | undefined;
}

const ApplicationsContext = createContext<ApplicationsContextValue | undefined>(
  undefined
);

export function ApplicationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const applicationsRef = useRef<Application[]>([]);

  useEffect(() => {
    let isMounted = true;

    loadApplications()
      .then((stored) => {
        if (!isMounted) {
          return;
        }
        applicationsRef.current = stored;
        setApplications(stored);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const persistNext = useCallback(async (next: Application[]) => {
    applicationsRef.current = next;
    setApplications(next);
    await saveApplications(next);
  }, []);

  const addApplication = useCallback(
    async (values: ApplicationFormValues) => {
      const id = Date.now().toString();
      const newApplication: Application = { id, ...values };
      const next = [newApplication, ...applicationsRef.current];
      await persistNext(next);
    },
    [persistNext]
  );

  const updateApplication = useCallback(
    async (id: string, values: ApplicationFormValues) => {
      const next = applicationsRef.current.map((app) =>
        app.id === id ? { ...values, id } : app
      );
      await persistNext(next);
    },
    [persistNext]
  );

  const deleteApplication = useCallback(
    async (id: string) => {
      const next = applicationsRef.current.filter((app) => app.id !== id);
      await persistNext(next);
    },
    [persistNext]
  );

  const getApplicationById = useCallback(
    (id: string) => applications.find((app) => app.id === id),
    [applications]
  );

  return (
    <ApplicationsContext.Provider
      value={{
        applications,
        isLoading,
        addApplication,
        updateApplication,
        deleteApplication,
        getApplicationById,
      }}
    >
      {children}
    </ApplicationsContext.Provider>
  );
}

export function useApplications(): ApplicationsContextValue {
  const context = useContext(ApplicationsContext);
  if (!context) {
    throw new Error(
      "useApplications must be used within an ApplicationsProvider"
    );
  }
  return context;
}
