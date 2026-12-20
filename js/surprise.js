/*
 * Lógica de la cajita sorpresa:
 * calcula beneficios por subtotal, realiza el sorteo y actualiza su interfaz.
 * store.js proporciona el subtotal y la cantidad de artículos del carrito.
 */
(() => {
  "use strict";

  const STORAGE_KEY = "romeStyleSurprise";
  const NEXT_PURCHASE_COUPON_KEY = "romeStyleNextPurchaseCoupon";
  let dependencies = null;

  function readJson(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
    } catch (error) {
      console.error(`No se pudo leer ${key}.`, error);
      return null;
    }
  }

  function getSavedSurprise() {
    return readJson(STORAGE_KEY);
  }

  function getCartTotal() {
    return dependencies ? dependencies.getCartTotal() : 0;
  }

  // Convierte el premio guardado a una estructura estable para el resto de la tienda.
  function getActiveSurprise() {
    const saved = getSavedSurprise();
    if (!saved || !Number.isSafeInteger(saved.subtotal) || saved.subtotal !== getCartTotal()) return null;

    if (typeof saved.prize === "object") {
      return {
        title: saved.prize.title || "Sorpresa Rome Style",
        code: saved.prize.code || "",
        percentage: Number(saved.prize.percentage) || 0,
        prizeType: saved.prize.prizeType || "",
        image: saved.prize.image || "",
        subtotal: saved.subtotal
      };
    }

    const percentageMatch = String(saved.prize || "").match(/(\d+)%/);
    return {
      title: saved.prize || `${saved.percentage}% de descuento`,
      code: "",
      percentage: percentageMatch ? Number(percentageMatch[1]) : Number(saved.percentage) || 0,
      subtotal: saved.subtotal
    };
  }

  function getCartDiscount(subtotal) {
    const surprise = getActiveSurprise();
    if (surprise && surprise.percentage > 0) return Math.round(subtotal * surprise.percentage / 100);

    const coupon = readJson(NEXT_PURCHASE_COUPON_KEY);
    if (coupon
      && coupon.percentage === 20
      && (!surprise || surprise.prizeType !== "nextPurchaseBonus" || surprise.subtotal !== subtotal)) {
      return Math.round(subtotal * 20 / 100);
    }
    return 0;
  }

  // Lista los premios disponibles según el subtotal.
  function getPrizes(subtotal) {
    if (subtotal <= 200000) {
      return [
        { title: "Par de cordones de su preferencia", percentage: 0, prizeType: "gift", image: "Imagenes/cordones.jpeg" },
        { title: "Llavero Rome Style", percentage: 0, prizeType: "gift", image: "Imagenes/llavero.jpeg" },
        { title: "Lapicero Rome Style", percentage: 0, prizeType: "gift", image: "Imagenes/lapicero.jpeg" },
        { title: "Descuento del 4% en esta compra", percentage: 4, prizeType: "discount" }
      ];
    }
    if (subtotal <= 499000) {
      return [
        { title: "Cuaderno Rome Style", percentage: 0, prizeType: "gift", image: "Imagenes/cuaderno.jpeg" },
        { title: "Llavero Rome Style", percentage: 0, prizeType: "gift", image: "Imagenes/llavero.jpeg" },
        { title: "Par de cordones de su preferencia", percentage: 0, prizeType: "gift", image: "Imagenes/cordones.jpeg" },
        { title: "Descuento del 6% en esta compra", percentage: 6, prizeType: "discount" }
      ];
    }
    return [
      { title: "Bono para la próxima compra: 20% de descuento", percentage: 0, prizeType: "nextPurchaseBonus" },
      { title: "Llavero Rome Style", percentage: 0, prizeType: "gift", image: "Imagenes/llavero.jpeg" },
      { title: "Cuaderno Rome Style", percentage: 0, prizeType: "gift", image: "Imagenes/cuaderno.jpeg" },
      { title: "Par de cordones de su preferencia", percentage: 0, prizeType: "gift", image: "Imagenes/cordones.jpeg" },
      { title: "Descuento del 8% en esta compra", percentage: 8, prizeType: "discount" }
    ];
  }

  function setIconState(icon, noPrize) {
    if (!icon) return;
    icon.className = noPrize ? "fa-solid fa-rotate-right" : "fa-solid fa-crown";
  }

  // Actualiza el resultado compacto después de la animación/vista previa.
  function showPrize(saved, preview) {
    const result = document.getElementById("surprise-result");
    const prize = typeof saved.prize === "object" ? saved.prize : null;
    const title = prize && prize.title ? prize.title : saved.prize || `${saved.percentage}% de descuento`;
    const prizeType = prize ? prize.prizeType : "";
    const prizeImage = document.getElementById("surprise-result-image");
    const prizeIcon = document.getElementById("surprise-result-icon");

    document.getElementById("surprise-result-kicker").textContent = "Sorpresa revelada";
    document.getElementById("surprise-result-title").textContent = title;
    setIconState(prizeIcon ? prizeIcon.querySelector("i") : null, prizeType === "noPrize");

    if (prize && prize.image) {
      prizeImage.src = prize.image;
      prizeImage.alt = title;
      prizeImage.hidden = false;
      prizeIcon.hidden = true;
    } else {
      prizeImage.hidden = true;
      prizeImage.removeAttribute("src");
      prizeIcon.hidden = false;
    }

    if (prizeType === "nextPurchaseBonus") {
      document.getElementById("surprise-result-detail").textContent =
        "Tu bono del 20% quedará disponible para una próxima compra.";
    } else if (prizeType === "noPrize") {
      document.getElementById("surprise-result-detail").textContent =
        "Vuelve a intentarlo en una próxima compra.";
    } else if (saved.percentage > 0 || prize && prize.percentage > 0) {
      const percentage = prize && prize.percentage ? prize.percentage : saved.percentage;
      document.getElementById("surprise-result-detail").textContent =
        `Descuento aplicado: ${percentage}%. Beneficio sujeto a disponibilidad y confirmación con un asesor.`;
    } else {
      document.getElementById("surprise-result-detail").textContent =
        "Obsequio sujeto a disponibilidad y confirmación con un asesor.";
    }

    if (!preview) {
      result.hidden = false;
      return;
    }

    const previewElement = document.getElementById("prize-preview");
    const previewImage = document.getElementById("prize-preview-image");
    const previewIcon = document.getElementById("prize-preview-icon");
    setIconState(previewIcon ? previewIcon.querySelector("i") : null, prizeType === "noPrize");
    if (prize && prize.image) {
      previewImage.src = prize.image;
      previewImage.alt = title;
      previewImage.hidden = false;
      previewIcon.hidden = true;
    } else {
      previewImage.hidden = true;
      previewImage.removeAttribute("src");
      previewIcon.hidden = false;
    }
    document.getElementById("prize-preview-title").textContent = title;
    previewElement.hidden = false;
    result.hidden = true;
    window.setTimeout(() => {
      previewElement.hidden = true;
      result.hidden = false;
    }, 1800);
  }

  function updateAvailability() {
    const button = document.getElementById("surprise-open");
    const status = document.getElementById("surprise-unlock-status");
    if (!button || !status) return;
    if (!dependencies || dependencies.getCartCount() === 0) {
      button.disabled = true;
      status.textContent = "Agrega artículos al carrito para abrir el cofre.";
      return;
    }
    if (getSavedSurprise()) {
      button.disabled = true;
      status.textContent = "Ya utilizaste la caja sorpresa. Actualiza la página para reiniciar.";
      return;
    }
    button.disabled = false;
    status.textContent = "Abre el cofre para sortear tu sorpresa.";
  }

  function initialize(options) {
    dependencies = options;
    const saved = getSavedSurprise();
    if (saved) showPrize(saved, false);

    document.getElementById("surprise-open").addEventListener("click", () => {
      if (!dependencies || dependencies.getCartCount() === 0) {
        updateAvailability();
        return;
      }

      const existing = getSavedSurprise();
      if (existing) {
        showPrize(existing, false);
        return;
      }

      const subtotal = getCartTotal();
      const prizes = getPrizes(subtotal);
      const prize = Math.random() < 0.60
        ? { title: "Esta vez no hubo premio", percentage: 0, prizeType: "noPrize" }
        : prizes[Math.floor(Math.random() * prizes.length)];
      const surprise = { time: Date.now(), subtotal, percentage: prize.percentage, prize };

      if (prize.prizeType === "nextPurchaseBonus") {
        localStorage.setItem(NEXT_PURCHASE_COUPON_KEY, JSON.stringify({
          percentage: 20,
          issuedSubtotal: subtotal,
          time: Date.now()
        }));
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(surprise));
      showPrize(surprise, true);
      dependencies.onPrizeChanged();
    });
    updateAvailability();
  }

  window.RomeStyleSurprise = {
    initialize,
    updateAvailability,
    getActiveSurprise,
    getCartDiscount,
    storageKey: STORAGE_KEY,
    nextPurchaseCouponKey: NEXT_PURCHASE_COUPON_KEY
  };
})();
