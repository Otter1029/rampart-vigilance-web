(() => {
  // Mobile navigation drawer
  const toggleBtn = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('nav-mobile');
  if (toggleBtn && mobileNav) {
    toggleBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', String(open));
    });
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('is-open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Service card quick-select into Consultation Form
  const serviceSelect = document.getElementById('inquiry-service');
  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-select-service');
      if (serviceSelect && val) {
        serviceSelect.value = val;
      }
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      const nameInput = document.getElementById('inquiry-name');
      if (nameInput) {
        setTimeout(() => nameInput.focus(), 350);
      }
    });
  });

  // Expandable full remembrance in Major Megan M. McClung Tribute
  const tributeToggle = document.getElementById('tribute-toggle');
  const tributeMore = document.getElementById('tribute-more');
  if (tributeToggle && tributeMore) {
    tributeToggle.addEventListener('click', () => {
      const isHidden = tributeMore.hasAttribute('hidden');
      if (isHidden) {
        tributeMore.removeAttribute('hidden');
        tributeToggle.setAttribute('aria-expanded', 'true');
        tributeToggle.textContent = 'Collapse Full Remembrance';
      } else {
        tributeMore.setAttribute('hidden', '');
        tributeToggle.setAttribute('aria-expanded', 'false');
        tributeToggle.textContent = 'Read Full Remembrance';
      }
    });
  }
})();

/*
 * Consultation Intake Form — Entity 2 firewalled intake.
 *
 * Posts JSON (Content-Type: text/plain;charset=utf-8, a CORS "simple request")
 * to the Entity 2 Apps Script web app, which appends the row to the Entity 2
 * Client Intake Database and sends an internal-only notification.
 *
 * Payload: form_type (pi_surveillance | security_training | general_inquiry),
 *   name, email, phone, service, urgency, location, summary,
 *   lawful_purpose_ack, source_page, website_hp (honeypot, must stay empty).
 * Success response: { ok: true, id, submission_id, tab }
 *
 * While RV_INTAKE_ENDPOINT is the placeholder, or if the request fails, the
 * form falls back to a pre-filled mailto:info@rampartvigilance.com brief plus
 * a copy button. For local QA, set window.__RV_INTAKE_ENDPOINT_OVERRIDE__.
 */
const RV_INTAKE_ENDPOINT = "https://script.google.com/macros/s/AKfycbw1hH92vN7QoVM9TCeliBPMvjB4tgGzwp0T4_Jc4okUTBdOnSw0YnyqCCwkr2_J-KE9/exec";

