import { Resend } from "resend";
import { RESEND_API_KEY, APP_URL } from "./env";

const resend = new Resend(RESEND_API_KEY);

export async function sendBookingConfirmation(email: string, name: string, vehicle: string, start: Date, end: Date, total: number) {
  if (!RESEND_API_KEY || RESEND_API_KEY === "re_...") return;
  await resend.emails.send({
    from: "Lorry Booking <noreply@lorrybooking.com>",
    to: email,
    subject: "Booking Confirmed",
    html: `
      <h1>Booking Confirmed, ${name}!</h1>
      <p>You have booked <strong>${vehicle}</strong>.</p>
      <p>From: ${start.toLocaleString()}</p>
      <p>To: ${end.toLocaleString()}</p>
      <p>Total: £${total.toFixed(2)}</p>
      <a href="${APP_URL}/dashboard">View Your Bookings</a>
    `,
  });
}
