import mongoose from "mongoose";
import { dbConnect } from "@/lib/mongodb";
import { User } from "@/models/User";
import { PaymentMethod } from "@/models/PaymentMethod";
import { PLANS } from "@/config/plans";
import { decryptPaymentField } from "@/lib/card-crypto";

export type AdminPayment = {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  name: string | null;
  isDefault: boolean;
  createdAt: string;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  plan: string | null;
  planStatus: string | null;
  createdAt: string;
  payments: AdminPayment[];
};

export type AdminUserSummary = {
  id: string;
  name: string;
  email: string;
  plan: string | null;
  planStatus: string | null;
  marketingOptOut: boolean;
  trialEndsAt: string | null;
  planCurrentPeriodEnd: string | null;
  createdAt: string;
};

export type AdminUserDetail = AdminUserSummary & {
  signalEmailAlerts: boolean;
  paddleCustomerId: string | null;
  paddleSubscriptionId: string | null;
  mt5LastHeartbeatAt: string | null;
  brokerAutomationEnabled: boolean;
  brokerAutomationMode: string | null;
  brokerRiskPercent: number | null;
  payments: AdminPayment[];
};

export type AdminPaymentRow = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userExists: boolean;
  plan: string | null;
  planStatus: string | null;
  brand: string;
  last4: string;
  isDefault: boolean;
  createdAt: string;
};

export type AdminBillingSummary = {
  mrr: number;
  activeSubscribers: number;
  trialingUsers: number;
  pastDueUsers: number;
  canceledUsers: number;
  savedMethods: number;
};

export type AdminPaymentFilters = {
  q?: string;
  plan?: string;
  status?: string;
  page?: number;
};

export type AdminPaymentList = {
  payments: AdminPaymentRow[];
  total: number;
  page: number;
  pages: number;
  pageSize: number;
};

export type AdminUserFilters = {
  q?: string;
  plan?: string;
  status?: string;
  page?: number;
};

export type AdminUserList = {
  users: AdminUserSummary[];
  total: number;
  page: number;
  pages: number;
  pageSize: number;
};

export type AdminPlanMix = {
  id: "free" | "analyze" | "broker";
  label: string;
  total: number;
  active: number;
  trialing: number;
  mrr: number;
};

export type AdminOverview = {
  totalUsers: number;
  newUsers7d: number;
  newUsers30d: number;
  activeSubscribers: number;
  trialingUsers: number;
  pastDueUsers: number;
  canceledUsers: number;
  mrr: number;
  marketingOptOuts: number;
  trialsEndingSoon: number;
  planMix: AdminPlanMix[];
  signups: { date: string; label: string; count: number }[];
  recentUsers: AdminUserSummary[];
};

const PAYMENT_SELECT =
  "+expMonthEncrypted +expYearEncrypted +nameEncrypted +expMonth +expYear +name";

function toIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" || typeof value === "number") {
    return new Date(value).toISOString();
  }
  return "";
}

function toNullableIso(value: unknown): string | null {
  const iso = toIso(value);
  return iso || null;
}

function decryptValue(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const payload = value as { ciphertext?: string; iv?: string; tag?: string };
  if (!payload.ciphertext || !payload.iv || !payload.tag) return null;
  return decryptPaymentField({
    ciphertext: payload.ciphertext,
    iv: payload.iv,
    tag: payload.tag,
  });
}

function toAdminPayment(m: Record<string, unknown>): AdminPayment {
  const decryptedMonth = decryptValue(m.expMonthEncrypted);
  const decryptedYear = decryptValue(m.expYearEncrypted);
  const decryptedName = decryptValue(m.nameEncrypted);

  return {
    id: String(m._id),
    brand: String(m.brand ?? "unknown"),
    last4: String(m.last4 ?? ""),
    expMonth: Number(decryptedMonth ?? m.expMonth ?? 0),
    expYear: Number(decryptedYear ?? m.expYear ?? 0),
    name: decryptedName ?? (m.name as string | undefined) ?? null,
    isDefault: Boolean(m.isDefault),
    createdAt: toIso(m.createdAt),
  };
}

