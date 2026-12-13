/** Date/time utilities for booking system */

export const WEEKDAY_LABELS = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
] as const;

export const MONTH_LABELS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
] as const;

export function todayISO(): string {
  const now = new Date();
  return toISO(now);
}

export function toISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseISODate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function addDaysISO(iso: string, amount: number): string {
  const date = parseISODate(iso);
  if (!date) return iso;
  date.setDate(date.getDate() + amount);
  return toISO(date);
}

export function isWorkingDay(iso: string): boolean {
  const date = parseISODate(iso);
  return date !== null && date.getDay() !== 0; // Sunday = 0
}

export function nextWorkingDay(iso: string = todayISO()): string {
  let current = iso;
  for (let i = 0; i < 14; i++) {
    if (isWorkingDay(current)) return current;
    current = addDaysISO(current, 1);
  }
  return iso;
}

export function formatDateLong(iso: string): string {
  const date = parseISODate(iso);
  if (!date) return '';
  const text = date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatDateShort(iso: string): string {
  const date = parseISODate(iso);
  if (!date) return '';
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function slotEnd(time: string, duration: number = 40): string {
  const [hours, minutes] = time.split(':').map(Number);
  const total = hours * 60 + minutes + duration;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function generateTimeSlots(
  startHour: number = 8,
  endHour: number = 18,
  duration: number = 40
): string[] {
  const slots: string[] = [];
  const startMinutes = startHour * 60;
  const endMinutes = endHour * 60;
  
  for (let m = startMinutes; m < endMinutes; m += duration) {
    const hours = Math.floor(m / 60);
    const minutes = m % 60;
    slots.push(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`);
  }
  return slots;
}

export function isPastSlot(iso: string, time: string): boolean {
  if (iso !== todayISO()) return false;
  const [hours, minutes] = time.split(':').map(Number);
  const slot = new Date();
  slot.setHours(hours, minutes, 0, 0);
  return slot.getTime() <= Date.now();
}

export function getWeekdayLabel(iso: string): string {
  const date = parseISODate(iso);
  if (!date) return '';
  return WEEKDAY_LABELS[date.getDay()];
}

export function getRelativeDateLabel(iso: string): string {
  const today = todayISO();
  const tomorrow = addDaysISO(today, 1);
  
  if (iso === today) return 'Hoje';
  if (iso === tomorrow) return 'Amanhã';
  return formatDateLong(iso);
}

export function sortBookings(list: any[]): any[] {
  return [...list].sort((a, b) => {
    const dateCompare = String(a.date).localeCompare(String(b.date));
    if (dateCompare !== 0) return dateCompare;
    const timeCompare = String(a.time).localeCompare(String(b.time));
    if (timeCompare !== 0) return timeCompare;
    return String(a.seat).localeCompare(String(b.seat));
  });
}