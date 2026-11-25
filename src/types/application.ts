export const APPLICATION_STATUSES = [
  "Applied",
  "Interview",
  "Offer",
  "Rejected",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export interface ApplicationFormValues {
  company: string;
  jobTitle: string;
  location: string;
  dateApplied: string;
  status: ApplicationStatus;
  salaryMin: string;
  salaryMax: string;
  interviewDate: string;
  offerAmount: string;
  contactEmail: string;
  notes: string;
}

export interface Application extends ApplicationFormValues {
  id: string;
}
