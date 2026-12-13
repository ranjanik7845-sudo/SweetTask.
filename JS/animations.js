/* ==========================================================================
   SweetTask – Flying Heart Burst & Cute Compliment System
   ========================================================================== */

const COMPLIMENTS = [
  "Yay! You're absolutely amazing! 💗",
  'Look at you go, superstar! ✨',
  'One more task conquered! So proud of you! 🌸',
  "You're making magic happen! 💕",
  'Little steps, big achievements! 🦋',
  'You did it, cutie! Keep shining! 💖',
  'Your future self is thanking you! 🌷',
  'Another achievement unlocked! ⭐',
  "You're unstoppable today! 💗",
  'Progress looks beautiful on you! 🌸',
];

const HEART_COLORS = ['#FF8FA3', '#FF5D73', '#FFB5A7', '#C7A4F5', '#FFC99F'];
const SPARKLE_COLORS = ['#FF8FA3', '#FFC99F', '#DCC8F5', '#F47280'];

let lastComplimentIndex = -1;

/**
 * Ensures the fixed FX layer exists in the DOM.
 */
function getFxLayer() {
  let layer = document.getElementById('sweet-fx-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'sweet-fx-layer';
    layer.className = 'sweet-fx-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }
  return layer;
}

/**
 * Ensures the toast container exists in the DOM.
 */
function getToastContainer() {
  let container = document.getElementById('sweet-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'sweet-toast-container';
    container.className = 'sweet-toast-container';
    container.setAttribute('aria-live', 'polite');
    container.setAttribute('aria-atomic', 'true');
    document.body.appendChild(container);
  }
  return container;
}

function createHeartSvg(size, color) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', color);

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute(
    'd',
    'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
  );
  svg.appendChild(path);
  return svg;
}

function createSparkleSvg(size, color) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', color);

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M12 2L14.3 9.7L22 12L14.3 14.3L12 22L9.7 14.3L2 12L9.7 9.7L12 2Z');
  svg.appendChild(path);
  return svg;
}

function scheduleCleanup(el, durationMs) {
  let removed = false;
  const cleanup = () => {
    if (!removed && el.parentNode) {
      removed = true;
      el.parentNode.removeChild(el);
    }
  };
  el.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, durationMs + 180);
}

/**
 * Triggers a floating burst of pastel hearts and sparkles around the anchor element.
 * @param {HTMLElement | null} anchorElement
 */
export function triggerHeartBurst(anchorElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const layer = getFxLayer();
  const rect = anchorElement
    ? anchorElement.getBoundingClientRect()
    : {
        left: window.innerWidth / 2,
        top: window.innerHeight / 2,
        width: 24,
        height: 24,
      };

  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;

  const heartCount = 14;
  for (let i = 0; i < heartCount; i += 1) {
    const size = 14 + Math.round(Math.random() * 12);
    const color = HEART_COLORS[i % HEART_COLORS.length];
    const heart = document.createElement('span');
    heart.className = 'sweet-flying-heart';
    heart.style.left = `${originX - size / 2 + (Math.random() - 0.5) * 26}px`;
    heart.style.top = `${originY - size / 2 + (Math.random() - 0.5) * 14}px`;

    const tx = `${Math.round((Math.random() - 0.5) * 140)}px`;
    const ty = `${-Math.round(80 + Math.random() * 110)}px`;
    const rot = `${Math.round((Math.random() - 0.5) * 56)}deg`;
    const scale = (0.85 + Math.random() * 0.5).toFixed(2);
    const dur = Math.round(920 + Math.random() * 480);
    const delay = Math.round(Math.random() * 160);

    heart.style.setProperty('--tx', tx);
    heart.style.setProperty('--ty', ty);
    heart.style.setProperty('--rot', rot);
    heart.style.setProperty('--scale', scale);
    heart.style.setProperty('--dur', `${dur}ms`);
    heart.style.setProperty('--delay', `${delay}ms`);

    heart.appendChild(createHeartSvg(size, color));
    layer.appendChild(heart);
    scheduleCleanup(heart, dur + delay);
  }

  const sparkleCount = 7;
  for (let i = 0; i < sparkleCount; i += 1) {
    const size = 10 + Math.round(Math.random() * 8);
    const color = SPARKLE_COLORS[i % SPARKLE_COLORS.length];
    const sparkle = document.createElement('span');
    sparkle.className = 'sweet-sparkle';
    sparkle.style.left = `${originX - size / 2 + (Math.random() - 0.5) * 32}px`;
    sparkle.style.top = `${originY - size / 2 + (Math.random() - 0.5) * 24}px`;

    const angle = (Math.PI * 2 * i) / sparkleCount + Math.random() * 0.4;
    const distance = 36 + Math.random() * 44;
    const tx = `${Math.round(Math.cos(angle) * distance)}px`;
    const ty = `${Math.round(Math.sin(angle) * distance - 24)}px`;
    const dur = Math.round(680 + Math.random() * 260);
    const delay = Math.round(Math.random() * 110);

    sparkle.style.setProperty('--tx', tx);
    sparkle.style.setProperty('--ty', ty);
    sparkle.style.setProperty('--dur', `${dur}ms`);
    sparkle.style.setProperty('--delay', `${delay}ms`);

    sparkle.appendChild(createSparkleSvg(size, color));
    layer.appendChild(sparkle);
    scheduleCleanup(sparkle, dur + delay);
  }
}

/**
 * Picks a random cute compliment (never repeating the same one back-to-back)
 * and displays an animated toast notification.
 */
export function showRandomCompliment() {
  const container = getToastContainer();

  let index = Math.floor(Math.random() * COMPLIMENTS.length);
  if (COMPLIMENTS.length > 1 && index === lastComplimentIndex) {
    index = (index + 1) % COMPLIMENTS.length;
  }
  lastComplimentIndex = index;
  const message = COMPLIMENTS[index];

  // Keep toast stack neat (max 3 visible)
  while (container.children.length >= 3) {
    container.removeChild(container.firstElementChild);
  }

  const toast = document.createElement('div');
  toast.className = 'sweet-compliment-toast';
  toast.setAttribute('role', 'status');

  const badge = document.createElement('div');
  badge.className = 'sweet-toast-badge';
  badge.setAttribute('aria-hidden', 'true');
  badge.appendChild(createHeartSvg(20, 'currentColor'));

  const content = document.createElement('div');
  content.className = 'sweet-toast-content';

  const kicker = document.createElement('div');
  kicker.className = 'sweet-toast-kicker';
  kicker.textContent = 'Task Completed';

  const text = document.createElement('p');
  text.className = 'sweet-toast-message';
  text.textContent = message;

  content.appendChild(kicker);
  content.appendChild(text);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'sweet-toast-close';
  closeBtn.setAttribute('aria-label', 'Dismiss compliment');
  closeBtn.innerHTML =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  toast.appendChild(badge);
  toast.appendChild(content);
  toast.appendChild(closeBtn);
  container.appendChild(toast);

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    toast.classList.add('is-leaving');
    window.setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 250);
  };

  closeBtn.addEventListener('click', dismiss);
  window.setTimeout(dismiss, 3600);
}
