import { Resend } from "resend";
import { MAIL_CONFIG } from "../configs/mail.config.ts";
import { logger } from "./logger.ts";

const resend = new Resend(MAIL_CONFIG.apiKey || "re_dummy_fallback_key");

type SendEmailOptions = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

async function sendEmail({ to, subject, html, text }: SendEmailOptions) {
  if (!MAIL_CONFIG.apiKey) {
    logger.warn(`[RESEND NOT CONFIGURED] Email to: ${to} | Subject: ${subject}`);
    logger.debug(`[EMAIL CONTENT]\n${text || html}`);
    return null;
  }

  try {
    const { data, error } = await resend.emails.send({
      from: MAIL_CONFIG.from,
      to,
      subject,
      html,
      text,
    });

    if (error) {
      if ((error as any).statusCode === 403) {
        logger.warn(
          `[Resend Sandbox Limitation] Resend in test mode only allows sending to your registered account email (triprasetya_andika@yahoo.com). To send to any recipient, verify your domain at https://resend.com/domains and update EMAIL_FROM in .env.`,
        );
      }
      logger.error(`Resend error sending email to ${to}:`, error);
      throw error;
    }

    logger.info(`Email sent to ${to} via Resend: ${data?.id}`);
    return data;
  } catch (error) {
    logger.error(`Failed to send email to ${to}:`, error);
    throw error;
  }
}

