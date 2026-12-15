import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Account } from "@/models/Account";
import { Analysis } from "@/models/Analysis";
import { AutomationTradeEvent } from "@/models/AutomationTradeEvent";
import { EAcknowledgement } from "@/models/EAcknowledgement";
import { LoginAttempt } from "@/models/LoginAttempt";
import { PasswordResetToken } from "@/models/PasswordResetToken";
import { PaymentMethod } from "@/models/PaymentMethod";
import { VerificationToken } from "@/models/VerificationToken";
import { Watchlist } from "@/models/Watchlist";
import { AuditLog, recordSecurityEvent } from "@/models/AuditLog";
import { adminEmail, isAdmin } from "@/lib/admin/auth";
import { rejectCrossOrigin, requestMeta } from "@/lib/auth/request";
import { rateLimitAsync, rateLimitResponse } from "@/lib/rate-limit";

export const runtime = "nodejs";

const patchSchema = z
  .object({
    plan: z.enum(["analyze", "broker"]).nullable().optional(),
    planStatus: z
      .enum(["active", "trialing", "past_due", "canceled"])
      .nullable()
      .optional(),
    marketingOptOut: z.boolean().optional(),
  })
  .refine(
    (value) =>
      value.plan !== undefined ||
      value.planStatus !== undefined ||
      value.marketingOptOut !== undefined,
    { message: "No changes provided" }
  );

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const crossOrigin = rejectCrossOrigin(req);
  if (crossOrigin) return crossOrigin;

  const limited = rateLimitResponse(
    await rateLimitAsync(req, {
      key: "admin:users:update",
      limit: 60,
      windowMs: 15 * 60 * 1000,
    })
  );
  if (limited) return limited;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid request" },
      { status: 400 }
    );
  }

  try {
    await dbConnect();

    const user = await User.findById(id).select("email plan planStatus").lean();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const data = parsed.data;
    const updates: Record<string, unknown> = {};

    if (data.plan !== undefined) {
      if (data.plan === null) {
        updates.plan = null;
        updates.planStatus = null;
      } else {
        updates.plan = data.plan;
        if (data.planStatus !== undefined) {
          updates.planStatus = data.planStatus;
        } else if (!user.planStatus) {
          updates.planStatus = "active";
        }
      }
    } else if (data.planStatus !== undefined) {
      updates.planStatus = data.planStatus;
    }

    if (data.marketingOptOut !== undefined) {
      updates.marketingOptOut = data.marketingOptOut;
    }

    await User.updateOne({ _id: user._id }, { $set: updates });

    const { ip, userAgent } = requestMeta(req);
    try {
      await recordSecurityEvent({
        type: "admin.user.update",
        userId: String(user._id),
        ip,
        userAgent,
        details: {
          admin: adminEmail(),
          email: user.email,
          changes: updates,
        },
        severity: "medium",
      });
    } catch {
      /* non-critical */
    }

    return NextResponse.json({
      ok: true,
      user: {
        plan: "plan" in updates ? updates.plan : (user.plan ?? null),
        planStatus:
          "planStatus" in updates
            ? updates.planStatus
            : (user.planStatus ?? null),
        marketingOptOut: data.marketingOptOut,
      },
    });
  } catch (error) {
    console.error("Admin user update error:", error);
    return NextResponse.json(
      { error: "Could not update this user." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const crossOrigin = rejectCrossOrigin(req);
  if (crossOrigin) return crossOrigin;

  const limited = rateLimitResponse(
    await rateLimitAsync(req, {
      key: "admin:users:delete",
      limit: 10,
      windowMs: 15 * 60 * 1000,
    })
  );
  if (limited) return limited;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  try {
    await dbConnect();

    const user = await User.findById(id).select("email name").lean();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.email.toLowerCase() === adminEmail()) {
      return NextResponse.json(
        { error: "You can't delete the account tied to your admin login." },
        { status: 400 }
      );
    }

    await Promise.all([
      Account.deleteMany({ userId: user._id }),
      Analysis.deleteMany({ userId: user._id }),
      AutomationTradeEvent.deleteMany({ userId: user._id }),
      EAcknowledgement.deleteMany({ userId: user._id }),
      PasswordResetToken.deleteMany({ userId: user._id }),
      PaymentMethod.deleteMany({ userId: user._id }),
      Watchlist.deleteMany({ userId: user._id }),
      AuditLog.deleteMany({ userId: user._id }),
      LoginAttempt.deleteMany({ identifier: user.email }),
      VerificationToken.deleteMany({ identifier: user.email }),
    ]);

    await User.deleteOne({ _id: user._id });

    const { ip, userAgent } = requestMeta(req);
    try {
      await recordSecurityEvent({
        type: "admin.user.delete",
        ip,
        userAgent,
        details: {
          admin: adminEmail(),
          email: user.email,
          name: user.name,
        },
        severity: "high",
      });
    } catch {
      /* non-critical */
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin user delete error:", error);
    return NextResponse.json(
      { error: "Could not delete this user." },
      { status: 500 }
    );
  }
}
