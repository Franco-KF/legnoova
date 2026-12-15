import { signJwt, verifyJwt, type JwtEnvelope } from "@/lib/auth/jwt";
import { APP_URL } from "@/lib/email";

const UNSUBSCRIBE_TTL_SECONDS = 365 * 24 * 60 * 60;

interface UnsubscribeClaims extends JwtEnvelope {
  sub: string;
  typ: "unsub";
}

export function createUnsubscribeUrl(userId: string): string {
  const token = signJwt({ sub: userId, typ: "unsub" }, UNSUBSCRIBE_TTL_SECONDS);
  return `${APP_URL}/api/unsubscribe?token=${encodeURIComponent(token)}`;
}

export function verifyUnsubscribeToken(token: string | null | undefined): string | null {
  const claims = verifyJwt<UnsubscribeClaims>(token);
  if (!claims || claims.typ !== "unsub" || !claims.sub) return null;
  return claims.sub;
}
