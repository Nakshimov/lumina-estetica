/** Booking form component */

import type { BookingFormData, Service } from '../types';
import { validateName, validatePhone, validateRequired, formatPhone, escapeHtml, whatsappHref } from '../utils/validation';
import { slotEnd } from '../utils/date';

export interface BookingFormProps {
  services: Service[];
  selectedServiceId?: string;
  selectedDate: string;
  selectedTime: string;
  onSubmit: (data: BookingFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  error?: string;
}

export class BookingForm {
  private element: HTMLElement;
  private form: HTMLFormElement | null = null;

  constructor(private props: BookingFormProps) {
    this.element = this.render();
    this.bindEvents();
  }

  private render(): HTMLElement {
    const { services, selectedServiceId, isLoading, error } = this.props;

    const div = document.createElement('div');
    div.className = 'panel panel--form';
    div.innerHTML = `
      <span class="step">03</span>
      <h2 id="dataTitle">Seus dados</h2>
      <div class="selection-summary" id="selectionSummary"></div>

      <form id="bookingForm" novalidate>
        <div class="form-grid">
          <label class="field" for="name">Nome completo
            <input id="name" name="name" type="text" autocomplete="name" maxlength="80" required placeholder="Como podemos te chamar?">
          </label>
          <label class="field" for="phone">WhatsApp
            <input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" required placeholder="(61) 99999-9999">
          </label>
          <label class="field span-2" for="service">Serviço
            <select id="service" name="service" required>
              <option value="">Selecione o serviço</option>
              ${services.map(s => `
                <option value="${escapeHtml(s.id)}" ${s.id === selectedServiceId ? 'selected' : ''}>
                  ${escapeHtml(s.name)} — R$ ${s.price.toLocaleString('pt-BR')}
                </option>
              `).join('')}
            </select>
          </label>
          <label class="field span-2" for="notes">Observações (opcional)
            <textarea id="notes" name="notes" maxlength="500" rows="3" placeholder="Alguma preferência ou informação importante?"></textarea>
          </label>
          <div class="honeypot" aria-hidden="true">
            <label for="website">Não preencha este campo</label>
            <input id="website" name="website" type="text" tabindex="-1" autocomplete="off">
          </div>
        </div>

        <div class="checkbox consent">
          <input type="checkbox" id="consent" name="consent" value="on" required>
          <label for="consent">Autorizo o uso do meu nome e WhatsApp apenas para organizar este agendamento.</label>
        </div>

        ${error ? `<p class="form-error" id="formError" role="alert">${escapeHtml(error)}</p>` : '<p class="form-error" id="formError" role="alert" hidden></p>'}

        <div class="btn-group form-actions">
          <button class="btn btn-primary" type="submit" id="submitBtn" ${isLoading ? 'disabled' : ''}>
            ${isLoading ? '<span class="spinner" aria-hidden="true"></span> Reservando...' : 'Confirmar agendamento'}
          </button>
          <a class="btn btn-outline" id="waFallback" href="#" target="_blank" rel="noopener">Falar no WhatsApp</a>
        </div>
      </form>
    `;

    this.updateSelectionSummary(div);
    this.updateWhatsAppLink(div);
    return div;
  }

  private updateSelectionSummary(container: HTMLElement): void {
    const { selectedDate, selectedTime } = this.props;
    const service = this.props.services.find(s => s.id === this.props.selectedServiceId);
    
    const summary = container.querySelector('#selectionSummary');
    if (summary) {
      summary.innerHTML = `
        <div><span>Data</span><strong>${escapeHtml(this.formatDateLong(selectedDate))}</strong></div>
        <div><span>Horário</span><strong>${selectedTime} – ${slotEnd(selectedTime)}</strong></div>
        <div><span>Serviço</span><strong>${escapeHtml(service?.name || 'Serviço a confirmar')}</strong></div>
      `;
    }
  }

  private updateWhatsAppLink(container: HTMLElement): void {
    const link = container.querySelector('#waFallback') as HTMLAnchorElement;
    if (link) {
      link.href = whatsappHref(
        '5511999999999',
        'Olá! Gostaria de agendar um horário na Barbearia do Sheik.'
      );
    }
  }

  private formatDateLong(iso: string): string {
    const date = new Date(iso + 'T12:00:00');
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).replace(/^\w/, c => c.toUpperCase());
  }

  private bindEvents(): void {
    this.form = this.element.querySelector('#bookingForm');
    const phoneInput = this.element.querySelector('#phone') as HTMLInputElement;

    phoneInput?.addEventListener('blur', () => {
      if (phoneInput.value) {
        phoneInput.value = formatPhone(phoneInput.value);
      }
    });

    this.form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await this.handleSubmit();
    });
  }

  private async handleSubmit(): Promise<void> {
    if (!this.form) return;

    const formData = new FormData(this.form);
    const website = formData.get('website') as string;
    if (website) return; // honeypot

    const name = (formData.get('name') as string)?.trim() || '';
    const phone = (formData.get('phone') as string) || '';
    const serviceId = (formData.get('service') as string) || '';
    const notes = (formData.get('notes') as string) || '';
    const consent = formData.get('consent') === 'on';

    // Validation
    const nameValidation = validateName(name);
    if (!nameValidation.valid) {
      this.showError(nameValidation.error!);
      return;
    }

    const phoneValidation = validatePhone(phone);
    if (!phoneValidation.valid) {
      this.showError(phoneValidation.error!);
      return;
    }

    const serviceValidation = validateRequired(serviceId, 'Serviço');
    if (!serviceValidation.valid) {
      this.showError(serviceValidation.error!);
      return;
    }

    if (!consent) {
      this.showError('Marque a autorização para usar seus dados neste agendamento.');
      return;
    }

    const submitBtn = this.element.querySelector('#submitBtn') as HTMLButtonElement;
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Reservando...';
    this.hideError();

    try {
      await this.props.onSubmit({
        name,
        phone,
        serviceId,
        notes,
        consent,
      });
    } catch (error) {
      this.showError((error as Error).message || 'Não foi possível concluir o agendamento.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  }

  showError(message: string): void {
    const errorEl = this.element.querySelector('#formError') as HTMLElement;
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }
  }

  hideError(): void {
    const errorEl = this.element.querySelector('#formError') as HTMLElement;
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }
  }

  getElement(): HTMLElement {
    return this.element;
  }

  update(props: Partial<BookingFormProps>): void {
    Object.assign(this.props, props);
    const newElement = this.render();
    this.element.replaceWith(newElement);
    this.element = newElement;
    this.bindEvents();
  }
}