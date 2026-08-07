// No email provider is configured for local dev — log the message instead,
// same pattern as sendResetPassword in server/auth/auth.ts. Swap this for a
// real provider (Resend, SES, ...) later without touching any call site.

export async function sendCompanyAdminWelcomeEmail(input: {
  to: string;
  companyName: string;
  verifyUrl: string;
}) {
  console.log(
    [
      `[mail] To: ${input.to}`,
      `[mail] Subject: Welcome to FurnishFix — activate ${input.companyName}`,
      "[mail] Body:",
      `  Hi,`,
      ``,
      `  Your FurnishFix workspace for ${input.companyName} is ready. Verify your`,
      `  account and set a password to start managing your company:`,
      ``,
      `  ${input.verifyUrl}`,
      ``,
      `  This link expires in 7 days.`,
      ``,
      `  — The FurnishFix Team`,
    ].join("\n"),
  );
}
