import { ApplicationStatus } from "@/types/application";

export interface StatusStyleTokens {
  background: string;
  text: string;
  border: string;
  accent: string;
}

export const STATUS_THEME: Record<ApplicationStatus, StatusStyleTokens> = {
  Applied: {
    background: "#DBEAFE",
    text: "#1D4ED8",
    border: "#93C5FD",
    accent: "#2563EB",
  },
  Interview: {
    background: "#FEF3C7",
    text: "#B45309",
    border: "#FCD34D",
    accent: "#D97706",
  },
  Offer: {
    background: "#DCFCE7",
    text: "#15803D",
    border: "#86EFAC",
    accent: "#16A34A",
  },
  Rejected: {
    background: "#FEE2E2",
    text: "#B91C1C",
    border: "#FCA5A5",
    accent: "#DC2626",
  },
};
