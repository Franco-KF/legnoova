export type EmailAudience =
  | "all"
  | "free"
  | "subscribers"
  | "canceled"
  | "specific";

export interface AudienceOption {
  id: EmailAudience;
  label: string;
  description: string;
}

export const EMAIL_AUDIENCES: AudienceOption[] = [
  {
    id: "all",
    label: "All users",
    description: "Everyone with an account who hasn't unsubscribed from updates.",
  },
  {
    id: "free",
    label: "Free users",
    description: "Signed up but never subscribed to a paid plan.",
  },
  {
    id: "subscribers",
    label: "Active subscribers",
    description: "Currently on Forex Essentials or MT5 Automation.",
  },
  {
    id: "canceled",
    label: "Canceled / past due",
    description: "Former subscribers and billing issues.",
  },
  {
    id: "specific",
    label: "Specific users",
    description: "Paste individual email addresses, separated by commas or new lines.",
  },
];

export function isEmailAudience(value: string): value is EmailAudience {
  return EMAIL_AUDIENCES.some((audience) => audience.id === value);
}

export function parseEmailList(value: string | undefined): string[] {
  const seen = new Set<string>();
  for (const part of (value || "").split(/[\s,;]+/)) {
    const email = part.trim().toLowerCase();
    if (!email) continue;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) continue;
    seen.add(email);
  }
  return Array.from(seen);
}
