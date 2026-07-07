export const LEAD_STATUSES = [
  "NEW",
  "CONTACT_PENDING",
  "CONTACTED",
  "WEBINAR_REGISTERED",
  "REMINDER_SENT",
  "ATTENDED",
  "NO_SHOW",
  "SALES_CALL_SCHEDULED",
  "L1_PURCHASED",
  "L2_PURCHASED",
  "HIGH_TICKET",
  "LOST",
] as const;

export type LeadStatusValue = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_META: Record<LeadStatusValue, { label: string; variant: "default" | "secondary" | "success" | "warning" | "destructive" | "outline" }> = {
  NEW: { label: "New", variant: "secondary" },
  CONTACT_PENDING: { label: "Contact Pending", variant: "outline" },
  CONTACTED: { label: "Contacted", variant: "default" },
  WEBINAR_REGISTERED: { label: "Webinar Registered", variant: "default" },
  REMINDER_SENT: { label: "Reminder Sent", variant: "outline" },
  ATTENDED: { label: "Attended", variant: "success" },
  NO_SHOW: { label: "No Show", variant: "warning" },
  SALES_CALL_SCHEDULED: { label: "Sales Call Scheduled", variant: "default" },
  L1_PURCHASED: { label: "L1 Purchased", variant: "success" },
  L2_PURCHASED: { label: "L2 Purchased", variant: "success" },
  HIGH_TICKET: { label: "High Ticket", variant: "success" },
  LOST: { label: "Lost", variant: "destructive" },
};

export const CALL_OUTCOMES = [
  "INTERESTED",
  "WILL_ATTEND",
  "BUSY",
  "FOLLOW_UP",
  "WRONG_NUMBER",
  "NO_ANSWER",
  "JOINED_WEBINAR",
  "PURCHASED",
] as const;

export const CALL_OUTCOME_LABELS: Record<(typeof CALL_OUTCOMES)[number], string> = {
  INTERESTED: "Interested",
  WILL_ATTEND: "Will Attend",
  BUSY: "Busy",
  FOLLOW_UP: "Follow Up",
  WRONG_NUMBER: "Wrong Number",
  NO_ANSWER: "No Answer",
  JOINED_WEBINAR: "Joined Webinar",
  PURCHASED: "Purchased",
};
