/** Core domain types for Barbearia do Sheik */

export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number; // minutes
  description?: string;
  category: 'corte' | 'barba' | 'combo' | 'ritual';
}

export interface TimeSlot {
  time: string; // HH:MM format
  endTime: string;
  available: number; // 0, 1, or 2 (MAX_PER_SLOT)
  isPast: boolean;
}

export interface Booking {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  name: string;
  phone: string;
  service: string;
  serviceId: string;
  notes?: string;
  status: BookingStatus;
  seat: 1 | 2;
  cancelToken: string;
  createdAt: string; // ISO timestamp
  updatedAt: string;
}

export type BookingStatus = 'confirmed' | 'cancelled' | 'completed' | 'no_show';

export interface SlotAvailability {
  [time: string]: {
    seat1: string | null; // booking ID or null
    seat2: string | null;
  };
}

export interface BookingFormData {
  name: string;
  phone: string;
  serviceId: string;
  notes: string;
  consent: boolean;
}

export interface AdminFilters {
  date: string;
  status: BookingStatus | 'all';
}

export interface BookingSummary {
  total: number;
  confirmed: number;
  cancelled: number;
  completed: number;
  no_show: number;
  byService: Record<string, number>;
}

export interface StoreConfig {
  mode: 'demo' | 'firebase' | 'sheets';
  firebase?: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    appId: string;
  };
  sheets?: {
    scriptUrl: string;
  };
}

export interface BusinessConfig {
  name: string;
  whatsapp: string;
  address: string;
  city: string;
  state: string;
  openingHours: {
    [day: string]: { open: string; close: string } | null;
  };
  slotDuration: number; // minutes
  maxPerSlot: number;
  services: Service[];
}

export interface NavItem {
  href: string;
  label: string;
}

export type BookingUpdate = Partial<
  Pick<Booking, 'date' | 'time' | 'name' | 'phone' | 'service' | 'serviceId' | 'notes' | 'status'>
>;

export interface BookingStore {
  init(): Promise<void>;
  getSlotAvailability(date: string): Promise<SlotAvailability>;
  createBooking(data: Omit<Booking, 'id' | 'cancelToken' | 'seat' | 'createdAt' | 'updatedAt' | 'status'>): Promise<Booking>;
  getBooking(id: string): Promise<Booking | null>;
  getBookingByCancelToken(token: string): Promise<Booking | null>;
  cancelBooking(id: string, token: string): Promise<boolean>;
  updateBooking(id: string, data: BookingUpdate): Promise<boolean>;
  updateBookingStatus(id: string, status: BookingStatus): Promise<boolean>;
  getBookings(startDate?: string, endDate?: string): Promise<Booking[]>;
  getSummary(startDate?: string, endDate?: string): Promise<BookingSummary>;
  deleteBooking(id: string): Promise<boolean>;
  isConfigured(): boolean;
  getMode(): 'demo' | 'firebase' | 'sheets';
}