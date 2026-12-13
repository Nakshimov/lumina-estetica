/** Admin page component */

import { Header } from '../components/Header';
import { createStore } from '../store';
import { 
  SERVICES, TIME_SLOTS, BUSINESS_CONFIG, STATUS_LABELS 
} from '../utils/booking-config';
import { 
  todayISO, addDaysISO, formatDateLong 
} from '../utils/date';
import { escapeHtml, whatsappHref, formatPhone } from '../utils/validation';
import type { Booking, BookingStatus, SlotAvailability } from '../types';

const STAFF_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD ?? 'sheik2026';

type AdminView = 'grid' | 'list';

export class AdminPage {
  private element: HTMLElement;
  private header: Header;
  private store: any = null;
  private bookings: Booking[] = [];
  private availability: SlotAvailability = {};
  private currentDate = todayISO();
  private currentStatus: BookingStatus | 'all' = 'all';
  private currentView: AdminView = 'grid';
  private editingBooking: Booking | null = null;

  private els: {
    loginView: HTMLElement | null;
    dashboardView: HTMLElement | null;
    loginForm: HTMLFormElement | null;
    loginError: HTMLElement | null;
    adminDate: HTMLInputElement | null;
    statusFilter: HTMLSelectElement | null;
    viewTabs: HTMLElement | null;
    bookingsList: HTMLElement | null;
    gridContainer: HTMLElement | null;
    summary: HTMLElement | null;
    listMessage: HTMLElement | null;
    modal: HTMLElement | null;
    modalTitle: HTMLElement | null;
    adminBookingForm: HTMLFormElement | null;
    modalError: HTMLElement | null;
    setupNotice: HTMLElement | null;
    demoNotice: HTMLElement | null;
    demoClear: HTMLButtonElement | null;
    dateLabel: HTMLElement | null;
  } = {
    loginView: null, dashboardView: null, loginForm: null, loginError: null,
    adminDate: null, statusFilter: null, viewTabs: null, bookingsList: null,
    gridContainer: null, summary: null, listMessage: null, modal: null,
    modalTitle: null, adminBookingForm: null, modalError: null, setupNotice: null,
    demoNotice: null, demoClear: null, dateLabel: null,
  };

  constructor() {
    this.header = new Header({ currentPage: 'admin', showBookingCTA: false });
    this.element = this.render();
    this.bindEvents();
    this.checkAuth();
  }

