import { createTransport, type Transporter } from "nodemailer";

import type { MailSendResult, PreparedEmail } from "./forms.ts";

import {
  MAIL_FROM,
  MAIL_TO,
  SMTP_HOST,
  SMTP_PASS,
  SMTP_PORT,
  SMTP_SECURE,
  SMTP_USER,
} from "astro:env/server";

let cachedTransporter: Transporter | null = null;

function getMailConfig() {
  if (!SMTP_HOST || !MAIL_FROM || !MAIL_TO) {
    return null;
  }
  return {
    from: MAIL_FROM,
    host: SMTP_HOST,
    pass: SMTP_PASS,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    to: MAIL_TO,
    user: SMTP_USER,
  };
}

function getTransporter(): { from: string; to: string; transporter: Transporter } | null {
  const config = getMailConfig();
  if (!config) {
    return null;
  }

  cachedTransporter ??= createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.user && config.pass ? { user: config.user, pass: config.pass } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  return { from: config.from, to: config.to, transporter: cachedTransporter };
}

/** Report whether the required SMTP environment variables are set without exposing values. */
export function isSmtpConfigured(): boolean {
  return getMailConfig() !== null;
}

/** Send a prepared contact or booking email through the configured SMTP server. */
export async function sendInquiryEmail(email: PreparedEmail): Promise<MailSendResult> {
  const client = getTransporter();
  if (!client) {
    return { ok: false, code: "NOT_CONFIGURED" };
  }

  try {
    const info = await client.transporter.sendMail({
      from: client.from,
      to: client.to,
      replyTo: email.replyTo,
      subject: email.subject,
      text: email.text,
      html: email.html,
    });
    return { ok: true, messageId: info.messageId };
  } catch (error) {
    // Log only the error name/message, never recipient addresses, message bodies, or SMTP secrets.
    console.error("SMTP delivery failed:", error instanceof Error ? error.message : "unknown");
    return { ok: false, code: "SEND_FAILED" };
  }
}
