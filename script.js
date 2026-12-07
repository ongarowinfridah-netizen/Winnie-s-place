document.addEventListener('DOMContentLoaded', () => {
  const siteHeader = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  // 1. Mobile Navigation Toggle
  function closeMobileMenu() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    const navCta = navMenu.querySelector('.nav-cta');
    if (navCta) {
      navCta.addEventListener('click', closeMobileMenu);
    }
  }

  // 2. Sticky Header Shadow & Active Section Highlight
  function updateScrollState() {
    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', window.scrollY > 12);
    }

    const scrollMarker = window.scrollY + 120;
    let currentId = 'home';
    sections.forEach((section) => {
      if (section.offsetTop <= scrollMarker) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('active', target === currentId);
    });
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  // 3. Menu Category Filtering
  const menuTabs = document.querySelectorAll('.menu-tab');
  const categoryPanels = document.querySelectorAll('.menu-category-block');

  menuTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const selected = tab.dataset.category;

      menuTabs.forEach((btn) => {
        const isActive = btn === tab;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });

      categoryPanels.forEach((panel) => {
        const matches = selected === 'all' || panel.dataset.categoryPanel === selected;
        panel.classList.toggle('is-hidden', !matches);
      });
    });
  });

  // 4. Gallery Lightbox
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  function openLightbox(imgSrc, imgAlt, caption) {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lightboxImg.src = imgSrc;
    lightboxImg.alt = imgAlt;
    lightboxCaption.textContent = caption;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  galleryItems.forEach((item) => {
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');

    const handleOpen = () => {
      const img = item.querySelector('img');
      if (!img) return;
      const caption = item.dataset.caption || img.alt;
      openLightbox(img.src, img.alt, caption);
    };

    item.addEventListener('click', handleOpen);
    item.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleOpen();
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMobileMenu();
      closeLightbox();
    }
  });

  // 5. Book a Table Form
  const bookingForm = document.getElementById('booking-form');
  const dateInput = document.getElementById('booking-date');
  const feedbackBox = document.getElementById('booking-feedback');

  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;
    dateInput.min = todayStr;
    if (!dateInput.value) {
      dateInput.value = todayStr;
    }
  }

  if (bookingForm && feedbackBox) {
    const inputs = bookingForm.querySelectorAll('input');
    inputs.forEach((input) => {
      input.addEventListener('input', () => {
        input.classList.remove('input-error');
      });
    });

    bookingForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const nameInput = document.getElementById('guest-name');
      const phoneInput = document.getElementById('guest-phone');
      const timeInput = document.getElementById('booking-time');
      const peopleInput = document.getElementById('guest-count');

      const fields = [nameInput, phoneInput, dateInput, timeInput, peopleInput];
      let hasError = false;

      fields.forEach((field) => {
        if (!field || !field.value.trim()) {
          field?.classList.add('input-error');
          hasError = true;
        } else {
          field.classList.remove('input-error');
        }
      });

      const guestCount = Number(peopleInput?.value || 0);
      if (Number.isNaN(guestCount) || guestCount < 1) {
        peopleInput?.classList.add('input-error');
        hasError = true;
      }

      if (hasError) {
        feedbackBox.hidden = false;
        feedbackBox.className = 'booking-feedback error';
        feedbackBox.textContent = 'Please complete all reservation fields before booking.';
        return;
      }

      const guestName = nameInput.value.trim();
      const guestPhone = phoneInput.value.trim();
      const chosenDate = dateInput.value;
      const chosenTime = timeInput.value;

      feedbackBox.hidden = false;
      feedbackBox.className = 'booking-feedback success';
      feedbackBox.innerHTML = '';

      const confirmationTitle = document.createElement('span');
      confirmationTitle.textContent = 'Thank you! We will confirm your booking.';

      const confirmationMeta = document.createElement('span');
      confirmationMeta.className = 'booking-summary-meta';
      confirmationMeta.textContent = `Table for ${guestCount} under ${guestName} (${guestPhone}) on ${chosenDate} at ${chosenTime}.`;

      feedbackBox.appendChild(confirmationTitle);
      feedbackBox.appendChild(confirmationMeta);

      bookingForm.reset();
      if (dateInput) {
        dateInput.value = dateInput.min;
      }
      if (timeInput) {
        timeInput.value = '13:00';
      }
      if (peopleInput) {
        peopleInput.value = '2';
      }
    });
  }

  // 6. WhatsApp Order Welcome Message
  const whatsappBtn = document.getElementById('whatsapp-order-btn');
  const whatsappWelcome = document.getElementById('whatsapp-welcome');
  if (whatsappBtn && whatsappWelcome) {
    whatsappBtn.addEventListener('click', () => {
      whatsappWelcome.hidden = false;
    });
  }

  // 7. Footer Current Year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
