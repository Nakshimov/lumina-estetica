/** Storage interface for booking system */

import type { Booking, BookingUpdate, SlotAvailability, BookingSummary, BookingStatus } from '../types';

export interface BookingStore {
  /** Initialize the store */
  init(): Promise<void>;
  
  /** Get availability for a specific date */
  getSlotAvailability(date: string): Promise<SlotAvailability>;
  
  /** Create a new booking */
  createBooking(data: Omit<Booking, 'id' | 'cancelToken' | 'seat' | 'createdAt' | 'updatedAt' | 'status'>): Promise<Booking>;
  
  /** Get a booking by ID */
  getBooking(id: string): Promise<Booking | null>;
  
  /** Get booking by cancel token */
  getBookingByCancelToken(token: string): Promise<Booking | null>;
  
  /** Cancel a booking */
  cancelBooking(id: string, token: string): Promise<boolean>;
  
  /** Update a booking (admin) */
  updateBooking(id: string, data: BookingUpdate): Promise<boolean>;
  
  /** Update booking status (admin) */
  updateBookingStatus(id: string, status: BookingStatus): Promise<boolean>;
  
  /** Get all bookings for a date range (admin) */
  getBookings(startDate?: string, endDate?: string): Promise<Booking[]>;
  
  /** Get bookings summary (admin) */
  getSummary(startDate?: string, endDate?: string): Promise<BookingSummary>;
  
  /** Delete a booking permanently (admin) */
  deleteBooking(id: string): Promise<boolean>;
  
  /** Check if store is configured */
  isConfigured(): boolean;
  
  /** Get store mode */
  getMode(): 'demo' | 'firebase' | 'sheets';
}

export interface StoreFactory {
  createStore(config: StoreConfig): Promise<BookingStore>;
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