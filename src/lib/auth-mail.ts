import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";

const verificationLifetimeMs = 24 * 60 * 60 * 1000;
const resetLifetimeMs = 60 * 60 * 1000;

export class EmailDeliveryError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "EmailDeliveryError";
  }
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function getEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    throw new EmailDeliveryError("Email delivery is not configured. Set RESEND_API_KEY and EMAIL_FROM.");
  }
  if (!process.env.AUTH_URL) {
    throw new EmailDeliveryError("Email links require AUTH_URL to be configured.");
  }

  return { apiKey, from };
}

async function sendEmail(to: string, subject: string, text: string) {
  const config = getEmailConfig();
  const resend = new Resend(config.apiKey);
  try {
    const { error } = await resend.emails.send({ from: config.from, to, subject, text });
    if (error) {
      console.error("Transactional email delivery failed.", { name: error.name, message: error.message });
      throw new EmailDeliveryError("Email delivery failed. Please try again later.");
    }
  } catch (error) {
    if (error instanceof EmailDeliveryError) throw error;
    if (error instanceof Error) {
      console.error("Transactional email request failed.", { name: error.name, message: error.message });
      throw new EmailDeliveryError("Email delivery failed. Please try again later.", { cause: error });
    }
    throw error;
  }
}

async function createToken(identifier: string, lifetimeMs: number) {
  const rawToken = randomBytes(32).toString("base64url");
  await prisma.verificationToken.deleteMany({ where: { identifier } });
  await prisma.verificationToken.create({
    data: {
      identifier,
      token: digest(rawToken),
      expires: new Date(Date.now() + lifetimeMs),
    },
  });
  return rawToken;
}

export async function sendVerificationEmail(email: string) {
  const token = await createToken(email, verificationLifetimeMs);
  const url = new URL("/verify-email", process.env.AUTH_URL);
  url.searchParams.set("email", email);
  url.searchParams.set("token", token);
  await sendEmail(
    email,
    "Verify your CryptoCoinFX account",
    `Verify your email address using this link (valid for 24 hours): ${url.toString()}`,
  );
}

export async function sendPasswordResetEmail(email: string) {
  const identifier = `password-reset:${email}`;
  const token = await createToken(identifier, resetLifetimeMs);
  const url = new URL("/reset-password", process.env.AUTH_URL);
  url.searchParams.set("email", email);
  url.searchParams.set("token", token);
  await sendEmail(
    email,
    "Reset your CryptoCoinFX password",
    `Reset your password using this link (valid for 1 hour): ${url.toString()}`,
  );
}

export async function consumeEmailVerification(email: string, rawToken: string) {
  const hashedToken = digest(rawToken);
  const now = new Date();
  return prisma.$transaction(async (transaction) => {
    const token = await transaction.verificationToken.findUnique({ where: { token: hashedToken } });
    if (!token || token.identifier !== email || token.expires <= now) return false;

    const consumed = await transaction.verificationToken.deleteMany({
      where: { token: hashedToken, identifier: email, expires: { gt: now } },
    });
    if (consumed.count !== 1) return false;

    const user = await transaction.user.update({
      where: { email },
      data: { emailVerified: now },
      select: { id: true },
    });
    await transaction.auditLog.create({
      data: {
        actorId: user.id,
        targetId: user.id,
        action: "EMAIL_VERIFIED",
        details: {},
      },
    });
    return true;
  });
}

export async function consumePasswordReset(email: string, rawToken: string, passwordHash: string) {
  const hashedToken = digest(rawToken);
  const identifier = `password-reset:${email}`;
  const now = new Date();
  return prisma.$transaction(async (transaction) => {
    const token = await transaction.verificationToken.findUnique({ where: { token: hashedToken } });
    if (!token || token.identifier !== identifier || token.expires <= now) return false;

    const consumed = await transaction.verificationToken.deleteMany({
      where: { token: hashedToken, identifier, expires: { gt: now } },
    });
    if (consumed.count !== 1) return false;

    const user = await transaction.user.update({
      where: { email },
      data: { passwordHash, tokenVersion: { increment: 1 } },
      select: { id: true },
    });
    await transaction.auditLog.create({
      data: {
        actorId: user.id,
        targetId: user.id,
        action: "PASSWORD_RESET",
        details: {},
      },
    });
    return true;
  });
}
