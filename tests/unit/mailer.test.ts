import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sampleEmail = {
  html: "<p>Hello</p>",
  replyTo: "guest@example.com",
  subject: "Private tour inquiry",
  text: "Hello",
};

describe("mailer", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.doUnmock("astro:env/server");
    vi.doUnmock("nodemailer");
  });

  it("reports unconfigured when required SMTP env vars are missing", async () => {
    vi.doMock("astro:env/server", () => ({
      MAIL_FROM: "",
      MAIL_TO: "",
      SMTP_HOST: "",
      SMTP_PASS: "",
      SMTP_PORT: 587,
      SMTP_SECURE: false,
      SMTP_USER: "",
    }));
    vi.doMock("nodemailer", () => ({ createTransport: vi.fn() }));

    const { isSmtpConfigured, sendInquiryEmail } = await import("@/lib/mailer.ts");
    expect(isSmtpConfigured()).toBe(false);
    await expect(sendInquiryEmail(sampleEmail)).resolves.toEqual({
      ok: false,
      code: "NOT_CONFIGURED",
    });
  });

  it("sends an email and returns the message id when configured", async () => {
    const sendMail = vi.fn().mockResolvedValue({ messageId: "msg-123" });
    const createTransport = vi.fn().mockReturnValue({ sendMail });

    vi.doMock("astro:env/server", () => ({
      MAIL_FROM: "sender@example.com",
      MAIL_TO: "team@example.com",
      SMTP_HOST: "smtp.example.com",
      SMTP_PASS: "secret",
      SMTP_PORT: 465,
      SMTP_SECURE: true,
      SMTP_USER: "smtp-user",
    }));
    vi.doMock("nodemailer", () => ({ createTransport }));

    const { isSmtpConfigured, sendInquiryEmail } = await import("@/lib/mailer.ts");
    expect(isSmtpConfigured()).toBe(true);

    const result = await sendInquiryEmail(sampleEmail);
    expect(result).toEqual({ ok: true, messageId: "msg-123" });
    expect(createTransport).toHaveBeenCalledTimes(1);
    expect(sendMail).toHaveBeenCalledWith({
      from: "sender@example.com",
      to: "team@example.com",
      replyTo: sampleEmail.replyTo,
      subject: sampleEmail.subject,
      text: sampleEmail.text,
      html: sampleEmail.html,
    });
  });

  it("returns SEND_FAILED without throwing when transport fails", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {
      // Suppress expected error log during failure test.
    });
    const sendMail = vi.fn().mockRejectedValue(new Error("connection refused"));
    const createTransport = vi.fn().mockReturnValue({ sendMail });

    vi.doMock("astro:env/server", () => ({
      MAIL_FROM: "sender@example.com",
      MAIL_TO: "team@example.com",
      SMTP_HOST: "smtp.example.com",
      SMTP_PASS: "",
      SMTP_PORT: 587,
      SMTP_SECURE: false,
      SMTP_USER: "",
    }));
    vi.doMock("nodemailer", () => ({ createTransport }));

    const { sendInquiryEmail } = await import("@/lib/mailer.ts");
    const result = await sendInquiryEmail(sampleEmail);
    expect(result).toEqual({ ok: false, code: "SEND_FAILED" });
    expect(consoleError).toHaveBeenCalledWith("SMTP delivery failed:", "connection refused");
  });
});