export async function sendVerificationEmail(email: string, otp: string) {
  logger.info(`[EMAIL VERIFICATION OTP] Dispatching verification email to: ${email}`);

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #1e293b; margin-top: 0;">Welcome to EventMgmt!</h2>
      <p style="color: #475569; font-size: 15px; line-height: 1.5;">Thank you for registering. Use the 6-digit verification code below to activate your account:</p>
      <div style="margin: 28px 0; text-align: center;">
        <span style="display: inline-block; font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #2563eb; background: #eff6ff; padding: 14px 28px; border-radius: 8px; border: 1px dashed #bfdbfe;">
          ${otp}
        </span>
      </div>
      <p style="color: #64748b; font-size: 14px; margin-bottom: 4px;">This verification code <strong>expires in 10 minutes</strong>.</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="color: #94a3b8; font-size: 12px; margin: 0;">If you did not register for an EventMgmt account, you can safely ignore this email.</p>
    </div>
  `;

  await sendEmail({
    to: email,
    subject: "Verify your email address - EventMgmt",
    html,
    text: `Your EventMgmt verification code is: ${otp}. It expires in 10 minutes.`,
  });
}

export async function sendPasswordResetEmail(email: string, otp: string) {
  logger.info(`[PASSWORD RESET OTP] Dispatching password reset email to: ${email}`);

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #1e293b; margin-top: 0;">Reset Your Password</h2>
      <p style="color: #475569; font-size: 15px; line-height: 1.5;">We received a request to reset your password for EventMgmt. Use the 6-digit code below to set a new password:</p>
      <div style="margin: 28px 0; text-align: center;">
        <span style="display: inline-block; font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #2563eb; background: #eff6ff; padding: 14px 28px; border-radius: 8px; border: 1px dashed #bfdbfe;">
          ${otp}
        </span>
      </div>
      <p style="color: #64748b; font-size: 14px; margin-bottom: 4px;">This reset code <strong>expires in 10 minutes</strong>.</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
      <p style="color: #94a3b8; font-size: 12px; margin: 0;">If you did not request a password reset, you can safely ignore this email.</p>
    </div>
  `;

  await sendEmail({
    to: email,
    subject: "Reset your password - EventMgmt",
    html,
    text: `Your EventMgmt password reset code is: ${otp}. It expires in 10 minutes.`,
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-ID", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export type BookingConfirmedEmailPayload = {
  to: string;
  guestName: string;
  orderNumber: string;
  checkInDate: Date;
  checkOutDate: Date;
  durationNights: number;
  totalPrice: number;
  propertyName: string;
  propertyCity: string;
  roomName: string;
  roomDescription: string;
  roomCapacity: number;
  howToUse?: string[];
  rules?: string[];
};

const DEFAULT_HOW_TO_USE = [
  "Please arrive during the standard check-in window and present your order number along with a valid ID.",
  "Inspect the room amenities upon arrival and contact the property owner promptly if anything needs attention.",
  "Keep doors and windows locked when leaving the room, and turn off lights and air conditioning to save energy.",
];

const DEFAULT_PROPERTY_RULES = [
  "Follow the property's quiet hours and be considerate of other guests and neighbors.",
  "No smoking indoors unless explicitly permitted by the property owner.",
  "Do not exceed the maximum room capacity listed for your booking.",
  "Guests are responsible for any damage caused to room facilities during the stay.",
];

export async function sendBookingConfirmedEmail(payload: BookingConfirmedEmailPayload) {
  const {
    to,
    guestName,
    orderNumber,
    checkInDate,
    checkOutDate,
    durationNights,
    totalPrice,
    propertyName,
    propertyCity,
    roomName,
    roomDescription,
    roomCapacity,
    howToUse = DEFAULT_HOW_TO_USE,
    rules = DEFAULT_PROPERTY_RULES,
  } = payload;

  logger.info(`[BOOKING CONFIRMED] Dispatching confirmation email to: ${to} (${orderNumber})`);

  const formattedCheckIn = formatDate(checkInDate);
  const formattedCheckOut = formatDate(checkOutDate);
  const formattedTotal = formatCurrency(totalPrice);
  const nightLabel = durationNights === 1 ? "night" : "nights";
  const guestLabel = roomCapacity === 1 ? "guest" : "guests";

  const howToUseHtml = howToUse
    .map((item) => `<li style="margin-bottom: 6px;">${escapeHtml(item)}</li>`)
    .join("");
  const rulesHtml = rules
    .map((item) => `<li style="margin-bottom: 6px;">${escapeHtml(item)}</li>`)
    .join("");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #0f172a; color: #ffffff; padding: 24px 28px;">
        <p style="margin: 0 0 6px; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: #94a3b8;">Sewaa · Order Reminder</p>
        <h1 style="margin: 0; font-size: 22px; font-weight: 600;">Payment Confirmed</h1>
      </div>

      <div style="padding: 28px; color: #334155; font-size: 14px; line-height: 1.6;">
        <p style="margin: 0 0 16px;">Hi <strong>${escapeHtml(guestName)}</strong>,</p>
        <p style="margin: 0 0 24px;">
          Great news! Your payment for booking <strong>${escapeHtml(orderNumber)}</strong> has been confirmed by the property owner. Your stay is now being processed and ready for check-in.
        </p>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 18px 20px; margin-bottom: 24px;">
          <h2 style="margin: 0 0 12px; font-size: 15px; color: #0f172a;">Booking Details</h2>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Order Number</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #0f172a;">${escapeHtml(orderNumber)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Status</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #16a34a;">Confirmed (Processing)</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Check-in</td>
              <td style="padding: 4px 0; text-align: right; color: #0f172a;">${escapeHtml(formattedCheckIn)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Check-out</td>
              <td style="padding: 4px 0; text-align: right; color: #0f172a;">${escapeHtml(formattedCheckOut)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Duration</td>
              <td style="padding: 4px 0; text-align: right; color: #0f172a;">${durationNights} ${nightLabel}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0 0; border-top: 1px solid #e2e8f0; font-weight: 600; color: #0f172a;">Total Paid</td>
              <td style="padding: 8px 0 0; border-top: 1px solid #e2e8f0; text-align: right; font-weight: 700; color: #0f172a;">${escapeHtml(formattedTotal)}</td>
            </tr>
          </table>
        </div>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 18px 20px; margin-bottom: 24px;">
          <h2 style="margin: 0 0 8px; font-size: 15px; color: #0f172a;">Property &amp; Room</h2>
          <p style="margin: 0 0 4px; font-weight: 600; color: #0f172a;">${escapeHtml(propertyName)} · ${escapeHtml(propertyCity)}</p>
          <p style="margin: 0 0 8px; color: #475569;">${escapeHtml(roomName)} (up to ${roomCapacity} ${guestLabel})</p>
          <p style="margin: 0; font-size: 13px; color: #64748b;">${escapeHtml(roomDescription)}</p>
        </div>

        <div style="margin-bottom: 20px;">
          <h2 style="margin: 0 0 8px; font-size: 15px; color: #0f172a;">How to Use the Property</h2>
          <ul style="margin: 0; padding-left: 20px; color: #475569; font-size: 13px;">
            ${howToUseHtml}
          </ul>
        </div>

        <div style="margin-bottom: 24px;">
          <h2 style="margin: 0 0 8px; font-size: 15px; color: #0f172a;">Property Rules</h2>
          <ul style="margin: 0; padding-left: 20px; color: #475569; font-size: 13px;">
            ${rulesHtml}
          </ul>
        </div>

        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="margin: 0; font-size: 12px; color: #94a3b8;">
          Thank you for booking with Sewaa. Please keep this email for your records.
        </p>
      </div>
    </div>
  `;

  const text = [
    `Payment Confirmed - Sewaa (${orderNumber})`,
    "",
    `Hi ${guestName},`,
    `Your payment for booking ${orderNumber} has been confirmed. Your stay is now being processed.`,
    "",
    "BOOKING DETAILS",
    `- Order Number: ${orderNumber}`,
    "- Status: Confirmed (Processing)",
    `- Check-in: ${formattedCheckIn}`,
    `- Check-out: ${formattedCheckOut}`,
    `- Duration: ${durationNights} ${nightLabel}`,
    `- Total Paid: ${formattedTotal}`,
    "",
    "PROPERTY & ROOM",
    `- Property: ${propertyName} (${propertyCity})`,
    `- Room: ${roomName} (up to ${roomCapacity} ${guestLabel})`,
    `- Description: ${roomDescription}`,
    "",
    "HOW TO USE THE PROPERTY",
    ...howToUse.map((item) => `- ${item}`),
    "",
    "PROPERTY RULES",
    ...rules.map((item) => `- ${item}`),
    "",
    "Thank you for booking with Sewaa.",
  ].join("\n");

  await sendEmail({
    to,
    subject: `Payment Confirmed: ${propertyName} (${orderNumber}) - Sewaa`,
    html,
    text,
  });
}

function formatDateTimeWib(date: Date): string {
  return `${new Intl.DateTimeFormat("en-ID", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date)} WIB`;
}

export type PaymentRejectedEmailPayload = {
  to: string;
  guestName: string;
  orderNumber: string;
  propertyName: string;
  roomName: string;
  paymentDeadline: Date;
};

export async function sendPaymentRejectedEmail(payload: PaymentRejectedEmailPayload) {
  const { to, guestName, orderNumber, propertyName, roomName, paymentDeadline } = payload;

  logger.info(`[PAYMENT REJECTED] Dispatching rejection email to: ${to} (${orderNumber})`);

  const formattedDeadline = formatDateTimeWib(paymentDeadline);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #991b1b; color: #ffffff; padding: 24px 28px;">
        <p style="margin: 0 0 6px; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: #fecaca;">Sewaa · Action Required</p>
        <h1 style="margin: 0; font-size: 22px; font-weight: 600;">Payment Proof Rejected</h1>
      </div>

      <div style="padding: 28px; color: #334155; font-size: 14px; line-height: 1.6;">
        <p style="margin: 0 0 16px;">Hi <strong>${escapeHtml(guestName)}</strong>,</p>
        <p style="margin: 0 0 24px;">
          The property owner could not verify your payment proof for booking <strong>${escapeHtml(orderNumber)}</strong>. Please upload a clear and valid payment proof before the deadline below so your booking is not automatically canceled.
        </p>

        <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 18px 20px; margin-bottom: 24px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 4px 0; color: #7f1d1d;">Order Number</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #0f172a;">${escapeHtml(orderNumber)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #7f1d1d;">Property</td>
              <td style="padding: 4px 0; text-align: right; color: #0f172a;">${escapeHtml(propertyName)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #7f1d1d;">Room</td>
              <td style="padding: 4px 0; text-align: right; color: #0f172a;">${escapeHtml(roomName)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #7f1d1d;">Status</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #b91c1c;">Waiting for Payment</td>
            </tr>
            <tr>
              <td style="padding: 8px 0 0; border-top: 1px solid #fecaca; font-weight: 600; color: #7f1d1d;">Payment Deadline</td>
              <td style="padding: 8px 0 0; border-top: 1px solid #fecaca; text-align: right; font-weight: 700; color: #991b1b;">${escapeHtml(formattedDeadline)}</td>
            </tr>
          </table>
        </div>

        <p style="margin: 0 0 24px; font-size: 13px; color: #475569;">
          Your previous payment proof has been removed. Open your booking in Sewaa to re-upload a new payment proof before the deadline.
        </p>

        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="margin: 0; font-size: 12px; color: #94a3b8;">
          If you have any questions about this rejection, please contact the property owner or Sewaa support.
        </p>
      </div>
    </div>
  `;

  const text = [
    `Payment Proof Rejected - Sewaa (${orderNumber})`,
    "",
    `Hi ${guestName},`,
    `The property owner could not verify your payment proof for booking ${orderNumber}.`,
    "Please upload a new, valid payment proof before the payment deadline so your booking is not canceled.",
    "",
    "BOOKING DETAILS",
    `- Order Number: ${orderNumber}`,
    `- Property: ${propertyName}`,
    `- Room: ${roomName}`,
    "- Status: Waiting for Payment",
    `- Payment Deadline: ${formattedDeadline}`,
    "",
    "Your previous payment proof has been removed. Open your booking in Sewaa to re-upload.",
  ].join("\n");

  await sendEmail({
    to,
    subject: `Action Required: Payment Proof Rejected (${orderNumber}) - Sewaa`,
    html,
    text,
  });
}

export type BookingCanceledEmailPayload = {
  to: string;
  guestName: string;
  orderNumber: string;
  propertyName: string;
  roomName: string;
};

export async function sendBookingCanceledEmail(payload: BookingCanceledEmailPayload) {
  const { to, guestName, orderNumber, propertyName, roomName } = payload;

  logger.info(`[BOOKING CANCELED] Dispatching cancellation email to: ${to} (${orderNumber})`);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #334155; color: #ffffff; padding: 24px 28px;">
        <p style="margin: 0 0 6px; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: #cbd5e1;">Sewaa · Order Update</p>
        <h1 style="margin: 0; font-size: 22px; font-weight: 600;">Booking Canceled</h1>
      </div>

      <div style="padding: 28px; color: #334155; font-size: 14px; line-height: 1.6;">
        <p style="margin: 0 0 16px;">Hi <strong>${escapeHtml(guestName)}</strong>,</p>
        <p style="margin: 0 0 24px;">
          Your booking <strong>${escapeHtml(orderNumber)}</strong> has been canceled by the property owner. Please do not proceed with any payment transfer for this order.
        </p>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 18px 20px; margin-bottom: 24px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Order Number</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #0f172a;">${escapeHtml(orderNumber)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Property</td>
              <td style="padding: 4px 0; text-align: right; color: #0f172a;">${escapeHtml(propertyName)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Room</td>
              <td style="padding: 4px 0; text-align: right; color: #0f172a;">${escapeHtml(roomName)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b;">Status</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #64748b;">Canceled</td>
            </tr>
          </table>
        </div>

        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="margin: 0; font-size: 12px; color: #94a3b8;">
          If you have any questions or believe this was a mistake, please contact the property owner or Sewaa support.
        </p>
      </div>
    </div>
  `;

  const text = [
    `Booking Canceled - Sewaa (${orderNumber})`,
    "",
    `Hi ${guestName},`,
    `Your booking ${orderNumber} has been canceled by the property owner. Please do not proceed with any payment transfer for this order.`,
    "",
    "BOOKING DETAILS",
    `- Order Number: ${orderNumber}`,
    `- Property: ${propertyName}`,
    `- Room: ${roomName}`,
    "- Status: Canceled",
    "",
    "If you have any questions, please contact the property owner or Sewaa support.",
  ].join("\n");

  await sendEmail({
    to,
    subject: `Booking Canceled: ${propertyName} (${orderNumber}) - Sewaa`,
    html,
    text,
  });
}

export type CheckInReminderEmailPayload = {
  to: string;
  guestName: string;
  orderNumber: string;
  checkInDate: Date;
  checkOutDate: Date;
  durationNights: number;
  propertyName: string;
  propertyCity: string;
  roomName: string;
  roomCapacity: number;
};

export async function sendCheckInReminderEmail(payload: CheckInReminderEmailPayload) {
  const {
    to,
    guestName,
    orderNumber,
    checkInDate,
    checkOutDate,
    durationNights,
    propertyName,
    propertyCity,
    roomName,
    roomCapacity,
  } = payload;

  logger.info(`[CHECK-IN REMINDER] Dispatching H-1 reminder to: ${to} (${orderNumber})`);

  const formattedCheckIn = formatDate(checkInDate);
  const formattedCheckOut = formatDate(checkOutDate);
  const nightLabel = durationNights === 1 ? "night" : "nights";
  const guestLabel = roomCapacity === 1 ? "guest" : "guests";

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #1d4ed8; color: #ffffff; padding: 24px 28px;">
        <p style="margin: 0 0 6px; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: #bfdbfe;">Sewaa · Check-in Reminder</p>
        <h1 style="margin: 0; font-size: 22px; font-weight: 600;">Your Stay Starts Tomorrow!</h1>
      </div>

      <div style="padding: 28px; color: #334155; font-size: 14px; line-height: 1.6;">
        <p style="margin: 0 0 16px;">Hi <strong>${escapeHtml(guestName)}</strong>,</p>
        <p style="margin: 0 0 24px;">
          This is a friendly reminder that your check-in at <strong>${escapeHtml(propertyName)}</strong> is tomorrow. Please have your order number and a valid ID ready upon arrival.
        </p>

        <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 18px 20px; margin-bottom: 24px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 4px 0; color: #1e40af;">Order Number</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #0f172a;">${escapeHtml(orderNumber)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #1e40af;">Property</td>
              <td style="padding: 4px 0; text-align: right; color: #0f172a;">${escapeHtml(propertyName)} · ${escapeHtml(propertyCity)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #1e40af;">Room</td>
              <td style="padding: 4px 0; text-align: right; color: #0f172a;">${escapeHtml(roomName)} (up to ${roomCapacity} ${guestLabel})</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #1e40af;">Check-in</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #0f172a;">${escapeHtml(formattedCheckIn)}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #1e40af;">Check-out</td>
              <td style="padding: 4px 0; text-align: right; color: #0f172a;">${escapeHtml(formattedCheckOut)} (${durationNights} ${nightLabel})</td>
            </tr>
          </table>
        </div>

        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
        <p style="margin: 0; font-size: 12px; color: #94a3b8;">
          We wish you a pleasant stay! Thank you for booking with Sewaa.
        </p>
      </div>
    </div>
  `;

  const text = [
    `Check-in Reminder - Sewaa (${orderNumber})`,
    "",
    `Hi ${guestName},`,
    `Your check-in at ${propertyName} (${propertyCity}) is tomorrow.`,
    "Please have your order number and a valid ID ready upon arrival.",
    "",
    "BOOKING DETAILS",
    `- Order Number: ${orderNumber}`,
    `- Property: ${propertyName} (${propertyCity})`,
    `- Room: ${roomName} (up to ${roomCapacity} ${guestLabel})`,
    `- Check-in: ${formattedCheckIn}`,
    `- Check-out: ${formattedCheckOut} (${durationNights} ${nightLabel})`,
    "",
    "We wish you a pleasant stay!",
  ].join("\n");

  await sendEmail({
    to,
    subject: `Reminder: Check-in Tomorrow at ${propertyName} (${orderNumber}) - Sewaa`,
    html,
    text,
  });
}
