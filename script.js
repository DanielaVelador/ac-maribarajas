document.addEventListener("DOMContentLoaded", () => {
  const doors = document.querySelectorAll(".door");
  const overlay = document.getElementById("envelopeOverlay");
  const envelopeImg = document.getElementById("envelopeImg");
  const closeBtn = document.getElementById("closeEnvelopeBtn");
  const counterText = document.getElementById("counterText");
  const statusPill = document.getElementById("statusPill");

  const openedDoors = new Set();
  const totalDoors = doors.length;

  // Mapeo de sobres según el día:
  // Día 1 -> sobre.png
  // Día 2 -> sobre1.png
  // Día 3 -> sobre2.png
  // Día 4 -> sobre3.png
  // Día 5 -> sobre4.png
  const envelopeMap = {
    "1": "sobre.png",
    "2": "sobre1.png",
    "3": "sobre2.png",
    "4": "sobre3.png",
    "5": "sobre4.png"
  };

  function updateFooterStatus() {
    const count = openedDoors.size;
    counterText.textContent = `${count} / ${totalDoors} descubiertos`;

    if (count < totalDoors) {
      const nextDoor = [1, 2, 3, 4, 5].find((num) => !openedDoors.has(String(num)));
      statusPill.textContent = `¡Ya puedes abrir la casilla ${nextDoor}!`;
    } else {
      statusPill.textContent = "¡Has descubierto las 5 sorpresas!";
    }
  }

  function openEnvelope(doorButton) {
    const doorNumber = doorButton.dataset.door;
    openedDoors.add(doorNumber);

    // Cambia la imagen del sobre según la puerta clicada
    if (envelopeMap[doorNumber]) {
      envelopeImg.src = envelopeMap[doorNumber];
      envelopeImg.alt = `Sobre con sorpresa del día ${doorNumber}`;
    }

    updateFooterStatus();

    document.body.classList.add("envelope-open");
    overlay.classList.add("is-visible");
    overlay.setAttribute("aria-hidden", "false");
  }

  function closeEnvelope() {
    overlay.classList.remove("is-visible");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("envelope-open");
  }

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
        r: Math.random() * 2.2 + 0.8, // radio del copo
        d: Math.random() * maxFlakes, // densidad/oscilación
        speed: Math.random() * 0.9 + 0.4, // velocidad vertical
        swing: Math.random() * 0.5 + 0.2 // oscilación horizontal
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

      // Movimiento hacia abajo y suave balanceo horizontal
      f.y += f.speed;
      f.x += Math.sin(f.d) * f.swing;
      f.d += 0.012;

      // Si el copo sale por abajo o los lados, reaparece arriba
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