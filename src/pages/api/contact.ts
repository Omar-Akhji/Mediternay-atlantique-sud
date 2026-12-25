import type { APIRoute } from "astro";

import { buildContactEmail, contactSchema, handleInquiryRequest } from "@/lib/forms.ts";
import { sendInquiryEmail } from "@/lib/mailer.ts";

export const prerender = false;

export const POST: APIRoute = async ({ clientAddress, request }) => {
  const response = await handleInquiryRequest({
    request,
    clientAddress,
    schema: contactSchema,
    buildEmail: buildContactEmail,
    sendMail: sendInquiryEmail,
  });
  return response;
};
