// src/lib/email/index.ts
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = "SaasKit <noreply@yourdomain.com>";

export async function sendWelcomeEmail({ to, name }: { to: string; name: string }) {
  await resend.emails.send({
    from: FROM,
    to,
    subject: "Welcome to SaasKit 👋",
    html: `
      <h2>Hey ${name},</h2>
      <p>Welcome! Your account is ready. Head over to your dashboard to get started.</p>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard">Go to dashboard →</a>
    `,
  });
}

export async function sendInviteEmail({
  to,
  orgName,
  inviterName,
  inviteToken,
}: {
  to: string;
  orgName: string;
  inviterName: string;
  inviteToken: string;
}) {
  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${inviteToken}`;

  await resend.emails.send({
    from: FROM,
    to,
    subject: `${inviterName} invited you to join ${orgName}`,
    html: `
      <h2>You've been invited!</h2>
      <p><strong>${inviterName}</strong> has invited you to join <strong>${orgName}</strong> on SaasKit.</p>
      <p>This invite expires in 7 days.</p>
      <a href="${inviteUrl}">Accept invite →</a>
    `,
  });
}

export async function sendPasswordResetEmail({ to, token }: { to: string; token: string }) {
  const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password?token=${token}`;

  await resend.emails.send({
    from: FROM,
    to,
    subject: "Reset your password",
    html: `
      <h2>Reset your password</h2>
      <p>Click the link below to reset your password. This link expires in 1 hour.</p>
      <a href="${resetUrl}">Reset password →</a>
      <p>If you didn't request this, you can safely ignore this email.</p>
    `,
  });
}
