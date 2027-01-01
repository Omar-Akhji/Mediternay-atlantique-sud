import { z } from "astro/zod";

import { BUSINESS_INFO, SITE_NAME } from "@/consts.ts";
import { formatInquiryBrief, parseIsoDate } from "@/utils/inquiry.ts";

const ISO_DATE_STRING = z
  .string()
  .trim()
  .refine((value) => parseIsoDate(value) !== null, { error: "Expected a valid YYYY-MM-DD date." });

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => value ?? "");

const honeypotField = z.string().trim().max(200).optional();

export const contactSchema = z.object({
  email: z.email().max(254),
  fullName: z.string().trim().min(1).max(160),
  message: z.string().trim().min(1).max(5000),
  phone: optionalTrimmed(40),
  topic: z.string().trim().min(1).max(160),
  website: honeypotField,
});

export const bookingSchema = z
  .object({
    date: ISO_DATE_STRING,
    destination: z.string().trim().min(1).max(200),
    email: z.email().max(254),
    endDate: z
      .string()
      .trim()
      .optional()
      .transform((value) => value ?? "")
      .refine((value) => value === "" || parseIsoDate(value) !== null, {
        error: "Expected a valid YYYY-MM-DD end date.",
      }),
    fullName: z.string().trim().min(1).max(160),
    message: optionalTrimmed(5000),
    numberOfPeople: z.coerce.number().int().min(1).max(14),
    phone: optionalTrimmed(40),
    website: honeypotField,
  })
  .refine((data) => !data.endDate || data.endDate >= data.date, {
    error: "End date must not be before start date.",
    path: ["endDate"],
  });

export const customTripSchema = z.object({
  arrivalCity: z.string().trim().min(1).max(120),
  dates: optionalTrimmed(120),
  days: z.coerce.number().int().min(3).max(16),
  email: z.email().max(254),
  estimate: optionalTrimmed(160),
  fullName: z.string().trim().min(1).max(160),
  message: optionalTrimmed(5000),
  phone: optionalTrimmed(40),
  priorities: z.array(z.string().trim().min(1).max(80)).min(1).max(12),
  regions: z.array(z.string().trim().min(1).max(80)).min(1).max(12),
  stayTier: z.string().trim().min(1).max(80),
  travelers: z.coerce.number().int().min(1).max(14),
  website: honeypotField,
});

export type ContactPayload = z.infer<typeof contactSchema>;
export type BookingPayload = z.infer<typeof bookingSchema>;
export type CustomTripPayload = z.infer<typeof customTripSchema>;

export interface PreparedEmail {
  html: string;
  replyTo: string;
  subject: string;
  text: string;
}

const HTML_ESCAPE_MAP = new Map<string, string>([
  ["&", "&amp;"],
  ["<", "&lt;"],
  [">", "&gt;"],
  ['"', "&quot;"],
  ["'", "&#39;"],
]);

