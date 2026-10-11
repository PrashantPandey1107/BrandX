/**
 * BRANDX — Solar Website Interactive Functionality
 * Pure vanilla JavaScript: Fast, responsive, accessible, zero dependencies.
 */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileNav();
  initScrollSpy();
  initAnimatedCounters();
  initSavingsCalculator();
  initServiceModals();
  initEnquiryForm();
  initBackToTop();
});

/* --------------------------------------------------------------------------
   1. STICKY HEADER & SCROLL STATE
   -------------------------------------------------------------------------- */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/* --------------------------------------------------------------------------
   2. MOBILE NAVIGATION DRAWER
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobileNavToggle');
  const drawer = document.getElementById('mobileNavDrawer');
  const links = document.querySelectorAll('.mobile-nav-link');

  if (!toggleBtn || !drawer) return;

  const toggleDrawer = () => {
    const isOpen = drawer.classList.contains('open');
    if (isOpen) {
      drawer.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="4" x2="20" y1="12" y2="12"></line>
          <line x1="4" x2="20" y1="6" y2="6"></line>
          <line x1="4" x2="20" y1="18" y2="18"></line>
        </svg>
      `;
    } else {
      drawer.classList.add('open');
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      `;
    }
  };

  toggleBtn.addEventListener('click', toggleDrawer);

  links.forEach(link => {
    link.addEventListener('click', () => {
      drawer.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="4" x2="20" y1="12" y2="12"></line>
          <line x1="4" x2="20" y1="6" y2="6"></line>
          <line x1="4" x2="20" y1="18" y2="18"></line>
        </svg>
      `;
    });
  });

  document.addEventListener('click', (e) => {
    if (!drawer.contains(e.target) && !toggleBtn.contains(e.target) && drawer.classList.contains('open')) {
      toggleDrawer();
    }
  });
}

/* --------------------------------------------------------------------------
   3. SCROLLSPY ACTIVE NAVIGATION HIGHLIGHT
   -------------------------------------------------------------------------- */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, {
    rootMargin: '-30% 0px -60% 0px'
  });

  sections.forEach(section => observer.observe(section));
}

/* --------------------------------------------------------------------------
   4. ANIMATED STAT COUNTERS (Brand Impact Section)
   -------------------------------------------------------------------------- */
function initAnimatedCounters() {
  const impactSection = document.getElementById('impact');
  const counters = document.querySelectorAll('.metric-number[data-target]');
  if (!impactSection || !counters.length) return;

  let animated = false;

  const countUp = (el) => {
    const target = parseFloat(el.getAttribute('data-target'));
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const isDecimal = target % 1 !== 0;
    const duration = 1800; // ms
    const startTime = performance.now();

    const update = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out quartic
      const ease = 1 - Math.pow(1 - progress, 4);
      const currentVal = target * ease;

      if (isDecimal) {
        el.textContent = `${prefix}${currentVal.toFixed(1)}${suffix}`;
      } else {
        el.textContent = `${prefix}${Math.floor(currentVal).toLocaleString()}${suffix}`;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = `${prefix}${isDecimal ? target.toFixed(1) : target.toLocaleString()}${suffix}`;
      }
    };

    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        counters.forEach(counter => countUp(counter));
      }
    });
  }, { threshold: 0.35 });

  observer.observe(impactSection);
}

/* --------------------------------------------------------------------------
   5. INTERACTIVE SOLAR SAVINGS CALCULATOR
   -------------------------------------------------------------------------- */
