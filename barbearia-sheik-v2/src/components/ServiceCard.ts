/** Service card component */

import type { Service } from '../types';

export interface ServiceCardProps {
  service: Service;
  index: number;
  onBook?: (serviceId: string) => void;
}

export class ServiceCard {
  private element: HTMLElement;

  constructor(private props: ServiceCardProps) {
    this.element = this.render();
    this.bindEvents();
  }

  private render(): HTMLElement {
    const { service, index } = this.props;
    const cardNum = String(index + 1).padStart(2, '0');
    const categoryLabel = service.category.toUpperCase();

    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-photo">
        <img src="${this.getServiceImage(service.id)}" 
             alt="${service.name}" 
             loading="lazy" 
             decoding="async">
      </div>
      <span class="card-num">${cardNum} / ${categoryLabel}</span>
      <h3>${service.name}</h3>
      <p>${service.description || this.getDefaultDescription(service.category)}</p>
      <div class="card-bottom">
        <div class="price">R$ ${service.price.toLocaleString('pt-BR')}<small>Valor ilustrativo</small></div>
        <a class="arrow" href="agendamento.html?servico=${encodeURIComponent(service.name)}" aria-label="Agendar ${service.name}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14m-6-6 6 6-6 6"/>
          </svg>
        </a>
      </div>
    `;
    return card;
  }

  private getServiceImage(serviceId: string): string {
    const images: Record<string, string> = {
      'corte-classico': 'https://images.pexels.com/photos/7447132/pexels-photo-7447132.jpeg?auto=compress&cs=tinysrgb&w=700',
      'degrade-premium': 'https://images.pexels.com/photos/33448215/pexels-photo-33448215.jpeg?auto=compress&cs=tinysrgb&w=700',
      'corte-barba': 'https://images.pexels.com/photos/12706272/pexels-photo-12706272.jpeg?auto=compress&cs=tinysrgb&w=700',
      'barba-esculpida': 'https://images.pexels.com/photos/19287848/pexels-photo-19287848.jpeg?auto=compress&cs=tinysrgb&w=700',
      'ritual-sheik': 'https://images.pexels.com/photos/10775082/pexels-photo-10775082.jpeg?auto=compress&cs=tinysrgb&w=700',
    };
    return images[serviceId] || images['corte-classico'];
  }

  private getDefaultDescription(category: Service['category']): string {
    const descriptions: Record<Service['category'], string> = {
      corte: 'Linhas limpas e um acabamento atemporal.',
      barba: 'Contorno definido com navalha e toalha quente.',
      combo: 'O visual completo em uma única visita.',
      ritual: 'Toalha quente, óleos premium e toque final.',
    };
    return descriptions[category];
  }

  private bindEvents(): void {
    const arrow = this.element.querySelector('.arrow');
    arrow?.addEventListener('click', (e) => {
      if (this.props.onBook) {
        e.preventDefault();
        this.props.onBook(this.props.service.id);
      }
    });
  }

  getElement(): HTMLElement {
    return this.element;
  }
}