/** Escape untrusted text before interpolating it into an HTML email body. */
export function escapeHtml(value: string): string {
  return value.replaceAll(/[&<>"']/gu, (char) => HTML_ESCAPE_MAP.get(char) ?? char);
}

/** Strip CR/LF characters to prevent SMTP header injection in subjects and display names. */
export function stripHeaderNewlines(value: string): string {
  return value.replaceAll(/[\r\n]+/gu, " ").trim();
}

interface EmailHighlight {
  label: string;
  value: string;
}

interface BrandedEmailOptions {
  badge: string;
  entries: readonly (readonly [label: string, value: string])[];
  highlights?: readonly EmailHighlight[];
  notes?: string;
  preheader: string;
  replyEmail: string;
  replyName: string;
  subject: string;
  tagGroups?: readonly { items: readonly string[]; label: string }[];
  title: string;
}

function buildEmailRow(label: string, value: string, isLast: boolean): string {
  const border = isLast ? "0" : "1px solid #e6e0d6";
  const escapedLabel = escapeHtml(label);
  const escapedValue = escapeHtml(value);
  let cellHtml = escapedValue;

  if (label === "Email") {
    const safeEmail = escapeHtml(stripHeaderNewlines(value));
    cellHtml = `<a href="mailto:${safeEmail}" style="color:#8c5e1f;text-decoration:none;font-weight:600;">${escapedValue}</a>`;
  } else if (label === "Phone") {
    const cleanPhone = value.replaceAll(/[^\d+]/gu, "");
    if (cleanPhone.length > 0) {
      cellHtml = `<a href="tel:${escapeHtml(cleanPhone)}" style="color:#1c1917;text-decoration:none;">${escapedValue}</a>`;
    }
  }

  return [
    `<tr>`,
    `<th align="left" style="width:140px;padding:12px 16px 12px 0;vertical-align:top;border-bottom:${border};font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#6f655a;">${escapedLabel}</th>`,
    `<td style="padding:12px 0;vertical-align:top;border-bottom:${border};font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px;line-height:1.5;color:#1c1917;white-space:pre-wrap;word-break:break-word;">${cellHtml}</td>`,
    `</tr>`,
  ].join("");
}

function buildHighlightsHtml(highlights: readonly EmailHighlight[]): string {
  if (highlights.length === 0) {
    return "";
  }
  const cells = highlights
    .map(
      (item, index) =>
        `<td style="padding:14px 16px;vertical-align:top;border-left:${index === 0 ? "0" : "1px solid #352f29"};">` +
        `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:10px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:#b8afa3;margin:0 0 4px;">${escapeHtml(item.label)}</div>` +
        `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;font-weight:600;color:#ffffff;line-height:1.3;">${escapeHtml(item.value)}</div>` +
        `</td>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background-color:#231f1b;border-top:1px solid #352f29;"><tr>${cells}</tr></table>`;
}

function buildTagGroupHtml(label: string, items: readonly string[]): string {
  const nonEmpty = items.map((item) => item.trim()).filter((item) => item.length > 0);
  if (nonEmpty.length === 0) {
    return "";
  }
  const pills = nonEmpty
    .map(
      (item) =>
        `<span style="display:inline-block;margin:0 6px 6px 0;padding:5px 10px;background-color:#f4efe6;border:1px solid #dfd6c7;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:12px;font-weight:600;color:#2c2620;">${escapeHtml(item)}</span>`,
    )
    .join("");
  return [
    `<div style="padding:16px 0 6px;border-bottom:1px solid #e6e0d6;">`,
    `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#6f655a;margin:0 0 10px;">${escapeHtml(label)}</div>`,
    `<div>${pills}</div>`,
    `</div>`,
  ].join("");
}

function buildBrandedHtmlEmail(options: BrandedEmailOptions): string {
  const visibleEntries = options.entries.filter(([, value]) => value.trim().length > 0);
  const rowsHtml = visibleEntries
    .map(([label, value], index) =>
      buildEmailRow(label, value, index === visibleEntries.length - 1),
    )
    .join("");

  const highlightsHtml = options.highlights ? buildHighlightsHtml(options.highlights) : "";
  const tagGroupsHtml = (options.tagGroups ?? [])
    .map((group) => buildTagGroupHtml(group.label, group.items))
    .join("");

  const notesHtml =
    options.notes && options.notes.trim().length > 0
      ? [
          `<div style="margin:20px 0 0;padding:14px 16px;background-color:#f7f4ef;border-left:3px solid #d4a657;">`,
          `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#6f655a;margin:0 0 6px;">Traveler Notes</div>`,
          `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px;line-height:1.6;color:#1c1917;white-space:pre-wrap;word-break:break-word;">${escapeHtml(options.notes.trim())}</div>`,
          `</div>`,
        ].join("")
      : "";

  const replyHref = `mailto:${stripHeaderNewlines(options.replyEmail)}?subject=${encodeURIComponent(`Re: ${options.subject}`)}`;
  const replyLabel = `Reply to ${options.replyName.trim() || "traveler"}`;

  return [
    `<!doctype html>`,
    `<html lang="en">`,
    `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(options.subject)}</title></head>`,
    `<body style="margin:0;padding:0;background-color:#f2ede5;color:#1c1917;">`,
    `<span style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(options.preheader)}</span>`,
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background-color:#f2ede5;padding:24px 12px;">`,
    `<tr><td align="center" style="padding:24px 12px;">`,
    `<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;border-collapse:collapse;background-color:#ffffff;border:1px solid #dfd6c7;">`,
    `<tr><td style="height:4px;background-color:#d4a657;font-size:0;line-height:0;">&nbsp;</td></tr>`,
    `<tr><td style="padding:28px 32px 24px;background-color:#171412;">`,
    `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#d4a657;margin:0 0 10px;">${escapeHtml(SITE_NAME)} &middot; ${escapeHtml(options.badge)}</div>`,
    `<h1 style="margin:0;font-family:Georgia,Times New Roman,serif;font-size:24px;font-weight:400;line-height:1.25;color:#ffffff;">${escapeHtml(options.title)}</h1>`,
    `</td></tr>`,
    highlightsHtml ? `<tr><td style="padding:0;">${highlightsHtml}</td></tr>` : "",
    `<tr><td style="padding:24px 32px 8px;">`,
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">${rowsHtml}</table>`,
    tagGroupsHtml,
    notesHtml,
    `<div style="padding:24px 0 20px;">`,
    `<a href="${escapeHtml(replyHref)}" style="display:inline-block;padding:12px 22px;background-color:#171412;border:1px solid #171412;color:#ffffff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:13px;font-weight:600;letter-spacing:0.04em;text-decoration:none;">${escapeHtml(replyLabel)} &rarr;</a>`,
    `</div>`,
    `</td></tr>`,
    `<tr><td style="padding:18px 32px;background-color:#faf7f2;border-top:1px solid #e6e0d6;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:12px;line-height:1.5;color:#6f655a;">`,
    `<div style="font-weight:600;color:#2c2620;">${escapeHtml(BUSINESS_INFO.legalName)}</div>`,
    `<div>${escapeHtml(`${BUSINESS_INFO.streetAddress}, ${BUSINESS_INFO.postalCode} ${BUSINESS_INFO.city}, ${BUSINESS_INFO.countryName}`)}</div>`,
    `<div style="margin-top:4px;">Hit reply in your email client to respond directly to ${escapeHtml(options.replyEmail)}.</div>`,
    `</td></tr>`,
    `</table>`,
    `</td></tr>`,
    `</table>`,
    `</body>`,
    `</html>`,
  ].join("");
}

/** Format a validated contact inquiry into plain-text and HTML email payloads. */
export function buildContactEmail(data: ContactPayload): PreparedEmail {
  const subject = stripHeaderNewlines(`Contact Inquiry: ${data.topic}`);
  const entries = [
    ["Name", data.fullName],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Topic", data.topic],
    ["Message", data.message],
  ] as const;

  return {
    subject,
    replyTo: stripHeaderNewlines(data.email),
    text: formatInquiryBrief(subject, entries),
    html: buildBrandedHtmlEmail({
      badge: "Contact Inquiry",
      entries: entries.slice(0, 4),
      notes: data.message,
      preheader: `New message from ${data.fullName} about ${data.topic}.`,
      replyEmail: data.email,
      replyName: data.fullName,
      subject,
      title: data.topic,
    }),
  };
}

/** Format a validated booking inquiry into plain-text and HTML email payloads. */
export function buildBookingEmail(data: BookingPayload): PreparedEmail {
  const subject = stripHeaderNewlines(`Booking Inquiry: ${data.destination}`);
  const dateRange = data.endDate ? `${data.date} to ${data.endDate}` : data.date;
  const entries = [
    ["Destination", data.destination],
    ["Name", data.fullName],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Travelers", String(data.numberOfPeople)],
    ["Preferred Dates", dateRange],
    ["Notes", data.message],
  ] as const;

  return {
    subject,
    replyTo: stripHeaderNewlines(data.email),
    text: formatInquiryBrief(subject, entries),
    html: buildBrandedHtmlEmail({
      badge: "Booking Inquiry",
      entries: [
        ["Name", data.fullName],
        ["Email", data.email],
        ["Phone", data.phone],
        ["Preferred Dates", dateRange],
      ],
      highlights: [
        { label: "Destination", value: data.destination },
        { label: "Travelers", value: String(data.numberOfPeople) },
      ],
      notes: data.message,
      preheader: `${data.fullName} requested ${data.destination} for ${data.numberOfPeople} traveler(s).`,
      replyEmail: data.email,
      replyName: data.fullName,
      subject,
      title: data.destination,
    }),
  };
}

/** Format a validated custom-trip wizard brief into plain-text and HTML email payloads. */
export function buildCustomTripEmail(data: CustomTripPayload): PreparedEmail {
  const subject = stripHeaderNewlines(
    `Custom Morocco Route (${data.days} days, ${data.travelers} travelers)`,
  );
  const entries = [
    ["Name", data.fullName],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Gateway", data.arrivalCity],
    ["Days", String(data.days)],
    ["Travelers", String(data.travelers)],
    ["Dates", data.dates],
    ["Regions", data.regions.join(", ")],
    ["Stay Tier", data.stayTier],
    ["Priorities", data.priorities.join(", ")],
    ["Indicative Estimate", data.estimate],
    ["Notes", data.message],
  ] as const;

  const highlights: EmailHighlight[] = [
    { label: "Duration", value: `${data.days} days` },
    { label: "Travelers", value: String(data.travelers) },
    { label: "Gateway", value: data.arrivalCity },
  ];

  const detailEntries = [
    ["Name", data.fullName],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Dates", data.dates],
    ["Stay Tier", data.stayTier],
    ["Indicative Estimate", data.estimate],
  ] as const;

  return {
    subject,
    replyTo: stripHeaderNewlines(data.email),
    text: formatInquiryBrief(subject, entries),
    html: buildBrandedHtmlEmail({
      badge: "Private Route Estimate",
      entries: detailEntries,
      highlights,
      notes: data.message,
      preheader: `${data.fullName} · ${data.days} days · ${data.travelers} travelers${data.estimate ? ` · ${data.estimate}` : ""}`,
      replyEmail: data.email,
      replyName: data.fullName,
      subject,
      tagGroups: [
        { label: "Selected Regions", items: data.regions },
        { label: "Trip Priorities", items: data.priorities },
      ],
      title: `${data.days}-day private Morocco route for ${data.fullName}`,
    }),
  };
}

/** Parse a POST body sent as JSON or form-encoded data for Zod validation. */
export async function parseRequestBody(request: Request): Promise<unknown> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  try {
    if (contentType.includes("application/json")) {
      const parsed: unknown = await request.json();
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
    }
    const formData = await request.formData();
    const record: Record<string, string> = {};
    for (const [key, value] of formData) {
      record[key] = typeof value === "string" ? value : "";
    }
    return record;
  } catch {
    return null;
  }
}

const MS_PER_SECOND = 1000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * MS_PER_SECOND;

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

/** Create a bounded in-memory per-IP rate limiter (shortcut: single-instance only, move to Redis/KV for multi-instance deploys). */
export function createRateLimiter(options: { maxRequests: number; windowMs: number }): {
  check: (key: string, now?: number) => RateLimitResult;
} {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return {
    check(key: string, now = Date.now()): RateLimitResult {
      if (buckets.size > 500) {
        for (const [bucketKey, bucket] of buckets) {
          if (bucket.resetAt <= now) {
            buckets.delete(bucketKey);
          }
        }
      }

      const existing = buckets.get(key);
      if (!existing || existing.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + options.windowMs });
        return { allowed: true, retryAfterSeconds: 0 };
      }

      if (existing.count >= options.maxRequests) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / MS_PER_SECOND)),
        };
      }

      existing.count += 1;
      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}

