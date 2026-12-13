/** Booking page component */

import { Header } from '../components/Header';
import { SlotPicker } from '../components/SlotPicker';
import { BookingForm } from '../components/BookingForm';
import { createStore } from '../store';
import { 
  SERVICES, TIME_SLOTS, MAX_PER_SLOT, BUSINESS_CONFIG 
} from '../utils/booking-config';
import { 
  todayISO, nextWorkingDay, addDaysISO, isWorkingDay, formatDateLong, slotEnd 
} from '../utils/date';
import { 
  getQueryParam, formatPhone, whatsappHref, escapeHtml 
} from '../utils/validation';
import type { Booking, SlotAvailability } from '../types';

export class BookingPage {
  private element: HTMLElement;
  private header: Header;
  private store: any = null;
  private selectedDate = '';
  private selectedTime = '';
  private selectedServiceId = '';
  private availability: SlotAvailability = {};
  private booking: Booking | null = null;
  private slotPicker: SlotPicker | null = null;
  private bookingForm: BookingForm | null = null;

  // DOM elements
  private els: {
    modeNotice: HTMLElement | null;
    setupNotice: HTMLElement | null;
    dateInput: HTMLInputElement | null;
    dateHint: HTMLElement | null;
    slotsContainer: HTMLElement | null;
    slotsHint: HTMLElement | null;
    formPanel: HTMLElement | null;
    successPanel: HTMLElement | null;
    successDetails: HTMLElement | null;
    cancelUrl: HTMLInputElement | null;
    copyCancel: HTMLButtonElement | null;
    copyFeedback: HTMLElement | null;
    newBooking: HTMLButtonElement | null;
    successWa: HTMLAnchorElement | null;
  } = {
    modeNotice: null,
    setupNotice: null,
    dateInput: null,
    dateHint: null,
    slotsContainer: null,
    slotsHint: null,
    formPanel: null,
    successPanel: null,
    successDetails: null,
    cancelUrl: null,
    copyCancel: null,
    copyFeedback: null,
    newBooking: null,
    successWa: null,
  };

  constructor() {
    this.header = new Header({ currentPage: 'agendamento', showBookingCTA: false });
    this.element = this.render();
    this.bindEvents();
    this.init();
  }

  private render(): HTMLElement {
    const main = document.createElement('main');
    main.id = 'conteudo';
    main.className = 'container booking-main';
    main.innerHTML = `
      ${this.header.getElement().outerHTML}

      <section class="booking-hero">
        <p class="eyebrow">Agenda online</p>
        <h1>Reserve seu <span>horário.</span></h1>
        <p>Escolha o dia, o horário e o serviço. Atendemos de segunda a sábado, das 08h às 18h, com sessões de 40 minutos.</p>
      </section>

      <div id="modeNotice" class="notice notice-info" role="status" hidden></div>
      <div id="setupNotice" class="notice notice-warn" role="alert" hidden></div>

      <div id="bookingArea">
        <div class="booking-grid">
          <section class="panel" aria-labelledby="dateTitle">
            <span class="step">01</span>
            <h2 id="dateTitle">Escolha o dia</h2>
            <label class="field" for="date">Data
              <input type="date" id="date" name="date" required>
            </label>
            <p class="hint" id="dateHint">Segunda a sábado, das 08h às 18h.</p>
          </section>

          <section aria-labelledby="timeTitle" id="timePanel">
            <!-- SlotPicker will be mounted here -->
          </section>
        </div>

        <section class="panel panel--form" id="formPanel" aria-labelledby="dataTitle" hidden>
          <!-- BookingForm will be mounted here -->
        </section>

        <section class="panel panel--success" id="successPanel" aria-labelledby="successTitle" hidden>
          <div class="success-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6"/></svg>
          </div>
          <p class="eyebrow">Agendamento confirmado</p>
          <h2 id="successTitle">Seu horário está reservado.</h2>
          <p class="hint">Guarde o link de cancelamento abaixo. Se precisar desmarcar, use ele para liberar o horário.</p>

          <div class="success-details" id="successDetails"></div>

          <div class="cancel-box">
            <label for="cancelUrl">Link de cancelamento</label>
            <div class="cancel-row">
              <input id="cancelUrl" type="text" readonly>
              <button class="btn btn-outline" type="button" id="copyCancel">Copiar</button>
            </div>
            <p class="copy-feedback" id="copyFeedback" aria-live="polite"></p>
          </div>

          <div class="btn-group form-actions">
            <a class="btn btn-primary" id="successWa" href="#" target="_blank" rel="noopener">Confirmar no WhatsApp</a>
            <button class="btn btn-outline" type="button" id="newBooking">Fazer outro agendamento</button>
          </div>
        </section>
      </div>

      <footer class="booking-footer">
        <div class="container footer-inner">
          <span>Barbearia do Sheik · Unaí/MG</span>
          <nav class="footer-links" aria-label="Navegação do rodapé">
            <a href="index.html">Início</a>
            <a href="index.html#servicos">Serviços</a>
            <a href="index.html#contato">Contato</a>
          </nav>
        </div>
      </footer>
    `;

    const headerClone = main.querySelector('.site-header');
    if (headerClone) headerClone.replaceWith(this.header.getElement());

    this.cacheElements(main);
    return main;
  }

