function changeText() {
  document.getElementById("welcomeText").textContent =
    "أهلاً بيك وسط عصابة الفرغلي... اختار مشوياتك!";
}

function thankAlert() {
  window.alert("شكراً لتواصلك مع عصابة الفرغلي للمشويات!");
}

document.getElementById("discoverBtn").addEventListener("click", changeText);
document.getElementById("sendButton").addEventListener("click", thankAlert);

const pepperGallery = document.getElementById("pepperGallery");
const spiceBoostBtn = document.getElementById("spiceBoostBtn");
const pepperCards = document.querySelectorAll(".pepper-card");

if (spiceBoostBtn && pepperGallery) {
  spiceBoostBtn.addEventListener("click", () => {
    const isBoosted = pepperGallery.classList.toggle("is-boosted");
    spiceBoostBtn.textContent = isBoosted
      ? "تهدئة أنميشن الفلفل الأخضر 🌿"
      : "حرك صور الفلفل الأخضر 🌿";
  });
}

pepperCards.forEach((card) => {
  card.addEventListener("click", () => {
    card.classList.toggle("is-active");
  });

  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      card.classList.toggle("is-active");
    }
  });
});
