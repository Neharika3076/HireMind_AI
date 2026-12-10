
import nodemailer from "nodemailer";

export const emailConfigured = Boolean(
  process.env.SMTP_HOST &&
  process.env.SMTP_USER &&
  process.env.SMTP_PASS
);

const transporter = emailConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 465),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  : null;

export async function verifyEmailConnection() {
  if (!transporter) {
    throw new Error("SMTP credentials are not configured.");
  }

  await transporter.verify();

  console.log("SMTP connection verified successfully");

  return true;
}

export async function sendEmail({ to, subject, text }) {
  if (!transporter) {
    throw new Error("SMTP credentials are not configured.");
  }

  try {
    const info = await transporter.sendMail({
      from:
        process.env.EMAIL_FROM ||
        process.env.SMTP_USER,
      to: Array.isArray(to) ? to.join(", ") : to,
      subject,
      text,
    });

    console.log("SMTP email sent successfully:", info.messageId);

    return { messageId: info.messageId };

  } catch (error) {
    console.error("SMTP delivery failure:", error);
    throw error;
  }
}
