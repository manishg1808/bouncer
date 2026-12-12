/**
 * MARUTI BOUNCER SERVICES — Career Application Validation & Role Selection
 * ---------------------------------------------------------------------------
 * Set CAREER_CONFIG.endpoint to your server URL when connecting a live backend.
 */

export const CAREER_CONFIG = {
  endpoint: null,
};

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('career-application-form');
  const feedbackEl = document.getElementById('career-form-feedback');
  const submitBtn = document.getElementById('career-submit-btn');
  const roleSelect = document.getElementById('role');

  // Pre-select role when clicking "Apply for Role" cards
  document.querySelectorAll('[data-apply-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.getAttribute('data-apply-role');
      if (chosen && roleSelect) {
        roleSelect.value = chosen;
      }
    });
  });

  const messageInput = document.getElementById('careerMessage');
  const charCounter = document.getElementById('message-char-count');

  // Live 0 / 180 character counter for Message
  if (messageInput && charCounter) {
    const updateCounter = () => {
      charCounter.textContent = `${messageInput.value.length} / 180`;
    };
    messageInput.addEventListener('input', updateCounter);
    updateCounter();
  }

  if (!form) return;

  const validators = {
    applicantName: (val) => val.trim().length >= 2 || 'Please enter your full name.',
    applicantPhone: (val) =>
      /^[+]?[\d\s().-]{7,20}$/.test(val.trim()) || 'Please enter a valid phone number.',
    applicantEmail: (val) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) || 'Please enter a valid email address.',
    role: (val) => val.trim() !== '' || 'Please select a position.',
    city: (val) => val.trim().length >= 2 || 'Please enter your city / location.',
    experience: (val) => val.trim() !== '' || 'Please select your experience level.',
    dob: (val) => val.trim() !== '' || 'Please enter your date of birth.',
    education: (val) => val.trim().length >= 2 || 'Please enter your educational qualification.',
    previousJob: (val) => val.trim().length >= 2 || 'Please enter your previous job details.',
    careerMessage: (val) =>
      (val.trim().length >= 5 && val.length <= 180) || 'Please enter a message (5–180 characters).',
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

  Object.keys(validators).forEach((name) => {
    const field = form.elements[name];
    if (!field) return;
    field.addEventListener('blur', () => {
      const res = validators[name](field.value);
      setFieldError(name, res === true ? '' : res);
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
        feedbackEl.textContent = 'Please complete all highlighted fields before submitting.';
      }
      return;
    }

    payload.submittedAt = new Date().toISOString();

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.querySelector('.btn-text').textContent = 'SUBMITTING APPLICATION...';
    }

    try {
      if (CAREER_CONFIG.endpoint) {
        const res = await fetch(CAREER_CONFIG.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 650));
      }

      if (feedbackEl) {
        feedbackEl.className = 'form-feedback is-success';
        feedbackEl.textContent =
          'Application validated and logged. Connect CAREER_CONFIG.endpoint in js/career.js for live recruitment dispatch.';
      }
      form.reset();
      if (charCounter) charCounter.textContent = '0 / 180';
    } catch {
      if (feedbackEl) {
        feedbackEl.className = 'form-feedback is-error';
        feedbackEl.textContent =
          'Unable to submit right now. Please reach our recruitment desk via WhatsApp or email.';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = 'SUBMIT APPLICATION';
      }
    }
  });
});
