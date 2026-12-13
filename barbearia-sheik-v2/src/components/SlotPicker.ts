/** Time slot picker component */

import { TIME_SLOTS, MAX_PER_SLOT } from '../utils/booking-config';
import { isPastSlot } from '../utils/date';

export interface SlotPickerProps {
  date: string;
  availability: Record<string, { seat1: string | null; seat2: string | null }>;
  selectedTime: string;
  onSelect: (time: string) => void;
  isLoading?: boolean;
}

export class SlotPicker {
  private element: HTMLElement;

  constructor(private props: SlotPickerProps) {
    this.element = this.render();
    this.bindEvents();
  }

  private render(): HTMLElement {
    const { date, availability, selectedTime, isLoading } = this.props;

    const div = document.createElement('div');
    div.className = 'panel';
    div.innerHTML = `
      <span class="step">02</span>
      <h2 id="timeTitle">Escolha o horário</h2>
      <div id="slots" class="slots" role="group" aria-label="Horários disponíveis">
        ${isLoading ? this.renderLoading() : this.renderSlots(availability, selectedTime, date)}
      </div>
      <p class="hint" id="slotsHint" aria-live="polite">
        ${isLoading ? 'Carregando horários...' : this.getHintText(availability, date)}
      </p>
    `;

    return div;
  }

  private renderLoading(): string {
    return Array.from({ length: 15 }, () => `
      <div class="slot skeleton" aria-hidden="true">
        <div class="slot-time skeleton-text"></div>
        <div class="slot-free skeleton-text"></div>
      </div>
    `).join('');
  }

  private renderSlots(
    availability: Record<string, { seat1: string | null; seat2: string | null }>,
    selectedTime: string,
    date: string
  ): string {
    return TIME_SLOTS.map(time => {
      const slot = availability[time] || { seat1: null, seat2: null };
      const used = Number(Boolean(slot.seat1)) + Number(Boolean(slot.seat2));
      const free = Math.max(0, MAX_PER_SLOT - used);
      const past = isPastSlot(date, time);
      const disabled = free === 0 || past;
      const label = free === 0 ? 'Lotado' : past ? 'Horário passou' : `${free} vaga${free > 1 ? 's' : ''}`;
      const selected = selectedTime === time;

      return `
        <button 
          type="button" 
          class="slot${disabled ? ' is-disabled' : ''}${selected ? ' is-selected' : ''}" 
          data-time="${time}" 
          ${disabled ? 'disabled' : ''} 
          aria-pressed="${selected}"
          aria-label="${time}, ${label}${selected ? ', selecionado' : ''}"
        >
          <span class="slot-time">${time}</span>
          <span class="slot-free">${label}</span>
        </button>
      `;
    }).join('');
  }

  private getHintText(availability: Record<string, { seat1: string | null; seat2: string | null }>, date: string): string {
    const availableSlots = TIME_SLOTS.filter(time => {
      const slot = availability[time] || { seat1: null, seat2: null };
      const used = Number(Boolean(slot.seat1)) + Number(Boolean(slot.seat2));
      return used < MAX_PER_SLOT && !isPastSlot(date, time);
    }).length;

    if (availableSlots === 0) {
      return 'Todos os horários estão lotados para esta data. Tente outro dia.';
    }
    return `Escolha um horário. Cada sessão dura 40 minutos e há ${MAX_PER_SLOT} vagas por horário. ${availableSlots} horários disponíveis.`;
  }

  private bindEvents(): void {
    this.element.querySelectorAll('button[data-time]').forEach(button => {
      button.addEventListener('click', () => {
        const time = (button as HTMLButtonElement).dataset.time!;
        this.props.onSelect(time);
      });
    });
  }

  getElement(): HTMLElement {
    return this.element;
  }

  update(props: Partial<SlotPickerProps>): void {
    Object.assign(this.props, props);
    const newElement = this.render();
    this.element.replaceWith(newElement);
    this.element = newElement;
    this.bindEvents();
  }
}