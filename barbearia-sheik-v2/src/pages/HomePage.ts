/** Home page component */

import { Header } from '../components/Header';
import { ServiceCard } from '../components/ServiceCard';
import { SERVICES } from '../utils/booking-config';
import type { Service } from '../types';

export class HomePage {
  private element: HTMLElement;
  private header: Header;

  constructor() {
    this.header = new Header({ currentPage: '#inicio', showBookingCTA: true });
    this.element = this.render();
    this.bindEvents();
  }

  private render(): HTMLElement {
    const main = document.createElement('main');
    main.id = 'conteudo';
    main.innerHTML = `
      ${this.header.getElement().outerHTML}
      
      <section class="hero" id="inicio">
        <div class="container hero-grid">
          <div class="hero-copy">
            <p class="eyebrow">Unaí · MG — Atendimento exclusivo</p>
            <h1>Barbearia <span>do Sheik.</span></h1>
            <p>Cortes precisos, barba esculpida e um acabamento que mistura a tradição da barbearia clássica ao requinte de um ritual de luxo.</p>
            <div class="btn-group">
              <a class="btn btn-primary" href="#servicos">Explorar serviços ↓</a>
              <a class="btn btn-outline booking" href="agendamento.html">Agendar atendimento ↗</a>
            </div>
            <p class="hero-note">Cada visita é tratada como uma experiência — com tempo, cuidado e atenção a cada detalhe.</p>
          </div>
          <div class="hero-art">
            <div class="arch"><div class="arch-inner">
              <img src="https://images.pexels.com/photos/7518742/pexels-photo-7518742.jpeg?auto=compress&cs=tinysrgb&w=1200" 
                   alt="Barbeiro aparando a barba de um cliente" 
                   fetchpriority="high" 
                   decoding="async">
            </div></div>
            <div class="seal" aria-hidden="true">Ritual <span>de luxo</span> Sheik</div>
            <p class="art-credit">Foto ilustrativa · <a href="https://www.pexels.com/photo/a-man-getting-his-hair-cut-at-a-barber-shop-7518742/" target="_blank" rel="noopener noreferrer">Pavel Danilyuk / Pexels</a></p>
          </div>
        </div>
      </section>

      <div class="strip"><div class="container">
        <span class="strip-item"><i aria-hidden="true"></i>Cortes de precisão</span>
        <span class="strip-item"><i aria-hidden="true"></i>Barba esculpida</span>
        <span class="strip-item"><i aria-hidden="true"></i>Atendimento exclusivo</span>
      </div></div>

      <section class="section services" id="servicos"><div class="container">
        <div class="section-head">
          <p class="eyebrow">O menu do sheik</p>
          <h2>Serviços em destaque</h2>
          <p class="lede">Uma seleção de cortes, barbas e rituais para diferentes estilos. Os valores abaixo são ilustrativos — confirme com a barbearia ao agendar.</p>
        </div>
        <div class="cards" id="servicesGrid"></div>
        <p class="note">Serviços e preços apresentados apenas como exemplo. Consulte a barbearia para confirmar a lista completa e os valores vigentes.</p>
      </div></section>

      <section class="section" id="sobre"><div class="container about-grid">
        <figure class="about-art arch"><div class="arch-inner">
          <img src="https://images.pexels.com/photos/7518728/pexels-photo-7518728.jpeg?auto=compress&cs=tinysrgb&w=1000" alt="Interior de uma barbearia com cadeiras e espelhos" loading="lazy" decoding="async">
        </div></figure>
        <div class="about-copy">
          <div class="ornament" aria-hidden="true">◈</div>
          <p class="eyebrow">A experiência</p>
          <h2>Sua cadeira, seu trono.</h2>
          <p>Na Barbearia do Sheik, cada atendimento é conduzido como um ritual: ambiente reservado, produtos selecionados e atenção a cada detalhe do seu visual.</p>
          <p>A ideia é simples — unir a tradição da barbearia clássica ao requinte que inspira o tema sheik, sem abrir mão da praticidade de um bom corte.</p>
          <div class="callout">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 2.5 14 9l6.5 2-6.5 2-2 6.5-2-6.5L3.5 11 10 9Z"/><path d="M19 3v4m-2-2h4"/></svg>
            <span>Aqui, o luxo está no detalhe: do primeiro corte ao último toque de acabamento.</span>
          </div>
        </div>
      </div></section>

      <section class="section gallery" id="galeria"><div class="container">
        <div class="section-head">
          <p class="eyebrow">Inspire-se</p>
          <h2>Detalhes que fazem o estilo</h2>
          <p class="lede">Referências visuais de cortes e cuidados masculinos. As imagens são ilustrativas e não mostram o espaço da barbearia.</p>
        </div>
        <div class="gallery-grid">
          <figure class="gcard"><div class="visual"><img src="https://images.pexels.com/photos/19050581/pexels-photo-19050581.jpeg?auto=compress&cs=tinysrgb&w=1000" alt="Corte com máquina e pente em andamento" loading="lazy" decoding="async"></div><figcaption class="caption"><h3>Corte em andamento</h3><span>Rahib Hamidov / Pexels</span></figcaption></figure>
          <figure class="gcard"><div class="visual"><img src="https://images.pexels.com/photos/7447132/pexels-photo-7447132.jpeg?auto=compress&cs=tinysrgb&w=1000" alt="Detalhe do corte em um cliente de perfil" loading="lazy" decoding="async"></div><figcaption class="caption"><h3>Detalhe do corte</h3><span>Gustavo Fring / Pexels</span></figcaption></figure>
          <figure class="gcard"><div class="visual"><img src="https://images.pexels.com/photos/20785317/pexels-photo-20785317.jpeg?auto=compress&cs=tinysrgb&w=1000" alt="Interior de barbearia com cadeiras e espelhos" loading="lazy" decoding="async"></div><figcaption class="caption"><h3>Ambiente de barbearia</h3><span>František Čaník / Pexels</span></figcaption></figure>
        </div>
        <p class="note">Fotos de banco usadas apenas como referência visual; não representam a Barbearia do Sheik.</p>
      </div></section>

      <section class="section" id="diferenciais"><div class="container">
        <div class="section-head">
          <p class="eyebrow">O que nos define</p>
          <h2>Por que escolher a Sheik</h2>
          <p class="lede">Três compromissos que transformam um simples corte em uma experiência de luxo.</p>
        </div>
        <div class="quotes">
          <article class="quote feature">
            <span class="feature-num">01 / PRECISÃO</span>
            <span class="feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8.2 7.7 20 18M8.2 16.3 20 6"/></svg></span>
            <h3>Precisão no corte</h3>
            <p>Linhas, transições e acabamento conferidos em cada detalhe — do degradê ao último ajuste.</p>
          </article>
          <article class="quote feature">
            <span class="feature-num">02 / PRODUTOS</span>
            <span class="feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2.5 14 9l6.5 2-6.5 2-2 6.5-2-6.5L3.5 11 10 9Z"/><path d="M19 3v4m-2-2h4"/></svg></span>
            <h3>Produtos premium</h3>
            <p>Óleos, pomadas e toalha quente selecionados para cuidar do cabelo e da barba.</p>
          </article>
          <article class="quote feature">
            <span class="feature-num">03 / EXPERIÊNCIA</span>
            <span class="feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 7 4 4 5-7 5 7 4-4-2 11H5Z"/><path d="M5 20h14"/></svg></span>
            <h3>Atendimento reservado</h3>
            <p>Tempo, atenção e um ambiente pensado para você sair com o visual que deseja.</p>
          </article>
        </div>
      </div></section>

      <section class="section contact" id="contato"><div class="container contact-grid">
        <aside class="contact-card">
          <p class="eyebrow">Localização</p>
          <h3>Venha nos visitar</h3>
          <p>Unaí — MG. Confirme o endereço completo e o ponto de referência com a barbearia antes de publicar.</p>
          <a class="btn btn-primary booking" href="agendamento.html">Agendar horário online ↗</a>
          <a class="btn btn-outline" href="#" data-wa="Olá! Gostaria de agendar um horário na Barbearia do Sheik em Unaí.">Falar no WhatsApp ↗</a>
          <a class="btn btn-outline" href="https://www.google.com/maps/search/?api=1&query=Barbearia%20do%20Sheik%2C%20Una%C3%AD%20-%20MG" target="_blank" rel="noopener noreferrer">Abrir no mapa ↗</a>
          <p class="setup-note">Antes de publicar: informe o endereço completo e troque o WhatsApp de exemplo.</p>
        </aside>
      </div></section>

      <footer class="site-footer"><div class="container foot-top">
        <span class="foot-brand">Barbearia do Sheik</span>
        <nav class="foot-links" aria-label="Navegação do rodapé">
          <a href="#servicos">Serviços</a><a href="#sobre">Sobre</a><a href="#galeria">Galeria</a><a href="#diferenciais">Diferenciais</a><a href="agendamento.html">Agendar</a><a href="#contato">Contato</a><a href="#inicio">Voltar ao topo ↑</a>
        </nav>
      </div><div class="container foot-bottom">
        <p>Fotos, valores e dados de contato são ilustrativos.</p>
        <p>Barbearia do Sheik · <span id="year">2026</span></p>
      </div></footer>
    `;

    // Render service cards
    const grid = main.querySelector('#servicesGrid');
    if (grid) {
      SERVICES.forEach((service, index) => {
        const card = new ServiceCard({ service: service as Service, index });
        grid.appendChild(card.getElement());
      });
    }

    // Update year
    const yearEl = main.querySelector('#year');
    if (yearEl) yearEl.textContent = new Date().getFullYear().toString();

    // Mount the real header element so its menu listeners are kept
    const headerClone = main.querySelector('.site-header');
    if (headerClone) headerClone.replaceWith(this.header.getElement());

    // Setup WhatsApp links
    this.setupWhatsAppLinks(main);

    return main;
  }

  private setupWhatsAppLinks(container: HTMLElement): void {
    const whatsapp = '5511999999999';
    container.querySelectorAll('[data-wa]').forEach(link => {
      const a = link as HTMLAnchorElement;
      const text = a.dataset.wa || '';
      a.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
    });
  }

  private bindEvents(): void {
    // Smooth scroll for anchor links
    this.element.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const href = (anchor as HTMLAnchorElement).getAttribute('href');
        if (href && href.length > 1) {
          const target = document.querySelector(href);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });
  }

  getElement(): HTMLElement {
    return this.element;
  }

  mount(target: HTMLElement): void {
    target.appendChild(this.element);
  }
}