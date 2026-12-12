/* =========================================================
   Gold Dust Holidays – Interactive Behavior & Form Logic
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const WHATSAPP_NUMBER = '918493907781';
  const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/golddustholidays@gmail.com';
  const SUCCESS_MESSAGE = "Thank you! We'll call you back within 30 minutes.";

  /* -------------------------------------------------------
     1. Sticky Header & Active Navigation State
     ------------------------------------------------------- */
  const siteHeader = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  function handleScrollHeader() {
    if (!siteHeader) return;
    if (window.scrollY > 40) {
      siteHeader.classList.add('scrolled');
    } else {
      siteHeader.classList.remove('scrolled');
    }

    const scrollPos = window.scrollY + 140;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  window.addEventListener('scroll', handleScrollHeader, { passive: true });
  handleScrollHeader();

  /* -------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------- */
  function closeMobileNav() {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', 'false');
    navMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      navMenu.classList.toggle('open', !isOpen);
      document.body.style.overflow = !isOpen ? 'hidden' : '';
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMobileNav();
      }
    });
  }

  /* -------------------------------------------------------
     3. Smooth Scroll for Anchor Links & Fleet Enquire
     ------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      closeMobileNav();

      const headerHeight = siteHeader ? siteHeader.offsetHeight : 80;
      const targetY = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight + 8;
      window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });

      // Pre-fill Travel Details & Select Vehicle if clicked from a Fleet card's Enquire button
      if (anchor.classList.contains('fleet-enquire-btn')) {
        const vehicle = anchor.getAttribute('data-vehicle');
        const detailsField = document.getElementById('contactDetails');
        const contactVehicle = document.getElementById('contactVehicle');
        const heroVehicle = document.getElementById('heroVehicle');
        const nameField = document.getElementById('contactName');
        if (detailsField && vehicle) {
          detailsField.value = `Vehicle Enquiry: ${vehicle}`;
        }
        if (vehicle) {
          [contactVehicle, heroVehicle].filter(Boolean).forEach((sel) => {
            const match = Array.from(sel.options).find((opt) =>
              opt.value && vehicle.toLowerCase().includes(opt.text.toLowerCase())
            );
            if (match) sel.value = match.value;
          });
        }
        if (nameField) {
          setTimeout(() => nameField.focus({ preventScroll: true }), 450);
        }
      }
    });
  });

  /* -------------------------------------------------------
     4. Date Picker Inputs (preserving exact placeholders)
     ------------------------------------------------------- */
  const todayISO = new Date().toISOString().split('T')[0];
  document.querySelectorAll('.date-picker-input').forEach((input) => {
    input.dataset.placeholder = input.getAttribute('placeholder') || 'Select date';

    input.addEventListener('focus', () => {
      input.type = 'date';
      input.min = todayISO;
      if (typeof input.showPicker === 'function') {
        try {
          input.showPicker();
        } catch {
          // Ignore browsers that restrict programmatic showPicker
        }
      }
    });

    input.addEventListener('blur', () => {
      if (!input.value) {
        input.type = 'text';
        input.placeholder = input.dataset.placeholder;
      }
    });
  });

  /* -------------------------------------------------------
     5. Forms Validation & WhatsApp Redirection
     ------------------------------------------------------- */
  function normalizeIndianPhone(raw) {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
      return digits.slice(2);
    }
    if (digits.length === 11 && digits.startsWith('0')) {
      return digits.slice(1);
    }
    return digits;
  }

  function setFieldError(input, message) {
    const group = input.closest('.form-group');
    const errorEl = group ? group.querySelector('.field-error') : null;
    if (message) {
      input.classList.add('is-invalid');
      if (errorEl) errorEl.textContent = message;
    } else {
      input.classList.remove('is-invalid');
      if (errorEl) errorEl.textContent = '';
    }
  }

  document.querySelectorAll('.quote-form').forEach((form) => {
    const nameInput = form.querySelector('input[name="name"]');
    const phoneInput = form.querySelector('input[name="phone"]');
    const emailInput = form.querySelector('input[name="email"]');
    const dateInput = form.querySelector('input[name="travelDate"]');
    const vehicleSelect = form.querySelector('select[name="vehicle"]');
    const passengersField = form.querySelector('[name="passengers"]');
    const detailsTextarea = form.querySelector('textarea[name="details"]');
    const feedbackEl = form.querySelector('.form-feedback');

    [nameInput, phoneInput, emailInput].filter(Boolean).forEach((field) => {
      field.addEventListener('input', () => setFieldError(field, ''));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let isValid = true;

      const nameVal = nameInput ? nameInput.value.trim() : '';
      const rawPhone = phoneInput ? phoneInput.value.trim() : '';
      const phoneDigits = normalizeIndianPhone(rawPhone);
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const submitBtn = form.querySelector('button[type="submit"]');

      if (nameInput) {
        if (nameVal.length < 2) {
          setFieldError(nameInput, 'Please enter your name.');
          isValid = false;
        } else {
          setFieldError(nameInput, '');
        }
      }

      if (phoneInput) {
        if (!/^\d{10}$/.test(phoneDigits)) {
          setFieldError(phoneInput, 'Please enter a valid 10-digit phone number.');
          isValid = false;
        } else {
          setFieldError(phoneInput, '');
        }
      }

      if (emailInput && emailVal) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailVal)) {
          setFieldError(emailInput, 'Please enter a valid email address.');
          isValid = false;
        } else {
          setFieldError(emailInput, '');
        }
      }

      if (!isValid) {
        if (feedbackEl) {
          feedbackEl.className = 'form-feedback error';
          feedbackEl.textContent = 'Please check the highlighted required fields.';
        }
        return;
      }

      const travelDateVal = dateInput && dateInput.value ? dateInput.value : '';
      const vehicleVal = vehicleSelect && vehicleSelect.value ? vehicleSelect.value : '';
      const passengersVal = passengersField && passengersField.value ? passengersField.value : 'Not specified';
      const detailsVal = detailsTextarea && detailsTextarea.value.trim() ? detailsTextarea.value.trim() : '';
      const source = form.getAttribute('data-form-source') || 'Website Enquiry';

      const messageLines = [
        `Hello Gold Dust Holidays! New Enquiry (${source})`,
        `Name: ${nameVal}`,
        `Phone: +91 ${phoneDigits}`
      ];

      if (emailVal) messageLines.push(`Email: ${emailVal}`);
      if (vehicleVal) messageLines.push(`Vehicle: ${vehicleVal}`);
      if (travelDateVal) messageLines.push(`Travel Date: ${travelDateVal}`);
      if (passengersField) messageLines.push(`Passengers: ${passengersVal}`);
      if (detailsVal) messageLines.push(`Travel Details: ${detailsVal}`);

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageLines.join('\n'))}`;

      try {
        sessionStorage.setItem('gdhLastEnquiry', JSON.stringify({
          name: nameVal,
          phone: phoneDigits,
          email: emailVal,
          vehicle: vehicleVal,
          passengers: passengersField ? passengersVal : '',
          travelDate: travelDateVal,
          details: detailsVal,
          source,
          whatsappUrl
        }));
      } catch {
        // Ignore storage errors in restricted browsing modes
      }

      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending Enquiry...';
      }

      if (feedbackEl) {
        feedbackEl.className = 'form-feedback success';
        feedbackEl.textContent = SUCCESS_MESSAGE;
      }

      // Send inquiry to email via FormSubmit AJAX (timeout-guarded so redirect never stalls)
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3500);
        await fetch(FORMSUBMIT_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          keepalive: true,
          signal: controller.signal,
          body: JSON.stringify({
            _subject: `New Kashmir Cab Enquiry - ${nameVal} (${source})`,
            _template: 'table',
            _captcha: 'false',
            Source: source,
            Name: nameVal,
            Phone: `+91 ${phoneDigits}`,
            Email: emailVal || 'Not provided',
            Vehicle: vehicleVal || 'Not specified',
            Passengers: passengersVal,
            'Travel Date': travelDateVal || 'Not specified',
            Details: detailsVal || 'None'
          })
        });
        clearTimeout(timeoutId);
      } catch {
        // Proceed cleanly to thank-you & WhatsApp even if offline/blocked on localhost
      }

      form.reset();
      if (dateInput && dateInput.classList.contains('date-picker-input')) {
        dateInput.type = 'text';
        dateInput.placeholder = dateInput.dataset.placeholder;
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }

      window.location.href = 'thank-you.html';
    });
  });

  /* -------------------------------------------------------
     6. Review Carousel (Auto-Slide + Arrows + Dots)
     ------------------------------------------------------- */
  const track = document.getElementById('reviewTrack');
  const viewport = document.getElementById('reviewViewport');
  const prevBtn = document.getElementById('reviewPrev');
  const nextBtn = document.getElementById('reviewNext');
  const dotsContainer = document.getElementById('reviewDots');

  if (track && viewport && dotsContainer) {
    const slides = Array.from(track.querySelectorAll('.review-slide'));
    let currentIndex = 0;
    let autoSlideTimer = null;

    function getSlidesPerView() {
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 640) return 2;
      return 1;
    }

    function getMaxIndex() {
      return Math.max(0, slides.length - getSlidesPerView());
    }

    function renderDots() {
      const maxIndex = getMaxIndex();
      dotsContainer.innerHTML = '';
      for (let i = 0; i <= maxIndex; i += 1) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = `carousel-dot${i === currentIndex ? ' active' : ''}`;
        dot.setAttribute('aria-label', `Show review group ${i + 1}`);
        dot.addEventListener('click', () => {
          goToSlide(i);
          restartAutoSlide();
        });
        dotsContainer.appendChild(dot);
      }
    }

    function updateCarousel() {
      const maxIndex = getMaxIndex();
      if (currentIndex > maxIndex) currentIndex = 0;
      const perView = getSlidesPerView();
      const offsetPercent = -(currentIndex * (100 / perView));
      track.style.transform = `translateX(${offsetPercent}%)`;

      const dots = dotsContainer.querySelectorAll('.carousel-dot');
      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentIndex);
      });
    }

    function goToSlide(index) {
      const maxIndex = getMaxIndex();
      if (index < 0) {
        currentIndex = maxIndex;
      } else if (index > maxIndex) {
        currentIndex = 0;
      } else {
        currentIndex = index;
      }
      updateCarousel();
    }

    function startAutoSlide() {
      stopAutoSlide();
      autoSlideTimer = setInterval(() => {
        goToSlide(currentIndex + 1);
      }, 4500);
    }

    function stopAutoSlide() {
      if (autoSlideTimer) {
        clearInterval(autoSlideTimer);
        autoSlideTimer = null;
      }
    }

    function restartAutoSlide() {
      startAutoSlide();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToSlide(currentIndex - 1);
        restartAutoSlide();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToSlide(currentIndex + 1);
        restartAutoSlide();
      });
    }

    viewport.addEventListener('mouseenter', stopAutoSlide);
    viewport.addEventListener('mouseleave', startAutoSlide);

    // Touch swipe support
    let touchStartX = 0;
    viewport.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      stopAutoSlide();
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      const deltaX = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(deltaX) > 40) {
        goToSlide(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
      }
      startAutoSlide();
    }, { passive: true });

    window.addEventListener('resize', () => {
      renderDots();
      updateCarousel();
    });

    renderDots();
    updateCarousel();
    startAutoSlide();
  }

  /* -------------------------------------------------------
     7. Scroll Reveal Animations
     ------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* -------------------------------------------------------
     8. Mobile Boarding-Pass Enquiry Popup (After 10 Seconds)
     ------------------------------------------------------- */
  const bpModal = document.getElementById('bpModal');
  const bpClose = document.getElementById('bpClose');

  if (bpModal) {
    let bpDismissed = false;
    let bpTimer = null;

    function openMobileQuoteModal() {
      if (bpDismissed || window.innerWidth >= 1024) return;
      if (navMenu && navMenu.classList.contains('open')) {
        bpTimer = setTimeout(openMobileQuoteModal, 2000);
        return;
      }
      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) {
        bpTimer = setTimeout(openMobileQuoteModal, 2000);
        return;
      }
      bpModal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function closeMobileQuoteModal() {
      bpDismissed = true;
      bpModal.classList.remove('is-open');
      if (!navMenu || !navMenu.classList.contains('open')) {
        document.body.style.overflow = '';
      }
    }

    if (window.innerWidth < 1024) {
      bpTimer = setTimeout(openMobileQuoteModal, 10000);
    }

    if (bpClose) {
      bpClose.addEventListener('click', closeMobileQuoteModal);
    }

    bpModal.addEventListener('click', (e) => {
      if (e.target === bpModal) {
        closeMobileQuoteModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && bpModal.classList.contains('is-open')) {
        closeMobileQuoteModal();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024) {
        if (bpTimer) {
          clearTimeout(bpTimer);
          bpTimer = null;
        }
        bpModal.classList.remove('is-open');
        if (!navMenu || !navMenu.classList.contains('open')) {
          document.body.style.overflow = '';
        }
      } else if (!bpDismissed && !bpTimer && !bpModal.classList.contains('is-open')) {
        bpTimer = setTimeout(openMobileQuoteModal, 10000);
      }
    });
  }
});
