/** Firebase Firestore store implementation */

import type { BookingStore, BookingUpdate, SlotAvailability, Booking, BookingSummary, BookingStatus } from '../types';
import { generateToken } from '../utils/validation';
import { sortBookings } from '../utils/date';

// Dynamic imports to avoid bundling Firebase in demo mode
let firebaseApp: any = null;
let firestore: any = null;

async function initFirebase(config: { apiKey: string; authDomain: string; projectId: string; appId: string }) {
  if (firebaseApp) return;
  
  const { initializeApp } = await import('firebase/app');
  const { getFirestore } = await import('firebase/firestore');
  
  firebaseApp = initializeApp(config);
  firestore = getFirestore(firebaseApp);
}

const COLLECTION = 'bookings';
const MAX_PER_SLOT = 2;

function bookingFromDoc(doc: any): Booking {
  const data = doc.data();
  return { id: doc.id, ...data } as Booking;
}

export class FirebaseStore implements BookingStore {
  private config: { apiKey: string; authDomain: string; projectId: string; appId: string } | null = null;
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized && this.config) return;
    if (!this.config) throw new Error('Firebase config not set');
    await initFirebase(this.config);
    this.initialized = true;
  }

  configure(config: { apiKey: string; authDomain: string; projectId: string; appId: string }) {
    this.config = config;
    this.initialized = false;
  }

  isConfigured(): boolean {
    return !!this.config;
  }

  getMode(): 'demo' | 'firebase' | 'sheets' {
    return 'firebase';
  }

  async getSlotAvailability(date: string): Promise<SlotAvailability> {
    await this.init();
    
    const { collection, query, where, getDocs } = await import('firebase/firestore');
    const q = query(
      collection(firestore, COLLECTION),
      where('date', '==', date),
      where('status', '==', 'confirmed')
    );
    
    const snapshot = await getDocs(q);
    const availability: SlotAvailability = {};
    
    const standardSlots = [
      '08:00', '08:40', '09:20', '10:00', '10:40', '11:20',
      '12:00', '12:40', '13:20', '14:00', '14:40', '15:20',
      '16:00', '16:40', '17:20'
    ];
    
    for (const time of standardSlots) {
      availability[time] = { seat1: null, seat2: null };
    }
    
    snapshot.forEach((doc: any) => {
      const booking = bookingFromDoc(doc);
      if (!availability[booking.time]) {
        availability[booking.time] = { seat1: null, seat2: null };
      }
      if (booking.seat === 1) availability[booking.time].seat1 = booking.id;
      if (booking.seat === 2) availability[booking.time].seat2 = booking.id;
    });
    
    return availability;
  }

  async createBooking(data: Omit<Booking, 'id' | 'cancelToken' | 'seat' | 'createdAt' | 'updatedAt' | 'status'>): Promise<Booking> {
    await this.init();
    
    const { collection, query, where, getDocs, doc, runTransaction } = await import('firebase/firestore');
    
    return await runTransaction(firestore, async (transaction: any) => {
      const q = query(
        collection(firestore, COLLECTION),
        where('date', '==', data.date),
        where('time', '==', data.time),
        where('status', '==', 'confirmed')
      );
      const snapshot = await getDocs(q);
      const existingBookings: Booking[] = snapshot.docs.map(bookingFromDoc);
      
      if (existingBookings.length >= MAX_PER_SLOT) {
        const error = new Error('Slot full') as any;
        error.code = 'SLOT_FULL';
        throw error;
      }
      
      const usedSeats = new Set(existingBookings.map(b => b.seat));
      const seat = usedSeats.has(1) ? 2 : 1;
      
      const now = new Date().toISOString();
      const id = generateToken();
      const cancelToken = generateToken();
      
      const booking: Booking = {
        ...data,
        id,
        cancelToken,
        seat,
        status: 'confirmed',
        createdAt: now,
        updatedAt: now,
      };
      
      const bookingRef = doc(firestore, COLLECTION, id);
      transaction.set(bookingRef, booking);
      
      return booking;
    });
  }

  async getBooking(id: string): Promise<Booking | null> {
    await this.init();
    const { doc, getDoc } = await import('firebase/firestore');
    const docRef = doc(firestore, COLLECTION, id);
    const snapshot = await getDoc(docRef);
    return snapshot.exists() ? bookingFromDoc(snapshot) : null;
  }

  async getBookingByCancelToken(token: string): Promise<Booking | null> {
    await this.init();
    const { collection, query, where, getDocs, limit } = await import('firebase/firestore');
    const q = query(collection(firestore, COLLECTION), where('cancelToken', '==', token), limit(1));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    return bookingFromDoc(snapshot.docs[0]);
  }

  async cancelBooking(id: string, token: string): Promise<boolean> {
    await this.init();
    const { doc, getDoc, updateDoc } = await import('firebase/firestore');
    const docRef = doc(firestore, COLLECTION, id);
    const snapshot = await getDoc(docRef);
    
    if (!snapshot.exists()) return false;
    const booking = bookingFromDoc(snapshot);
    if (booking.cancelToken !== token) return false;
    
    await updateDoc(docRef, {
      status: 'cancelled',
      updatedAt: new Date().toISOString(),
    });
    return true;
  }

  async updateBooking(id: string, data: BookingUpdate): Promise<boolean> {
    await this.init();
    const { doc, getDoc, updateDoc } = await import('firebase/firestore');
    const docRef = doc(firestore, COLLECTION, id);
    const snapshot = await getDoc(docRef);
    if (!snapshot.exists()) return false;

    const current = bookingFromDoc(snapshot);
    const nextDate = data.date ?? current.date;
    const nextTime = data.time ?? current.time;
    const nextStatus = data.status ?? current.status;
    const movesSlot = nextDate !== current.date || nextTime !== current.time;

    let seat = current.seat;

    if (movesSlot && nextStatus === 'confirmed') {
      const { collection, query, where, getDocs } = await import('firebase/firestore');
      const q = query(
        collection(firestore, COLLECTION),
        where('date', '==', nextDate),
        where('time', '==', nextTime),
        where('status', '==', 'confirmed')
      );
      const existingSnapshot = await getDocs(q);
      const others: Booking[] = existingSnapshot.docs
        .map(bookingFromDoc)
        .filter((b: Booking) => b.id !== id);

      if (others.length >= MAX_PER_SLOT) {
        const error = new Error('Slot full') as any;
        error.code = 'SLOT_FULL';
        throw error;
      }

      const usedSeats = new Set(others.map((b: Booking) => b.seat));
      seat = !usedSeats.has(1) ? 1 : 2;
    }

    await updateDoc(docRef, {
      ...data,
      seat,
      updatedAt: new Date().toISOString(),
    });
    return true;
  }

  async updateBookingStatus(id: string, status: BookingStatus): Promise<boolean> {
    await this.init();
    const { doc, updateDoc } = await import('firebase/firestore');
    const docRef = doc(firestore, COLLECTION, id);
    await updateDoc(docRef, {
      status,
      updatedAt: new Date().toISOString(),
    });
    return true;
  }

  async getBookings(startDate?: string, endDate?: string): Promise<Booking[]> {
    await this.init();
    const { collection, query, where, getDocs, orderBy } = await import('firebase/firestore');
    
    let q = query(collection(firestore, COLLECTION), orderBy('date'), orderBy('time'));
    
    if (startDate) {
      q = query(q, where('date', '>=', startDate));
    }
    if (endDate) {
      q = query(q, where('date', '<=', endDate));
    }
    
    const snapshot = await getDocs(q);
    return sortBookings(snapshot.docs.map(bookingFromDoc));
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
    await this.init();
    const { doc, deleteDoc } = await import('firebase/firestore');
    const docRef = doc(firestore, COLLECTION, id);
    await deleteDoc(docRef);
    return true;
  }
}

export const firebaseStore = new FirebaseStore();