  private render(): HTMLElement {
    const main = document.createElement('main');
    main.id = 'conteudo';
    main.className = 'container admin-main';
    main.innerHTML = `
      ${this.header.getElement().outerHTML}

      <div id="setupNotice" class="notice notice-warn" role="alert" hidden></div>

      <div id="demoNotice" class="notice notice-info demo-bar" role="status" hidden>
        <span>Modo demonstração local. Os dados ficam somente neste navegador.</span>
        <button type="button" class="btn btn-sm btn-danger" id="demoClear" hidden>Limpar dados</button>
      </div>

      <section id="loginView">
        <div class="login-wrap">
          <div class="login-card">
            <p class="eyebrow">Acesso restrito</p>
            <h1>Painel da equipe</h1>
            <p>Entre com a senha compartilhada para ver, editar e cancelar os agendamentos.</p>
            <form id="loginForm" novalidate>
              <label class="field" for="staffPassword">Senha da equipe
                <input id="staffPassword" type="password" autocomplete="current-password" required placeholder="Digite a senha">
              </label>
              <p class="form-error" id="loginError" role="alert" hidden></p>
              <button class="btn btn-primary" type="submit" id="loginBtn">Entrar</button>
            </form>
            <div class="btn-group" style="margin-top: 12px; justify-content: center;">
              <button type="button" class="btn btn-outline" id="clearSessionBtn">Limpar sessão salva</button>
            </div>
            <p class="login-note">Se você não é funcionário, volte ao site. Este painel não aparece na navegação pública.</p>
          </div>
        </div>
      </section>

      <section id="dashboardView" hidden>
        <div class="admin-top">
          <div>
            <p class="eyebrow">Agenda</p>
            <h1>Painel da equipe</h1>
            <p>Visualize, edite e gerencie todos os agendamentos.</p>
          </div>
          <div class="admin-actions">
            <button class="btn btn-primary" type="button" id="newBookingBtn">Novo agendamento</button>
            <button class="btn btn-outline" type="button" id="logoutBtn">Sair</button>
          </div>
        </div>

        <div class="admin-toolbar">
          <div class="toolbar-group">
            <label class="field" for="adminDate">Dia
              <input id="adminDate" type="date">
            </label>
            <button class="btn btn-sm btn-outline" type="button" id="todayBtn">Hoje</button>
            <button class="btn btn-sm btn-outline" type="button" id="tomorrowBtn">Amanhã</button>
          </div>
          <div class="toolbar-group">
            <label class="field" for="statusFilter">Status
              <select id="statusFilter">
                <option value="all">Todos</option>
                <option value="confirmed">Confirmados</option>
                <option value="cancelled">Cancelados</option>
                <option value="completed">Concluídos</option>
                <option value="no_show">Não compareceram</option>
              </select>
            </label>
            <button class="btn btn-sm btn-outline" type="button" id="refreshBtn">Atualizar</button>
          </div>
        </div>

        <div class="day-head">
          <h2 id="dateLabel">Agenda do dia</h2>
          <span>Horários de 40 min · até 2 atendimentos por horário</span>
        </div>

        <div class="summary" id="summary" aria-live="polite"></div>

        <div class="view-tabs" id="viewTabs" role="tablist" aria-label="Visualização">
          <button class="tab-btn active" role="tab" data-view="grid" aria-selected="true">Grade de Horários</button>
          <button class="tab-btn" role="tab" data-view="list" aria-selected="false">Lista Detalhada</button>
        </div>

        <p class="notice" id="listMessage" hidden></p>

        <div id="gridView" role="tabpanel" aria-labelledby="grid-tab">
          <div class="grid-container" id="gridContainer"></div>
        </div>

        <div id="listView" role="tabpanel" aria-labelledby="list-tab" hidden>
          <div class="bookings-list" id="bookingsList"></div>
        </div>

        <footer class="admin-footer">
          <span>Barbearia do Sheik · Painel interno</span>
          <span>Os dados são visíveis apenas para a equipe autenticada.</span>
        </footer>
      </section>

      <div class="modal-overlay" id="bookingModal" hidden>
        <div class="modal-backdrop" data-close></div>
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
          <button class="modal-close" type="button" data-close aria-label="Fechar">×</button>
          <h2 id="modalTitle">Novo agendamento</h2>
          <form id="adminBookingForm" novalidate>
            <input type="hidden" id="editId" name="editId">
            <div class="form-grid">
              <label class="field" for="fName">Nome do cliente
                <input id="fName" name="fName" type="text" maxlength="80" required autocomplete="off">
              </label>
              <label class="field" for="fPhone">WhatsApp
                <input id="fPhone" name="fPhone" type="tel" inputmode="tel" maxlength="16" required autocomplete="off" placeholder="(61) 99999-9999">
              </label>
              <label class="field" for="fService">Serviço
                <select id="fService" name="fService" required>
                  ${SERVICES.map(s => `<option value="${s.id}">${s.name} — R$ ${s.price}</option>`).join('')}
                </select>
              </label>
              <label class="field" for="fStatus">Status
                <select id="fStatus" name="fStatus">
                  ${Object.entries(STATUS_LABELS).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}
                </select>
              </label>
              <label class="field" for="fDate">Data
                <input id="fDate" name="fDate" type="date" required>
              </label>
              <label class="field" for="fTime">Horário
                <select id="fTime" name="fTime" required>
                  ${TIME_SLOTS.map(t => `<option value="${t}">${t} – ${this.getSlotEnd(t)}</option>`).join('')}
                </select>
              </label>
              <label class="field span-2" for="fNotes">Observações
                <textarea id="fNotes" name="fNotes" rows="2" maxlength="500" placeholder="Preferências, encaixe, observações..."></textarea>
              </label>
            </div>
            <p class="modal-seat-note">A cadeira é escolhida automaticamente entre as duas vagas do horário.</p>
            <p class="form-error" id="modalError" role="alert" hidden></p>
            <div class="btn-group form-actions">
              <button class="btn btn-primary" type="submit" id="modalSubmit">Salvar</button>
              <button class="btn btn-outline" type="button" data-close>Cancelar</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const headerClone = main.querySelector('.site-header');
    if (headerClone) headerClone.replaceWith(this.header.getElement());

    this.cacheElements(main);
    return main;
  }

  private cacheElements(root: HTMLElement): void {
    this.els.loginView = root.querySelector('#loginView');
    this.els.dashboardView = root.querySelector('#dashboardView');
    this.els.loginForm = root.querySelector('#loginForm');
    this.els.loginError = root.querySelector('#loginError');
    this.els.adminDate = root.querySelector('#adminDate');
    this.els.statusFilter = root.querySelector('#statusFilter');
    this.els.viewTabs = root.querySelector('#viewTabs');
    this.els.bookingsList = root.querySelector('#bookingsList');
    this.els.gridContainer = root.querySelector('#gridContainer');
    this.els.summary = root.querySelector('#summary');
    this.els.listMessage = root.querySelector('#listMessage');
    this.els.modal = root.querySelector('#bookingModal');
    this.els.modalTitle = root.querySelector('#modalTitle');
    this.els.adminBookingForm = root.querySelector('#adminBookingForm');
    this.els.modalError = root.querySelector('#modalError');
    this.els.setupNotice = root.querySelector('#setupNotice');
    this.els.demoNotice = root.querySelector('#demoNotice');
    this.els.demoClear = root.querySelector('#demoClear');
    this.els.dateLabel = root.querySelector('#dateLabel');
  }

  private async checkAuth(): Promise<void> {
    const saved = sessionStorage.getItem('sheik_admin_auth');
    if (saved === 'true') {
      await this.initStore();
      this.showDashboard();
    } else {
      this.showLogin();
    }
  }

  private async initStore(): Promise<void> {
    try {
      const { loadStoreConfig } = await import('../store');
      const config = await loadStoreConfig();
      this.store = await createStore(config);

      if (this.store.getMode() === 'demo') {
        this.els.demoNotice!.hidden = false;
        this.els.demoClear!.hidden = false;
      }
    } catch (error) {
      console.error('Store init error:', error);
      this.els.setupNotice!.hidden = false;
      this.els.setupNotice!.textContent = 'Erro ao conectar com o armazenamento. Verifique a configuração.';
    }

    if (this.els.adminDate) {
      this.els.adminDate.value = this.currentDate;
      this.els.adminDate.max = addDaysISO(todayISO(), 60);
    }

    await this.loadDayData();
  }

  private bindEvents(): void {
    this.els.loginForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleLogin();
    });

    this.els.dashboardView?.querySelector('#logoutBtn')?.addEventListener('click', () => this.logout());

    this.els.adminDate?.addEventListener('change', () => {
      this.currentDate = this.els.adminDate!.value;
      this.loadDayData();
    });

    this.els.statusFilter?.addEventListener('change', () => {
      this.currentStatus = this.els.statusFilter!.value as BookingStatus | 'all';
      this.renderCurrentView();
    });

    this.els.dashboardView?.querySelector('#todayBtn')?.addEventListener('click', () => {
      this.currentDate = todayISO();
      if (this.els.adminDate) this.els.adminDate.value = this.currentDate;
      this.loadDayData();
    });

    this.els.dashboardView?.querySelector('#tomorrowBtn')?.addEventListener('click', () => {
      this.currentDate = addDaysISO(todayISO(), 1);
      if (this.els.adminDate) this.els.adminDate.value = this.currentDate;
      this.loadDayData();
    });

    this.els.dashboardView?.querySelector('#refreshBtn')?.addEventListener('click', () => this.loadDayData());

    this.els.dashboardView?.querySelector('#newBookingBtn')?.addEventListener('click', () => this.openModal());

    this.els.viewTabs?.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => this.switchView((btn as HTMLButtonElement).dataset.view as AdminView));
    });

    // Modal close - event delegation on overlay + direct listeners as backup
    this.els.modal?.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.matches('[data-close]') || target.closest('[data-close]')) {
        this.closeModal();
      }
    });
    // Direct listeners on close buttons (backup)
    this.els.modal?.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => this.closeModal());
    });

    this.els.adminBookingForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleModalSubmit();
    });

    this.els.demoClear?.addEventListener('click', () => this.clearDemoData());

    // Clear session button (login screen)
    this.els.loginView?.querySelector('#clearSessionBtn')?.addEventListener('click', () => {
      sessionStorage.removeItem('sheik_admin_auth');
      this.showLogin();
    });

    // Global keyboard shortcut: Escape closes modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.els.modal?.hidden) {
        this.closeModal();
      }
    });
  }

  private handleLogin(): void {
    const password = (this.els.loginForm?.querySelector('#staffPassword') as HTMLInputElement)?.value;
    if (password === STAFF_PASSWORD) {
      sessionStorage.setItem('sheik_admin_auth', 'true');
      this.els.loginError!.hidden = true;
      this.initStore().then(() => this.showDashboard());
    } else {
      this.els.loginError!.textContent = 'Senha incorreta.';
      this.els.loginError!.hidden = false;
    }
  }

  private logout(): void {
    sessionStorage.removeItem('sheik_admin_auth');
    this.showLogin();
  }

  private showLogin(): void {
    this.els.loginView!.hidden = false;
    this.els.dashboardView!.hidden = true;
  }

  private showDashboard(): void {
    this.els.loginView!.hidden = true;
    this.els.dashboardView!.hidden = false;
  }

  private async loadDayData(): Promise<void> {
    if (!this.store) return;

    this.els.listMessage!.hidden = true;
    this.els.bookingsList!.innerHTML = '<div class="loading">Carregando...</div>';
    this.els.gridContainer!.innerHTML = '<div class="loading">Carregando...</div>';

    try {
      const [bookings, availability] = await Promise.all([
        this.store.getBookings(this.currentDate, this.currentDate),
        this.store.getSlotAvailability(this.currentDate)
      ]);
      
      this.bookings = bookings;
      this.availability = availability;
      
      this.updateDateLabel();
      this.renderCurrentView();
      this.renderSummary();
    } catch (error) {
      console.error(error);
      this.els.listMessage!.textContent = 'Erro ao carregar agendamentos.';
      this.els.listMessage!.hidden = false;
    }
  }

  private updateDateLabel(): void {
    if (this.els.dateLabel) {
      this.els.dateLabel.textContent = `Agenda de ${formatDateLong(this.currentDate)}`;
    }
  }

  private switchView(view: AdminView): void {
    this.currentView = view;
    
    const gridView = document.getElementById('gridView');
    const listView = document.getElementById('listView');
    const tabs = this.els.viewTabs?.querySelectorAll('.tab-btn');

    if (view === 'grid') {
      gridView!.hidden = false;
      listView!.hidden = true;
      tabs?.forEach(t => {
        const el = t as HTMLElement;
        el.classList.toggle('active', el.dataset.view === 'grid');
        el.setAttribute('aria-selected', el.dataset.view === 'grid' ? 'true' : 'false');
      });
    } else {
      gridView!.hidden = true;
      listView!.hidden = false;
      tabs?.forEach(t => {
        const el = t as HTMLElement;
        el.classList.toggle('active', el.dataset.view === 'list');
        el.setAttribute('aria-selected', el.dataset.view === 'list' ? 'true' : 'false');
      });
    }
  }

  private renderCurrentView(): void {
    if (this.currentView === 'grid') {
      this.renderGridView();
    } else {
      this.renderListView();
    }
  }

  private renderGridView(): void {
    if (!this.els.gridContainer) return;

    const filteredBookings = this.getFilteredBookings();
    const bookingsByTime = new Map<string, Booking[]>();
    
    for (const booking of filteredBookings) {
      if (!bookingsByTime.has(booking.time)) bookingsByTime.set(booking.time, []);
      bookingsByTime.get(booking.time)!.push(booking);
    }

    const html = TIME_SLOTS.map(time => {
      const slot = this.availability[time] || { seat1: null, seat2: null };
      const slotBookings = bookingsByTime.get(time) || [];
      const used = Number(Boolean(slot.seat1)) + Number(Boolean(slot.seat2));
      const free = 2 - used;
      const isPast = this.isPastSlot(this.currentDate, time);
      
      let statusClass = 'slot-free';
      let statusLabel = `${free} vaga${free > 1 ? 's' : ''} livre${free > 1 ? 's' : ''}`;
      
      if (used === 2) {
        statusClass = 'slot-full';
        statusLabel = 'Lotado';
      } else if (isPast && used === 0) {
        statusClass = 'slot-past';
        statusLabel = 'Passado';
      } else if (isPast) {
        statusClass = 'slot-past';
        statusLabel = `${free} vaga${free > 1 ? 's' : ''} (passado)`;
      }

      const bookingCards = slotBookings.map(b => this.renderMiniBookingCard(b)).join('');

      return `
        <div class="admin-time-slot ${statusClass}" data-time="${time}">
          <div class="slot-header">
            <span class="slot-time-label">${time} – ${this.getSlotEnd(time)}</span>
            <span class="slot-status">${statusLabel}</span>
          </div>
          <div class="slot-bookings">
            ${bookingCards || '<span class="slot-empty">Nenhum agendamento</span>'}
          </div>
          ${used < 2 && !isPast ? `
            <button class="btn btn-sm btn-primary slot-add" data-time="${time}" data-action="add">
              + Adicionar
            </button>
          ` : ''}
        </div>
      `;
    }).join('');

    this.els.gridContainer.innerHTML = html;

    this.els.gridContainer.querySelectorAll<HTMLElement>('[data-action]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        const action = target.dataset.action;
        const time = target.dataset.time;
        const id = target.dataset.id;
        
        if (action === 'edit') this.openModal(id);
        else if (action === 'delete') this.deleteBooking(id!);
        else if (action === 'cancel') this.cancelBooking(id!);
        else if (action === 'complete') this.completeBooking(id!);
        else if (action === 'noshow') this.noshowBooking(id!);
        else if (action === 'reconfirm') this.reconfirmBooking(id!);
        else if (action === 'add') this.openModalForTime(time!);
      });
    });
  }

  private renderMiniBookingCard(booking: Booking): string {
    const statusColors: Record<BookingStatus, string> = {
      confirmed: 'badge-gold',
      cancelled: 'badge-danger',
      completed: 'badge-success',
      no_show: 'badge-danger'
    };

    return `
      <div class="mini-booking-card status-${booking.status}" data-id="${booking.id}">
        <div class="mini-booking-main">
          <strong>${escapeHtml(booking.name)}</strong>
          <span class="mini-booking-meta">${escapeHtml(booking.service)} · Cadeira ${booking.seat}</span>
        </div>
        <div class="mini-booking-actions">
          <span class="badge ${statusColors[booking.status]}">${STATUS_LABELS[booking.status]}</span>
          <button class="btn-icon btn-sm" data-action="edit" data-id="${booking.id}" aria-label="Editar" title="Editar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          ${booking.status === 'confirmed' ? `
            <button class="btn-icon btn-sm btn-danger" data-action="cancel" data-id="${booking.id}" aria-label="Cancelar" title="Cancelar">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M15 9 9 15M9 9 15 15"/></svg>
            </button>
            <button class="btn-icon btn-sm" data-action="complete" data-id="${booking.id}" aria-label="Concluir" title="Marcar como concluído">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>
            </button>
            <button class="btn-icon btn-sm" data-action="noshow" data-id="${booking.id}" aria-label="Não compareceu" title="Não compareceu">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </button>
          ` : booking.status === 'cancelled' ? `
            <button class="btn-icon btn-sm btn-primary" data-action="reconfirm" data-id="${booking.id}" aria-label="Reconfirmar" title="Reconfirmar">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4 12 14.01l-3-3"/></svg>
            </button>
            <button class="btn-icon btn-sm btn-danger" data-action="delete" data-id="${booking.id}" aria-label="Excluir" title="Excluir permanentemente">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            </button>
          ` : `
            <button class="btn-icon btn-sm btn-danger" data-action="delete" data-id="${booking.id}" aria-label="Excluir" title="Excluir permanentemente">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            </button>
          `}
        </div>
      </div>
    `;
  }

