export type Role = 'patient' | 'admin';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
}

export interface DentalService {
  id: string;
  name: string;
  description: string;
  category: string;
  durationMins: number;
  price: number;
}

export type ServiceInput = Omit<DentalService, 'id'>;

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  userId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  serviceId: string;
  serviceName: string;
  durationMins: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  slotId: string; // YYYY-MM-DD_HHmm
  notes: string;
  status: AppointmentStatus;
  createdAt: number;
}

export interface AppointmentFormValues {
  serviceId: string;
  date: string;
  time: string;
  phone: string;
  notes: string;
}
