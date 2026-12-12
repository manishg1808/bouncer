/**
 * AEGIS NOIR — Contact Form Validation & Backend Integration Point
 * ---------------------------------------------------------------------------
 * To connect to a live backend API / webhook / PHP handler:
 *   Set CONTACT_CONFIG.endpoint to your server URL (e.g. '/api/request-security.php')
 *   Expected POST JSON payload:
 *     { fullName, phone, email, service, eventDate, message, submittedAt }
 */

export const CONTACT_CONFIG = {
  endpoint: null, // Replace with your backend API URL when ready
};

export function initContactForm() {
  const form = document.getElementById('security-enquiry-form');
  const feedbackEl = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('submit-btn');

  if (!form) return;

  // Set minimum selectable date to today
  const dateInput = document.getElementById('eventDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  const validators = {
    fullName: (val) => val.trim().length >= 2 || 'Please enter your full name.',
    phone: (val) =>
      /^[+]?[\d\s().-]{7,20}$/.test(val.trim()) || 'Please enter a valid phone number.',
    email: (val) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) || 'Please enter a valid email address.',
    service: (val) => val.trim() !== '' || 'Please select a security service.',
    eventDate: (val) => val.trim() !== '' || 'Please select an event or security date.',
    message: (val) =>
      val.trim().length >= 10 || 'Please provide at least 10 characters in your brief.',
  };

  const setFieldError = (fieldName, message) => {
    const input = form.elements[fieldName];
    const errorSpan = document.getElementById(`error-${fieldName}`);
    const group = input ? input.closest('.form-group') : null;

    if (message && typeof message === 'string') {
      if (group) group.classList.add('has-error');
      if (errorSpan) errorSpan.textContent = message;
      return false;
    } else {
      if (group) group.classList.remove('has-error');
      if (errorSpan) errorSpan.textContent = '';
      return true;
    }
  };

  // Real-time blur validation
  Object.keys(validators).forEach((name) => {
    const field = form.elements[name];
    if (!field) return;
    field.addEventListener('blur', () => {
      const result = validators[name](field.value);
      setFieldError(name, result === true ? '' : result);
    });
    field.addEventListener('input', () => {
      if (field.closest('.form-group')?.classList.contains('has-error')) {
        const result = validators[name](field.value);
        setFieldError(name, result === true ? '' : result);
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (feedbackEl) {
      feedbackEl.className = 'form-feedback';
      feedbackEl.textContent = '';
    }

    let isValid = true;
    const payload = {};

    Object.keys(validators).forEach((name) => {
      const value = form.elements[name]?.value || '';
      payload[name] = value.trim();
      const res = validators[name](value);
      if (res !== true) {
        setFieldError(name, res);
        isValid = false;
      } else {
        setFieldError(name, '');
      }
    });

    if (!isValid) {
      if (feedbackEl) {
        feedbackEl.className = 'form-feedback is-error';
        feedbackEl.textContent = 'Please review the highlighted fields before submitting.';
      }
      return;
    }

    payload.submittedAt = new Date().toISOString();

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.querySelector('.btn-text').textContent = 'DISPATCHING BRIEF...';
    }

    try {
      if (CONTACT_CONFIG.endpoint) {
        const response = await fetch(CONTACT_CONFIG.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) {
          throw new Error(`Server responded with ${response.status}`);
        }
      } else {
        // Simulated static dispatch confirmation when no backend endpoint is attached
        await new Promise((resolve) => setTimeout(resolve, 650));
      }

      if (feedbackEl) {
        feedbackEl.className = 'form-feedback is-success';
        feedbackEl.textContent =
          'Security brief validated and logged. Connect CONTACT_CONFIG.endpoint in js/contact.js for live server dispatch.';
      }
      form.reset();
    } catch (err) {
      if (feedbackEl) {
        feedbackEl.className = 'form-feedback is-error';
        feedbackEl.textContent =
          'Unable to dispatch request at this moment. Please use our direct email or WhatsApp command desk.';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = 'SUBMIT SECURITY REQUEST';
      }
    }
  });
}
