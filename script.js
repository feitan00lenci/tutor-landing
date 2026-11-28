'use strict';

const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
const compactLayout = window.matchMedia('(max-width: 1040px)');

function setMenuOpen(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.hidden = compactLayout.matches && !open;
}

function syncMenu() {
  const focusWasInNav = nav.contains(document.activeElement);
  menu.hidden = !compactLayout.matches;
  setMenuOpen(false);

  if (nav.hidden && focusWasInNav) {
    menu.focus();
  }
}

menu.addEventListener('click', () => {
  setMenuOpen(menu.getAttribute('aria-expanded') !== 'true');
});

nav.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || !compactLayout.matches) return;

  const section = document.getElementById(link.hash.slice(1));
  if (!section) return;

  setMenuOpen(false);
  section.setAttribute('tabindex', '-1');
  section.focus({ preventScroll: true });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menu.focus();
  }
});

compactLayout.addEventListener('change', syncMenu);
syncMenu();

const bookingFields = document.querySelector('#booking-fields');
const program = document.querySelector('#program');
const format = document.querySelector('#format');
const draft = document.querySelector('#draft');
const chat = document.querySelector('#telegram-chat');
const bookingNote = document.querySelector('#booking-note');
const copyButton = document.querySelector('#copy-draft');
const copyStatus = document.querySelector('#copy-status');
const telegramUrl = new URL(chat.href);
const hasTutorChat = telegramUrl.origin === 'https://t.me'
  && /^\/[A-Za-z0-9_]{5,32}\/?$/.test(telegramUrl.pathname);

if (hasTutorChat) {
  chat.firstChild.textContent = 'Открыть чат ';
  bookingNote.textContent = 'Выберите программу и формат. Откройте чат и отправьте сообщение в Telegram. Если черновик не подставился, скопируйте его и вставьте в чат.';
}

function refreshDraft() {
  draft.value = [
    'Здравствуйте! Хочу записаться на занятие по математике.',
    'Программа: ' + program.value + '.',
    'Формат: ' + format.value + '.',
    'Подскажите, пожалуйста, когда можно начать?'
  ].join('\n');

  if (hasTutorChat) {
    telegramUrl.searchParams.set('text', draft.value);
    chat.href = telegramUrl.href;
  }
  copyStatus.textContent = '';
}

document.querySelectorAll('[data-program], [data-format]').forEach((link) => {
  link.addEventListener('click', () => {
    if (link.dataset.program) program.value = link.dataset.program;
    if (link.dataset.format) format.value = link.dataset.format;
    refreshDraft();
  });
});

bookingFields.addEventListener('change', refreshDraft);

copyButton.addEventListener('click', async () => {
  const message = draft.value;

  try {
    await navigator.clipboard.writeText(message);
    if (draft.value === message) {
      copyStatus.textContent = hasTutorChat
        ? 'Текст скопирован. Откройте чат и вставьте его, если черновик не появился.'
        : 'Текст скопирован. Его можно вставить в Telegram.';
    }
  } catch {
    if (draft.value !== message) return;

    draft.focus();
    draft.select();
    copyStatus.textContent = 'Скопируйте выделенный текст через меню устройства или Ctrl+C / ⌘C.';
  }
});

refreshDraft();
bookingFields.hidden = false;
copyButton.hidden = false;

const canvas = document.querySelector('#parabola');
const context = canvas.getContext('2d');

function drawParabola() {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;

  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const bounds = { left: 15, right: width - 15, top: 13, bottom: height - 15 };
  const px = (x) => bounds.left + (x + 3) / 8 * (bounds.right - bounds.left);
  const py = (y) => bounds.bottom - (y + 5.5) / 14 * (bounds.bottom - bounds.top);

  context.font = '12px system-ui';
  context.strokeStyle = '#aab9a4';
  context.fillStyle = '#d2ddcc';
  context.beginPath();
  context.moveTo(bounds.left, py(0));
  context.lineTo(bounds.right, py(0));
  context.moveTo(px(0), bounds.bottom);
  context.lineTo(px(0), bounds.top);
  context.stroke();
  context.fillText('x', bounds.right - 5, py(0) - 9);
  context.fillText('y', px(0) + 8, bounds.top + 8);
  context.fillText('0', px(0) + 7, py(0) + 16);

  context.save();
  context.beginPath();
  context.rect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
  context.clip();
  context.beginPath();
  context.moveTo(px(-3), py(12));
  const minimum = { x: px(1), y: py(-4) };
  context.quadraticCurveTo(minimum.x, py(-20), px(5), py(12));
  context.strokeStyle = '#dcf590';
  context.lineWidth = 2.5;
  context.stroke();
  context.restore();

  context.fillStyle = '#dcf590';
  for (const root of [-1, 3]) {
    context.beginPath();
    context.arc(px(root), py(0), 3.5, 0, Math.PI * 2);
    context.fill();
    context.fillText(String(root).replace('-', '−'), px(root) - 5, py(0) + 18);
  }
  context.beginPath();
  context.arc(minimum.x, minimum.y, 3.5, 0, Math.PI * 2);
  context.fill();
}

if (context) {
  drawParabola();
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(drawParabola);
    observer.observe(canvas);
  } else {
    window.addEventListener('resize', drawParabola);
  }
}
