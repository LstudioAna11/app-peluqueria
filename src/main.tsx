import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Reuse the same worker as Web Push; no permission prompt and no second registration scope.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloading) {
      reloading = true;
      window.location.reload();
    }
  });
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      .then(registration => registration.update()).catch(() => {});
  }, { once: true });
}

// L'Studio Ana - Ocultar avisos dentro de la reserva
function ocultarAvisosReserva() {
  document
    .querySelectorAll<HTMLDetailsElement>(
      '.lst-booking-review details'
    )
    .forEach((panel) => {
      const resumen = panel.querySelector('summary');

      if (!resumen) return;

      const texto = resumen.textContent?.trim() || '';

      const esAvisos =
        texto.startsWith('Avisos') ||
        (
          panel.classList.contains('lst-booking-disclosure') &&
          !resumen.id &&
          resumen.querySelector('small') !== null
        );

      if (esAvisos) {
        panel.hidden = true;
        panel.style.setProperty(
          'display', 'none', 'important'
        );
      }
    });
}

// lst-portal-premium-v1: ignore changes unrelated to the booking summary.
const observadorAvisosReserva = new MutationObserver((changes) => {
  const review = '.lst-booking-review';
  const relevant = changes.some(change => {
    const target = change.target instanceof Element ? change.target : change.target.parentElement;
    if (target?.closest(review)) return true;
    return Array.from(change.addedNodes).some(node => node instanceof Element &&
      (node.matches(review) || node.querySelector(review) !== null));
  });
  if (relevant) ocultarAvisosReserva();
});

observadorAvisosReserva.observe(document.body, {
  childList: true,
  subtree: true,
  characterData: true
});

ocultarAvisosReserva();

console.info('LStudio: correccion avisos V4 activa');
