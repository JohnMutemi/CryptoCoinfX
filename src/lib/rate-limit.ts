import "server-only";

import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

export async function consumeRateLimit(
  scope: string,
  identity: string,
  limit: number,
  windowMs: number,
) {
  const now = new Date();
  const cutoff = new Date(now.getTime() - windowMs);
  const key = `${scope}:${createHash("sha256").update(identity).digest("hex")}`;
  const result = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "AuthRateLimit" ("key", "count", "windowStartedAt")
    VALUES (${key}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "AuthRateLimit"."windowStartedAt" <= ${cutoff} THEN 1
        ELSE "AuthRateLimit"."count" + 1
      END,
      "windowStartedAt" = CASE
        WHEN "AuthRateLimit"."windowStartedAt" <= ${cutoff} THEN ${now}
        ELSE "AuthRateLimit"."windowStartedAt"
      END
    RETURNING "count"
  `;
  return (result[0]?.count ?? limit + 1) <= limit;
}
