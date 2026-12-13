/** Google Sheets (Apps Script) store implementation */

import type { BookingStore, BookingUpdate, SlotAvailability, Booking, BookingSummary, BookingStatus } from '../types';
import { sortBookings } from '../utils/date';

interface SheetBooking {
  id: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  service: string;
  serviceId: string;
  notes: string;
  status: BookingStatus;
  seat: 1 | 2;
  cancelToken: string;
  createdAt: string;
  updatedAt: string;
}

function toBooking(row: SheetBooking): Booking {
  return { ...row };
}

export class SheetsStore implements BookingStore {
  private scriptUrl: string = '';
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized && this.scriptUrl) return;
    if (!this.scriptUrl) throw new Error('Sheets script URL not set');
    this.initialized = true;
  }

  configure(scriptUrl: string) {
    this.scriptUrl = scriptUrl;
    this.initialized = false;
  }

  isConfigured(): boolean {
    return !!this.scriptUrl;
  }

  getMode(): 'demo' | 'firebase' | 'sheets' {
    return 'sheets';
  }

  private async request(action: string, data: any = {}): Promise<any> {
    await this.init();
    
    const response = await fetch(this.scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...data }),
    });
    
    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}`) as any;
      error.code = 'unavailable';
      throw error;
    }
    
    const result = await response.json();
    if (!result.success) {
      const error = new Error(result.error || 'Unknown error') as any;
      error.code = result.code;
      throw error;
    }
    
    return result.data;
  }

  async getSlotAvailability(date: string): Promise<SlotAvailability> {
    const bookings = await this.request('getAvailability', { date });
    const availability: SlotAvailability = {};
    
    const standardSlots = [
      '08:00', '08:40', '09:20', '10:00', '10:40', '11:20',
      '12:00', '12:40', '13:20', '14:00', '14:40', '15:20',
      '16:00', '16:40', '17:20'
    ];
    
    for (const time of standardSlots) {
      availability[time] = { seat1: null, seat2: null };
    }
    
    for (const booking of bookings) {
      if (!availability[booking.time]) {
        availability[booking.time] = { seat1: null, seat2: null };
      }
      if (booking.seat === 1) availability[booking.time].seat1 = booking.id;
      if (booking.seat === 2) availability[booking.time].seat2 = booking.id;
    }
    
    return availability;
  }

  async createBooking(data: Omit<Booking, 'id' | 'cancelToken' | 'seat' | 'createdAt' | 'updatedAt' | 'status'>): Promise<Booking> {
    const result = await this.request('createBooking', data);
    return toBooking(result);
  }

  async getBooking(id: string): Promise<Booking | null> {
    const result = await this.request('getBooking', { id });
    return result ? toBooking(result) : null;
  }

  async getBookingByCancelToken(token: string): Promise<Booking | null> {
    const result = await this.request('getBookingByToken', { token });
    return result ? toBooking(result) : null;
  }

  async cancelBooking(id: string, token: string): Promise<boolean> {
    const result = await this.request('cancelBooking', { id, token });
    return result.success === true;
  }

  async updateBooking(id: string, data: BookingUpdate): Promise<boolean> {
    const result = await this.request('updateBooking', { id, ...data });
    return result === true || result?.success === true;
  }

  async updateBookingStatus(id: string, status: BookingStatus): Promise<boolean> {
    const result = await this.request('updateStatus', { id, status });
    return result.success === true;
  }

  async getBookings(startDate?: string, endDate?: string): Promise<Booking[]> {
    const data = await this.request('getBookings', { startDate, endDate });
    return sortBookings(data.map(toBooking));
  }

  async getSummary(startDate?: string, endDate?: string): Promise<BookingSummary> {
    const bookings = await this.getBookings(startDate, endDate);
    
    const summary: BookingSummary = {
      total: bookings.length,
      confirmed: 0,
      cancelled: 0,
      completed: 0,
      no_show: 0,
      byService: {},
    };
    
    for (const booking of bookings) {
      summary[booking.status]++;
      summary.byService[booking.service] = (summary.byService[booking.service] || 0) + 1;
    }
    
    return summary;
  }

  async deleteBooking(id: string): Promise<boolean> {
    const result = await this.request('deleteBooking', { id });
    return result.success === true;
  }
}

export const sheetsStore = new SheetsStore();