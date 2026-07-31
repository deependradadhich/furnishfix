import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/server/db/client";

// Signup deliberately does NOT auto-create an Organization anymore — orgs are
// created exclusively by the platform layer (Super Admin), and membership is
// granted only via accepting an invitation (company, project/portal, or
// platform-issued Company Admin invite). This used to be a databaseHooks
// user.create.after side effect, which had no way to distinguish "signing up
// organically" from "signing up to accept an invite" and gave every invited
// user an unwanted second, auto-created personal org.
export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }) => {
      // No email provider is configured for local dev — log the reset link instead.
      console.log(`[auth] Password reset link for ${user.email}: ${url}`);
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // refresh every day
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
