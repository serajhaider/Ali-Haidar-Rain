// Types for Dr. Ali Haidar Rain's Portfolio

export interface DoctorProfile {
  name: string;
  qualification: string;
  medicalCollege: string;
  experienceYears: string;
  profession: string;
  country: string;
  nmcNumber: string;
  registrationNumber: string;
  registrationNumberPlaceholder: string;
  hospitalAffiliation: string;
  hospitalAffiliationPlaceholder: string;
  clinicAddressPlaceholder: string;
  phonePlaceholder: string;
  emailPlaceholder: string;
  consultationHoursPlaceholder: string;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  patient_name: string;
  email: string;
  phone: string;
  preferred_date: string;
  preferred_time: string;
  reason?: string;
  message?: string;
  status: AppointmentStatus;
  admin_notes?: string;
  created_at: string;
  updated_at?: string;
}

export interface AppointmentInput {
  patient_name: string;
  email: string;
  phone: string;
  preferred_date: string;
  preferred_time: string;
  reason?: string;
  message?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
  updated_at?: string;
}

export interface ContactMessageInput {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  read_time: string;
  author_name: string;
  cover_image?: string;
  is_published: boolean;
  published_at?: string;
  created_at: string;
  updated_at?: string;
}

export interface ArticleInput {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  read_time?: string;
  author_name?: string;
  cover_image?: string;
  is_published?: boolean;
}

export interface DashboardStats {
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalMessages: number;
  unreadMessages: number;
  totalArticles: number;
  publishedArticles: number;
}

export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  city?: string;
  bio?: string;
  avatar_url?: string;
  role: 'admin' | 'user';
  created_at: string;
  updated_at?: string;
}

export interface OtpCode {
  id: string;
  email: string;
  code: string;
  expires_at: string;
  is_used: boolean;
  attempts: number;
  created_at: string;
}
