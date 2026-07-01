/* ===========================================================
   Gabriel Rodriguez — Portfolio site scripts
   =========================================================== */

/* EmailJS config — used by the contact form on contact.html.
   Public key is safe to expose client-side; it only allows sending
   through the specific service/template below, not reading account data. */
const EMAILJS_PUBLIC_KEY = 'DYt8cPRH3WNxMzAQW';
const EMAILJS_SERVICE_ID = 'service_6afy00u';
const EMAILJS_TEMPLATE_ID = 'template_2go9wkr';

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileNav();
  initScrollReveal();
  initFaqAccordion();
  initEmailJS();
  initContactForm();
});

/* Initialize the EmailJS SDK (only present on contact.html) */
function initEmailJS() {
  if (typeof emailjs === 'undefined') return;
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

/* Sticky header shadow on scroll */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* Mobile hamburger menu */
function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  links.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
}

/* Fade/slide elements in as they enter the viewport */
function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

/* FAQ accordion on contact.html */
function initFaqAccordion() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  items.forEach((item) => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!question || !answer) return;

    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      items.forEach((other) => {
        other.classList.remove('open');
        const otherAnswer = other.querySelector('.faq-answer');
        if (otherAnswer) otherAnswer.style.maxHeight = null;
        other.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* Contact form — sends live via EmailJS.
   NOTE: When migrating to GoHighLevel, this can be swapped for a
   native GHL form embed or point the form action at a GHL form endpoint. */
function initContactForm() {
  const form = document.querySelector('#contact-form');
  if (!form) return;

  const status = form.querySelector('.form-status');
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnText = submitBtn ? submitBtn.textContent : 'Send Message';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!status) return;

    const requiredFields = form.querySelectorAll('[required]');
    let valid = true;
    requiredFields.forEach((field) => {
      if (!field.value.trim()) valid = false;
    });

    status.classList.remove('show', 'success');

    if (!valid) {
      status.textContent = 'Please fill in all required fields before sending.';
      status.classList.add('show');
      return;
    }

    if (typeof emailjs === 'undefined') {
      status.textContent = 'Email service failed to load. Please email me directly instead.';
      status.classList.add('show');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
      .then(() => {
        status.textContent = "Thanks! Your message has been received — I'll reply within 1 business day.";
        status.classList.add('show', 'success');
        form.reset();
      })
      .catch((error) => {
        status.textContent = 'Something went wrong sending your message. Please try again or email me directly.';
        status.classList.add('show');
        console.error('EmailJS error:', error);
      })
      .finally(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      });
  });
}