async function getPaymentsByUser(
  userIds: Array<string | mongoose.Types.ObjectId>
): Promise<Map<string, AdminPayment[]>> {
  if (userIds.length === 0) return new Map();

  const methods = await PaymentMethod.find({ userId: { $in: userIds } })
    .select(PAYMENT_SELECT)
    .sort({ isDefault: -1, createdAt: -1 })
    .lean();

  const byUser = new Map<string, AdminPayment[]>();
  for (const method of methods as Array<Record<string, unknown>>) {
    const key = String(method.userId);
    const list = byUser.get(key) ?? [];
    list.push(toAdminPayment(method));
    byUser.set(key, list);
  }
  return byUser;
}

type SummarySource = {
  _id: unknown;
  name?: string | null;
  email?: string | null;
  plan?: string | null;
  planStatus?: string | null;
  marketingOptOut?: boolean;
  trialEndsAt?: Date | string | null;
  planCurrentPeriodEnd?: Date | string | null;
  createdAt?: Date | string | null;
};

function toSummary(u: SummarySource): AdminUserSummary {
  return {
    id: String(u._id),
    name: String(u.name ?? ""),
    email: String(u.email ?? ""),
    plan: (u.plan as string | null) ?? null,
    planStatus: (u.planStatus as string | null) ?? null,
    marketingOptOut: Boolean(u.marketingOptOut),
    trialEndsAt: toNullableIso(u.trialEndsAt),
    planCurrentPeriodEnd: toNullableIso(u.planCurrentPeriodEnd),
    createdAt: toIso(u.createdAt),
  };
}

/**
 * Returns every user with their saved payment methods. Card numbers are
 * decrypted here — this function must only ever be reached by authenticated
 * admin code.
 */
export async function getUsersWithPayments(): Promise<AdminUser[]> {
  await dbConnect();

  const users = await User.find({}).sort({ createdAt: -1 }).lean();
  const byUser = await getPaymentsByUser(users.map((u) => u._id));

  return users.map((u) => ({
    ...toSummary(u),
    payments: byUser.get(String(u._id)) ?? [],
  }));
}

