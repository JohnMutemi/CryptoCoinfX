"use server";

import { Prisma } from "@prisma/client";
import { headers } from "next/headers";
import { compare, hash } from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth, signIn, signOut } from "@/auth";
import {
  consumeEmailVerification,
  consumePasswordReset,
  EmailDeliveryError,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "@/lib/auth-mail";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/rate-limit";

export type AuthFormState = { error?: string; success?: string };

async function requestIdentity() {
  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedFor || requestHeaders.get("x-real-ip") || "unknown";
}

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(254),
  password: z.string().min(1, "Enter your password").max(128),
});

const registrationSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    email: z.string().trim().email("Enter a valid email address").max(254),
    password: z
      .string()
      .min(12, "Use at least 12 characters")
      .max(128)
      .regex(/[a-z]/, "Include a lowercase letter")
      .regex(/[A-Z]/, "Include an uppercase letter")
      .regex(/[0-9]/, "Include a number")
      .regex(/[^A-Za-z0-9]/, "Include a symbol"),
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export async function loginAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details" };
  const email = parsed.data.email.toLowerCase();

  try {
    await signIn("credentials", {
      email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) return { error: "Email/password is incorrect, the email may be unverified, or the account is unavailable." };
    throw error;
  }

  return {};
}

export async function registerAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registrationSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details" };

  const email = parsed.data.email.toLowerCase();
  const ip = await requestIdentity();
  if (!(await consumeRateLimit("register", ip, 5, 60 * 60 * 1000))) {
    return { error: "Too many registration attempts. Please try again later." };
  }
  const passwordHash = await hash(parsed.data.password, 12);

  try {
    const user = await prisma.user.create({
      data: { name: parsed.data.name, email, passwordHash },
      select: { id: true },
    });
    try {
      await sendVerificationEmail(email);
    } catch (error) {
      if (error instanceof EmailDeliveryError) {
        console.error("New account verification email could not be delivered.", { userId: user.id, error });
        return { error: "Your account was created, but verification email delivery failed. Use resend verification or contact support." };
      }
      throw error;
    }
  } catch (error) {
    if (error instanceof EmailDeliveryError) throw error;
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Could not create that account. If you already registered, please sign in." };
    }
    throw error;
  }

  return { success: "Account created. Check your email for a verification link before signing in." };
}

const emailSchema = z.string().trim().email().max(254);
const tokenSchema = z.string().min(32).max(128);

export async function resendVerificationAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsedEmail = emailSchema.safeParse(formData.get("email"));
  if (!parsedEmail.success) return { error: "Enter a valid email address." };
  const email = parsedEmail.data.toLowerCase();
  const ip = await requestIdentity();
  if (!(await consumeRateLimit("resend-verification", `${ip}:${email}`, 3, 60 * 60 * 1000))) {
    return { error: "Too many requests. Please try again later." };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, emailVerified: true, status: true },
  });
  if (!user || user.emailVerified || user.status !== "ACTIVE") {
    return { success: "If the account needs verification, a new link will be sent." };
  }

  try {
    await sendVerificationEmail(email);
  } catch (error) {
    if (error instanceof EmailDeliveryError) {
      console.error("Verification email resend failed.", { userId: user.id, error });
      return { error: error.message };
    }
    throw error;
  }
  return { success: "If the account needs verification, a new link will be sent." };
}

export async function verifyEmailAction(formData: FormData) {
  const parsedEmail = emailSchema.safeParse(formData.get("email"));
  const parsedToken = tokenSchema.safeParse(formData.get("token"));
  if (!parsedEmail.success || !parsedToken.success) redirect("/verify-email?result=invalid");
  const verified = await consumeEmailVerification(parsedEmail.data.toLowerCase(), parsedToken.data);
  redirect(verified ? "/login?verified=1" : "/verify-email?result=invalid");
}

