document.addEventListener("DOMContentLoaded", () => {
  const doors = document.querySelectorAll(".door");
  const overlay = document.getElementById("envelopeOverlay");
  const envelopeImg = document.getElementById("envelopeImg");
  const closeBtn = document.getElementById("closeEnvelopeBtn");
  const counterText = document.getElementById("counterText");
  const statusPill = document.getElementById("statusPill");

  const totalDoors = doors.length;
  const STORAGE_KEY = "mari_barajas_adviento_v1";
  const COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 horas en milisegundos

  const envelopeMap = {
    "1": "sobre.png",
    "2": "sobre1.png",
    "3": "sobre2.png",
    "4": "sobre3.png",
    "5": "sobre4.png"
  };

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.opened)) {
        return {
          opened: new Set(saved.opened),
          lastOpenedAt: saved.lastOpenedAt || 0
        };
      }
    } catch (e) {
      // Si hay error leyendo localStorage, se inicia vacío
    }
    return { opened: new Set(), lastOpenedAt: 0 };
  }

  function saveProgress() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        opened: Array.from(openedDoors),
        lastOpenedAt
      })
    );
  }

  const progress = loadProgress();
  const openedDoors = progress.opened;
  let lastOpenedAt = progress.lastOpenedAt;

  // 1. Precargar todos los sobres al cargar la página
  Object.values(envelopeMap).forEach((src) => {
    const img = new Image();
    img.src = src;
  });

  function formatRemainingTime(ms) {
    const totalSeconds = Math.ceil(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
  }

  function getRemainingCooldown() {
    if (!lastOpenedAt) return 0;
    const elapsed = Date.now() - lastOpenedAt;
    return Math.max(0, COOLDOWN_MS - elapsed);
  }

  function getNextDoorNumber() {
    return [1, 2, 3, 4, 5].find((num) => !openedDoors.has(String(num)));
  }

  function updateFooterStatus() {
    const count = openedDoors.size;
    counterText.textContent = `${count} / ${totalDoors} descubiertos`;

    if (count >= totalDoors) {
      statusPill.textContent = "¡Has descubierto las 5 sorpresas!";
      return;
    }

    const remaining = getRemainingCooldown();
    if (remaining > 0) {
      statusPill.textContent = `Siguiente casilla en ${formatRemainingTime(remaining)}`;
    } else {
      const nextDoor = getNextDoorNumber();
      statusPill.textContent = `¡Ya puedes abrir la casilla ${nextDoor}!`;
    }
  }

  function showModal() {
    document.body.classList.add("envelope-open");
    overlay.classList.add("is-visible");
    overlay.setAttribute("aria-hidden", "false");
  }

  function openEnvelope(doorButton) {
    const doorNumber = doorButton.dataset.door;
    const nextSrc = envelopeMap[doorNumber];
    if (!nextSrc) return;

    const alreadyOpened = openedDoors.has(doorNumber);

    // Si es una casilla nueva, validar orden estricto y espera de 24h
    if (!alreadyOpened) {
      const expectedNext = String(getNextDoorNumber());

      // Bloqueo silencioso si no es la casilla que sigue en orden
      if (doorNumber !== expectedNext) {
        return;
      }

      // Bloqueo silencioso si aún no pasan las 24 horas
      if (getRemainingCooldown() > 0) {
        return;
      }

      openedDoors.add(doorNumber);
      lastOpenedAt = Date.now();
      saveProgress();
      updateFooterStatus();
    }

    // 2. Cambiar la imagen y solo mostrar el modal cuando ya cargó
    envelopeImg.alt = `Sobre con sorpresa del día ${doorNumber}`;
    envelopeImg.src = nextSrc;

    if (envelopeImg.complete && envelopeImg.naturalWidth > 0) {
      showModal();
    } else {
      envelopeImg.onload = () => {
        showModal();
        envelopeImg.onload = null;
      };
    }
  }

  function closeEnvelope() {
    overlay.classList.remove("is-visible");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("envelope-open");

    // 3. Limpiar la imagen después de que termine la animación de cierre
    setTimeout(() => {
      if (!overlay.classList.contains("is-visible")) {
        envelopeImg.removeAttribute("src");
      }
    }, 450);
  }

  // Inicializar estado del footer y actualizar contador cada segundo
  updateFooterStatus();
  setInterval(updateFooterStatus, 1000);

  // Eventos de clic y teclado
  doors.forEach((door) => {
    door.addEventListener("click", () => openEnvelope(door));
  });

  closeBtn.addEventListener("click", closeEnvelope);

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      closeEnvelope();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && overlay.classList.contains("is-visible")) {
      closeEnvelope();
    }
  });

  // --- EFECTO DE NIEVE CAYENDO ---
  const canvas = document.getElementById("snowCanvas");
  const ctx = canvas.getContext("2d");

  let animationFrameId;
  let flakes = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function initSnow() {
    resizeCanvas();
    flakes = [];
    const maxFlakes = Math.min(65, Math.floor(window.innerWidth / 12));
    for (let i = 0; i < maxFlakes; i++) {
      flakes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2.2 + 0.8,
        d: Math.random() * maxFlakes,
        speed: Math.random() * 0.9 + 0.4,
        swing: Math.random() * 0.5 + 0.2
      });
    }
  }

  function updateSnow() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.beginPath();

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      ctx.moveTo(f.x, f.y);
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2, true);

      f.y += f.speed;
      f.x += Math.sin(f.d) * f.swing;
      f.d += 0.012;

      if (f.y > canvas.height + 5) {
        f.y = -5;
        f.x = Math.random() * canvas.width;
      }
      if (f.x > canvas.width + 5) {
        f.x = -5;
      } else if (f.x < -5) {
        f.x = canvas.width + 5;
      }
    }
    ctx.fill();
    animationFrameId = requestAnimationFrame(updateSnow);
  }

  window.addEventListener("resize", resizeCanvas);
  initSnow();
  updateSnow();
});