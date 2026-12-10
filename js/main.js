
(() => {
  'use strict';

  const WHATSAPP_NUMBER = '918272827226';
  const PROJECT_NAME = 'M3M Innovation Park';
  const THANK_YOU_PAGE = 'thank-you.html';

  // ==========================================
  // GOOGLE ADS + UTM TRACKING
  // ==========================================

  const trackingKeys = [
    'utm_source', 'utm_medium', 'utm_campaign',
    'utm_term', 'utm_content',
    'gclid', 'gbraid', 'wbraid',
    'campaign_id', 'adgroup_id',
    'keyword', 'matchtype', 'device', 'network'
  ];

  const urlParams = new URLSearchParams(window.location.search);

  // Save URL tracking values in sessionStorage
  trackingKeys.forEach((key) => {
    const value = urlParams.get(key);

    if (value) {
      sessionStorage.setItem('trk_' + key, value);
    }
  });

  // Preserve original landing page
  if (!sessionStorage.getItem('trk_landing_page')) {
    sessionStorage.setItem(
      'trk_landing_page',
      window.location.href
    );
  }

  function getTrackingValue(key) {
    return urlParams.get(key) ||
      sessionStorage.getItem('trk_' + key) ||
      '';
  }

  // Automatically add hidden fields to every form
  function injectTrackingFields() {
    document.querySelectorAll('form').forEach((form) => {

      trackingKeys.forEach((key) => {
        let input = form.querySelector(
          'input[name="' + key + '"]'
        );

        if (!input) {
          input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          form.appendChild(input);
        }

        input.value = getTrackingValue(key);
      });

      let landingPageInput = form.querySelector(
        'input[name="landing_page"]'
      );

      if (!landingPageInput) {
        landingPageInput = document.createElement('input');
        landingPageInput.type = 'hidden';
        landingPageInput.name = 'landing_page';
        form.appendChild(landingPageInput);
      }

      landingPageInput.value =
        sessionStorage.getItem('trk_landing_page') ||
        window.location.href;
    });
  }

  // ==========================================
  // GOOGLE SHEETS INTEGRATION
  // ==========================================

  const GOOGLE_SHEET_URL =
    'https://script.google.com/macros/s/AKfycbwui9nf5Ibi8ZIqOZEf38T_-ofW7bkmve9tb8qczcQaeTmZk5KQmsAwcDJoqliwfyIY/exec';

  function submitToGoogleSheet(name, mobile, source) {

    const leadData = new URLSearchParams({
      name: name,
      mobile: mobile,
      project: PROJECT_NAME,
      source: source,
      page: window.location.href,
      landing_page:
        sessionStorage.getItem('trk_landing_page') ||
        window.location.href,
      date: new Date().toLocaleString('en-IN')
    });

    // Attach all Google Ads tracking values
    trackingKeys.forEach((key) => {
      leadData.set(key, getTrackingValue(key));
    });

    return fetch(GOOGLE_SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: leadData,
      keepalive: true
    }).catch((error) => {
      console.error(
        'Google Sheets submission error:',
        error
      );
    });
  }

  // ==========================================
  // THANK YOU PAGE REDIRECT
  // ==========================================

  function redirectToThankYou(name) {

    const params = new URLSearchParams({
      submitted: '1',
      name: name || '',
      submission:
        String(Date.now()) +
        '-' +
        Math.random().toString(36).slice(2, 9)
    });

    window.location.href =
      THANK_YOU_PAGE + '?' + params.toString();
  }

  // ==========================================
  // MOBILE NAVIGATION
  // ==========================================

  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const year = document.getElementById('year');

  if (menuToggle && navLinks) {

    menuToggle.addEventListener('click', () => {

      const isOpen = navLinks.classList.toggle('open');

      menuToggle.textContent = isOpen ? '×' : '☰';

      menuToggle.setAttribute(
        'aria-expanded',
        String(isOpen)
      );
    });

    navLinks.querySelectorAll('a').forEach((link) => {

      link.addEventListener('click', () => {

        navLinks.classList.remove('open');

        menuToggle.textContent = '☰';

        menuToggle.setAttribute(
          'aria-expanded',
          'false'
        );
      });
    });
  }

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // ==========================================
  // LEAD POPUP VARIABLES
  // ==========================================

  let leadSubmitted = false;
  let secondPopupShown = false;
  let thirdPopupShown = false;

  let secondPopupTimer = null;
  let thirdPopupTimer = null;

  let previousBodyOverflow = '';
  let popupVersion = 'Initial popup';

  // ==========================================
  // CREATE REUSABLE POPUP
  // ==========================================

  const modal = document.createElement('div');

  modal.id = 'navrangLeadModal';

  modal.setAttribute('aria-hidden', 'true');

  modal.innerHTML = `
    <div class="nr-dialog" role="dialog"
      aria-modal="true"
      aria-labelledby="nrPopupTitle">

      <section class="nr-form-side">

        <button class="nr-close"
          type="button"
          aria-label="Close enquiry form">×</button>

        <span class="nr-eyebrow">
          NAVRANG REALTY · PROJECT ENQUIRY
        </span>

        <h2 id="nrPopupTitle">
          Get a Call Back
        </h2>

        <p class="nr-desc">
          Talk to our property expert and get the best
          details about M3M Innovation Park, Manesar.
        </p>

        <form class="lead-form nr-fields"
          id="nrLeadForm"
          novalidate>

          <label class="sr-only"
            for="nrLeadName">Your name</label>

          <input id="nrLeadName"
            name="name"
            type="text"
            autocomplete="name"
            placeholder="Name"
            maxlength="80"
            required>

          <label class="sr-only"
            for="nrLeadMobile">Mobile number</label>

          <input id="nrLeadMobile"
            name="mobile"
            type="tel"
            autocomplete="tel"
            inputmode="numeric"
            pattern="[6-9][0-9]{9}"
            maxlength="10"
            placeholder="Mobile No."
            required>

          <button class="nr-submit"
            type="submit">Submit</button>

        </form>

        <p class="nr-privacy">
          Your details will be used only for this
          project enquiry.
        </p>

        <a class="nr-call"
          href="tel:+918272827226">
          Call Now · +91 82728 27226
        </a>

      </section>
    </div>`;

  document.body.appendChild(modal);

  // Add tracking fields to popup and page forms
  injectTrackingFields();

  const nameInput = modal.querySelector('#nrLeadName');
  const mobileInput = modal.querySelector('#nrLeadMobile');

  // ==========================================
  // POPUP CONTENT
  // ==========================================

  function setPopupVersion(version) {

    popupVersion = version;

    modal.querySelector('.nr-eyebrow').textContent =
      'NAVRANG REALTY · M3M INNOVATION PARK';

    modal.querySelector('#nrPopupTitle').textContent =
      'Request a Call Back';

    modal.querySelector('.nr-desc').textContent =
      'Share your details and our property expert will contact you with project information and available options.';

    modal.querySelector('.nr-submit').textContent =
      'Submit Enquiry';
  }

  // ==========================================
  // OPEN POPUP
  // ==========================================

  function openModal(version) {

    if (leadSubmitted) return;

    setPopupVersion(version);

    modal.classList.add('nr-open');

    modal.setAttribute('aria-hidden', 'false');

    if (!document.body.style.overflow) {
      previousBodyOverflow =
        document.body.style.overflow;
    }

    document.body.style.overflow = 'hidden';

    window.setTimeout(() => {

      if (modal.classList.contains('nr-open')) {

        (nameInput.value ? mobileInput : nameInput)
          .focus({ preventScroll: true });
      }

    }, 100);
  }

  // ==========================================
  // CLOSE POPUP
  // ==========================================

  function closeModal() {

    modal.classList.remove('nr-open');

    modal.setAttribute('aria-hidden', 'true');

    document.body.style.overflow =
      previousBodyOverflow;
  }

  // ==========================================
  // SECOND POPUP
  // ==========================================

  function showSecondPopup() {

    if (leadSubmitted || secondPopupShown) return;

    secondPopupShown = true;

    closeModal();

    window.setTimeout(() => {

      if (!leadSubmitted) {
        openModal('Second Popup');
      }

    }, 250);
  }

  // ==========================================
  // THIRD POPUP
  // ==========================================

  function showThirdPopup() {

    if (leadSubmitted || thirdPopupShown) return;

    thirdPopupShown = true;

    closeModal();

    window.setTimeout(() => {

      if (!leadSubmitted) {
        openModal('Third Popup');
      }

    }, 250);
  }

  // ==========================================
  // WHATSAPP + GOOGLE SHEETS SUBMISSION
  // ==========================================

  function sendLeadToWhatsApp(form, source) {

    if (leadSubmitted) return;

    const nameField =
      form.querySelector('[name="name"]');

    const mobileField =
      form.querySelector('[name="mobile"]');

    const name = nameField
      ? nameField.value.trim().replace(/\s+/g, ' ')
      : '';

    const mobile = mobileField
      ? mobileField.value.replace(/\D/g, '')
      : '';

    if (!name) {

      nameField.setCustomValidity(
        'Please enter your name.'
      );

      nameField.reportValidity();
      nameField.focus();

      return;
    }

    nameField.setCustomValidity('');

    if (!/^[6-9]\d{9}$/.test(mobile)) {

      mobileField.setCustomValidity(
        'Enter a valid 10-digit Indian mobile number.'
      );

      mobileField.reportValidity();
      mobileField.focus();

      return;
    }

    mobileField.setCustomValidity('');

    // WhatsApp enquiry message
    const message = [

      'New Website Enquiry - ' + PROJECT_NAME,

      '',

      'Name: ' + name,

      'Mobile: ' + mobile,

      'Project: Gurgaon International City (GIC)',

      'Builder: M3M India',

      'Source: Navrang Realty Website',

      'Form: ' + source

    ].join('\n');

    const whatsappUrl =
      'https://wa.me/' +
      WHATSAPP_NUMBER +
      '?text=' +
      encodeURIComponent(message);

    leadSubmitted = true;

    if (secondPopupTimer) {
      window.clearTimeout(secondPopupTimer);
    }

    if (thirdPopupTimer) {
      window.clearTimeout(thirdPopupTimer);
    }

    const submitButton =
      form.querySelector('button[type="submit"]');

    if (submitButton) {

      submitButton.disabled = true;

      submitButton.textContent = 'Submitting...';
    }

    // Open WhatsApp during original user interaction
    const whatsappWindow =
      window.open(whatsappUrl, '_blank');

    if (whatsappWindow) {

      try {
        whatsappWindow.opener = null;
      } catch (error) {
        // Browser compatibility
      }
    }

    closeModal();

    // Save lead and tracking details to Google Sheets
    submitToGoogleSheet(name, mobile, source)
      .finally(() => {

        redirectToThankYou(name);

      });
  }

  // ==========================================
  // ALL ENQUIRY FORMS
  // ==========================================

  document.querySelectorAll('form.lead-form')
    .forEach((form) => {

      form.addEventListener('submit', (event) => {

        event.preventDefault();

        // Refresh tracking fields before submission
        injectTrackingFields();

        if (leadSubmitted) return;

        // HERO FORM
        if (form.classList.contains('hero-lead-form')) {

          const nameField =
            form.querySelector('[name="name"]');

          const mobileField =
            form.querySelector('[name="mobile"]');

          const name =
            nameField.value.trim().replace(/\s+/g, ' ');

          const mobile =
            mobileField.value.replace(/\D/g, '');

          if (!name) {

            nameField.reportValidity();
            nameField.focus();

            return;
          }

          if (!/^[6-9]\d{9}$/.test(mobile)) {

            mobileField.setCustomValidity(
              'Enter a valid 10-digit Indian mobile number.'
            );

            mobileField.reportValidity();
            mobileField.focus();

            return;
          }

          mobileField.setCustomValidity('');

          leadSubmitted = true;

          const submitButton =
            form.querySelector('button[type="submit"]');

          if (submitButton) {

            submitButton.disabled = true;

            submitButton.textContent = 'Submitting...';
          }

          submitToGoogleSheet(
            name,
            mobile,
            'Hero Enquiry Form'
          ).finally(() => {

            redirectToThankYou(name);

          });

          return;
        }

        const source =
          form.id === 'nrLeadForm'
            ? 'Timed Popup'
            : (
                form.closest('.hero-form-card')
                  ? 'Hero Enquiry Form'
                  : 'Page Enquiry Form'
              );

        sendLeadToWhatsApp(form, source);

      });
    });

  // ==========================================
  // DYNAMIC FORM TRACKING
  // ==========================================

  document.addEventListener(
    'click',
    injectTrackingFields,
    true
  );

  document.addEventListener(
    'submit',
    injectTrackingFields,
    true
  );

  // ==========================================
  // POPUP CONTROLS
  // ==========================================

  modal.querySelector('.nr-close')
    .addEventListener('click', closeModal);

  document.querySelectorAll('[data-open-popup]')
    .forEach((button) => {

      button.addEventListener('click', () => {

        openModal('Manual enquiry');

      });
    });

  modal.addEventListener('click', (event) => {

    if (event.target === modal) {
      closeModal();
    }

  });

  document.addEventListener('keydown', (event) => {

    if (
      event.key === 'Escape' &&
      modal.classList.contains('nr-open')
    ) {

      closeModal();
    }

  });

  // ==========================================
  // POPUP TIMINGS: 2s, 12s, 25s
  // ==========================================

  function schedulePopup() {

    window.setTimeout(() => {

      if (leadSubmitted) return;

      openModal('First Popup');

    }, 2000);

    secondPopupTimer =
      window.setTimeout(
        showSecondPopup,
        12000
      );

    thirdPopupTimer =
      window.setTimeout(
        showThirdPopup,
        25000
      );
  }

  if (document.readyState === 'loading') {

    document.addEventListener(
      'DOMContentLoaded',
      schedulePopup,
      { once: true }
    );

  } else {

    schedulePopup();

  }

})();
