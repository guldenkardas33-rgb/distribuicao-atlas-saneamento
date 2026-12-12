/* =========================================================
   ATLAS SANEAMENTO LTDA — script.js
   Funcionalidades:
   - Header dinâmico ao rolar
   - Menu mobile (hamburger)
   - Fechar menu ao clicar em link
   - Link ativo conforme seção visível (scroll spy)
   - Máscara de telefone
   - Validação e envio do formulário de contato
   - Ano automático no footer
   ========================================================= */

(function () {
  'use strict';

  /* ---------- UTILITÁRIOS ---------- */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* =========================================================
     1. HEADER DINÂMICO AO ROLAR
     ========================================================= */
  const header = $('#header');

  const handleHeaderScroll = () => {
    if (!header) return;
    if (window.scrollY > 20) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  /* =========================================================
     2. MENU MOBILE (HAMBURGER)
     ========================================================= */
  const hamburger = $('#hamburger');
  const nav = $('#nav');

  const closeMenu = () => {
    if (!nav || !hamburger) return;
    nav.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  const toggleMenu = () => {
    if (!nav || !hamburger) return;
    const isOpen = nav.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  };

  if (hamburger) hamburger.addEventListener('click', toggleMenu);

  // Fecha o menu ao clicar em qualquer link de navegação
  $$('.nav__link').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Fecha o menu ao clicar fora dele
  document.addEventListener('click', (e) => {
    if (!nav || !hamburger) return;
    const clickedInsideMenu = nav.contains(e.target) || hamburger.contains(e.target);
    if (!clickedInsideMenu && nav.classList.contains('open')) closeMenu();
  });

  // Fecha o menu ao pressionar ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  /* =========================================================
     3. SCROLL SUAVE (fallback p/ navegadores antigos)
     O CSS já tem scroll-behavior: smooth;
     Este JS garante consistência e o offset do header fixo.
     ========================================================= */
  const HEADER_OFFSET = 90;

  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;

      window.scrollTo({
        top,
        behavior: 'smooth'
      });
    });
  });

  /* =========================================================
     4. SCROLL SPY — LINK ATIVO CONFORME SEÇÃO VISÍVEL
     ========================================================= */
  const sections = $$('main section[id]');
  const navLinks = $$('.nav__link');

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', isActive);
    });
  };

  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveLink(entry.target.id);
        });
      },
      {
        rootMargin: `-${HEADER_OFFSET}px 0px -60% 0px`,
        threshold: 0
      }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  /* =========================================================
     5. MÁSCARA DE TELEFONE (BR)
     Formato: (99) 99999-9999  ou  (99) 9999-9999
     ========================================================= */
  const phoneInput = $('#telefone');

  const maskPhone = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);

    if (digits.length <= 2) {
      return digits.length ? `(${digits}` : '';
    }
    if (digits.length <= 6) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    }
    if (digits.length <= 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      e.target.value = maskPhone(e.target.value);
    });
  }

  /* =========================================================
     6. VALIDAÇÃO E ENVIO DO FORMULÁRIO
     Sem back-end: monta mensagem e abre WhatsApp com texto.
     (Você pode trocar por fetch() para um endpoint depois.)
     ========================================================= */
  const form = $('#contactForm');
  const successMsg = $('#formSuccess');

  const validators = {
    nome: (v) => v.trim().length >= 3,
    telefone: (v) => v.replace(/\D/g, '').length >= 10,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    servico: (v) => v !== '',
    mensagem: (v) => v.trim().length >= 5
  };

  const errorMessages = {
    nome: 'Informe seu nome completo (mín. 3 caracteres).',
    telefone: 'Informe um telefone válido com DDD.',
    email: 'Informe um e-mail válido.',
    servico: 'Selecione um serviço.',
    mensagem: 'Descreva brevemente sua necessidade.'
  };

  const showError = (field, message) => {
    const wrapper = field.closest('.form__group');
    const errorEl = $(`[data-error-for="${field.name}"]`);
    if (wrapper) wrapper.classList.add('invalid');
    if (errorEl) errorEl.textContent = message;
  };

  const clearError = (field) => {
    const wrapper = field.closest('.form__group');
    const errorEl = $(`[data-error-for="${field.name}"]`);
    if (wrapper) wrapper.classList.remove('invalid');
    if (errorEl) errorEl.textContent = '';
  };

  const validateField = (field) => {
    const validator = validators[field.name];
    if (!validator) return true;

    if (!validator(field.value)) {
      showError(field, errorMessages[field.name]);
      return false;
    }
    clearError(field);
    return true;
  };

  if (form) {
    // Validação em tempo real ao sair do campo
    $$('input, select, textarea', form).forEach((field) => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.closest('.form__group')?.classList.contains('invalid')) {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (successMsg) successMsg.textContent = '';

      const fields = $$('input, select, textarea', form);
      const allValid = fields.map(validateField).every(Boolean);

      if (!allValid) {
        const firstInvalid = form.querySelector('.invalid input, .invalid select, .invalid textarea');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const data = {
        nome: $('#nome')?.value.trim(),
        telefone: $('#telefone')?.value.trim(),
        email: $('#email')?.value.trim(),
        servico: $('#servico')?.value,
        mensagem: $('#mensagem')?.value.trim()
      };

      // ===== Integração: envia pelo WhatsApp =====
      const companyWhats = '5586999159214'; // (86) 99915-9214
      const message =
        `*Novo contato pelo site — Atlas Saneamento*%0A%0A` +
        `*Nome:* ${encodeURIComponent(data.nome)}%0A` +
        `*Telefone:* ${encodeURIComponent(data.telefone)}%0A` +
        `*E-mail:* ${encodeURIComponent(data.email)}%0A` +
        `*Serviço:* ${encodeURIComponent(data.servico)}%0A` +
        `*Mensagem:* ${encodeURIComponent(data.mensagem)}`;

      const whatsappURL = `https://wa.me/${companyWhats}?text=${message}`;

      // Abre em nova aba (evita bloqueio de popup)
      window.open(whatsappURL, '_blank', 'noopener,noreferrer');

      // Feedback visual ao usuário
      if (successMsg) {
        successMsg.textContent =
          '✅ Obrigado! Sua mensagem foi preparada no WhatsApp. Se a janela não abrir, verifique o bloqueador de pop-ups.';
      }

      form.reset();
    });
  }

  /* =========================================================
     7. ANO AUTOMÁTICO NO FOOTER
     ========================================================= */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