export async function getAdminOverview(): Promise<AdminOverview> {
  await dbConnect();

  const now = new Date();
  const start7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const start30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const trialCutoff = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const signupStart = new Date(now);
  signupStart.setUTCHours(0, 0, 0, 0);
  signupStart.setUTCDate(signupStart.getUTCDate() - 13);

  const [
    totalUsers,
    newUsers7d,
    newUsers30d,
    marketingOptOuts,
    trialsEndingSoon,
    planRows,
    signupRows,
    recentUsers,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ createdAt: { $gte: start7d } }),
    User.countDocuments({ createdAt: { $gte: start30d } }),
    User.countDocuments({ marketingOptOut: true }),
    User.countDocuments({
      planStatus: "trialing",
      trialEndsAt: { $gte: now, $lte: trialCutoff },
    }),
    User.aggregate([
      {
        $group: {
          _id: { plan: "$plan", status: "$planStatus" },
          count: { $sum: 1 },
        },
      },
    ]),
    User.aggregate([
      { $match: { createdAt: { $gte: signupStart } } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "UTC",
            },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    User.find({})
      .sort({ createdAt: -1 })
      .limit(6)
      .select(
        "name email plan planStatus marketingOptOut trialEndsAt planCurrentPeriodEnd createdAt"
      )
      .lean(),
  ]);

  const mix: Record<"free" | "analyze" | "broker", AdminPlanMix> = {
    free: { id: "free", label: "Free", total: 0, active: 0, trialing: 0, mrr: 0 },
    analyze: {
      id: "analyze",
      label: PLANS.find((p) => p.id === "analyze")?.name ?? "Analyze",
      total: 0,
      active: 0,
      trialing: 0,
      mrr: 0,
    },
    broker: {
      id: "broker",
      label: PLANS.find((p) => p.id === "broker")?.name ?? "Broker",
      total: 0,
      active: 0,
      trialing: 0,
      mrr: 0,
    },
  };

  let activeSubscribers = 0;
  let trialingUsers = 0;
  let pastDueUsers = 0;
  let canceledUsers = 0;

  for (const row of planRows as Array<{
    _id: { plan?: string | null; status?: string | null };
    count: number;
  }>) {
    const planId =
      row._id.plan === "analyze" || row._id.plan === "broker"
        ? row._id.plan
        : "free";
    const status = row._id.status ?? null;
    const count = row.count;

    mix[planId].total += count;
    if (planId !== "free") {
      const plan = PLANS.find((p) => p.id === planId);
      if (status === "active") {
        mix[planId].active += count;
        mix[planId].mrr += (plan?.price ?? 0) * count;
        activeSubscribers += count;
      }
      if (status === "trialing") {
        mix[planId].trialing += count;
        trialingUsers += count;
      }
      if (status === "past_due") pastDueUsers += count;
      if (status === "canceled") canceledUsers += count;
    }
  }

  const byDate = new Map(
    (signupRows as Array<{ _id: string; count: number }>).map((row) => [
      row._id,
      row.count,
    ])
  );
  const signups = Array.from({ length: 14 }, (_, index) => {
    const day = new Date(signupStart);
    day.setUTCDate(signupStart.getUTCDate() + index);
    const key = day.toISOString().slice(0, 10);
    return {
      date: key,
      label: `${day.getUTCDate()}/${day.getUTCMonth() + 1}`,
      count: byDate.get(key) ?? 0,
    };
  });

  const mrr = mix.analyze.mrr + mix.broker.mrr;

  return {
    totalUsers,
    newUsers7d,
    newUsers30d,
    activeSubscribers,
    trialingUsers,
    pastDueUsers,
    canceledUsers,
    mrr,
    marketingOptOuts,
    trialsEndingSoon,
    planMix: [mix.free, mix.analyze, mix.broker],
    signups,
    recentUsers: recentUsers.map((user) =>
      toSummary(user)
    ),
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getAdminUsers(
  filters: AdminUserFilters = {}
): Promise<AdminUserList> {
  await dbConnect();

  const pageSize = 25;
  const conditions: Record<string, unknown>[] = [];

  const q = filters.q?.trim().slice(0, 120);
  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    conditions.push({ $or: [{ name: regex }, { email: regex }] });
  }

  if (filters.plan === "free") {
    conditions.push({ $or: [{ plan: null }, { plan: { $exists: false } }] });
  } else if (filters.plan === "analyze" || filters.plan === "broker") {
    conditions.push({ plan: filters.plan });
  }

  if (filters.status === "none") {
    conditions.push({
      $or: [{ planStatus: null }, { planStatus: { $exists: false } }],
    });
  } else if (
    filters.status === "active" ||
    filters.status === "trialing" ||
    filters.status === "past_due" ||
    filters.status === "canceled"
  ) {
    conditions.push({ planStatus: filters.status });
  }

  const query = conditions.length ? { $and: conditions } : {};

  const total = await User.countDocuments(query);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, filters.page ?? 1), pages);

  const users = await User.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .select(
      "name email plan planStatus marketingOptOut trialEndsAt planCurrentPeriodEnd createdAt"
    )
    .lean();

  return {
    users: users.map((user) => toSummary(user)),
    total,
    page,
    pages,
    pageSize,
  };
}

export async function getAdminUser(
  id: string
): Promise<AdminUserDetail | null> {
  if (!mongoose.isValidObjectId(id)) return null;

  await dbConnect();

  const user = await User.findById(id)
    .select(
      "name email plan planStatus marketingOptOut signalEmailAlerts trialEndsAt planCurrentPeriodEnd paddleCustomerId paddleSubscriptionId mt5LastHeartbeatAt brokerAutomationEnabled brokerAutomationMode brokerRiskPercent createdAt"
    )
    .lean();

  if (!user) return null;

  const payments = await getPaymentsByUser([user._id]);
  const summary = toSummary(user);

  return {
    ...summary,
    signalEmailAlerts: user.signalEmailAlerts !== false,
    paddleCustomerId: user.paddleCustomerId ?? null,
    paddleSubscriptionId: user.paddleSubscriptionId ?? null,
    mt5LastHeartbeatAt: toNullableIso(user.mt5LastHeartbeatAt),
    brokerAutomationEnabled: Boolean(user.brokerAutomationEnabled),
    brokerAutomationMode: user.brokerAutomationMode ?? null,
    brokerRiskPercent: user.brokerRiskPercent ?? null,
    payments: payments.get(String(user._id)) ?? [],
  };
}