  private renderListView(): void {
    const filtered = this.getFilteredBookings();

    if (filtered.length === 0) {
      this.els.bookingsList!.innerHTML = `
        <p class="empty">Nenhum agendamento encontrado para ${this.currentStatus === 'all' ? 'este dia' : `status "${STATUS_LABELS[this.currentStatus as BookingStatus]}"`}.</p>
      `;
      return;
    }

    const byTime = new Map<string, Booking[]>();
    for (const booking of filtered) {
      if (!byTime.has(booking.time)) byTime.set(booking.time, []);
      byTime.get(booking.time)!.push(booking);
    }

    const sortedTimes = Array.from(byTime.keys()).sort();

    this.els.bookingsList!.innerHTML = sortedTimes.map(time => {
      const bookings = byTime.get(time)!;
      return `
        <div class="booking-time-group">
          <div class="booking-time-label">${time} – ${this.getSlotEnd(time)}</div>
          ${bookings.map(b => this.renderBookingCard(b)).join('')}
        </div>
      `;
    }).join('');

    this.els.bookingsList!.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        const action = target.dataset.action;
        const id = target.dataset.id;
        if (action === 'edit') this.openModal(id);
        else if (action === 'delete') this.deleteBooking(id!);
        else if (action === 'cancel') this.cancelBooking(id!);
        else if (action === 'complete') this.completeBooking(id!);
        else if (action === 'noshow') this.noshowBooking(id!);
        else if (action === 'reconfirm') this.reconfirmBooking(id!);
      });
    });
  }

  private getFilteredBookings(): Booking[] {
    let filtered = this.bookings;
    if (this.currentStatus !== 'all') {
      filtered = filtered.filter(b => b.status === this.currentStatus);
    }
    return filtered;
  }

  private renderBookingCard(booking: Booking): string {
    const statusClass = `status-${booking.status}`;
    const statusLabel = STATUS_LABELS[booking.status as BookingStatus] || booking.status;
    const canEdit = booking.status === 'confirmed';

    return `
      <article class="booking-card ${statusClass}" data-id="${booking.id}">
        <div class="booking-header-row">
          <div class="booking-main-info">
            <strong>${escapeHtml(booking.name)}</strong>
            <span class="booking-meta">${escapeHtml(booking.service)} · Cadeira ${booking.seat}</span>
            <span class="booking-phone">${escapeHtml(formatPhone(booking.phone))}</span>
          </div>
          <span class="badge ${this.getStatusBadgeClass(booking.status)}">${statusLabel}</span>
        </div>
        ${booking.notes ? `<p class="booking-notes">${escapeHtml(booking.notes)}</p>` : ''}
        <div class="booking-actions">
          ${canEdit ? `
            <button class="btn btn-sm btn-outline" data-action="edit" data-id="${booking.id}">Editar</button>
            <button class="btn btn-sm btn-danger" data-action="cancel" data-id="${booking.id}">Cancelar</button>
            <button class="btn btn-sm btn-outline" data-action="complete" data-id="${booking.id}">Concluir</button>
            <button class="btn btn-sm btn-outline" data-action="noshow" data-id="${booking.id}">Não compareceu</button>
          ` : booking.status === 'cancelled' ? `
            <button class="btn btn-sm btn-primary" data-action="reconfirm" data-id="${booking.id}">Reconfirmar</button>
            <button class="btn btn-sm btn-danger" data-action="delete" data-id="${booking.id}">Excluir</button>
          ` : booking.status === 'completed' || booking.status === 'no_show' ? `
            <button class="btn btn-sm btn-danger" data-action="delete" data-id="${booking.id}">Excluir</button>
          ` : ''}
          <a class="btn btn-sm btn-outline" href="${whatsappHref(BUSINESS_CONFIG.whatsapp, `Olá ${booking.name}, tudo bem? Confirma seu agendamento de ${booking.service} para ${formatDateLong(booking.date)} às ${booking.time}?`)}" target="_blank" rel="noopener">WhatsApp</a>
        </div>
      </article>
    `;
  }

  private getStatusBadgeClass(status: BookingStatus): string {
    switch (status) {
      case 'confirmed': return 'badge-gold';
      case 'cancelled': return 'badge-danger';
      case 'completed': return 'badge-success';
      case 'no_show': return 'badge-danger';
      default: return '';
    }
  }

  private renderSummary(): void {
    const confirmed = this.bookings.filter(b => b.status === 'confirmed').length;
    const cancelled = this.bookings.filter(b => b.status === 'cancelled').length;
    const completed = this.bookings.filter(b => b.status === 'completed').length;
    const noshow = this.bookings.filter(b => b.status === 'no_show').length;

    this.els.summary!.innerHTML = `
      <span class="summary-item"><strong>${confirmed}</strong> Confirmados</span>
      <span class="summary-item"><strong>${completed}</strong> Concluídos</span>
      <span class="summary-item"><strong>${cancelled}</strong> Cancelados</span>
      <span class="summary-item"><strong>${noshow}</strong> Não compareceram</span>
      <span class="summary-item"><strong>${this.bookings.length}</strong> Total</span>
    `;
  }

  private openModal(bookingId?: string): void {
    this.editingBooking = bookingId ? this.bookings.find(b => b.id === bookingId) || null : null;
    
    if (this.els.modalTitle) {
      this.els.modalTitle.textContent = this.editingBooking ? 'Editar agendamento' : 'Novo agendamento';
    }

    if (this.els.adminBookingForm) {
      this.els.adminBookingForm.reset();
      (this.els.adminBookingForm.querySelector('#editId') as HTMLInputElement).value = this.editingBooking?.id || '';
      
      if (this.editingBooking) {
        (this.els.adminBookingForm.querySelector('#fName') as HTMLInputElement).value = this.editingBooking.name;
        (this.els.adminBookingForm.querySelector('#fPhone') as HTMLInputElement).value = formatPhone(this.editingBooking.phone);
        (this.els.adminBookingForm.querySelector('#fService') as HTMLSelectElement).value = this.editingBooking.serviceId;
        (this.els.adminBookingForm.querySelector('#fStatus') as HTMLSelectElement).value = this.editingBooking.status;
        (this.els.adminBookingForm.querySelector('#fDate') as HTMLInputElement).value = this.editingBooking.date;
        (this.els.adminBookingForm.querySelector('#fTime') as HTMLSelectElement).value = this.editingBooking.time;
        (this.els.adminBookingForm.querySelector('#fNotes') as HTMLTextAreaElement).value = this.editingBooking.notes || '';
      } else {
        (this.els.adminBookingForm.querySelector('#fDate') as HTMLInputElement).value = this.currentDate;
        (this.els.adminBookingForm.querySelector('#fStatus') as HTMLSelectElement).value = 'confirmed';
      }
    }

    this.els.modalError!.hidden = true;
    this.els.modal!.hidden = false;
    document.body.classList.add('modal-open');
  }

  private openModalForTime(time: string): void {
    this.openModal();
    if (this.els.adminBookingForm) {
      (this.els.adminBookingForm.querySelector('#fDate') as HTMLInputElement).value = this.currentDate;
      (this.els.adminBookingForm.querySelector('#fTime') as HTMLSelectElement).value = time;
      (this.els.adminBookingForm.querySelector('#fStatus') as HTMLSelectElement).value = 'confirmed';
    }
  }

  private closeModal(): void {
    this.els.modal!.hidden = true;
    this.editingBooking = null;
    document.body.classList.remove('modal-open');
  }

  private async handleModalSubmit(): Promise<void> {
    if (!this.store || !this.els.adminBookingForm) return;

    const formData = new FormData(this.els.adminBookingForm);
    const name = (formData.get('fName') as string)?.trim();
    const phone = (formData.get('fPhone') as string)?.trim();
    const serviceId = formData.get('fService') as string;
    const status = formData.get('fStatus') as BookingStatus;
    const date = formData.get('fDate') as string;
    const time = formData.get('fTime') as string;
    const notes = (formData.get('fNotes') as string)?.trim();

    if (!name || !phone || !serviceId || !date || !time) {
      this.els.modalError!.textContent = 'Preencha todos os campos obrigatórios.';
      this.els.modalError!.hidden = false;
      return;
    }

    const service = SERVICES.find(s => s.id === serviceId);
    if (!service) {
      this.els.modalError!.textContent = 'Serviço inválido.';
      this.els.modalError!.hidden = false;
      return;
    }

    const submitBtn = this.els.adminBookingForm.querySelector('#modalSubmit') as HTMLButtonElement;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Salvando...';

    try {
      if (this.editingBooking) {
        await this.store.updateBooking(this.editingBooking.id, {
          name, phone, serviceId, status, date, time, notes,
          service: service.name
        });
      } else {
        await this.store.createBooking({
          date, time, name, phone, service: service.name, serviceId, notes
        });
      }

      this.closeModal();
      await this.loadDayData();
    } catch (error: any) {
      console.error(error);
      if (error.code === 'SLOT_FULL') {
        this.els.modalError!.textContent = 'Esse horário já está lotado.';
      } else {
        this.els.modalError!.textContent = 'Erro ao salvar. Tente novamente.';
      }
      this.els.modalError!.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Salvar';
    }
  }

  private async cancelBooking(id: string): Promise<void> {
    if (!this.store) return;
    const booking = this.bookings.find(b => b.id === id);
    if (!booking || !confirm(`Cancelar agendamento de ${booking.name}?`)) return;
    await this.store.cancelBooking(id, booking.cancelToken);
    await this.loadDayData();
  }

  private async completeBooking(id: string): Promise<void> {
    if (!this.store) return;
    await this.store.updateBookingStatus(id, 'completed');
    await this.loadDayData();
  }

  private async noshowBooking(id: string): Promise<void> {
    if (!this.store) return;
    await this.store.updateBookingStatus(id, 'no_show');
    await this.loadDayData();
  }

  private async reconfirmBooking(id: string): Promise<void> {
    if (!this.store) return;
    await this.store.updateBookingStatus(id, 'confirmed');
    await this.loadDayData();
  }

  private async deleteBooking(id: string): Promise<void> {
    if (!this.store) return;
    if (!confirm('Excluir permanentemente este agendamento?')) return;
    await this.store.deleteBooking(id);
    await this.loadDayData();
  }

  private async clearDemoData(): Promise<void> {
    if (!confirm('Limpar TODOS os agendamentos de demonstração?')) return;
    if (this.store.getMode() === 'demo') {
      const { demoStore } = await import('../store');
      await demoStore.clearAll();
    }
    await this.loadDayData();
  }

  private getSlotEnd(time: string): string {
    const [hours, minutes] = time.split(':').map(Number);
    const total = hours * 60 + minutes + 40;
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  private isPastSlot(date: string, time: string): boolean {
    const today = todayISO();
    if (date !== today) return false;
    const [hours, minutes] = time.split(':').map(Number);
    const slot = new Date();
    slot.setHours(hours, minutes, 0, 0);
    return slot.getTime() <= Date.now();
  }

  getElement(): HTMLElement {
    return this.element;
  }

  mount(target: HTMLElement): void {
    target.appendChild(this.element);
  }
}