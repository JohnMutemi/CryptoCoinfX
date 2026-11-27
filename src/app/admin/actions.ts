"use server";

import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";

const accountChangeSchema = z.object({
  userId: z.string().cuid(),
  status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
  verify: z.enum(["true", "false"]).optional(),
});

export async function updateUserAccount(formData: FormData) {
  const actor = await requireSuperAdmin();
  const parsed = accountChangeSchema.safeParse({
    userId: formData.get("userId"),
    status: formData.get("status") || undefined,
    verify: formData.get("verify") || undefined,
  });
  if (!parsed.success || (!parsed.data.status && parsed.data.verify === undefined)) {
    throw new Error("Invalid account update request.");
  }

  if (actor.id === parsed.data.userId && parsed.data.status === "SUSPENDED") {
    throw new Error("You cannot suspend your own super-admin account.");
  }

  const target = await prisma.user.findUnique({
    where: { id: parsed.data.userId },
    select: { id: true, email: true, role: true, status: true, emailVerified: true },
  });
  if (!target) throw new Error("User account not found.");
  if (target.role === "SUPER_ADMIN" && parsed.data.status === "SUSPENDED") {
    throw new Error("Super-admin accounts cannot be suspended from user management.");
  }

  const data: Prisma.UserUpdateInput = {};
  const auditActions: string[] = [];
  if (parsed.data.status) {
    data.status = parsed.data.status;
    auditActions.push(`status:${target.status}->${parsed.data.status}`);
    data.tokenVersion = { increment: 1 };
  }
  if (parsed.data.verify !== undefined) {
    data.emailVerified = parsed.data.verify === "true" ? target.emailVerified ?? new Date() : null;
    auditActions.push(`emailVerified:${Boolean(target.emailVerified)}->${parsed.data.verify}`);
    if (parsed.data.verify === "false") data.tokenVersion = { increment: 1 };
  }

  await prisma.$transaction(async (transaction) => {
    await transaction.user.update({ where: { id: target.id }, data });
    if (parsed.data.verify !== undefined) {
      await transaction.verificationToken.deleteMany({ where: { identifier: target.email } });
    }
    await transaction.auditLog.create({
      data: {
        actorId: actor.id,
        targetId: target.id,
        action: "USER_ACCOUNT_UPDATED",
        details: { changes: auditActions },
      },
    });
  });
  revalidatePath("/admin");
}
