import { dbConnect } from "@/lib/mongodb";
import { User } from "@/models/User";
import type { EmailAudience } from "./audience-options";
import { parseEmailList } from "./audience-options";

export const MAX_RECIPIENTS = 500;

export interface MarketingRecipient {
  id: string;
  name: string;
  email: string;
  marketingOptOut: boolean;
}

export type AudienceCounts = Record<
  Exclude<EmailAudience, "specific">,
  number
>;

const NOT_OPTED_OUT = { marketingOptOut: { $ne: true } };

export function buildAudienceFilter(
  audience: EmailAudience,
  emails?: string
): Record<string, unknown> {
  switch (audience) {
    case "free":
      return { ...NOT_OPTED_OUT, plan: null };
    case "subscribers":
      return {
        ...NOT_OPTED_OUT,
        plan: { $in: ["analyze", "broker"] },
        planStatus: { $in: ["active", "trialing"] },
      };
    case "canceled":
      return {
        ...NOT_OPTED_OUT,
        planStatus: { $in: ["canceled", "past_due"] },
      };
    case "specific":
      return {
        ...NOT_OPTED_OUT,
        email: { $in: parseEmailList(emails) },
      };
    case "all":
    default:
      return { ...NOT_OPTED_OUT };
  }
}

export async function getAudienceCounts(): Promise<AudienceCounts> {
  await dbConnect();

  const [all, free, subscribers, canceled] = await Promise.all([
    User.countDocuments(NOT_OPTED_OUT),
    User.countDocuments(buildAudienceFilter("free")),
    User.countDocuments(buildAudienceFilter("subscribers")),
    User.countDocuments(buildAudienceFilter("canceled")),
  ]);

  return { all, free, subscribers, canceled };
}

export async function findAudienceUsers(
  audience: EmailAudience,
  emails?: string
): Promise<{ users: MarketingRecipient[]; total: number }> {
  await dbConnect();

  const filter = buildAudienceFilter(audience, emails);
  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .select("name email marketingOptOut")
    .sort({ createdAt: 1 })
    .limit(MAX_RECIPIENTS)
    .lean();

  return {
    total,
    users: users.map((user) => ({
      id: String(user._id),
      name: String(user.name ?? ""),
      email: String(user.email),
      marketingOptOut: Boolean(user.marketingOptOut),
    })),
  };
}
