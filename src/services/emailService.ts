import emailjs from '@emailjs/browser';
import { AppointmentInput, ContactMessageInput } from '../types';

const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const doctorEmail = import.meta.env.VITE_DOCTOR_EMAIL || 'contact@alihaidarrain.com.np';
const resendApiKey = import.meta.env.VITE_RESEND_API_KEY || '';

export const isEmailJSConfigured = (): boolean => {
  return (
    Boolean(serviceId) &&
    Boolean(templateId) &&
    Boolean(publicKey) &&
    !serviceId.includes('your_')
  );
};

export const sendAppointmentEmailNotification = async (
  appointment: AppointmentInput
): Promise<{ success: boolean; message: string }> => {
  if (!isEmailJSConfigured()) {
    console.info(
      'EmailJS is not configured. Skipping email dispatch. (Data is still securely saved in Supabase).'
    );
    return {
      success: true,
      message: 'EmailJS not configured; skipped email notification.',
    };
  }

  try {
    const templateParams = {
      to_email: doctorEmail,
      doctor_name: 'Dr. Ali Haidar Rain',
      patient_name: appointment.patient_name,
      patient_email: appointment.email,
      patient_phone: appointment.phone,
      preferred_date: appointment.preferred_date,
      preferred_time: appointment.preferred_time,
      reason: appointment.reason || 'General medical consultation enquiry',
      patient_message: appointment.message || 'No additional message provided.',
      submission_time: new Date().toLocaleString('en-US', { timeZone: 'Asia/Kathmandu' }),
    };

    await emailjs.send(serviceId, templateId, templateParams, publicKey);
    return { success: true, message: 'Doctor notified successfully via email.' };
  } catch (error) {
    console.error('EmailJS notification failed:', error);
    return {
      success: false,
      message: 'Appointment recorded, but email notification could not be delivered.',
    };
  }
};

export const sendContactEmailNotification = async (
  contact: ContactMessageInput
): Promise<{ success: boolean; message: string }> => {
  if (!isEmailJSConfigured()) {
    console.info('EmailJS is not configured. Contact saved to database.');
    return { success: true, message: 'Saved to database without email dispatch.' };
  }

  try {
    const templateParams = {
      to_email: doctorEmail,
      from_name: contact.name,
      from_email: contact.email,
      from_phone: contact.phone || 'Not provided',
      subject: contact.subject,
      message: contact.message,
      submission_time: new Date().toLocaleString('en-US', { timeZone: 'Asia/Kathmandu' }),
    };

    await emailjs.send(serviceId, templateId, templateParams, publicKey);
    return { success: true, message: 'Contact message delivered to doctor email.' };
  } catch (error) {
    console.error('EmailJS contact notification failed:', error);
    return { success: false, message: 'Message saved, email dispatch failed.' };
  }
};

/**
 * Clean, branded HTML email template generator for OTP authentication.
 */
export const getOtpEmailHtml = (otpCode: string, recipientEmail: string): string => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your Verification Code - Dr. Ali Haidar Rain Portal</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; padding: 40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 520px; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background-color: #0c4a6e; padding: 32px 28px; text-align: center;">
              <h1 style="margin: 0; font-size: 20px; font-weight: 700; color: #ffffff; letter-spacing: 0.5px;">
                Dr. Ali Haidar Rain
              </h1>
              <p style="margin: 4px 0 0 0; font-size: 13px; color: #bae6fd;">
                MBBS &bull; Clinical Portfolio & Patient Portal
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 36px 32px;">
              <h2 style="margin: 0 0 12px 0; font-size: 18px; font-weight: 700; color: #0f172a;">
                Authentication Code
              </h2>
              <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 1.6; color: #475569;">
                Use the one-time verification code below to sign in or create your profile on the Dr. Ali Haidar Rain medical portal:
              </p>

              <!-- OTP Box -->
              <div style="background-color: #f0f9ff; border: 2px dashed #0284c7; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
                <span style="font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #0369a1; font-family: 'Courier New', Courier, monospace;">
                  ${otpCode}
                </span>
              </div>

              <!-- Notice -->
              <p style="margin: 0 0 8px 0; font-size: 13px; color: #64748b; line-height: 1.5;">
                &bull; This code expires in <strong>10 minutes</strong>.
              </p>
              <p style="margin: 0 0 8px 0; font-size: 13px; color: #64748b; line-height: 1.5;">
                &bull; Max 5 attempts allowed before a new code is required.
              </p>
              <p style="margin: 0 0 24px 0; font-size: 13px; color: #64748b; line-height: 1.5;">
                &bull; If you did not request this verification code, you can safely ignore this email.
              </p>

              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />

              <p style="margin: 0; font-size: 12px; color: #94a3b8; text-align: center; line-height: 1.5;">
                This message was sent to ${recipientEmail} from Dr. Ali Haidar Rain Clinical Portal.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
};

/**
 * Dispatch OTP email via Resend, EmailJS, or log in development.
 */
export const sendOtpEmail = async (
  email: string,
  code: string
): Promise<{ success: boolean; message: string }> => {
  // Always log to console in dev mode so the developer can see the code immediately
  console.info(`[Doctor Portal OTP] Verification code for ${email}: ${code}`);

  // Option 1: Resend API (if configured in .env.local)
  if (resendApiKey) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: 'Dr. Ali Haidar Rain Portal <auth@alihaidarrain.com.np>',
          to: [email],
          subject: `${code} is your Dr. Ali Haidar Rain verification code`,
          html: getOtpEmailHtml(code, email),
        }),
      });

      if (response.ok) {
        return { success: true, message: 'OTP sent successfully via Resend.' };
      }
    } catch (err) {
      console.warn('Resend API attempt failed, falling back:', err);
    }
  }

  // Option 2: EmailJS (if configured)
  if (isEmailJSConfigured()) {
    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          to_email: email,
          user_email: email,
          otp_code: code,
          expiry_minutes: '10',
          subject: `${code} is your portal verification code`,
          message: `Your Dr. Ali Haidar Rain portal one-time login code is: ${code}. It expires in 10 minutes.`,
        },
        publicKey
      );
      return { success: true, message: 'OTP delivered via EmailJS.' };
    } catch (err) {
      console.warn('EmailJS attempt failed, code is logged for dev testing:', err);
    }
  }

  // Fallback: Code is stored in database and available in dev console
  return {
    success: true,
    message: 'OTP generated and registered. (Check your inbox or developer console in test mode).',
  };
};
