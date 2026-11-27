import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { z } from "zod";

const prisma = new PrismaClient();

const bootstrapSchema = z.object({
  SUPER_ADMIN_EMAIL: z.string().email().max(254),
  SUPER_ADMIN_PASSWORD: z.string().min(12).max(128),
});

async function main() {
  const parsed = bootstrapSchema.safeParse({
    SUPER_ADMIN_EMAIL: process.env.SUPER_ADMIN_EMAIL || process.env.SUPERADMIN_EMAIL,
    SUPER_ADMIN_PASSWORD: process.env.SUPER_ADMIN_PASSWORD || process.env.SUPERADMIN_PASSWORD,
  });
  if (!parsed.success) {
    throw new Error("Set valid SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD values before running the seed.");
  }

  const email = parsed.data.SUPER_ADMIN_EMAIL.toLowerCase();
  const passwordHash = await hash(parsed.data.SUPER_ADMIN_PASSWORD, 12);

  await prisma.user.upsert({
    where: { email },
    create: {
      email,
      name: "Platform Super Admin",
      passwordHash,
      role: "SUPER_ADMIN",
      emailVerified: new Date(),
    },
    update: { role: "SUPER_ADMIN", status: "ACTIVE", emailVerified: new Date() },
  });

  console.info(`Super admin account provisioned for ${email}. Existing passwords are not changed.`);
}

main()
  .catch((error: unknown) => {
    console.error("Super admin seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