  private cacheElements(root: HTMLElement): void {
    this.els.modeNotice = root.querySelector('#modeNotice');
    this.els.setupNotice = root.querySelector('#setupNotice');
    this.els.dateInput = root.querySelector('#date');
    this.els.dateHint = root.querySelector('#dateHint');
    this.els.slotsContainer = root.querySelector('#timePanel');
    this.els.slotsHint = root.querySelector('#slotsHint');
    this.els.formPanel = root.querySelector('#formPanel');
    this.els.successPanel = root.querySelector('#successPanel');
    this.els.successDetails = root.querySelector('#successDetails');
    this.els.cancelUrl = root.querySelector('#cancelUrl');
    this.els.copyCancel = root.querySelector('#copyCancel');
    this.els.copyFeedback = root.querySelector('#copyFeedback');
    this.els.newBooking = root.querySelector('#newBooking');
    this.els.successWa = root.querySelector('#successWa');
  }

  private async init(): Promise<void> {
    // Load store
    try {
      const { loadStoreConfig } = await import('../store');
      const config = await loadStoreConfig();
      this.store = await createStore(config);
      
      if (this.store.getMode() === 'demo') {
        this.showDemoNotice();
      }
    } catch (error) {
      console.error('Store init error:', error);
      this.showSetupNotice();
      return;
    }

    // Setup date limits
    this.setupDateLimits();

    // Check for pre-selected service from URL
    const serviceParam = getQueryParam('servico');
    const service = SERVICES.find(s => s.name === serviceParam);
    if (service) {
      this.selectedServiceId = service.id;
    }

    // Set default date
    const today = todayISO();
    const lastSlot = TIME_SLOTS[TIME_SLOTS.length - 1];
    this.selectedDate = isWorkingDay(today) && !this.isPastSlot(today, lastSlot)
      ? today
      : nextWorkingDay(addDaysISO(today, 1));
    
    if (this.els.dateInput) {
      this.els.dateInput.value = this.selectedDate;
    }

    await this.loadAvailability();
    this.mountSlotPicker();
  }

  private setupDateLimits(): void {
    const today = todayISO();
    if (this.els.dateInput) {
      this.els.dateInput.min = today;
      this.els.dateInput.max = addDaysISO(today, 60);
    }
  }

  private async loadAvailability(): Promise<void> {
    if (!this.selectedDate || !this.store) return;

    if (this.selectedDate < todayISO()) {
      this.setDateHint('Escolha uma data a partir de hoje.');
      this.renderEmptySlots('Não é possível agendar em uma data passada.');
      return;
    }

    if (!isWorkingDay(this.selectedDate)) {
      this.setDateHint('Domingos fechados. Escolha de segunda a sábado.');
      this.renderEmptySlots('Não há atendimento neste dia.');
      return;
    }

    this.setDateHint('Segunda a sábado, das 08h às 18h.');
    this.setSlotsHint('Carregando horários...');
    this.renderLoadingSlots();

    try {
      this.availability = await this.store.getSlotAvailability(this.selectedDate);
      this.slotPicker?.update({
        availability: this.availability,
        date: this.selectedDate,
        selectedTime: this.selectedTime,
        isLoading: false,
      });
      this.setSlotsHint(this.getSlotsHintText());
    } catch (error) {
      console.error(error);
      this.slotPicker?.update({ isLoading: false });
      this.setSlotsHint('Não foi possível carregar os horários. Tente novamente.');
    }
  }

