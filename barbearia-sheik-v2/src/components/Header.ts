/** Header component */

import type { NavItem } from '../types';

export interface HeaderProps {
  currentPage?: string;
  showBookingCTA?: boolean;
}

export class Header {
  private element: HTMLElement;
  private menuOpen = false;

  constructor(private props: HeaderProps = {}) {
    this.element = this.render();
    this.bindEvents();
  }

  private navItems: NavItem[] = [
    { href: '#servicos', label: 'Serviços' },
    { href: '#sobre', label: 'A barbearia' },
    { href: '#galeria', label: 'Galeria' },
    { href: '#contato', label: 'Contato' },
  ];

  private render(): HTMLElement {
    const header = document.createElement('header');
    header.className = 'site-header';
    header.innerHTML = `
      <div class="container nav">
        <a class="brand" href="#inicio" aria-label="Barbearia do Sheik — início">
          <span class="logo-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="12" r="10"/>
              <path d="M12 3.5 14.2 9.8 20.5 12 14.2 14.2 12 20.5 9.8 14.2 3.5 12 9.8 9.8Z"/>
            </svg>
          </span>
          <span class="brand-name">Barbearia do Sheik<small>GROOMING DE LUXO</small></span>
        </a>
        <button class="menubtn" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu">
          <svg class="menu-icon-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16"/>
          </svg>
          <svg class="menu-icon-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18"/>
          </svg>
        </button>
        <nav class="navlinks" id="menu" aria-label="Navegação principal">
          ${this.navItems.map(item => `
            <a href="${item.href}" class="${this.props.currentPage === item.href ? 'active' : ''}">${item.label}</a>
          `).join('')}
          ${this.props.showBookingCTA ? '<a class="navcta booking" href="agendamento.html">Agendar horário</a>' : ''}
        </nav>
      </div>
    `;
    return header;
  }

  private bindEvents(): void {
    const menuBtn = this.element.querySelector('.menubtn') as HTMLButtonElement;
    const menu = this.element.querySelector('.navlinks') as HTMLElement;

    menuBtn?.addEventListener('click', () => {
      this.setMenuOpen(!this.menuOpen);
    });

    menu?.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => this.setMenuOpen(false));
    });

    // Close when clicking outside the header
    document.addEventListener('click', (event) => {
      if (!this.menuOpen) return;
      const target = event.target as Node;
      if (!this.element.contains(target)) this.setMenuOpen(false);
    });

    // Close with Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.menuOpen) {
        this.setMenuOpen(false);
        menuBtn?.focus();
      }
    });

    // Reset state when leaving the mobile breakpoint
    window.addEventListener('resize', () => {
      if (window.innerWidth > 840 && this.menuOpen) this.setMenuOpen(false);
    });
  }

  private setMenuOpen(open: boolean): void {
    const menuBtn = this.element.querySelector('.menubtn') as HTMLButtonElement;
    const menu = this.element.querySelector('.navlinks') as HTMLElement;

    this.menuOpen = open;
    menuBtn?.setAttribute('aria-expanded', String(open));
    menuBtn?.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menuBtn?.classList.toggle('is-open', open);
    if (menu) menu.dataset.open = String(open);
  }

  getElement(): HTMLElement {
    return this.element;
  }

  setActivePage(page: string): void {
    this.props.currentPage = page;
    this.element.querySelectorAll('.navlinks a').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === page);
    });
  }
}