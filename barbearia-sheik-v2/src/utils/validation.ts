/** Validation and formatting utilities */

export function digitsOnly(value: string): string {
  return String(value || '').replace(/\D/g, '');
}

export function normalizePhone(value: string): string {
  return digitsOnly(value).slice(0, 13);
}

export function formatPhone(value: string): string {
  const digits = digitsOnly(value);
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return value || '';
}

export function whatsappHref(phone: string, text: string = ''): string {
  let digits = digitsOnly(phone);
  if (digits.length === 10 || digits.length === 11) digits = `55${digits}`;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function validateName(name: string): { valid: boolean; error?: string } {
  const trimmed = name.trim();
  if (trimmed.length < 2) return { valid: false, error: 'Informe seu nome completo.' };
  if (trimmed.length > 80) return { valid: false, error: 'Nome muito longo.' };
  return { valid: true };
}

export function validatePhone(phone: string): { valid: boolean; error?: string } {
  const digits = digitsOnly(phone);
  if (digits.length < 10) return { valid: false, error: 'Informe um WhatsApp válido com DDD.' };
  if (digits.length > 13) return { valid: false, error: 'Número inválido.' };
  return { valid: true };
}

export function validateEmail(email: string): { valid: boolean; error?: string } {
  if (!email) return { valid: true }; // optional
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return { valid: false, error: 'E-mail inválido.' };
  return { valid: true };
}

export function validateRequired(value: string, fieldName: string): { valid: boolean; error?: string } {
  if (!value || !value.trim()) {
    return { valid: false, error: `${fieldName} é obrigatório.` };
  }
  return { valid: true };
}

export function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function generateToken(): string {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID().replace(/-/g, '');
  }
  if (globalThis.crypto?.getRandomValues) {
    const bytes = new Uint8Array(16);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`.slice(0, 32);
}

export function getQueryParam(name: string): string {
  return new URLSearchParams(window.location.search).get(name) || '';
}

export function isLocalhost(): boolean {
  return ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}