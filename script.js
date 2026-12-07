(function initFrghaliUI() {
  const welcomeText = document.getElementById("welcomeText");
  const discoverBtn = document.getElementById("discoverBtn");
  const pepperGallery = document.getElementById("pepperGallery");
  const spiceBoostBtn = document.getElementById("spiceBoostBtn");
  const pepperCards = document.querySelectorAll(".pepper-card");

  if (discoverBtn && welcomeText) {
    discoverBtn.addEventListener("click", () => {
      welcomeText.textContent = "أهلاً بيك وسط عصابة الفرغلي... اختار مشوياتك!";
    });
  }

  if (spiceBoostBtn && pepperGallery) {
    spiceBoostBtn.addEventListener("click", () => {
      const isBoosted = pepperGallery.classList.toggle("is-boosted");
      spiceBoostBtn.textContent = isBoosted
        ? "تهدئة أنميشن الفلفل الأخضر 🌿"
        : "حرك صور الفلفل الأخضر 🌿";
    });
  }

  function togglePepperCard(card) {
    const isFlipped = card.classList.toggle("is-active");
    card.setAttribute("aria-pressed", String(isFlipped));
  }

  pepperCards.forEach((card) => {
    card.addEventListener("click", () => togglePepperCard(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        togglePepperCard(card);
      }
    });
  });

  // Pointer-driven 3D Tilt & Specular Glare for Full-Site Cards
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  function attach3DTilt(container, targetSelector, options) {
    const { maxTilt = 7, glare = false, pauseOnFocusWithin = false } = options || {};
    const target = targetSelector ? container.querySelector(targetSelector) : container;
    if (!target) return;

    let rafPending = false;
    let lastEvent = null;

    function resetTilt() {
      target.style.setProperty("--tilt-x", "0deg");
      target.style.setProperty("--tilt-y", "0deg");
      if (glare) {
        target.style.setProperty("--glare-opacity", "0");
      }
    }

    function applyTilt() {
      rafPending = false;
      if (!lastEvent || reducedMotionQuery.matches || !finePointerQuery.matches) {
        resetTilt();
        return;
      }

      if (pauseOnFocusWithin && container.contains(document.activeElement)) {
        const tag = document.activeElement.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") {
          resetTilt();
          return;
        }
      }

      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const xRatio = (lastEvent.clientX - rect.left) / rect.width;
      const yRatio = (lastEvent.clientY - rect.top) / rect.height;

      const tiltY = (xRatio - 0.5) * 2 * maxTilt;
      const tiltX = (0.5 - yRatio) * 2 * maxTilt;

      target.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
      target.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);

      if (glare) {
        target.style.setProperty("--glare-x", `${(xRatio * 100).toFixed(1)}%`);
        target.style.setProperty("--glare-y", `${(yRatio * 100).toFixed(1)}%`);
        target.style.setProperty("--glare-opacity", "1");
      }
    }

    container.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      lastEvent = event;
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(applyTilt);
      }
    });

    container.addEventListener("pointerleave", () => {
      lastEvent = null;
      resetTilt();
    });

    if (pauseOnFocusWithin) {
      container.addEventListener("focusin", resetTilt);
    }
  }

  document.querySelectorAll(".pepper-card").forEach((card) => {
    attach3DTilt(card, ".pepper-card-tilt", { maxTilt: 8, glare: true });
  });

  document.querySelectorAll(".menu-card").forEach((card) => {
    attach3DTilt(card, ".menu-card-inner", { maxTilt: 6.5, glare: true });
  });

  document.querySelectorAll(".recipe-step-card").forEach((card) => {
    attach3DTilt(card, null, { maxTilt: 4.5, glare: false });
  });

  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    attach3DTilt(contactForm, null, {
      maxTilt: 4.5,
      glare: true,
      pauseOnFocusWithin: true,
    });

    const nameInput = document.getElementById("contactName");
    const phoneInput = document.getElementById("contactPhone");
    const messageInput = document.getElementById("contactMessage");
    const feedback = document.getElementById("formFeedback");

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!feedback) return;

      const name = nameInput ? nameInput.value.trim() : "";
      const phone = phoneInput ? phoneInput.value.trim() : "";
      const message = messageInput ? messageInput.value.trim() : "";

      if (!name || !message) {
        feedback.classList.add("is-error");
        feedback.textContent = "اكتب اسمك ورسالتك أولاً عشان العصابة ترد عليك.";
        if (!name && nameInput) nameInput.focus();
        else if (messageInput) messageInput.focus();
        return;
      }

      if (phone && phone.replace(/\D/g, "").length < 8) {
        feedback.classList.add("is-error");
        feedback.textContent = "رقم الموبايل قصير، اكتب رقم صحيح أو سيبه فاضي.";
        if (phoneInput) phoneInput.focus();
        return;
      }

      feedback.classList.remove("is-error");
      feedback.textContent = `شكراً يا ${name}! رسالتك وصلت لعصابة الفرغلي وهنتواصل معاك قريب.`;
      contactForm.reset();
    });
  }
})();