export async function requestPasswordResetAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { error: "Enter a valid email address." };
  const email = parsed.data.toLowerCase();
  const ip = await requestIdentity();
  if (!(await consumeRateLimit("password-reset", `${ip}:${email}`, 3, 60 * 60 * 1000))) {
    return { error: "Too many requests. Please try again later." };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, status: true },
  });
  if (!user || user.status !== "ACTIVE") {
    return { success: "If an active account uses that email, a reset link will be sent." };
  }

  try {
    await sendPasswordResetEmail(email);
  } catch (error) {
    if (error instanceof EmailDeliveryError) {
      console.error("Password reset email delivery failed.", { userId: user.id, error });
      return { error: error.message };
    }
    throw error;
  }
  return { success: "If an active account uses that email, a reset link will be sent." };
}

const newPasswordSchema = z
  .string()
  .min(12, "Use at least 12 characters")
  .max(128)
  .regex(/[a-z]/, "Include a lowercase letter")
  .regex(/[A-Z]/, "Include an uppercase letter")
  .regex(/[0-9]/, "Include a number")
  .regex(/[^A-Za-z0-9]/, "Include a symbol");

export async function resetPasswordAction(formData: FormData) {
  const parsedEmail = emailSchema.safeParse(formData.get("email"));
  const parsedToken = tokenSchema.safeParse(formData.get("token"));
  const parsedPassword = newPasswordSchema.safeParse(formData.get("password"));
  const parsedConfirmation = z.string().safeParse(formData.get("confirmPassword"));
  if (!parsedEmail.success || !parsedToken.success || !parsedPassword.success || !parsedConfirmation.success) {
    redirect("/reset-password?result=invalid");
  }
  if (parsedPassword.data !== parsedConfirmation.data) redirect("/reset-password?result=mismatch");

  const email = parsedEmail.data.toLowerCase();
  const ip = await requestIdentity();
  if (!(await consumeRateLimit("reset-password-submit", `${ip}:${email}`, 5, 60 * 60 * 1000))) {
    redirect("/reset-password?result=try-again");
  }
  const passwordHash = await hash(parsedPassword.data, 12);
  const reset = await consumePasswordReset(email, parsedToken.data, passwordHash);
  redirect(reset ? "/login?reset=1" : "/reset-password?result=invalid");
}

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
});

export async function updateProfileAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const session = await auth();
  if (!session?.user || session.user.status !== "ACTIVE") return { error: "Sign in to update your profile." };
  const parsed = profileSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { error: "Name must be between 2 and 80 characters." };
  await prisma.$transaction([
    prisma.user.update({ where: { id: session.user.id }, data: { name: parsed.data.name } }),
    prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        targetId: session.user.id,
        action: "PROFILE_UPDATED",
        details: {},
      },
    }),
  ]);
  return { success: "Profile updated." };
}

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: newPasswordSchema,
  confirmPassword: z.string(),
}).refine((value) => value.newPassword === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match.",
});

export async function changePasswordAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const session = await auth();
  if (!session?.user || session.user.status !== "ACTIVE") return { error: "Sign in to update your password." };
  const parsed = passwordChangeSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your password details." };
  const ip = await requestIdentity();
  if (!(await consumeRateLimit("change-password", `${ip}:${session.user.id}`, 5, 60 * 60 * 1000))) {
    return { error: "Too many password change attempts. Try again later." };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { passwordHash: true },
  });
  if (!user?.passwordHash || !(await compare(parsed.data.currentPassword, user.passwordHash))) {
    return { error: "Current password is incorrect." };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: session.user.id },
      data: {
        passwordHash: await hash(parsed.data.newPassword, 12),
        tokenVersion: { increment: 1 },
      },
    }),
    prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        targetId: session.user.id,
        action: "PASSWORD_CHANGED",
        details: {},
      },
    }),
  ]);
  await signOut({ redirectTo: "/login?passwordChanged=1" });
  return {};
}