  private mountSlotPicker(): void {
    if (!this.els.slotsContainer) return;

    this.slotPicker = new SlotPicker({
      date: this.selectedDate,
      availability: this.availability,
      selectedTime: this.selectedTime,
      onSelect: (time) => this.selectTime(time),
    });

    this.els.slotsContainer.appendChild(this.slotPicker.getElement());
  }

  private selectTime(time: string): void {
    this.selectedTime = time;
    this.showForm();
  }

  private showForm(): void {
    if (!this.els.formPanel || !this.store) return;

    this.bookingForm = new BookingForm({
      services: [...SERVICES],
      selectedServiceId: this.selectedServiceId,
      selectedDate: this.selectedDate,
      selectedTime: this.selectedTime,
      onSubmit: (data) => this.handleSubmit(data),
      onCancel: () => this.resetBooking(),
    });

    this.els.formPanel.appendChild(this.bookingForm.getElement());
    this.els.formPanel.hidden = false;
    this.els.formPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  private async handleSubmit(data: {
    name: string;
    phone: string;
    serviceId: string;
    notes: string;
    consent: boolean;
  }): Promise<void> {
    if (!this.store || !this.selectedTime) return;

    const service = SERVICES.find(s => s.id === data.serviceId);
    if (!service) throw new Error('Serviço inválido');

    try {
      this.booking = await this.store.createBooking({
        date: this.selectedDate,
        time: this.selectedTime,
        name: data.name,
        phone: data.phone,
        service: service.name,
        serviceId: service.id,
        notes: data.notes,
      });

      this.showSuccess();
      await this.loadAvailability();
    } catch (error: any) {
      if (error.code === 'SLOT_FULL') {
        throw new Error('Esse horário acabou de ser preenchido. Escolha outro horário.');
      }
      throw error;
    }
  }

  private showSuccess(): void {
    if (!this.booking || !this.els.successPanel || !this.els.successDetails || !this.els.cancelUrl) return;

    const params = new URLSearchParams({
      id: this.booking.id,
      token: this.booking.cancelToken,
      seat: String(this.booking.seat),
      date: this.booking.date,
      time: this.booking.time,
      service: this.booking.service,
    });
    const cancelUrl = new URL('cancelar.html', window.location.href);
    cancelUrl.search = params.toString();

    this.els.successDetails.innerHTML = `
      <div><span>Nome</span><strong>${escapeHtml(this.booking.name)}</strong></div>
      <div><span>Data</span><strong>${escapeHtml(formatDateLong(this.booking.date))}</strong></div>
      <div><span>Horário</span><strong>${this.booking.time} – ${slotEnd(this.booking.time)}</strong></div>
      <div><span>Serviço</span><strong>${escapeHtml(this.booking.service)}</strong></div>
      <div><span>WhatsApp</span><strong>${escapeHtml(formatPhone(this.booking.phone))}</strong></div>
    `;

    this.els.cancelUrl.value = cancelUrl.href;
    
    if (this.els.successWa) {
      this.els.successWa.href = whatsappHref(
        BUSINESS_CONFIG.whatsapp,
        `Olá! Acabei de agendar ${this.booking.service} para ${formatDateLong(this.booking.date)} às ${this.booking.time}. Meu nome é ${this.booking.name}.`
      );
    }

    if (this.els.formPanel) this.els.formPanel.hidden = true;
    this.els.successPanel.hidden = false;
    this.els.copyFeedback!.textContent = '';
    this.els.successPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  private resetBooking(): void {
    this.selectedTime = '';
    this.booking = null;
    
    if (this.els.successPanel) this.els.successPanel.hidden = true;
    if (this.els.formPanel) this.els.formPanel.hidden = true;
    if (this.bookingForm) this.bookingForm = null;
    
    this.els.slotsContainer?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    this.loadAvailability();
  }

  private async copyCancelLink(): Promise<void> {
    if (!this.els.cancelUrl || !this.els.copyFeedback) return;

    try {
      await navigator.clipboard.writeText(this.els.cancelUrl.value);
      this.els.copyFeedback.textContent = 'Link copiado.';
    } catch {
      this.els.cancelUrl.select();
      document.execCommand('copy');
      this.els.copyFeedback.textContent = 'Link copiado.';
    }
  }

  private bindEvents(): void {
    // Date change
    this.els.dateInput?.addEventListener('change', async () => {
      this.selectedDate = this.els.dateInput!.value;
      this.selectedTime = '';
      this.els.formPanel!.hidden = true;
      this.els.successPanel!.hidden = true;
      if (this.bookingForm) this.bookingForm = null;
      await this.loadAvailability();
    });

    // Copy cancel link
    this.els.copyCancel?.addEventListener('click', () => this.copyCancelLink());

    // New booking
    this.els.newBooking?.addEventListener('click', () => this.resetBooking());
  }

  // Helper methods
  private setDateHint(text: string): void {
    if (this.els.dateHint) this.els.dateHint.textContent = text;
  }

  private setSlotsHint(text: string): void {
    // Re-query: the hint lives inside SlotPicker, mounted after cacheElements
    this.els.slotsHint = this.element.querySelector('#slotsHint');
    if (this.els.slotsHint) this.els.slotsHint.textContent = text;
  }

  private renderLoadingSlots(): void {
    if (this.slotPicker) {
      this.slotPicker.update({ isLoading: true });
    }
  }

  private renderEmptySlots(message: string): void {
    if (this.slotPicker) {
      this.slotPicker.update({ 
        availability: {}, 
        isLoading: false 
      });
    }
    this.setSlotsHint(message);
  }

  private getSlotsHintText(): string {
    const availableSlots = TIME_SLOTS.filter(time => {
      const slot = this.availability[time] || { seat1: null, seat2: null };
      const used = Number(Boolean(slot.seat1)) + Number(Boolean(slot.seat2));
      return used < MAX_PER_SLOT && !this.isPastSlot(this.selectedDate, time);
    }).length;

    if (availableSlots === 0) {
      return 'Todos os horários estão lotados para esta data. Tente outro dia.';
    }
    return `Escolha um horário. Cada sessão dura 40 minutos e há ${MAX_PER_SLOT} vagas por horário. ${availableSlots} horários disponíveis.`;
  }

  private isPastSlot(date: string, time: string): boolean {
    const today = todayISO();
    if (date !== today) return false;
    const [hours, minutes] = time.split(':').map(Number);
    const slot = new Date();
    slot.setHours(hours, minutes, 0, 0);
    return slot.getTime() <= Date.now();
  }

  private showDemoNotice(): void {
    if (this.els.modeNotice) {
      this.els.modeNotice.hidden = false;
      this.els.modeNotice.textContent = 'Modo demonstração local: os agendamentos ficam somente neste navegador. Configure o Firebase para valer no site publicado.';
    }
  }

  private showSetupNotice(): void {
    if (this.els.setupNotice) {
      this.els.setupNotice.hidden = false;
      this.els.setupNotice.innerHTML = `O agendamento online ainda está em configuração. Fale com a barbearia pelo <a href="${whatsappHref(BUSINESS_CONFIG.whatsapp, 'Olá! Gostaria de agendar um horário na Barbearia do Sheik.')}" target="_blank" rel="noopener">WhatsApp</a> para reservar.`;
    }
    if (this.els.dateInput) this.els.dateInput.disabled = true;
  }

  getElement(): HTMLElement {
    return this.element;
  }

  mount(target: HTMLElement): void {
    target.appendChild(this.element);
  }
}