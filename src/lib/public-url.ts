function toOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    if (url.hostname === "legnoova.com") {
      url.hostname = "www.legnoova.com";
    }
    return url.origin;
  } catch {
    return null;
  }
}

function isLocalOrigin(origin: string): boolean {
  try {
    const hostname = new URL(origin).hostname;
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1" ||
      hostname.endsWith(".local")
    );
  } catch {
    return true;
  }
}

function resolveAppUrl(): string {
  const candidates = [
    toOrigin(process.env.NEXT_PUBLIC_SITE_URL),
    toOrigin(process.env.NEXT_PUBLIC_APP_URL),
    toOrigin(process.env.NEXTAUTH_URL),
  ].filter((value): value is string => Boolean(value));

  const isProduction = process.env.NODE_ENV === "production";
  for (const candidate of candidates) {
    if (isProduction && isLocalOrigin(candidate)) continue;
    return candidate;
  }

  return "https://www.legnoova.com";
}

export const APP_URL = resolveAppUrl();

export const SUPPORT_EMAIL =
  process.env.SUPPORT_EMAIL ||
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL ||
  "support@legnoova.com";

export const SUPPORT_FROM_NAME =
  process.env.SUPPORT_FROM_NAME || "Legnoova Support";
