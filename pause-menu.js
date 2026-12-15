/* Menú de pausa gótico: no modifica ataques, poderes ni estadísticas de los héroes. */
(function () {
  const icons = {
    swords: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 7l25 25m-3-3 5 5m-25 5 5-5M7 9l2-2 7 2-2 7-7-2zM39 7L14 32m3 3-5 5m25-5-5-5m9-21-2-2-7 2 2 7 7-2z"/></svg>',
    play: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 9l23 15-23 15z" fill="currentColor" stroke="none"/></svg>',
    gear: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M20 5h8l1 6 5 2 5-3 4 7-4 4v6l4 4-4 7-5-3-5 2-1 6h-8l-1-6-5-2-5 3-4-7 4-4v-6l-4-4 4-7 5 3 5-2z"/><circle cx="24" cy="24" r="7"/></svg>',
    save: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 5h27l6 6v32H8zM15 5v13h20V5M15 42V27h20v15"/><path d="M29 8v7h5V8"/></svg>',
    folder: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 12h15l5 6h18v23H5zM5 18v-8h15l4 5M13 25h25l-5 16H8z"/></svg>',
    home: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 24L24 6l20 18M10 21v22h28V21M20 43V29h8v14"/></svg>',
    exit: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M27 6H8v36h19M20 24h24M34 14l10 10-10 10"/></svg>',
    sound: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 19h9L27 8v32L15 29H6zM33 16c5 4 5 12 0 16M38 10c9 8 9 20 0 28"/></svg>'
  };
  const actions = [
    { id: 'controls', label: 'Controles', icon: 'swords', x: 35.3, y: 29.3 },
    { id: 'resume', label: 'Reanudar', icon: 'play', x: 50.1, y: 29.3 },
    { id: 'settings', label: 'Configuración', icon: 'gear', x: 64.7, y: 29.3, wide: true },
    { id: 'save', label: 'Guardar', icon: 'save', x: 35.3, y: 51.0 },
    { id: 'load', label: 'Cargar', icon: 'folder', x: 50.1, y: 51.0 },
    { id: 'menu', label: 'Salir al<br>Menú Principal', icon: 'home', x: 64.7, y: 51.0, wide: true },
    { id: 'quit', label: 'Salir del<br>Juego', icon: 'exit', x: 42.9, y: 70.2 },
    { id: 'sound', label: 'Sonido', icon: 'sound', x: 57.0, y: 70.2 }
  ];
  const root = document.createElement('div');
  root.id = 'pause-menu';
  root.hidden = true;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-labelledby', 'pause-title');
  root.innerHTML = `
    <section class="pause-stage">
      <h2 id="pause-title" hidden>Pausa</h2>
      <nav class="pause-actions" aria-label="Opciones de pausa">
        ${actions.map((action) => `<button class="pause-orb${action.wide ? ' wide' : ''}" id="pause-action-${action.id}" data-action="${action.id}" type="button" style="--x:${action.x}%;--y:${action.y}%">${icons[action.icon]}<span class="pause-orb-label">${action.label}</span></button>`).join('')}
      </nav>
      <p id="pause-status" class="pause-status" role="status" aria-live="polite"></p>
      <p class="pause-hint"><kbd>Esc</kbd> para continuar</p>
      <section id="pause-panel" class="pause-panel" aria-labelledby="pause-panel-title" hidden>
        <button id="pause-panel-close" type="button" aria-label="Cerrar panel">×</button>
        <h3 id="pause-panel-title"></h3>
        <div id="pause-panel-content"></div>
      </section>
    </section>`;
  document.body.appendChild(root);

  const trigger = document.createElement('button');
  trigger.id = 'pause-trigger';
  trigger.type = 'button';
  trigger.hidden = true;
  trigger.setAttribute('aria-label', 'Pausar juego');
  trigger.title = 'Pausa (Esc)';
  trigger.textContent = 'Ⅱ';
  document.body.appendChild(trigger);

  const resume = root.querySelector('#pause-action-resume');
  const panel = root.querySelector('#pause-panel');
  const panelTitle = root.querySelector('#pause-panel-title');
  const panelContent = root.querySelector('#pause-panel-content');
  const panelClose = root.querySelector('#pause-panel-close');
  const status = root.querySelector('#pause-status');
  const soundButton = root.querySelector('#pause-action-sound');
  let returnFocus = null;
  let panelReturnFocus = null;
  let statusTimer = 0;
  let audioContext = null;
  let soundOn = readSoundPreference();

  function readSoundPreference() {
    try { return localStorage.getItem('aldoria-menu-sound-v1') !== 'off'; } catch { return true; }
  }

  function announce(message, duration = 3600) {
    clearTimeout(statusTimer);
    status.textContent = message;
    if (duration) statusTimer = setTimeout(() => { status.textContent = ''; }, duration);
  }

  function playMenuTone() {
    if (!soundOn) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      if (!audioContext) audioContext = new AudioContextClass();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => undefined);
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const time = audioContext.currentTime;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(196, time);
      oscillator.frequency.exponentialRampToValueAtTime(130, time + .09);
      gain.gain.setValueAtTime(.035, time);
      gain.gain.exponentialRampToValueAtTime(.001, time + .11);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(time);
      oscillator.stop(time + .12);
      oscillator.addEventListener('ended', () => { oscillator.disconnect(); gain.disconnect(); }, { once: true });
    } catch { /* El navegador puede bloquear el audio sin afectar al menú. */ }
  }

  function refreshSoundButton() {
    soundButton.setAttribute('aria-pressed', String(soundOn));
    soundButton.setAttribute('aria-label', soundOn ? 'Silenciar los sonidos del menú' : 'Activar los sonidos del menú');
    soundButton.title = soundOn ? 'Sonido del menú activado' : 'Sonido del menú silenciado';
  }

  function focusable() {
    return [...root.querySelectorAll('button:not([disabled])')].filter((button) => button.offsetParent !== null);
  }

  function closePanel() {
    panel.hidden = true;
    if (panelReturnFocus && panelReturnFocus.isConnected) panelReturnFocus.focus({ preventScroll: true });
  }

  function showControls() {
    panelTitle.textContent = 'Controles';
    panelContent.innerHTML = `<dl class="pause-controls-list">
      <dt>W A S D</dt><dd>Mover al personaje</dd>
      <dt>Ratón / F</dt><dd>Atacar</dd>
      <dt>Clic derecho / G</dd><dd>Usar el poder</dd>
      <dt>E</dt><dd>Cambiar de objetivo</dd>
      <dt>Esc</dt><dd>Continuar la partida</dd>
    </dl>`;
    panel.hidden = false;
    panelClose.focus();
  }

  function fullscreenAvailable() {
    return !!(document.documentElement.requestFullscreen && document.exitFullscreen);
  }

  function refreshSettings() {
    const labels = { auto: 'Automático', on: 'Siempre visibles', off: 'Ocultos' };
    panelContent.innerHTML = `<div class="pause-settings">
      <button class="pause-setting" id="pause-touch" type="button">Controles táctiles<br><strong>${labels[cfg.tc]}</strong></button>
      <button class="pause-setting" id="pause-fullscreen" type="button">Pantalla completa<br><strong>${fullscreenAvailable() ? (document.fullscreenElement ? 'Activada' : 'Desactivada') : 'No disponible'}</strong></button>
    </div><p class="pause-note">La partida permanece en pausa mientras cambias estos ajustes.</p>`;
    panelContent.querySelector('#pause-touch').addEventListener('click', () => {
      playMenuTone();
      cfg.tc = { auto: 'on', on: 'off', off: 'auto' }[cfg.tc];
      saveCfg();
      refreshSettings();
      panelContent.querySelector('#pause-touch').focus();
    });
    panelContent.querySelector('#pause-fullscreen').addEventListener('click', () => {
      playMenuTone();
      if (!fullscreenAvailable()) { announce('Pantalla completa no disponible en este dispositivo.'); return; }
      const entering = !document.fullscreenElement;
      const operation = entering ? document.documentElement.requestFullscreen() : document.exitFullscreen();
      operation.then(() => {
        announce(entering ? 'Pantalla completa activada.' : 'Pantalla completa desactivada.');
        refreshSettings();
      }).catch(() => announce('El navegador no permitió cambiar la pantalla completa.'));
    });
  }

  function showSettings() {
    panelTitle.textContent = 'Configuración';
    refreshSettings();
    panel.hidden = false;
    panelClose.focus();
  }

  function openPanel(kind, button) {
    panelReturnFocus = button;
    if (kind === 'controls') showControls(); else showSettings();
  }

  function saveCheckpoint() {
    writeStorySave(Math.max(0, S.i));
    const saved = readStorySave();
    if (saved) announce('Partida guardada. Cargar vuelve al inicio de esta zona.', 4800);
    else announce('El navegador no permitió guardar la partida.');
  }

  function loadCheckpoint() {
    const saved = readStorySave();
    if (!saved) { announce('Todavía no hay ninguna partida guardada.'); return; }
    setGamePaused(false);
    document.getElementById('mm').hidden = true;
    continueStory();
  }

  function goToScreen(screen) {
    setGamePaused(false);
    scr = screen;
    ms = 0;
    menu();
  }

  addEventListener('aldoria:pause', (event) => {
    const paused = event.detail.paused;
    root.hidden = !paused;
    document.body.classList.toggle('pause-open', paused);
    if (paused) {
      returnFocus = document.activeElement;
      panel.hidden = true;
      refreshSoundButton();
      announce((S.cur && S.cur.n ? S.cur.n + ' · ' : '') + 'La aventura espera.');
      requestAnimationFrame(() => resume.focus());
    } else {
      clearTimeout(statusTimer);
      status.textContent = '';
      if (returnFocus && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    }
  });

  root.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', () => {
      playMenuTone();
      const action = button.dataset.action;
      if (action === 'resume') setGamePaused(false);
      else if (action === 'controls' || action === 'settings') openPanel(action, button);
      else if (action === 'save') saveCheckpoint();
      else if (action === 'load') loadCheckpoint();
      else if (action === 'menu') goToScreen('main');
      else if (action === 'quit') goToScreen('bye');
      else if (action === 'sound') {
        soundOn = !soundOn;
        try { localStorage.setItem('aldoria-menu-sound-v1', soundOn ? 'on' : 'off'); } catch { /* Preferencia solo para esta sesión. */ }
        refreshSoundButton();
        playMenuTone();
        announce(soundOn ? 'Sonido del menú activado.' : 'Sonido del menú silenciado.');
      }
    });
  });
  trigger.addEventListener('click', () => setGamePaused(true));
  panelClose.addEventListener('click', () => { playMenuTone(); closePanel(); });

  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      event.stopPropagation();
      closePanel();
      return;
    }
    const buttons = focusable();
    const index = buttons.indexOf(document.activeElement);
    if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
      buttons[(index + direction + buttons.length) % buttons.length].focus();
    } else if (event.key === 'Tab') {
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  refreshSoundButton();
  setInterval(() => {
    trigger.hidden = !(state === 'play' && !PAUSED);
  }, 150);
})();
