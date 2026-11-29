(() => {
  'use strict';
  const config = window.KATYA_CONFIG || {};
  const safeUrl = (value) => {
    try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; }
    catch { return ''; }
  };
  const paymentUrl = safeUrl(config.paymentUrl);
  const questionUrl = safeUrl(config.questionUrl);
  if (questionUrl) document.querySelectorAll('.question-link').forEach(link => { link.href = questionUrl; });
  const paymentDialog = document.getElementById('payment-dialog');
  const consentForm = document.getElementById('payment-consents');
  const consentChecks = [...consentForm.querySelectorAll('input[type="checkbox"]')];
  const continueButton = consentForm.querySelector('.payment-continue');
  const consentHint = document.getElementById('consent-hint');
  const paymentStatus = document.getElementById('payment-dialog-status');
  let paymentOpener = null;
  const allConsentsGiven = () => consentChecks.every(checkbox => checkbox.checked);
  const updateConsentButton = () => {
    const accepted = allConsentsGiven();
    continueButton.disabled = !accepted;
    consentHint.hidden = accepted;
    paymentStatus.hidden = true;
  };
  consentChecks.forEach(checkbox => checkbox.addEventListener('change', updateConsentButton));
  document.querySelectorAll('.purchase-button').forEach(button => {
    button.addEventListener('click', () => {
      paymentOpener = button;
      consentForm.reset();
      updateConsentButton();
      paymentStatus.textContent = '';
      paymentDialog.showModal();
      document.body.classList.add('modal-open');
    });
  });
  document.querySelector('.payment-close').addEventListener('click', () => paymentDialog.close());
  paymentDialog.addEventListener('click', event => { if (event.target === paymentDialog) paymentDialog.close(); });
  paymentDialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    paymentOpener?.focus({preventScroll:true});
  });
  consentForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!allConsentsGiven()) { updateConsentButton(); return; }
    if (!paymentUrl) {
      paymentStatus.textContent = 'Оплата пока недоступна. Вы можете задать вопрос Кате по кнопке на странице.';
      paymentStatus.hidden = false;
      return;
    }
    if (window.Telegram?.WebApp?.initData) window.Telegram.WebApp.openLink(paymentUrl);
    else window.open(paymentUrl, '_blank', 'noopener,noreferrer');
  });
  if (paymentUrl) document.getElementById('payment-status').textContent = 'Перейдёте на страницу оплаты';


  const dialog = document.querySelector('.image-dialog');
  const image = document.getElementById('dialog-image');
  const zoomButton = document.querySelector('.dialog-zoom');
  const imageScroll = document.querySelector('.image-scroll');
  let opener = null;
  function closeImage() { dialog.close(); }
  document.querySelectorAll('[data-image]').forEach(button => {
    button.addEventListener('click', () => {
      opener = button;
      image.src = button.dataset.image;
      image.alt = button.dataset.title;
      document.getElementById('image-title').textContent = button.dataset.title;
      imageScroll.classList.remove('zoomed');
      zoomButton.setAttribute('aria-pressed', 'false');
      zoomButton.setAttribute('aria-label', 'Увеличить изображение');
      dialog.showModal();
      document.body.classList.add('modal-open');
      document.querySelector('.image-scroll').scrollTo(0, 0);
    });
  });
  document.querySelector('.dialog-close').addEventListener('click', closeImage);
  zoomButton.addEventListener('click', () => {
    const zoomed = imageScroll.classList.toggle('zoomed');
    zoomButton.setAttribute('aria-pressed', String(zoomed));
    zoomButton.setAttribute('aria-label', zoomed ? 'Уменьшить изображение' : 'Увеличить изображение');
    if (!zoomed) imageScroll.scrollTo(0, 0);
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) closeImage(); });
  dialog.addEventListener('close', () => { document.body.classList.remove('modal-open'); opener?.focus({preventScroll:true}); });

  const navLinks = [...document.querySelectorAll('.mobile-nav a')];
  const navSections = navLinks.map(link => document.querySelector(link.getAttribute('href')))
    .sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  let scheduled = false;
  function updateNavigation() {
    let active = navSections[0];
    for (const section of navSections) if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) active = section;
    navLinks.forEach(link => {
      const selected = link.hash === '#' + active.id;
      link.classList.toggle('active', selected);
      if (selected) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
    });
    scheduled = false;
  }
  addEventListener('scroll', () => { if (!scheduled) { requestAnimationFrame(updateNavigation); scheduled = true; } }, {passive:true});
  updateNavigation();

  // The same source can be opened as a regular page or from Telegram later.
  // Loading the SDK does not change bot settings or start any messages.
  if (/tgWebAppData=/.test(location.hash + location.search)) {
    const sdk = document.createElement('script');
    sdk.src = 'https://telegram.org/js/telegram-web-app.js';
    sdk.onload = () => {
      const app = window.Telegram?.WebApp;
      if (!app) return;
      app.ready(); app.expand();
      app.setHeaderColor?.('#f7efe7'); app.setBackgroundColor?.('#f7efe7');
    };
    document.head.appendChild(sdk);
  }
})();
