/* Track contact intent and confirmed quote requests. Never send form values to analytics. */
(function () {
  'use strict';

  function track(name) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', name);
      }
    } catch (error) {
      // Analytics must never interrupt customer contact.
    }
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a');
    if (!link) return;
    var href = link.getAttribute('href') || '';
    if (/^tel:/i.test(href)) track('phone_click');
    else if (/^sms:/i.test(href) || link.classList.contains('text-btn')) track('sms_click');
  }, true);

  var form = document.querySelector('form[action="https://formspree.io/f/mzdkjojj"]');
  if (!form || !window.fetch || !window.FormData) return;
  var button = form.querySelector('button[type="submit"]');
  if (!button) return;
  var status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.style.cssText = 'margin: 12px 0 0; line-height: 1.5;';
  status.hidden = true;
  form.appendChild(status);
  var originalLabel = button.textContent;
  var busy = false;
  var nativeRetry = false;

  function show(message, color) {
    status.textContent = message;
    status.style.color = color;
    status.hidden = false;
  }

  form.addEventListener('submit', async function (event) {
    // Leave a manual standard Formspree submission available after a failed AJAX attempt.
    if (nativeRetry) return;
    event.preventDefault();
    if (busy) return;
    busy = true;
    button.disabled = true;
    button.textContent = 'Sending...';
    show('Sending your quote request...', '#555');

    var response;
    try {
      response = await window.fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
    } catch (error) {
      nativeRetry = true;
      show('We could not confirm your request was received. You may use Text Me Instead, or submit again using the standard form (a duplicate is possible).', '#a12626');
    }

    if (response) {
      if (response.ok) {
        track('generate_lead');
        form.reset();
        show('Thank you! Your quote request has been received. I will be in touch soon!', '#157f86');
      } else {
        nativeRetry = true;
        show('Your request could not be confirmed. Please check your details and try the standard form, or use Text Me Instead.', '#a12626');
      }
    }
    button.textContent = nativeRetry ? 'Try Standard Form' : originalLabel;
    button.disabled = false;
    busy = false;
  });
})();