function initSavingsCalculator() {
  const billSlider = document.getElementById('monthlyBillSlider');
  const billDisplay = document.getElementById('billDisplay');
  const savings25Display = document.getElementById('savings25Display');
  const co2Display = document.getElementById('co2OffsetDisplay');
  const systemSizeDisplay = document.getElementById('systemSizeDisplay');

  if (!billSlider) return;

  const calculate = () => {
    const monthlyBill = parseInt(billSlider.value, 10);
    if (billDisplay) billDisplay.textContent = `$${monthlyBill}`;

    // Estimated 25-year net savings assuming 75% offset and 3.5% utility inflation
    const annualSpend = monthlyBill * 12;
    const estimated25YearGross = annualSpend * 25 * 1.35;
    const netSavings = Math.round(estimated25YearGross * 0.72);
    
    // System sizing estimate (roughly 1 kW per $25 monthly bill)
    const kwSize = (monthlyBill / 26).toFixed(1);

    // CO2 offset estimate (roughly 1.3 tons/year per kW)
    const annualCo2 = Math.round(kwSize * 1.25);
    const co2_25Years = annualCo2 * 25;

    if (savings25Display) savings25Display.textContent = `$${netSavings.toLocaleString()}`;
    if (systemSizeDisplay) systemSizeDisplay.textContent = `${kwSize} kW`;
    if (co2Display) co2Display.textContent = `${co2_25Years} Tons`;
  };

  billSlider.addEventListener('input', calculate);
  calculate();
}

/* --------------------------------------------------------------------------
   6. SERVICE CARDS INTERACTIVE MODALS
   -------------------------------------------------------------------------- */
const serviceData = {
  residential: {
    title: 'Residential Solar Solutions',
    accentColor: 'var(--solar-gold)',
    subtitle: 'High-Efficiency Rooftop Solar for Modern Homes',
    description: 'Our residential systems are custom-engineered for maximum aesthetic elegance and peak daily kilowatt production. We integrate ultra-efficient Tier-1 monocrystalline panels with smart microinverter technology for roof-by-roof optimization.',
    highlights: [
      'Typical payback window: 5.5 to 7.8 years',
      '25-year manufacturer equipment & performance warranty',
      'Smart home energy app with real-time generation monitoring',
      'Integrated battery storage ready (Tesla Powerwall & Enphase IQ)'
    ]
  },
  commercial: {
    title: 'Commercial Solar Installations',
    accentColor: 'var(--terracotta)',
    subtitle: 'Scalable Energy Resilience for Businesses & Warehouses',
    description: 'Transform unutilized roof spaces and carports into predictable capital savings. Our commercial engineers conduct thorough structural load analysis, peak demand smoothing, and tailored tax incentive optimization.',
    highlights: [
      'Accelerated MACRS depreciation & federal solar investment credits',
      'Minimizes peak demand utility tariffs during daytime operations',
      'Zero-down commercial PPA and operating lease options',
      'Comprehensive commercial monitoring & scheduled O&M plans'
    ]
  },
  community: {
    title: 'Solar for Communities & Institutions',
    accentColor: 'var(--forest-sage)',
    subtitle: 'Shared Clean Energy for Schools, Municipalities & Neighborhoods',
    description: 'Empower schools, local campuses, and shared housing developments with community-shared solar installations. We coordinate local utility interconnections and transparent benefit-sharing models.',
    highlights: [
      'Enables renters and non-roof owners to access clean solar electricity',
      'Hardens local municipal microgrids against regional outages',
      'Educational dashboards for classrooms and community portals',
      'Turnkey public grant and cooperative funding coordination'
    ]
  }
};

function initServiceModals() {
  const modalOverlay = document.getElementById('serviceModalOverlay');
  const modalTitle = document.getElementById('modalServiceTitle');
  const modalSubtitle = document.getElementById('modalServiceSubtitle');
  const modalDesc = document.getElementById('modalServiceDesc');
  const modalList = document.getElementById('modalServiceHighlights');
  const closeBtn = document.getElementById('closeModalBtn');
  const openButtons = document.querySelectorAll('[data-service-modal]');

  if (!modalOverlay || !closeBtn) return;

  const openModal = (serviceKey) => {
    const data = serviceData[serviceKey];
    if (!data) return;

    modalTitle.textContent = data.title;
    modalSubtitle.textContent = data.subtitle;
    modalDesc.textContent = data.description;

    modalList.innerHTML = data.highlights.map(item => `
      <li style="display: flex; align-items: center; gap: 0.65rem; margin-bottom: 0.6rem; font-size: 0.92rem; font-weight: 600; color: var(--earth-brown);">
        <span style="width: 8px; height: 8px; border-radius: 50%; background-color: var(--terracotta); flex-shrink: 0;"></span>
        ${item}
      </li>
    `).join('');

    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  openButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const serviceKey = btn.getAttribute('data-service-modal');
      openModal(serviceKey);
    });
  });

  closeBtn.addEventListener('click', closeModal);

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   7. ENQUIRY FORM VALIDATION & SUBMISSION HANDLING (Section 07)
   -------------------------------------------------------------------------- */
