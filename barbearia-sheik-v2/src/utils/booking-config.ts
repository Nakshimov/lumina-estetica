/** Booking configuration constants */

export const MAX_PER_SLOT = 2;

export const TIME_SLOTS = [
  '08:00', '08:40', '09:20', '10:00', '10:40', '11:20',
  '12:00', '12:40', '13:20', '14:00', '14:40', '15:20',
  '16:00', '16:40', '17:20'
] as const;

export const SERVICES = [
  { 
    id: 'corte-classico', 
    name: 'Corte Clássico', 
    price: 90, 
    duration: 40,
    description: 'Linhas limpas e um acabamento atemporal.',
    category: 'corte' as const
  },
  { 
    id: 'degrade-premium', 
    name: 'Degradê Premium', 
    price: 120, 
    duration: 40,
    description: 'Transição precisa e alinhamento impecável.',
    category: 'corte' as const
  },
  { 
    id: 'corte-barba', 
    name: 'Corte + Barba Real', 
    price: 180, 
    duration: 60,
    description: 'O visual completo em uma única visita.',
    category: 'combo' as const
  },
  { 
    id: 'barba-esculpida', 
    name: 'Barba Esculpida', 
    price: 90, 
    duration: 40,
    description: 'Contorno definido com navalha e toalha quente.',
    category: 'barba' as const
  },
  { 
    id: 'ritual-sheik', 
    name: 'Ritual Sheik', 
    price: 250, 
    duration: 60,
    description: 'Toalha quente, óleos premium e toque final.',
    category: 'ritual' as const
  },
] as const;

export const SERVICE_IDS = SERVICES.map(s => s.id);

export const STATUS_LABELS = {
  confirmed: 'Confirmado',
  cancelled: 'Cancelado',
  completed: 'Concluído',
  no_show: 'Não compareceu',
} as const;

export const WEEKDAY_LABELS = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
] as const;

export const BUSINESS_CONFIG = {
  name: 'Barbearia do Sheik',
  whatsapp: '5511999999999',
  address: '',
  city: 'Unaí',
  state: 'MG',
  openingHours: {
    monday: { open: '08:00', close: '18:00' },
    tuesday: { open: '08:00', close: '18:00' },
    wednesday: { open: '08:00', close: '18:00' },
    thursday: { open: '08:00', close: '18:00' },
    friday: { open: '08:00', close: '18:00' },
    saturday: { open: '08:00', close: '18:00' },
    sunday: null,
  },
  slotDuration: 40,
  maxPerSlot: MAX_PER_SLOT,
  services: SERVICES,
} as const;