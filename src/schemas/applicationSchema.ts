import { z } from "zod";
import { APPLICATION_STATUSES } from "@/types/application";

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

const wholeNumberString = z
  .string()
  .trim()
  .regex(/^\d*$/, "Numbers only, no $ or commas");

export const applicationSchema = z
  .object({
    company: z.string().trim().min(1, "Enter the company name"),
    jobTitle: z.string().trim().min(1, "Enter the job title"),
    location: z.string().trim().min(1, 'Enter a city or "Remote"'),
    dateApplied: z
      .string()
      .trim()
      .min(1, "Enter the date applied")
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format YYYY-MM-DD")
      .refine(
        isValidDateString,
        "Enter a real calendar date in YYYY-MM-DD format"
      ),
    status: z.enum(APPLICATION_STATUSES, {
      message: "Select an application status",
    }),
    salaryMin: wholeNumberString,
    salaryMax: wholeNumberString,
    interviewDate: z
      .string()
      .trim()
      .refine(
        (val) => val === "" || /^\d{4}-\d{2}-\d{2}$/.test(val),
        "Use the format YYYY-MM-DD"
      )
      .refine(
        (val) => val === "" || isValidDateString(val),
        "Enter a real calendar date in YYYY-MM-DD format"
      ),
    offerAmount: wholeNumberString,
    contactEmail: z
      .string()
      .trim()
      .refine(
        (val) => val === "" || z.email().safeParse(val).success,
        "Enter a valid email, or leave it empty"
      ),
    notes: z.string().max(500, "Notes must be 500 characters or fewer"),
  })
  // Rule 1: Date applied cannot be in the future
  .refine(
    (data) =>
      !isValidDateString(data.dateApplied) ||
      data.dateApplied <= getTodayDateString(),
    {
      message: "Date applied cannot be in the future",
      path: ["dateApplied"],
    }
  )
  // Rule 2: If both salaries are entered, maximum must be at least minimum
  .refine(
    (data) => {
      if (data.salaryMin === "" || data.salaryMax === "") {
        return true;
      }
      if (!/^\d+$/.test(data.salaryMin) || !/^\d+$/.test(data.salaryMax)) {
        return true;
      }
      return Number(data.salaryMax) >= Number(data.salaryMin);
    },
    {
      message: "Maximum salary must be at least the minimum salary",
      path: ["salaryMax"],
    }
  )
  // Rule 3: When status is Interview, interview date is required
  .refine(
    (data) => data.status !== "Interview" || data.interviewDate !== "",
    {
      message: "Enter the interview date",
      path: ["interviewDate"],
    }
  )
  // Rule 4: When an interview date is entered, it must be on or after date applied
  .refine(
    (data) => {
      if (data.interviewDate === "") {
        return true;
      }
      if (
        !isValidDateString(data.interviewDate) ||
        !isValidDateString(data.dateApplied)
      ) {
        return true;
      }
      return data.interviewDate >= data.dateApplied;
    },
    {
      message: "Interview date must be on or after the date applied",
      path: ["interviewDate"],
    }
  )
  // Rule 5: When status is Offer, offer amount is required and must be a whole number
  .refine(
    (data) =>
      data.status !== "Offer" ||
      (data.offerAmount !== "" && /^\d+$/.test(data.offerAmount)),
    {
      message: "Enter the offer amount as a whole number",
      path: ["offerAmount"],
    }
  )
  // Rule 6: When status is not Offer, offer amount must be left empty
  .refine(
    (data) => data.status === "Offer" || data.offerAmount === "",
    {
      message: "Leave offer amount empty unless status is Offer",
      path: ["offerAmount"],
    }
  );

export type ApplicationSchemaValues = z.infer<typeof applicationSchema>;
