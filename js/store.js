(() => {
  "use strict";

  // CONFIG reúne ajustes generales: almacenamiento del carrito y número de WhatsApp.
  // El número debe estar en index.html sin símbolos, solo país y teléfono.
  const whatsappNumberMeta = document.querySelector('meta[name="whatsapp-number"]');
  if (!whatsappNumberMeta) throw new Error("Falta la metaetiqueta whatsapp-number en index.html.");

  const CONFIG = {
    cartStorageKey: "romeStyleCart",
    whatsappNumber: whatsappNumberMeta.content
  };

  const catalog = window.RomeStyle && window.RomeStyle.catalog;
  if (!catalog) throw new Error("Carga js/catalog.js antes de js/store.js.");

  const PRODUCTS = catalog.products;
  const OPTIONS = catalog.options;

  const elements = {
    productTrack: document.getElementById("productos-container"),
    carouselViewport: document.querySelector(".carousel-viewport"),
    carouselPrevious: document.querySelector(".prev"),
    carouselNext: document.querySelector(".next"),
    configOverlay: document.getElementById("config-overlay"),
    configModal: document.getElementById("config-modal"),
    configFeedback: document.getElementById("config-feedback"),
    cartOverlay: document.getElementById("cart-overlay"),
    cartDrawer: document.getElementById("cart-drawer"),
    cartItems: document.getElementById("cart-items"),
    cartFeedback: document.getElementById("cart-feedback"),
    cartOpenButton: document.getElementById("cart-open"),
    customerOverlay: document.getElementById("customer-overlay"),
    customerModal: document.getElementById("customer-modal"),
    customerForm: document.getElementById("customer-form"),
    customerFeedback: document.getElementById("customer-feedback")
  };

  const state = {
    cart: [],
    carouselIndex: 0,
    selectedProduct: null,
    configReturnFocus: null,
    previewZoom: 1
  };

  const priceFormatter = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });

  // Convierte importes en formato colombiano para mostrarlos en la interfaz.
  function formatPrice(amount) {
    return `$${priceFormatter.format(amount)}`;
  }

  function getProduct(productId) {
    const product = PRODUCTS.find(candidate => candidate.id === productId);
    if (!product) throw new RangeError(`Producto desconocido en el carrito: ${productId}`);
    return product;
  }

  function isValidCartItem(item) {
    return item
      && PRODUCTS.some(product => product.id === item.productId)
      && OPTIONS.shoeColors.some(color => color.name === item.shoeColor)
      && OPTIONS.sizes.includes(item.size)
      && OPTIONS.laceColors.includes(item.laceColor)
      && Number.isSafeInteger(item.quantity)
      && item.quantity > 0
      && (item.unitPrice === undefined || (Number.isSafeInteger(item.unitPrice) && item.unitPrice > 0));
  }

  function loadCart() {
    try {
      const savedCart = localStorage.getItem(CONFIG.cartStorageKey);
      if (!savedCart) return [];

      const parsedCart = JSON.parse(savedCart);
      if (!Array.isArray(parsedCart)) {
        throw new TypeError("El contenido guardado no es una lista de productos.");
      }

      const validItems = parsedCart.filter(isValidCartItem).map(item => {
        if (Number.isSafeInteger(item.unitPrice)) return item;
        const product = getProduct(item.productId);
        return {
          ...item,
          unitPrice: getConfiguredUnitPrice(product, item.laceColor)
        };
      });
      if (validItems.length !== parsedCart.length) {
        console.error("Se omitieron artículos inválidos del carrito guardado.");
        elements.cartFeedback.textContent = "Algunos artículos guardados no se pudieron recuperar. Vuelve a agregarlos.";
      }
      return validItems;
    } catch (error) {
      console.error("No se pudo leer el carrito guardado.", error);
      elements.cartFeedback.textContent = "No se pudo recuperar el carrito guardado en este navegador.";
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CONFIG.cartStorageKey, JSON.stringify(state.cart));
      elements.cartFeedback.textContent = "";
      return true;
    } catch (error) {
      console.error("No se pudo guardar el carrito.", error);
      elements.cartFeedback.textContent = "No se pudo guardar el carrito. Revisa el almacenamiento del navegador.";
      return false;
    }
  }

  function getCartQuantity() {
    return state.cart.reduce((total, item) => total + item.quantity, 0);
  }

  function getCartTotal() {
    return state.cart.reduce((total, item) => {
      const product = getProduct(item.productId);
      const unitPrice = Number.isSafeInteger(item.unitPrice) ? item.unitPrice : getConfiguredUnitPrice(product, item.laceColor);
      return total + unitPrice * item.quantity;
    }, 0);
  }

  // Los cordones blancos son la configuración base.
  // Cualquier otro tipo de cordón tiene un incremento del 10%.
  function getConfiguredUnitPrice(product, laceColor) {
    if (laceColor === "Blancos") return product.price;
    return Math.round(product.price * 1.10);
  }

  function updateConfiguratorPrice() {
    if (!state.selectedProduct) return;
    const laceColor = elements.configModal.querySelector("input[name='laceColor']:checked");
    const unitPrice = getConfiguredUnitPrice(state.selectedProduct, laceColor ? laceColor.value : "Blancos");
    document.getElementById("config-price").textContent = `${formatPrice(unitPrice)} COP`;
    updateLacePreview(laceColor ? laceColor.value : "Blancos");
  }

  function getLaceColorValue(laceColor) {
    const laceColors = {
      Blancos: "#ffffff",
      Negros: "#202124",
      Reflectivos: "#b9c5cc",
      Neón: "#b8ff32"
    };
    return laceColors[laceColor] || "#ffffff";
  }

  function updateLacePreview(laceColor) {
    const preview = document.getElementById("lace-preview");
    const swatch = document.getElementById("lace-preview-swatch");
    const name = document.getElementById("lace-preview-name");
    if (!preview || !swatch || !name) return;
    name.textContent = laceColor;
    swatch.style.setProperty("--lace-preview-color", getLaceColorValue(laceColor));
  }

  // Lee la sorpresa guardada y devuelve solo beneficios vigentes.
  // Los premios porcentuales se calculan sobre el subtotal del carrito.
  function getActiveSurprise() {
    try {
      const saved = JSON.parse(localStorage.getItem("romeStyleSurprise") || "null");
      if (!saved || !saved.time || Date.now() - saved.time >= 30 * 60 * 1000) return null;
      if (!Number.isSafeInteger(saved.subtotal) || saved.subtotal !== getCartTotal()) return null;
      if (Number.isFinite(saved.percentage) && saved.percentage > 0) {
        return {
          title: `${saved.percentage}% de descuento`,
          code: "",
          percentage: Number(saved.percentage),
          subtotal: saved.subtotal
        };
      }
      if (!saved.prize) return null;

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

      const parts = String(saved.prize).split("|");
      const percentageMatch = parts[0].match(/(\d+)%/);
      return {
        title: parts[0],
        code: parts[1] || "",
        percentage: percentageMatch ? Number(percentageMatch[1]) : 0,
        subtotal: saved.subtotal
      };
    } catch (error) {
      console.error("No se pudo leer la sorpresa guardada.", error);
      return null;
    }
  }

  function getCartDiscount(subtotal) {
    const surprise = getActiveSurprise();
    if (surprise && surprise.percentage > 0) {
      return Math.round(subtotal * surprise.percentage / 100);
    }

    try {
      const coupon = JSON.parse(localStorage.getItem("romeStyleNextPurchaseCoupon") || "null");
      if (coupon
        && coupon.percentage === 20
        && (!surprise || surprise.prizeType !== "nextPurchaseBonus" || surprise.subtotal !== subtotal)) {
        return Math.round(subtotal * 20 / 100);
      }
    } catch (error) {
      console.error("No se pudo leer el bono de la próxima compra.", error);
    }
    return 0;
  }

  function getSurprisePrizes(subtotal) {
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

  // Actualiza la caja según los artículos cargados en el carrito.
  function updateSurpriseAvailability() {
    const button = document.getElementById("surprise-open");
    const status = document.getElementById("surprise-unlock-status");
    if (!button || !status) return;

    const subtotal = getCartTotal();
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem("romeStyleSurprise") || "null");
    } catch (error) {
      console.error("No se pudo leer la sorpresa.", error);
    }

    if (state.cart.length === 0) {
      button.disabled = true;
      status.textContent = "Agrega artículos al carrito para abrir el cofre.";
      return;
    }

    const surpriseIsFresh = saved
      && Number.isFinite(saved.time)
      && Date.now() - saved.time < 30 * 60 * 1000;
    if (surpriseIsFresh) {
      button.disabled = true;
      status.textContent = "Ya utilizaste la caja sorpresa para este periodo.";
      return;
    }

    if (saved) localStorage.removeItem("romeStyleSurprise");
    button.disabled = false;
    status.textContent = "Abre el cofre para sortear tu sorpresa.";
  }

  // Crea las tarjetas de productos usando la lista definida en catalog.js.
  function renderProducts() {
    const cards = PRODUCTS.map((product, index) => {
      const card = document.createElement("section");
      card.className = "product-card";
      card.innerHTML = `
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <h2>${product.name}</h2>
        <p class="price">${formatPrice(product.price)} COP</p>
        <p class="description">${product.description}</p>
        <button class="btn" type="button" data-product-index="${index}">Personalizar / Comprar</button>
      `;
      return card;
    });

    elements.productTrack.replaceChildren(...cards);
  }

  function renderCart() {
    const quantity = getCartQuantity();
    const subtotal = getCartTotal();
    const discount = getCartDiscount(subtotal);
    const total = subtotal - discount;
    const surprise = getActiveSurprise();

    document.getElementById("cart-count").textContent = String(quantity);
    document.getElementById("cart-title-count").textContent = `(${quantity})`;
    elements.cartOpenButton.setAttribute(
      "aria-label",
      `Abrir carrito, ${quantity} ${quantity === 1 ? "artículo" : "artículos"}`
    );
    document.getElementById("cart-subtotal").textContent = `${formatPrice(subtotal)} COP`;
    document.getElementById("cart-discount-row").hidden = discount <= 0;
    document.getElementById("cart-discount").textContent = `-${formatPrice(discount)} COP`;
    document.getElementById("cart-discount-label").textContent = surprise && surprise.percentage
      ? `Descuento sorpresa (${surprise.percentage}%)`
      : "Descuento sorpresa";
    document.getElementById("cart-total").textContent = `${formatPrice(total)} COP`;
    const surpriseNote = document.getElementById("cart-surprise-note");
    surpriseNote.hidden = !surprise;
    surpriseNote.textContent = surprise
      ? (surprise.percentage
        ? `Beneficio aplicado: ${surprise.title}.`
        : `Beneficio sorpresa: ${surprise.title}.`)
      : "";
    updateSurpriseAvailability();
    document.getElementById("cart-checkout").disabled = state.cart.length === 0;
    elements.cartDrawer.classList.toggle("has-items", state.cart.length > 0);

    elements.cartItems.innerHTML = state.cart.map((item, lineIndex) => {
      const product = getProduct(item.productId);
      const unitPrice = Number.isSafeInteger(item.unitPrice)
        ? item.unitPrice
        : getConfiguredUnitPrice(product, item.laceColor);
      const subtotal = unitPrice * item.quantity;
      return `
        <article class="cart-line" role="listitem">
          <img src="${product.image}" alt="" loading="lazy">
          <div class="cart-line-main">
            <div class="cart-line-heading">
              <h3>${product.name}</h3>
              <button class="cart-remove" type="button" data-cart-action="remove" data-line-index="${lineIndex}" aria-label="Eliminar ${product.name} del carrito">
                <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
              </button>
            </div>
            <p class="cart-line-specs">Zapato: ${item.shoeColor} · Talla: ${item.size}<br><span class="cart-lace-swatch" style="--lace-preview-color:${getLaceColorValue(item.laceColor)}" aria-hidden="true"></span>Cordones: ${item.laceColor}</p>
            <div class="cart-line-bottom">
              <div class="quantity-control" aria-label="Cantidad">
                <button type="button" data-cart-action="decrease" data-line-index="${lineIndex}" aria-label="Reducir cantidad" ${item.quantity <= 1 ? "disabled" : ""}>−</button>
                <span>${item.quantity}</span>
                <button type="button" data-cart-action="increase" data-line-index="${lineIndex}" aria-label="Aumentar cantidad">+</button>
              </div>
              <span class="cart-line-price">${formatPrice(subtotal)} COP</span>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  function createRadio(name, value, label, required) {
    const input = document.createElement("input");
    input.type = "radio";
    input.name = name;
    input.value = value;
    input.required = required;

    const text = document.createElement("span");
    text.textContent = label;

    const option = document.createElement("label");
    option.append(input, text);
    return { input, option, text };
  }

  // Crea las opciones globales de talla y cordones.
  // Los colores se generan aparte porque dependen del producto seleccionado.
  function renderConfiguratorOptions() {
    const shoeSizes = document.getElementById("shoe-sizes");
    OPTIONS.sizes.forEach((size, index) => {
      const { input, option } = createRadio("shoeSize", String(size), String(size), index === 0);
      shoeSizes.append(option);
    });

    const laceColors = document.getElementById("lace-colors");
    OPTIONS.laceColors.forEach((color, index) => {
      const { option } = createRadio("laceColor", color, color, index === 0);
      laceColors.append(option);
    });
    laceColors.addEventListener("change", updateConfiguratorPrice);
  }

  // Genera los colores disponibles para el producto abierto.
  // Al cambiar de color se busca su imagen en variants y se reemplaza la vista.
  function renderShoeColors(product) {
    const shoeColors = document.getElementById("shoe-colors");
    shoeColors.replaceChildren();

    product.variants.forEach((variant, index) => {
      const knownColor = OPTIONS.shoeColors.find(color => color.name === variant.color);
      const { input, option, text } = createRadio("shoeColor", variant.color, "", index === 0);
      option.className = "color-choice";
      text.className = "color-choice-content";

      const swatch = document.createElement("span");
      swatch.className = "color-swatch";
      swatch.style.setProperty("--swatch-color", knownColor ? knownColor.swatch : "#cccccc");
      const label = document.createElement("span");
      label.textContent = variant.color;
      text.replaceChildren(swatch, label);
      option.setAttribute("aria-label", variant.color);
      shoeColors.append(option);
    });

    shoeColors.onchange = event => {
      const selectedColor = event.target.closest("input[name='shoeColor']");
      if (!selectedColor) return;
      const variant = product.variants.find(candidate => candidate.color === selectedColor.value);
      if (!variant) return;
      const configImage = document.getElementById("config-image");
      configImage.src = variant.image;
      configImage.alt = `${product.name}, color ${variant.color}`;
    };
  }

  // Abre el configurador del producto seleccionado y prepara sus opciones.
  function openConfigurator(productIndex, trigger) {
    state.selectedProduct = PRODUCTS[productIndex];
    if (!state.selectedProduct) return;

    state.configReturnFocus = trigger;
    state.previewZoom = 1;
    document.getElementById("config-image").src = state.selectedProduct.image;
    document.getElementById("config-image").alt = state.selectedProduct.name;
    document.getElementById("config-image").style.transform = "scale(1)";
    document.getElementById("config-product-name").textContent = state.selectedProduct.name;
    document.getElementById("config-price").textContent = `${formatPrice(state.selectedProduct.price)} COP`;
    updateLacePreview("Blancos");
    renderShoeColors(state.selectedProduct);
    elements.configModal.querySelectorAll("input[type='radio']").forEach(input => {
      input.checked = false;
    });
    ["shoeColor", "shoeSize", "laceColor"].forEach(name => {
      const firstOption = elements.configModal.querySelector(`input[name="${name}"]`);
      if (firstOption) firstOption.checked = true;
    });
    updateConfiguratorPrice();
    elements.configFeedback.textContent = "";
    elements.configOverlay.classList.add("is-open");
    elements.configOverlay.setAttribute("aria-hidden", "false");
    setBodyScrollLock();
    document.getElementById("config-close").focus();
  }

  function closeConfigurator(restoreFocus) {
    elements.configOverlay.classList.remove("is-open");
    elements.configOverlay.setAttribute("aria-hidden", "true");
    setBodyScrollLock();
    if (restoreFocus && state.configReturnFocus) state.configReturnFocus.focus();
    state.selectedProduct = null;
  }

  // Valida las selecciones, agrega el artículo al carrito y abre el carrito.
  function addConfiguredProduct() {
    const shoeColor = elements.configModal.querySelector("input[name='shoeColor']:checked");
    const shoeSize = elements.configModal.querySelector("input[name='shoeSize']:checked");
    const laceColor = elements.configModal.querySelector("input[name='laceColor']:checked");

    if (!state.selectedProduct || !shoeColor || !shoeSize || !laceColor) {
      elements.configFeedback.textContent = "Elige el color del zapato, la talla y el color de los cordones.";
      return;
    }

    const newItem = {
      productId: state.selectedProduct.id,
      shoeColor: shoeColor.value,
      size: Number(shoeSize.value),
      laceColor: laceColor.value,
      unitPrice: getConfiguredUnitPrice(state.selectedProduct, laceColor.value),
      quantity: 1
    };
    const existingItem = state.cart.find(item =>
      item.productId === newItem.productId
      && item.shoeColor === newItem.shoeColor
      && item.size === newItem.size
      && item.laceColor === newItem.laceColor
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      state.cart.push(newItem);
    }

    saveCart();
    renderCart();
    closeConfigurator(false);
    openCart();
  }

  function setBodyScrollLock() {
    const hasOpenOverlay = elements.configOverlay.classList.contains("is-open")
      || elements.cartOverlay.classList.contains("is-open");
    document.body.classList.toggle("modal-open", hasOpenOverlay);
  }

  function openCart() {
    renderCart();
    elements.cartOverlay.classList.add("is-open");
    elements.cartOverlay.setAttribute("aria-hidden", "false");
    elements.cartOpenButton.setAttribute("aria-expanded", "true");
    setBodyScrollLock();
    document.getElementById("cart-close").focus();
  }

  function closeCart(restoreFocus) {
    elements.cartOverlay.classList.remove("is-open");
    elements.cartOverlay.setAttribute("aria-hidden", "true");
    elements.cartOpenButton.setAttribute("aria-expanded", "false");
    setBodyScrollLock();
    if (restoreFocus) elements.cartOpenButton.focus();
  }

  // Aumenta, reduce o elimina una línea del carrito según el botón pulsado.
  function updateCartItem(event) {
    const actionButton = event.target.closest("[data-cart-action]");
    if (!actionButton) return;

    let focusAction = actionButton.dataset.cartAction;
    const lineIndex = Number(actionButton.dataset.lineIndex);
    const item = state.cart[lineIndex];
    if (!item) return;

    if (focusAction === "increase") {
      item.quantity += 1;
    } else if (focusAction === "decrease" && item.quantity > 1) {
      item.quantity -= 1;
      if (item.quantity === 1) focusAction = "increase";
    } else if (focusAction === "remove") {
      state.cart.splice(lineIndex, 1);
    } else {
      return;
    }

    saveCart();
    renderCart();

    if (state.cart.length === 0) {
      document.getElementById("cart-continue").focus();
      return;
    }

    const focusLineIndex = Math.min(lineIndex, state.cart.length - 1);
    const focusTarget = elements.cartItems.querySelector(
      `[data-cart-action="${focusAction}"][data-line-index="${focusLineIndex}"]`
    );
    if (focusTarget) focusTarget.focus();
  }

  function updateCarousel() {
    const firstCard = elements.productTrack.firstElementChild;
    if (!firstCard) return;

    const cardStyle = getComputedStyle(firstCard);
    const cardStep = firstCard.getBoundingClientRect().width
      + parseFloat(cardStyle.marginLeft)
      + parseFloat(cardStyle.marginRight);
    const maxOffset = Math.max(0, elements.productTrack.scrollWidth - elements.carouselViewport.clientWidth);
    const maxIndex = Math.ceil(maxOffset / cardStep);

    state.carouselIndex = Math.min(state.carouselIndex, maxIndex);
    elements.productTrack.style.transform = `translateX(-${Math.min(state.carouselIndex * cardStep, maxOffset)}px)`;
    elements.carouselPrevious.disabled = state.carouselIndex === 0;
    elements.carouselNext.disabled = state.carouselIndex >= maxIndex;
  }

  function buildWhatsAppMessage(customer) {
    const subtotal = getCartTotal();
    const discount = getCartDiscount(subtotal);
    const surprise = getActiveSurprise();
    return [
      "Hola Rome Style, quiero finalizar este pedido:",
      [
        "Datos del comprador:",
        `Nombre: ${customer.name}`,
        `Teléfono: ${customer.phone}`,
        `Departamento: ${customer.department}`,
        `Ciudad / municipio: ${customer.city}`,
        `Dirección: ${customer.address}`,
        `Barrio: ${customer.neighborhood}`,
        `Referencia: ${customer.reference || "No indicada"}`
      ].join("\n"),
      ...state.cart.map((item, index) => {
        const product = getProduct(item.productId);
          const unitPrice = Number.isSafeInteger(item.unitPrice)
            ? item.unitPrice
            : getConfiguredUnitPrice(product, item.laceColor);
          const subtotal = unitPrice * item.quantity;
        return [
          `${index + 1}. ${product.name}`,
          `Color: ${item.shoeColor} | Talla: ${item.size} | Cordones: ${item.laceColor}`,
          `Cantidad: ${item.quantity} | Subtotal: ${formatPrice(subtotal)} COP`
        ].join("\n");
      }),
      `Subtotal: ${formatPrice(subtotal)} COP`,
      discount > 0
        ? `Descuento sorpresa: -${formatPrice(discount)} COP`
        : "Descuento sorpresa: no aplica",
      surprise && surprise.percentage === 0
        ? `Beneficio sorpresa: ${surprise.title}`
        : "",
      `Total estimado: ${formatPrice(subtotal - discount)} COP`,
      "El descuento final se confirma con el asesor."
    ].join("\n\n");
  }

  function initializeContactLinks() {
    if (!/^\d{10,15}$/.test(CONFIG.whatsappNumber)) {
      throw new Error("Configura el número de WhatsApp como código de país seguido del número, sin símbolos.");
    }

    document.querySelectorAll("[data-whatsapp-link]").forEach(link => {
      const message = link.dataset.whatsappMessage;
      const query = message ? `?text=${encodeURIComponent(message)}` : "";
      link.href = `https://wa.me/${CONFIG.whatsappNumber}${query}`;
    });
  }

  function initializeEvents() {
    elements.carouselNext.addEventListener("click", () => {
      state.carouselIndex += 1;
      updateCarousel();
    });
    elements.carouselPrevious.addEventListener("click", () => {
      state.carouselIndex -= 1;
      updateCarousel();
    });

    elements.productTrack.addEventListener("click", event => {
      const productButton = event.target.closest("[data-product-index]");
      if (productButton) openConfigurator(Number(productButton.dataset.productIndex), productButton);
    });

    document.getElementById("config-add").addEventListener("click", addConfiguredProduct);
    document.getElementById("config-close").addEventListener("click", () => closeConfigurator(true));
    document.getElementById("cart-close").addEventListener("click", () => closeCart(true));
    elements.cartOpenButton.addEventListener("click", openCart);
    elements.cartItems.addEventListener("click", updateCartItem);

    document.getElementById("cart-continue").addEventListener("click", () => {
      closeCart(true);
      document.getElementById("productos").scrollIntoView({ behavior: "smooth" });
    });

    document.querySelectorAll("[data-preview-zoom]").forEach(button => {
      button.addEventListener("click", () => {
        const direction = button.dataset.previewZoom;
        state.previewZoom = direction === "in"
          ? Math.min(state.previewZoom + 0.15, 1.6)
          : Math.max(state.previewZoom - 0.15, 0.7);
        document.getElementById("config-image").style.transform = `scale(${state.previewZoom})`;
      });
    });

    const sizeGuideOverlay = document.getElementById("size-guide-overlay");
    const openSizeGuide = document.getElementById("size-guide-open");
    const closeSizeGuide = document.getElementById("size-guide-close");
    openSizeGuide.addEventListener("click", () => {
      sizeGuideOverlay.classList.add("is-open");
      sizeGuideOverlay.setAttribute("aria-hidden", "false");
      closeSizeGuide.focus();
    });
    closeSizeGuide.addEventListener("click", () => {
      sizeGuideOverlay.classList.remove("is-open");
      sizeGuideOverlay.setAttribute("aria-hidden", "true");
      openSizeGuide.focus();
    });
    sizeGuideOverlay.addEventListener("click", event => {
      if (event.target === sizeGuideOverlay) {
        sizeGuideOverlay.classList.remove("is-open");
        sizeGuideOverlay.setAttribute("aria-hidden", "true");
        openSizeGuide.focus();
      }
    });

    elements.configOverlay.addEventListener("click", event => {
      if (event.target === elements.configOverlay) closeConfigurator(true);
    });
    elements.cartOverlay.addEventListener("click", event => {
      if (event.target === elements.cartOverlay) closeCart(true);
    });

    document.getElementById("cart-checkout").addEventListener("click", () => {
      if (state.cart.length === 0) return;
      openCustomerForm();
    });

    document.getElementById("customer-close").addEventListener("click", closeCustomerForm);
    elements.customerOverlay.addEventListener("click", event => {
      if (event.target === elements.customerOverlay) closeCustomerForm();
    });
    elements.customerForm.addEventListener("submit", submitCustomerOrder);

    document.addEventListener("keydown", handleDialogKeydown);
    window.addEventListener("resize", updateCarousel);
    window.addEventListener("load", updateCarousel);
  }

  function openCustomerForm() {
    elements.customerFeedback.textContent = "";
    elements.customerOverlay.classList.add("is-open");
    elements.customerOverlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    document.getElementById("customer-name").focus();
  }

  function closeCustomerForm() {
    elements.customerOverlay.classList.remove("is-open");
    elements.customerOverlay.setAttribute("aria-hidden", "true");
    if (!elements.cartOverlay.classList.contains("is-open")
      && !elements.configOverlay.classList.contains("is-open")) {
      document.body.classList.remove("modal-open");
    }
    document.getElementById("cart-checkout").focus();
  }

  function submitCustomerOrder(event) {
    event.preventDefault();

    const customer = {
      name: document.getElementById("customer-name").value.trim(),
      phone: document.getElementById("customer-phone").value.trim(),
      department: document.getElementById("customer-department").value.trim(),
      city: document.getElementById("customer-city").value.trim(),
      address: document.getElementById("customer-address").value.trim(),
      neighborhood: document.getElementById("customer-neighborhood").value.trim(),
      reference: document.getElementById("customer-reference").value.trim()
    };
    const consent = document.getElementById("customer-consent").checked;

    if (!customer.name || !customer.phone || !customer.department || !customer.city
      || !customer.address || !customer.neighborhood) {
      elements.customerFeedback.textContent = "Completa todos los datos obligatorios.";
      return;
    }

    if (!/^\d{7,15}$/.test(customer.phone.replace(/\D/g, ""))) {
      elements.customerFeedback.textContent = "Ingresa un teléfono válido con 7 a 15 dígitos.";
      return;
    }

    if (!consent) {
      elements.customerFeedback.textContent = "Debes aceptar el envío de tus datos por WhatsApp.";
      return;
    }

    elements.customerFeedback.textContent = "";
    const message = buildWhatsAppMessage(customer);
    closeCustomerForm();
    const surprise = getActiveSurprise();
    const isCurrentNextPurchasePrize = surprise
      && surprise.prizeType === "nextPurchaseBonus"
      && surprise.subtotal === getCartTotal();
    if (!isCurrentNextPurchasePrize) {
      localStorage.removeItem("romeStyleNextPurchaseCoupon");
    }
    window.location.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  function handleDialogKeydown(event) {
    if (event.key === "Escape") {
      if (elements.customerOverlay.classList.contains("is-open")) {
        closeCustomerForm();
        return;
      }
      const sizeGuideOverlay = document.getElementById("size-guide-overlay");
      if (sizeGuideOverlay.classList.contains("is-open")) {
        sizeGuideOverlay.classList.remove("is-open");
        sizeGuideOverlay.setAttribute("aria-hidden", "true");
        document.getElementById("size-guide-open").focus();
      } else if (elements.configOverlay.classList.contains("is-open")) {
        closeConfigurator(true);
      } else if (elements.cartOverlay.classList.contains("is-open")) {
        closeCart(true);
      }
      return;
    }

    if (event.key !== "Tab") return;
    const activeDialog = elements.configOverlay.classList.contains("is-open")
      ? elements.configModal
      : elements.cartOverlay.classList.contains("is-open")
        ? elements.cartDrawer
        : null;
    if (!activeDialog) return;

    const radioGroups = new Map();
    activeDialog.querySelectorAll("input[type='radio']").forEach(input => {
      if (!radioGroups.has(input.name) || input.checked) radioGroups.set(input.name, input);
    });
    const focusable = Array.from(activeDialog.querySelectorAll(
      "a[href], button:not([disabled]), input:not([disabled])"
    )).filter(element => element.type !== "radio" || radioGroups.get(element.name) === element);
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  // Inicializa la caja dentro del carrito. El sorteo se realiza una vez por subtotal.
  function initializeSurprises() {
    const storageKey = "romeStyleSurprise";
    const result = document.getElementById("surprise-result");

    function showPrize(saved, showImagePreview = false) {
      document.getElementById("surprise-result-kicker").textContent = "Sorpresa revelada";
      const prize = typeof saved.prize === "object" ? saved.prize : null;
      const title = prize && prize.title ? prize.title : saved.prize || `${saved.percentage}% de descuento`;
      const prizeType = prize ? prize.prizeType : "";
      const prizeImage = document.getElementById("surprise-result-image");
      const prizeIcon = document.getElementById("surprise-result-icon");
      document.getElementById("surprise-result-title").textContent = title;
      const resultIconElement = prizeIcon.querySelector("i");
      if (resultIconElement) {
        resultIconElement.className = prizeType === "noPrize"
          ? "fa-solid fa-rotate-right"
          : "fa-solid fa-crown";
      }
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
        document.getElementById("surprise-result-detail").textContent =
          `Descuento aplicado: ${prize && prize.percentage ? prize.percentage : saved.percentage}%. Beneficio sujeto a disponibilidad y confirmación con un asesor.`;
      } else {
        document.getElementById("surprise-result-detail").textContent =
          "Obsequio sujeto a disponibilidad y confirmación con un asesor.";
      }
      if (showImagePreview) {
        const preview = document.getElementById("prize-preview");
        const previewImage = document.getElementById("prize-preview-image");
        const previewIcon = document.getElementById("prize-preview-icon");
        const previewIconElement = previewIcon.querySelector("i");
        const previewTitle = document.getElementById("prize-preview-title");
        if (previewIconElement) {
          previewIconElement.className = prizeType === "noPrize"
            ? "fa-solid fa-rotate-right"
            : "fa-solid fa-crown";
        }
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
        previewTitle.textContent = title;
        preview.hidden = false;
        result.hidden = true;
        window.setTimeout(() => {
          preview.hidden = true;
          result.hidden = false;
        }, 1800);
      } else {
        result.hidden = false;
      }
    }

    let previouslyOpened = null;
    try {
      previouslyOpened = JSON.parse(localStorage.getItem(storageKey) || "null");
    } catch (error) {
      console.error("No se pudo leer la sorpresa.", error);
    }
    if (previouslyOpened
      && Number.isFinite(previouslyOpened.time)
      && Date.now() - previouslyOpened.time < 30 * 60 * 1000) {
      showPrize(previouslyOpened);
    }

    document.getElementById("surprise-open").addEventListener("click", () => {
      if (state.cart.length === 0) {
        updateSurpriseAvailability();
        return;
      }

      const subtotal = getCartTotal();
      let savedNow = null;
      try {
        savedNow = JSON.parse(localStorage.getItem(storageKey) || "null");
      } catch (error) {
        console.error("No se pudo leer la sorpresa.", error);
      }

      if (savedNow
        && Number.isFinite(savedNow.time)
        && Date.now() - savedNow.time < 30 * 60 * 1000) {
        showPrize(savedNow);
        return;
      }

      const prizes = getSurprisePrizes(subtotal);
      const prize = Math.random() < 0.60
        ? {
            title: "Esta vez no hubo premio",
            percentage: 0,
            prizeType: "noPrize"
          }
        : prizes[Math.floor(Math.random() * prizes.length)];
      const surprise = {
        time: Date.now(),
        subtotal,
        percentage: prize.percentage,
        prize
      };
      if (prize.prizeType === "nextPurchaseBonus") {
        localStorage.setItem("romeStyleNextPurchaseCoupon", JSON.stringify({
          percentage: 20,
          issuedSubtotal: subtotal,
          time: Date.now()
        }));
      }
      localStorage.setItem(storageKey, JSON.stringify(surprise));
      showPrize(surprise, true);
      renderCart();
    });

    updateSurpriseAvailability();
  }

  // Punto de inicio: prepara enlaces, catálogo, eventos y estado inicial.
  function initialize() {
    initializeContactLinks();
    document.getElementById("copyright-year").textContent = String(new Date().getFullYear());
    renderConfiguratorOptions();
    renderProducts();
    state.cart = loadCart();
    initializeEvents();
    initializeSurprises();
    renderCart();
    updateCarousel();
  }

  initialize();
})();
