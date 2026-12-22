import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { AppointmentInput, ContactMessageInput } from '../types';

/**
 * Email delivery is handled server-side by the `send-notification` Supabase
 * Edge Function. No email provider API key is ever present in the browser
 * bundle or in any VITE_-prefixed environment variable.
 */
const callSendNotification = async (
  type: 'appointment' | 'contact',
  payload: AppointmentInput | ContactMessageInput
): Promise<{ success: boolean; message: string }> => {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      message: 'Notification email not sent because the backend is not configured.',
    };
  }

  try {
    const { data, error } = await supabase.functions.invoke('send-notification', {
      body: { type, payload },
    });

    if (error || !(data as { success?: boolean } | null)?.success) {
      return {
        success: false,
        message: 'Record saved, but the email notification could not be delivered.',
      };
    }

    return { success: true, message: 'Doctor notified successfully via email.' };
  } catch (error) {
    console.error('Notification function failed:', error);
    return {
      success: false,
      message: 'Record saved, but the email notification could not be delivered.',
    };
  }
};

export const sendAppointmentEmailNotification = async (
  appointment: AppointmentInput
): Promise<{ success: boolean; message: string }> => {
  return callSendNotification('appointment', appointment);
};

export const sendContactEmailNotification = async (
  contact: ContactMessageInput
): Promise<{ success: boolean; message: string }> => {
  return callSendNotification('contact', contact);
};
