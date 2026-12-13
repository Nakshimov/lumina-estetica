/** Cancel booking page */

import { Header } from '../components/Header';
import { createStore } from '../store';
import { formatDateLong } from '../utils/date';
import { escapeHtml } from '../utils/validation';
import type { Booking } from '../types';

export class CancelPage {
  private element: HTMLElement;
  private header: Header;
  private store: any = null;
  private booking: Booking | null = null;

  // Cached panel elements
  private formPanel: HTMLElement | null = null;
  private confirmPanel: HTMLElement | null = null;
  private successPanel: HTMLElement | null = null;
  private errorPanel: HTMLElement | null = null;

  constructor() {
    this.header = new Header({ currentPage: 'cancelar', showBookingCTA: false });
    this.element = this.render();
    this.cachePanels();
    this.init();
  }

  private render(): HTMLElement {
    const main = document.createElement('main');
    main.id = 'conteudo';
    main.className = 'container booking-main';
    main.innerHTML = `
      ${this.header.getElement().outerHTML}

      <section class="booking-hero">
        <p class="eyebrow">Cancelamento</p>
        <h1>Cancelar <span>agendamento.</span></h1>
        <p>Insira o link de cancelamento ou use o link que recebeu por WhatsApp/e-mail.</p>
      </section>

      <div id="cancelArea">
        <div class="panel" id="formPanel">
          <span class="step">01</span>
          <h2>Link de cancelamento</h2>
          <p class="hint">Cole abaixo o link de cancelamento que você recebeu.</p>
          
          <label class="field" for="cancelUrl">Link de cancelamento
            <input type="url" id="cancelUrl" name="cancelUrl" required placeholder="https://...">
          </label>
          
          <div class="btn-group form-actions">
            <button class="btn btn-primary" type="button" id="loadBtn">Carregar agendamento</button>
            <a class="btn btn-outline" href="agendamento.html">Voltar ao agendamento</a>
          </div>
        </div>

        <div class="panel panel--form" id="confirmPanel" hidden>
          <span class="step">02</span>
          <h2>Confirmar cancelamento</h2>
          <p class="hint">Verifique os dados abaixo e confirme o cancelamento.</p>

          <div class="success-details" id="bookingDetails"></div>

          <div class="btn-group form-actions">
            <button class="btn btn-danger" type="button" id="confirmCancelBtn">Sim, cancelar agendamento</button>
            <button class="btn btn-outline" type="button" id="backBtn">Voltar</button>
          </div>
        </div>

        <div class="panel panel--success" id="successPanel" hidden>
          <div class="success-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6"/></svg>
          </div>
          <p class="eyebrow">Cancelado com sucesso</p>
          <h2>Seu agendamento foi cancelado.</h2>
          <p class="hint">O horário foi liberado para outros clientes.</p>

          <div class="btn-group form-actions">
            <a class="btn btn-primary" href="agendamento.html">Fazer novo agendamento</a>
            <a class="btn btn-outline" href="index.html">Voltar ao site</a>
          </div>
        </div>

        <div class="panel" id="errorPanel" hidden>
          <p class="eyebrow">Erro</p>
          <h2>Não foi possível cancelar.</h2>
          <p class="hint" id="errorMessage"></p>
          <div class="btn-group form-actions">
            <a class="btn btn-primary" href="agendamento.html">Tentar agendar novamente</a>
            <a class="btn btn-outline" href="index.html">Voltar ao site</a>
          </div>
        </div>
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

    return main;
  }

  private cachePanels(): void {
    this.formPanel = this.element.querySelector('#formPanel') as HTMLElement;
    this.confirmPanel = this.element.querySelector('#confirmPanel') as HTMLElement;
    this.successPanel = this.element.querySelector('#successPanel') as HTMLElement;
    this.errorPanel = this.element.querySelector('#errorPanel') as HTMLElement;
  }

  private async init(): Promise<void> {
    try {
      const { loadStoreConfig } = await import('../store');
      const config = await loadStoreConfig();
      this.store = await createStore(config);
    } catch (error) {
      console.error('Store init error:', error);
    }

    this.bindEvents();
    
    // Auto-load if URL has parameters
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('id') && urlParams.has('token')) {
      const cancelUrl = window.location.href;
      (this.element.querySelector('#cancelUrl') as HTMLInputElement).value = cancelUrl;
      await this.loadBooking(cancelUrl);
    }
  }

  private bindEvents(): void {
    const loadBtn = this.element.querySelector('#loadBtn') as HTMLButtonElement;
    const confirmBtn = this.element.querySelector('#confirmCancelBtn') as HTMLButtonElement;
    const backBtn = this.element.querySelector('#backBtn') as HTMLButtonElement;

    loadBtn?.addEventListener('click', () => this.handleLoad());
    confirmBtn?.addEventListener('click', () => this.handleConfirm());
    backBtn?.addEventListener('click', () => this.showForm());
  }

  private async handleLoad(): Promise<void> {
    const input = this.element.querySelector('#cancelUrl') as HTMLInputElement;
    const url = input?.value?.trim();
    
    if (!url) {
      alert('Por favor, cole o link de cancelamento.');
      return;
    }

    await this.loadBooking(url);
  }

  private async loadBooking(cancelUrl: string): Promise<void> {
    try {
      const url = new URL(cancelUrl);
      const id = url.searchParams.get('id');
      const token = url.searchParams.get('token');
      
      if (!id || !token) {
        throw new Error('Link de cancelamento inválido.');
      }

      if (!this.store) {
        throw new Error('Sistema indisponível. Tente novamente.');
      }

      this.booking = await this.store.getBookingByCancelToken(token);
      
      if (!this.booking || this.booking.id !== id) {
        throw new Error('Agendamento não encontrado ou link inválido.');
      }

      if (this.booking.status === 'cancelled') {
        throw new Error('Este agendamento já foi cancelado.');
      }

      this.showConfirm();
    } catch (error) {
      this.showError((error as Error).message);
    }
  }

  private showConfirm(): void {
    if (!this.booking) return;

    const details = this.element.querySelector('#bookingDetails');
    if (details) {
      details.innerHTML = `
        <div><span>Nome</span><strong>${escapeHtml(this.booking.name)}</strong></div>
        <div><span>Data</span><strong>${escapeHtml(formatDateLong(this.booking.date))}</strong></div>
        <div><span>Horário</span><strong>${this.booking.time} – ${this.getSlotEnd(this.booking.time)}</strong></div>
        <div><span>Serviço</span><strong>${escapeHtml(this.booking.service)}</strong></div>
      `;
    }

    this.hideAllPanels();
    this.confirmPanel!.hidden = false;
  }

  private showForm(): void {
    this.hideAllPanels();
    this.formPanel!.hidden = false;
  }

  private async handleConfirm(): Promise<void> {
    if (!this.booking || !this.store) return;

    const confirmBtn = this.element.querySelector('#confirmCancelBtn') as HTMLButtonElement;
    const originalText = confirmBtn.textContent;
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Cancelando...';

    try {
      await this.store.cancelBooking(this.booking.id, this.booking.cancelToken);
      this.showSuccess();
    } catch (error) {
      console.error(error);
      this.showError('Não foi possível cancelar. Tente novamente.');
    } finally {
      confirmBtn.disabled = false;
      confirmBtn.textContent = originalText;
    }
  }

  private showSuccess(): void {
    this.hideAllPanels();
    this.successPanel!.hidden = false;
  }

  private showError(message: string): void {
    const errorMessage = this.element.querySelector('#errorMessage');
    if (errorMessage) errorMessage.textContent = message;
    this.hideAllPanels();
    this.errorPanel!.hidden = false;
  }

  private hideAllPanels(): void {
    this.formPanel!.hidden = true;
    this.confirmPanel!.hidden = true;
    this.successPanel!.hidden = true;
    this.errorPanel!.hidden = true;
  }

  private getSlotEnd(time: string): string {
    const [hours, minutes] = time.split(':').map(Number);
    const total = hours * 60 + minutes + 40;
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  getElement(): HTMLElement {
    return this.element;
  }

  mount(target: HTMLElement): void {
    target.appendChild(this.element);
  }
}

// Auto-mount if running directly
const app = document.getElementById('app');
if (app) {
  const page = new CancelPage();
  page.mount(app);
}