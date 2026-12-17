import { NextResponse } from "next/server";
import { validateRegistration } from "@/lib/auth";
import { sendWelcomeEmail } from "@/lib/email";
import {
  getEmailDomain,
  verifyEmailDomainMx,
} from "@/lib/emailValidation";
import { hashPassword } from "@/lib/password";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = validateRegistration({
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phone: body.phone,
      password: body.password,
      company: body.company,
      consent: Boolean(body.consent),
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }

    if (result.honeypot) {
      return NextResponse.json({ ok: true });
    }

    const { firstName, lastName, email, phone, password } = result.data;

    const mx = await verifyEmailDomainMx(getEmailDomain(email));
    if (!mx.ok) {
      return NextResponse.json(
        { ok: false, error: mx.error || "Invalid email domain." },
        { status: 400 }
      );
    }
    const supabase = createServiceClient();

    const { data: existing } = await supabase
      .from("registrations")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        {
          ok: false,
          error: "This email is already registered. Please log in.",
          alreadyRegistered: true,
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const { data, error } = await supabase
      .from("registrations")
      .insert({
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        password_hash: passwordHash,
      })
      .select("id, first_name, email")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          {
            ok: false,
            error: "This email is already registered. Please log in.",
            alreadyRegistered: true,
          },
          { status: 409 }
        );
      }
      console.error("register insert:", error);
      return NextResponse.json(
        { ok: false, error: "Server error. Please try again." },
        { status: 500 }
      );
    }

    // Welcome email is best-effort — registration still succeeds if SMTP fails.
    await sendWelcomeEmail({
      firstName: data.first_name,
      email: data.email,
    });

    // Do not set session cookie here — user must log in after register.
    return NextResponse.json({
      ok: true,
      firstName: data.first_name,
      email: data.email,
      needsLogin: true,
    });
  } catch (err) {
    console.error("register:", err);
    const message =
      err instanceof Error && err.message.includes("Missing")
        ? err.message
        : "Server error. Please try again.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
