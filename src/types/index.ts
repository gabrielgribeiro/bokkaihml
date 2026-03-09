export interface Professional {
  id: string;
  email: string;
  name: string;
  business_name: string;
  slug: string;
  business_type: 'barbershop' | 'aesthetics' | 'petshop' | 'dentist' | 'personal_trainer' | 'tattoo' | 'therapist' | 'photographer' | 'other';
  description?: string;
  logo_url?: string;
  about?: string;
  theme_color?: string;
  instagram?: string;
  facebook?: string;
  website?: string;
  address?: string;
  phone?: string;
  service_mode: 'presencial' | 'domicilio' | 'hibrido';
  cancellation_policy_minutes: number;
  slot_interval_minutes: 15 | 30 | 45 | 60;
  created_at: string;
}

export interface Service {
  id: string;
  professional_id: string;
  name: string;
  duration_minutes: number;
  price_cents: number;
  active: boolean;
  sort_order: number;
  image_url?: string;
  photos?: string[];
  description?: string;
  category?: string;
  show_price?: boolean;
  created_at: string;
}

export interface Availability {
  id: string;
  professional_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  break_start?: string;
  break_end?: string;
  active: boolean;
}

export interface Client {
  id: string;
  email: string;
  name: string;
  phone?: string;
  gender?: string;
  birth_date?: string;
  auth_id?: string;
  avatar_url?: string;
  created_at: string;
}

export interface Appointment {
  id: string;
  professional_id: string;
  service_id: string;
  client_id: string;
  date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  cancelled_at?: string;
  cancellation_reason?: string;
  notes?: string;
  service_mode?: string;
  client_address?: string;
  reminder_sent_at?: string;
  price_cents?: number;
  client_rating?: number;
  store_id?: string;
  created_at: string;
}

export interface BlockedDate {
  id: string;
  professional_id: string;
  date: string;
  reason?: string;
  start_time?: string | null;
  end_time?: string | null;
}

export interface Team {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
  created_at: string;
}

export interface TeamMember {
  id: string;
  team_id: string;
  professional_id: string | null;
  role: "owner" | "admin" | "member";
  invite_token?: string | null;
  invite_email?: string | null;
  invited_at: string;
  accepted_at?: string;
}

export interface Review {
  id: string;
  appointment_id: string;
  professional_id: string;
  client_id: string;
  service_id: string;
  rating: number;
  comment?: string;
  photos: string[];
  reply?: string;
  replied_at?: string;
  created_at: string;
}

export interface ServiceCategory {
  id: string;
  professional_id: string;
  name: string;
  slug: string;
  sort_order: number;
  created_at: string;
}
