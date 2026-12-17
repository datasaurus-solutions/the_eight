import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_MAX_AGE,
  REGISTRATION_COOKIE,
  REGISTRATION_COOKIE_MAX_AGE,
} from "./config";
import { emailValidationMessage, isValidEmail } from "./emailValidation";

export type RegistrationSession = {
  id: string;
  email: string;
  firstName: string;
};

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    return null;
  }
  return new TextEncoder().encode(secret);
}

export async function createAdminToken(email: string) {
  const secret = getSecret();
  if (!secret) {
    throw new Error(
      "ADMIN_SESSION_SECRET must be set in .env.local (min 16 characters)."
    );
  }
  return new SignJWT({ role: "admin", email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_COOKIE_MAX_AGE}s`)
    .sign(secret);
}

export async function verifyAdminToken(token: string) {
  try {
    const secret = getSecret();
    if (!secret) return null;
    const { payload } = await jwtVerify(token, secret);
    if (payload.role !== "admin") return null;
    return { email: String(payload.email || "") };
  } catch {
    return null;
  }
}

export async function isAdminAuthenticated() {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  return Boolean(await verifyAdminToken(token));
}

export async function setAdminCookie(token: string) {
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_COOKIE_MAX_AGE,
  });
}

export async function clearAdminCookie() {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE);
}

export async function clearRegistrationCookie() {
  const jar = await cookies();
  jar.delete(REGISTRATION_COOKIE);
}

export async function getRegistrationState(): Promise<{
  session: RegistrationSession | null;
  /** Cookie exists but DB row was deleted / invalid — client should clear cookie via API */
  staleCookie: boolean;
}> {
  const jar = await cookies();
  const raw = jar.get(REGISTRATION_COOKIE)?.value;
  if (!raw) {
    return { session: null, staleCookie: false };
  }

  let data: RegistrationSession;
  try {
    data = JSON.parse(decodeURIComponent(raw)) as RegistrationSession;
    if (!data?.id || !data?.email) {
      return { session: null, staleCookie: true };
    }
  } catch {
    return { session: null, staleCookie: true };
  }

  // Cookie alone is not enough — must still exist in DB (admin may have deleted them).
  // Do NOT clear cookies here: Next.js only allows cookie writes in Route Handlers / Server Actions.
  try {
    const { createServiceClient } = await import("./supabase/server");
    const supabase = createServiceClient();
    const { data: row, error } = await supabase
      .from("registrations")
      .select("id, first_name, email")
      .eq("id", data.id)
      .maybeSingle();

    if (error) {
      console.error("getRegistrationSession verify:", error.message);
      return { session: null, staleCookie: true };
    }

    if (!row) {
      return { session: null, staleCookie: true };
    }

    return {
      session: {
        id: row.id,
        email: row.email,
        firstName: row.first_name,
      },
      staleCookie: false,
    };
  } catch (err) {
    console.error("getRegistrationSession verify:", err);
    return { session: null, staleCookie: true };
  }
}

export async function getRegistrationSession(): Promise<RegistrationSession | null> {
  const { session } = await getRegistrationState();
  return session;
}

export async function setRegistrationCookie(session: RegistrationSession) {
  const jar = await cookies();
  jar.set(REGISTRATION_COOKIE, encodeURIComponent(JSON.stringify(session)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: REGISTRATION_COOKIE_MAX_AGE,
  });
}

export function validateRegistration(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password?: string;
  company?: string;
  consent?: boolean;
}) {
  if (input.company) {
    return { ok: true as const, honeypot: true as const };
  }

  const firstName = String(input.firstName || "").trim().replace(/\s+/g, " ");
  const lastName = String(input.lastName || "").trim().replace(/\s+/g, " ");
  const email = String(input.email || "").trim().toLowerCase();
  const phone = String(input.phone || "").trim();
  const password = String(input.password || "");

  if (firstName.length < 2) {
    return { ok: false as const, error: "Please enter your first name." };
  }
  if (lastName.length < 2) {
    return { ok: false as const, error: "Please enter your last name." };
  }
  if (!isValidEmail(email)) {
    return { ok: false as const, error: emailValidationMessage(email) };
  }
  if (!/^\+?[0-9]{7,15}$/.test(phone)) {
    return {
      ok: false as const,
      error: "Numbers only, 7 to 15 digits (you can start with +).",
    };
  }
  if (password.length < 8) {
    return {
      ok: false as const,
      error: "Password must be at least 8 characters.",
    };
  }
  if (password.length > 128) {
    return { ok: false as const, error: "Password is too long." };
  }
  if (!input.consent) {
    return {
      ok: false as const,
      error: "Please tick the consent box to continue.",
    };
  }

  return {
    ok: true as const,
    honeypot: false as const,
    data: { firstName, lastName, email, phone, password },
  };
}

export function validateLogin(input: { email?: string; password?: string }) {
  const email = String(input.email || "").trim().toLowerCase();
  const password = String(input.password || "");

  if (!isValidEmail(email)) {
    return { ok: false as const, error: emailValidationMessage(email) };
  }
  if (!password) {
    return { ok: false as const, error: "Please enter your password." };
  }

  return { ok: true as const, data: { email, password } };
}
