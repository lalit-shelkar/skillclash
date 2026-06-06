"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdminEmail } from "@/lib/auth";
import {
  normalizeEmail,
  getEmailSignupHint,
  mapAuthError,
} from "@/lib/email-validation";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function signUp(formData: FormData) {
  const email = normalizeEmail(String(formData.get("email")));
  const password = String(formData.get("password"));
  const ffUid = String(formData.get("ff_uid")).trim();
  const ffName = String(formData.get("ff_name")).trim();
  const ageConfirmed = formData.get("age_confirmed") === "on";

  if (!email || !password || password.length < 6) {
    return { error: "Email and password (min 6 chars) required." };
  }
  if (!ffUid || !ffName) {
    return { error: "Free Fire UID and in-game name are required." };
  }
  if (!ageConfirmed) {
    return { error: "You must confirm you are 18 or older." };
  }

  const emailHint = getEmailSignupHint(email);
  if (emailHint) return { error: emailHint };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  if (!url || url.includes("your-project.supabase.co")) {
    return {
      error:
        "Supabase is not configured. Add real keys to .env.local and restart npm run dev.",
    };
  }

  const admin = createAdminClient();
  const updates: Record<string, unknown> = {
    ff_uid: ffUid,
    ff_name: ffName,
    age_confirmed_at: new Date().toISOString(),
  };
  if (isAdminEmail(email)) {
    updates.role = "admin";
  }

  const devAutoConfirm =
    process.env.NODE_ENV === "development" &&
    process.env.SUPABASE_DEV_AUTO_CONFIRM === "true";

  let userId: string | undefined;

  if (devAutoConfirm) {
    const { data: created, error: createError } =
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (createError) {
      if (createError.message.toLowerCase().includes("already")) {
        return { error: "This email is already registered. Try logging in." };
      }
      return { error: mapAuthError(createError.message) };
    }
    userId = created.user?.id;
  } else {
    const supabase = await createClient();
    let data;
    let error;
    try {
      ({ data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/dashboard`,
        },
      }));
    } catch {
      return {
        error:
          "Cannot reach Supabase. Check NEXT_PUBLIC_SUPABASE_URL in .env.local and restart the dev server.",
      };
    }

    if (error) return { error: mapAuthError(error.message) };
    if (!data.user) return { error: "Sign up failed." };
    userId = data.user.id;
  }

  if (!userId) return { error: "Sign up failed." };

  await admin.from("profiles").update(updates).eq("id", userId);

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (signInError) {
    return {
      error:
        "Account created but login failed. Try logging in from the login page.",
    };
  }

  redirect("/dashboard");
}

export async function signIn(formData: FormData) {
  const email = normalizeEmail(String(formData.get("email")));
  const password = String(formData.get("password"));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  if (!url || url.includes("your-project.supabase.co")) {
    return {
      error:
        "Supabase is not configured. Add real keys to .env.local and restart npm run dev.",
    };
  }

  const supabase = await createClient();
  let error;
  try {
    ({ error } = await supabase.auth.signInWithPassword({ email, password }));
  } catch {
    return {
      error:
        "Cannot reach Supabase. Check NEXT_PUBLIC_SUPABASE_URL in .env.local and restart the dev server.",
    };
  }

  if (error) return { error: mapAuthError(error.message) };

  if (isAdminEmail(email)) {
    const admin = createAdminClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await admin.from("profiles").update({ role: "admin" }).eq("id", user.id);
    }
  }

  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const ffUid = String(formData.get("ff_uid")).trim();
  const ffName = String(formData.get("ff_name")).trim();
  if (!ffUid || !ffName) return { error: "UID and name required." };

  const { error } = await supabase
    .from("profiles")
    .update({ ff_uid: ffUid, ff_name: ffName })
    .eq("id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/profile");
  return { success: true };
}
