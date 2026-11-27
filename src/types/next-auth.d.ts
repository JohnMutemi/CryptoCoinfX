import type { UserRole } from "@prisma/client";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      status: "ACTIVE" | "SUSPENDED";
      tokenVersion: number;
    } & DefaultSession["user"];
  }

  interface User {
    role: UserRole;
    status: "ACTIVE" | "SUSPENDED";
    tokenVersion: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: UserRole;
    tokenVersion?: number;
  }
}