(() => {
  const RV_PLACEHOLDER = 'REPLACE_WITH_ENTITY2_APPS_SCRIPT_URL';
  const RV_MAILTO = 'info@rampartvigilance.com';
  const RV_TIMEOUT_MS = 20000;

  const SERVICE_FORM_TYPES = {
    'Private Investigations & Solo Surveillance': 'pi_surveillance',
    'Lawful OSINT & Background Research': 'pi_surveillance',
    'Security & Counterintelligence Consulting': 'security_training',
    'General Consultation': 'general_inquiry'
  };

  function resolveEndpoint() {
    const override = window.__RV_INTAKE_ENDPOINT_OVERRIDE__;
    const url = typeof override === 'string' && override ? override : RV_INTAKE_ENDPOINT;
    if (!url || url === RV_PLACEHOLDER || !/^https:\/\//i.test(url)) return '';
    return url;
  }

  function val(id) {
    const el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  }

  function buildBrief(d, refId) {
    return [
      'RAMPART VIGILANCE, LLC — CONFIDENTIAL CONSULTATION BRIEF',
      'Reference ID: ' + refId,
      '----------------------------------------',
      'Name: ' + d.name,
      'Email: ' + d.email,
      'Phone: ' + (d.phone || 'Not provided'),
      'Service Category: ' + d.service,
      'Urgency: ' + d.urgency,
      'Location / Area: ' + (d.location || 'Not specified'),
      '',
      'Brief Summary:',
      d.summary,
      '',
      'Acknowledgment: Confirmed lawful purpose and understanding that Rampart Vigilance, LLC is a licensed private investigation company (TX DPS PSB #A31194901), not a law enforcement agency.'
    ].join('\n');
  }

  function showFallback(feedback, d, refId, reason) {
    const subject = '[' + refId + '] Confidential Consultation Request — ' + d.service;
    const briefText = buildBrief(d, refId);
    const mailtoHref = 'mailto:' + RV_MAILTO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(briefText);

    feedback.hidden = false;
    feedback.className = 'form-feedback is-ready';
    feedback.innerHTML = '';

    const p = document.createElement('p');
    p.style.margin = '0';
    p.textContent = (reason ? reason + ' ' : '') + 'Consultation brief prepared (Ref ' + refId + '). Send it directly via your email client or copy the formatted brief to send to ' + RV_MAILTO + ' — or call (210) 452-5413.';
    feedback.appendChild(p);

    const actions = document.createElement('div');
    actions.className = 'feedback-actions';

    const mailBtn = document.createElement('a');
    mailBtn.className = 'btn btn-gold btn-sm';
    mailBtn.href = mailtoHref;
    mailBtn.textContent = 'Open in Email Client';
    actions.appendChild(mailBtn);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-outline btn-sm';
    copyBtn.textContent = 'Copy Formatted Brief';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(briefText);
        copyBtn.textContent = 'Copied to Clipboard';
      } catch {
        copyBtn.textContent = 'Use Email Client Above';
      }
    });
    actions.appendChild(copyBtn);
    feedback.appendChild(actions);
  }

  function showSuccess(feedback, id) {
    feedback.hidden = false;
    feedback.className = 'form-feedback is-ready';
    feedback.innerHTML = '';
    const p = document.createElement('p');
    p.style.margin = '0';
    p.textContent = 'Thank you. Your confidential inquiry was received' + (id ? ' (Ref ' + id + ')' : '') + '. We will follow up using the contact details you provided. For urgent matters, call (210) 452-5413.';
    feedback.appendChild(p);
  }

  async function postIntake(endpoint, payload) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), RV_TIMEOUT_MS) : null;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  const form = document.getElementById('consultation-form');
  const feedback = document.getElementById('form-feedback');
  if (!form || !feedback) return;
  const submitBtn = form.querySelector('button[type="submit"]');
  let sending = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;

    const d = {
      name: val('inquiry-name'),
      email: val('inquiry-email'),
      phone: val('inquiry-phone'),
      service: val('inquiry-service'),
      urgency: val('inquiry-urgency'),
      location: val('inquiry-location'),
      summary: val('inquiry-summary')
    };
    const ack = document.getElementById('inquiry-ack')?.checked;

    if (!d.name || !d.email || !d.summary || !ack) {
      feedback.hidden = false;
      feedback.className = 'form-feedback is-error';
      feedback.textContent = 'Please complete your name, email address, brief inquiry summary, and the lawful-purpose acknowledgment before proceeding.';
      return;
    }

    const refId = 'RV-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);

    // Honeypot filled: behave like a normal success without sending anything.
    if (val('inquiry-website-hp')) {
      showSuccess(feedback, '');
      form.reset();
      return;
    }

    const payload = {
      form_type: SERVICE_FORM_TYPES[d.service] || 'general_inquiry',
      name: d.name,
      email: d.email,
      phone: d.phone,
      service: d.service,
      urgency: d.urgency,
      location: d.location,
      summary: d.summary,
      lawful_purpose_ack: 'Yes',
      source_page: window.location.href.split('#')[0] + '#contact',
      website_hp: ''
    };

    const endpoint = resolveEndpoint();
    if (!endpoint) {
      showFallback(feedback, d, refId, '');
      return;
    }

    sending = true;
    if (submitBtn) submitBtn.disabled = true;
    feedback.hidden = false;
    feedback.className = 'form-feedback';
    feedback.textContent = 'Sending your confidential inquiry…';
    try {
      const result = await postIntake(endpoint, payload);
      if (result && result.ok === true) {
        showSuccess(feedback, result.submission_id || result.id || '');
        form.reset();
      } else {
        showFallback(feedback, d, refId, (result && result.message) ? result.message : 'We could not submit your inquiry online.');
      }
    } catch {
      showFallback(feedback, d, refId, 'We could not submit your inquiry online.');
    } finally {
      sending = false;
      if (submitBtn) submitBtn.disabled = false;
    }
  });
})();
