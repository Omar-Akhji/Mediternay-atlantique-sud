import type { APIRoute } from "astro";

import { isSmtpConfigured } from "@/lib/mailer.ts";

export const prerender = false;

export const GET: APIRoute = () =>
  Response.json(
    { ok: true, smtpConfigured: isSmtpConfigured() },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