function initEnquiryForm() {
  const form = document.getElementById('solarQuoteForm');
  const formCard = document.querySelector('.enquiry-form-card');
  const successCard = document.getElementById('formSuccessCard');
  const resetBtn = document.getElementById('resetFormBtn');

  if (!form || !successCard) return;

  const fields = {
    name: document.getElementById('fullName'),
    email: document.getElementById('emailAddress'),
    phone: document.getElementById('phoneNumber'),
    service: document.querySelectorAll('input[name="serviceType"]')
  };

  const errors = {
    name: document.getElementById('nameError'),
    email: document.getElementById('emailError'),
    phone: document.getElementById('phoneError')
  };

  // Helper validations
  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePhone = (phone) => {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 7;
  };

  // Clear errors on input
  if (fields.name) {
    fields.name.addEventListener('input', () => {
      fields.name.classList.remove('is-invalid');
      if (errors.name) errors.name.classList.remove('visible');
    });
  }

  if (fields.email) {
    fields.email.addEventListener('input', () => {
      fields.email.classList.remove('is-invalid');
      if (errors.email) errors.email.classList.remove('visible');
    });
  }

  if (fields.phone) {
    fields.phone.addEventListener('input', () => {
      fields.phone.classList.remove('is-invalid');
      if (errors.phone) errors.phone.classList.remove('visible');
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    // Validate Name
    if (!fields.name.value.trim() || fields.name.value.trim().length < 2) {
      fields.name.classList.add('is-invalid');
      if (errors.name) errors.name.classList.add('visible');
      isValid = false;
    }

    // Validate Email
    if (!validateEmail(fields.email.value.trim())) {
      fields.email.classList.add('is-invalid');
      if (errors.email) errors.email.classList.add('visible');
      isValid = false;
    }

    // Validate Phone
    if (!validatePhone(fields.phone.value.trim())) {
      fields.phone.classList.add('is-invalid');
      if (errors.phone) errors.phone.classList.add('visible');
      isValid = false;
    }

    if (!isValid) {
      // Focus first error
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Get selected service
    let selectedService = 'Residential';
    fields.service.forEach(radio => {
      if (radio.checked) selectedService = radio.value;
    });

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;

    // Visual loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg class="spinner" style="animation: spin 1s linear infinite; width: 18px; height: 18px;" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle style="opacity: 0.25;" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path style="opacity: 0.75;" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      Processing Your Request...
    `;

    // Simulate realistic async submission
    setTimeout(() => {
      // Populate success card details
      const customerNameTarget = document.getElementById('summaryCustomerName');
      const serviceTarget = document.getElementById('summaryService');
      const emailTarget = document.getElementById('summaryEmail');
      const refNumber = 'BX-2026-' + Math.floor(1000 + Math.random() * 9000);
      const refTarget = document.getElementById('summaryRef');

      if (customerNameTarget) customerNameTarget.textContent = fields.name.value.trim();
      if (serviceTarget) serviceTarget.textContent = selectedService + ' Solar Plan';
      if (emailTarget) emailTarget.textContent = fields.email.value.trim();
      if (refTarget) refTarget.textContent = refNumber;

      // Swap view
      form.style.display = 'none';
      successCard.classList.add('active');
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;

      // Scroll slightly into view if needed
      formCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 850);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      form.style.display = 'block';
      successCard.classList.remove('active');
    });
  }
}

/* --------------------------------------------------------------------------
   8. BACK TO TOP BUTTON
   -------------------------------------------------------------------------- */
function initBackToTop() {
  const btn = document.getElementById('backToTopBtn');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}