export type MailSendResult =
  { messageId: string; ok: true } | { code: "NOT_CONFIGURED" | "SEND_FAILED"; ok: false };

const formRateLimiter = createRateLimiter({ maxRequests: 5, windowMs: RATE_LIMIT_WINDOW_MS });

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>,
) {
  const headers = new Headers(extraHeaders);
  headers.set("Cache-Control", "no-store");
  return Response.json(body, { status, headers });
}

function getClientKey(request: Request, clientAddress: string | undefined): string {
  // Prefer adapter-provided clientAddress over spoofable leftmost X-Forwarded-For.
  if (clientAddress) {
    return clientAddress;
  }
  const forwarded = request.headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim();
  return forwarded && forwarded.length > 0 ? forwarded : "unknown";
}

export async function handleInquiryRequest<T extends { website?: string | undefined }>(options: {
  buildEmail: (data: T) => PreparedEmail;
  clientAddress: string | undefined;
  request: Request;
  schema: z.ZodType<T>;
  sendMail: (email: PreparedEmail) => Promise<MailSendResult>;
}): Promise<Response> {
  const limit = formRateLimiter.check(getClientKey(options.request, options.clientAddress));
  if (!limit.allowed) {
    return jsonResponse(
      { ok: false, error: "Too many submissions. Please wait before trying again." },
      429,
      { "Retry-After": String(limit.retryAfterSeconds) },
    );
  }

  const rawBody = await parseRequestBody(options.request);
  if (!rawBody) {
    return jsonResponse({ ok: false, error: "Invalid request payload." }, 400);
  }

  const parsed = options.schema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonResponse(
      {
        ok: false,
        error: "Please check the form fields and try again.",
        fields: z.flattenError(parsed.error).fieldErrors,
      },
      400,
    );
  }

  // Silently accept honeypot triggers without sending mail or alerting bots.
  if (parsed.data.website && parsed.data.website.length > 0) {
    return jsonResponse({ ok: true }, 200);
  }

  const result = await options.sendMail(options.buildEmail(parsed.data));
  if (!result.ok) {
    if (result.code === "NOT_CONFIGURED") {
      return jsonResponse(
        { ok: false, error: "Email delivery is not configured on the server yet." },
        503,
      );
    }
    return jsonResponse({ ok: false, error: "Could not send your message right now." }, 502);
  }

  return jsonResponse({ ok: true, id: result.messageId }, 200);
}
