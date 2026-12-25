import type { APIRoute } from "astro";

import { buildCustomTripEmail, customTripSchema, handleInquiryRequest } from "@/lib/forms.ts";
import { sendInquiryEmail } from "@/lib/mailer.ts";

export const prerender = false;

export const POST: APIRoute = async ({ clientAddress, request }) => {
  const response = await handleInquiryRequest({
    request,
    clientAddress,
    schema: customTripSchema,
    buildEmail: buildCustomTripEmail,
    sendMail: sendInquiryEmail,
  });
  return response;
};