export async function getAdminBillingSummary(): Promise<AdminBillingSummary> {
  await dbConnect();

  const [savedMethods, rows] = await Promise.all([
    PaymentMethod.countDocuments({}),
    User.aggregate([
      { $match: { plan: { $in: ["analyze", "broker"] } } },
      {
        $group: {
          _id: { plan: "$plan", status: "$planStatus" },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  let mrr = 0;
  let activeSubscribers = 0;
  let trialingUsers = 0;
  let pastDueUsers = 0;
  let canceledUsers = 0;

  for (const row of rows as Array<{
    _id: { plan?: string | null; status?: string | null };
    count: number;
  }>) {
    const plan = PLANS.find((entry) => entry.id === row._id.plan);
    if (row._id.status === "active") {
      activeSubscribers += row.count;
      mrr += (plan?.price ?? 0) * row.count;
    }
    if (row._id.status === "trialing") trialingUsers += row.count;
    if (row._id.status === "past_due") pastDueUsers += row.count;
    if (row._id.status === "canceled") canceledUsers += row.count;
  }

  return {
    mrr,
    activeSubscribers,
    trialingUsers,
    pastDueUsers,
    canceledUsers,
    savedMethods,
  };
}

export async function getAdminPayments(
  filters: AdminPaymentFilters = {}
): Promise<AdminPaymentList> {
  await dbConnect();

  const pageSize = 20;
  const conditions: Record<string, unknown>[] = [];

  const q = filters.q?.trim().slice(0, 120);
  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    conditions.push({ $or: [{ name: regex }, { email: regex }] });
  }

  if (filters.plan === "free") {
    conditions.push({ $or: [{ plan: null }, { plan: { $exists: false } }] });
  } else if (filters.plan === "analyze" || filters.plan === "broker") {
    conditions.push({ plan: filters.plan });
  }

  if (filters.status === "none") {
    conditions.push({
      $or: [{ planStatus: null }, { planStatus: { $exists: false } }],
    });
  } else if (
    filters.status === "active" ||
    filters.status === "trialing" ||
    filters.status === "past_due" ||
    filters.status === "canceled"
  ) {
    conditions.push({ planStatus: filters.status });
  }

  let methodQuery: Record<string, unknown> = {};
  if (conditions.length > 0) {
    const matchedUsers = await User.find({ $and: conditions })
      .select("_id")
      .lean();
    if (matchedUsers.length === 0) {
      return { payments: [], total: 0, page: 1, pages: 1, pageSize };
    }
    methodQuery = {
      userId: { $in: matchedUsers.map((user) => user._id) },
    };
  }

  const total = await PaymentMethod.countDocuments(methodQuery);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, filters.page ?? 1), pages);

  const methods = await PaymentMethod.find(methodQuery)
    .sort({ isDefault: -1, createdAt: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .select("userId brand last4 isDefault createdAt")
    .lean();

  const users = await User.find({
    _id: { $in: methods.map((method) => method.userId) },
  })
    .select("name email plan planStatus")
    .lean();
  const byId = new Map(users.map((user) => [String(user._id), user]));

  return {
    payments: methods.map((method) => {
      const user = byId.get(String(method.userId));
      return {
        id: String(method._id),
        userId: String(method.userId),
        userName: user?.name ?? "Deleted user",
        userEmail: user?.email ?? "—",
        userExists: Boolean(user),
        plan: user?.plan ?? null,
        planStatus: user?.planStatus ?? null,
        brand: String(method.brand ?? "unknown"),
        last4: String(method.last4 ?? ""),
        isDefault: Boolean(method.isDefault),
        createdAt: toIso(method.createdAt),
      };
    }),
    total,
    page,
    pages,
    pageSize,
  };
}
