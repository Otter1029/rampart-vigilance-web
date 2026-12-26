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

  // Consultation Intake Form (client-side validation + structured mailto & clipboard copy)
  const form = document.getElementById('consultation-form');
  const feedback = document.getElementById('form-feedback');
  if (form && feedback) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('inquiry-name')?.value || '').trim();
      const email = (document.getElementById('inquiry-email')?.value || '').trim();
      const phone = (document.getElementById('inquiry-phone')?.value || '').trim();
      const service = (document.getElementById('inquiry-service')?.value || '').trim();
      const urgency = (document.getElementById('inquiry-urgency')?.value || '').trim();
      const location = (document.getElementById('inquiry-location')?.value || '').trim();
      const summary = (document.getElementById('inquiry-summary')?.value || '').trim();
      const ack = document.getElementById('inquiry-ack')?.checked;

      if (!name || !email || !summary || !ack) {
        feedback.hidden = false;
        feedback.className = 'form-feedback is-error';
        feedback.textContent = 'Please complete your name, email address, brief inquiry summary, and the lawful-purpose acknowledgment before proceeding.';
        return;
      }

      const refId = 'RV-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);
      const subject = '[' + refId + '] Confidential Consultation Request — ' + service;
      const bodyLines = [
        'RAMPART VIGILANCE, LLC — CONFIDENTIAL CONSULTATION BRIEF',
        'Reference ID: ' + refId,
        '----------------------------------------',
        'Name: ' + name,
        'Email: ' + email,
        'Phone: ' + (phone || 'Not provided'),
        'Service Category: ' + service,
        'Urgency: ' + urgency,
        'Location / Area: ' + (location || 'Not specified'),
        '',
        'Brief Summary:',
        summary,
        '',
        'Acknowledgment: Confirmed lawful purpose and understanding that Rampart Vigilance, LLC is a licensed private investigation company (TX DPS PSB #A31194901), not a law enforcement agency.'
      ];
      const briefText = bodyLines.join('\n');
      const mailtoHref = 'mailto:info@rampartvigilance.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(briefText);

      feedback.hidden = false;
      feedback.className = 'form-feedback is-ready';
      feedback.innerHTML = '';

      const p = document.createElement('p');
      p.style.margin = '0';
      p.textContent = 'Consultation brief prepared (Ref ' + refId + '). Send it directly via your email client or copy the formatted brief to send to info@rampartvigilance.com — or call (210) 452-5413.';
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
    });
  }
})();
