import type { APIRoute } from "astro";

import { bookingSchema, buildBookingEmail, handleInquiryRequest } from "@/lib/forms.ts";
import { sendInquiryEmail } from "@/lib/mailer.ts";

export const prerender = false;

export const POST: APIRoute = async ({ clientAddress, request }) => {
  const response = await handleInquiryRequest({
    request,
    clientAddress,
    schema: bookingSchema,
    buildEmail: buildBookingEmail,
    sendMail: sendInquiryEmail,
  });
  return response;
};
