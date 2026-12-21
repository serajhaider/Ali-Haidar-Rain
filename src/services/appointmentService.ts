import { supabase } from '../lib/supabase';
import { Appointment, AppointmentInput, AppointmentStatus } from '../types';

export const createAppointment = async (
  input: AppointmentInput
): Promise<{ success: boolean; data?: Appointment; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from('appointments')
      .insert([
        {
          patient_name: input.patient_name.trim(),
          email: input.email.trim().toLowerCase(),
          phone: input.phone.trim(),
          preferred_date: input.preferred_date,
          preferred_time: input.preferred_time,
          reason: input.reason?.trim() || null,
          message: input.message?.trim() || null,
          status: 'pending',
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Supabase appointment error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (err: any) {
    console.error('Supabase appointment exception:', err);
    return { success: false, error: err.message || 'Submission failed' };
  }
};

export const fetchAppointments = async (): Promise<{
  success: boolean;
  data: Appointment[];
  error?: string;
}> => {
  try {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return { success: false, data: [], error: error.message };
    }
    return { success: true, data: data || [] };
  } catch (err: any) {
    return { success: false, data: [], error: err.message };
  }
};

export const updateAppointmentStatus = async (
  id: string,
  status: AppointmentStatus,
  adminNotes?: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const updatePayload: any = { status, updated_at: new Date().toISOString() };
    if (adminNotes !== undefined) {
      updatePayload.admin_notes = adminNotes;
    }
    const { error } = await supabase
      .from('appointments')
      .update(updatePayload)
      .eq('id', id);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

export const deleteAppointment = async (
  id: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase.from('appointments').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};
