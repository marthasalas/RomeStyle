const productos = [
  {
    id: "carolina-herrera",
    nombre: "Tenis Carolina Herrera",
    precio: 120000,
    imagen: "Imagenes/CH.jpg",
    descripcion: "Confort y estilo para tus carreras. Materiales premium."
  },
  {
    id: "boss",
    nombre: "Tenis Boss",
    precio: 140000,
    imagen: "Imagenes/BOSS.jpg",
    descripcion: "El tenis ideal para dia casual."
  },
  {
    id: "calvin-klein",
    nombre: "Calvin Klein",
    precio: 150000,
    imagen: "Imagenes/CK.jpg",
    descripcion: "Diseño moderno para uso diario, cómodo y versátil."
  },
  {
    id: "tommy",
    nombre: "Tommy",
    precio: 180000,
    imagen: "Imagenes/TOMMY.jpg",
    descripcion: "Optimiza tu rendimiento con tecnología avanzada."
  },
  {
    id: "louis-vuitton",
    nombre: "Louis Vuitton",
    precio: 135000,
    imagen: "Imagenes/VL.jpg",
    descripcion: "Estilo urbano con comodidad para el día a día."
  },
  {
    id: "louis-vuitton-deportivos",
    nombre: "Louis Vuitton deportivos",
    precio: 160000,
    imagen: "Imagenes/VL2.jpg",
    descripcion: "Diseño innovador para un rendimiento superior."
  },
  {
    id: "adidas",
    nombre: "Adidas",
    precio: 130000,
    imagen: "Imagenes/zapatos1.jpg",
    descripcion: "Comodidad y estilo para cualquier ocasión."
  }
];

const coloresZapato = ["Negro", "Blanco", "Café", "Rojo"];
const coloresCordones = ["Blancos", "Negros", "Reflectivos", "Neón"];
const tallas = [35, 36, 37, 38, 39, 40, 41, 42, 43];
const cartStorageKey = "romeStyleCart";
const whatsappNumber = "573118034317";
const priceFormatter = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });

const track = document.getElementById("productos-container");
const viewport = document.querySelector(".carousel-viewport");
const prevBtn = document.querySelector(".prev");
const nextBtn = document.querySelector(".next");
const configOverlay = document.getElementById("config-overlay");
const configModal = document.getElementById("config-modal");
const configFeedback = document.getElementById("config-feedback");
const cartOverlay = document.getElementById("cart-overlay");
const cartDrawer = document.getElementById("cart-drawer");
const cartItems = document.getElementById("cart-items");
const cartFeedback = document.getElementById("cart-feedback");
const cartOpenButton = document.getElementById("cart-open");
let carouselIndex = 0;
let selectedProduct = null;
let configReturnFocus = null;

function formatPrice(amount) {
  return `$${priceFormatter.format(amount)}`;
}

function isValidCartItem(item) {
  return item
    && productos.some(product => product.id === item.productId)
    && coloresZapato.includes(item.shoeColor)
    && tallas.includes(item.size)
    && coloresCordones.includes(item.laceColor)
    && Number.isSafeInteger(item.quantity)
    && item.quantity > 0;
}

function readCart() {
  try {
    const savedCart = localStorage.getItem(cartStorageKey);
    if (!savedCart) return [];

    const parsedCart = JSON.parse(savedCart);
    if (!Array.isArray(parsedCart)) {
      throw new TypeError("El contenido guardado no es una lista de productos.");
    }

    const validItems = parsedCart.filter(isValidCartItem);
    if (validItems.length !== parsedCart.length) {
      console.error("Se omitieron artículos inválidos del carrito guardado.");
      cartFeedback.textContent = "Algunos artículos guardados no se pudieron recuperar. Vuelve a agregarlos.";
    }
    return validItems;
  } catch (error) {
    console.error("No se pudo leer el carrito guardado.", error);
    cartFeedback.textContent = "No se pudo recuperar el carrito guardado en este navegador.";
    return [];
  }
}

let cart = readCart();

function saveCart() {
  try {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    cartFeedback.textContent = "";
    return true;
  } catch (error) {
    console.error("No se pudo guardar el carrito.", error);
    cartFeedback.textContent = "No se pudo guardar el carrito. Revisa el almacenamiento del navegador.";
    return false;
  }
}

function getCartQuantity() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function getCartTotal() {
  return cart.reduce((total, item) => {
    const product = productos.find(candidate => candidate.id === item.productId);
    return total + product.precio * item.quantity;
  }, 0);
}

function renderCart() {
  const quantity = getCartQuantity();
  const total = getCartTotal();

  document.getElementById("cart-count").textContent = String(quantity);
  document.getElementById("cart-title-count").textContent = `(${quantity})`;
  cartOpenButton.setAttribute("aria-label", `Abrir carrito, ${quantity} ${quantity === 1 ? "artículo" : "artículos"}`);
  document.getElementById("cart-total").textContent = `${formatPrice(total)} COP`;
  document.getElementById("cart-checkout").disabled = cart.length === 0;
  cartDrawer.classList.toggle("has-items", cart.length > 0);

  cartItems.innerHTML = cart.map((item, lineIndex) => {
    const product = productos.find(candidate => candidate.id === item.productId);
    const subtotal = product.precio * item.quantity;
    return `
      <article class="cart-line" role="listitem">
        <img src="${product.imagen}" alt="" loading="lazy">
        <div class="cart-line-main">
          <div class="cart-line-heading">
            <h3>${product.nombre}</h3>
            <button class="cart-remove" type="button" data-cart-action="remove" data-line-index="${lineIndex}" aria-label="Eliminar ${product.nombre} del carrito">
              <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
            </button>
          </div>
          <p class="cart-line-specs">Zapato: ${item.shoeColor} · Talla: ${item.size}<br>Cordones: ${item.laceColor}</p>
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

function setBodyScrollLock() {
  document.body.classList.toggle(
    "modal-open",
    configOverlay.classList.contains("is-open") || cartOverlay.classList.contains("is-open")
  );
}

function openConfigurator(productIndex, trigger) {
  selectedProduct = productos[productIndex];
  if (!selectedProduct) return;

  configReturnFocus = trigger;
  document.getElementById("config-image").src = selectedProduct.imagen;
  document.getElementById("config-image").alt = selectedProduct.nombre;
  document.getElementById("config-product-name").textContent = selectedProduct.nombre;
  document.getElementById("config-preview-name").textContent = selectedProduct.nombre;
  document.getElementById("config-price").textContent = `${formatPrice(selectedProduct.precio)} COP`;
  document.querySelectorAll("#config-modal input[type='radio']").forEach(input => {
    input.checked = false;
  });
  configFeedback.textContent = "";
  configOverlay.classList.add("is-open");
  configOverlay.setAttribute("aria-hidden", "false");
  setBodyScrollLock();
  document.getElementById("config-close").focus();
}

function closeConfigurator(restoreFocus) {
  configOverlay.classList.remove("is-open");
  configOverlay.setAttribute("aria-hidden", "true");
  setBodyScrollLock();
  if (restoreFocus && configReturnFocus) configReturnFocus.focus();
  selectedProduct = null;
}

function openCart() {
  renderCart();
  cartOverlay.classList.add("is-open");
  cartOverlay.setAttribute("aria-hidden", "false");
  cartOpenButton.setAttribute("aria-expanded", "true");
  setBodyScrollLock();
  document.getElementById("cart-close").focus();
}

function closeCart(restoreFocus) {
  cartOverlay.classList.remove("is-open");
  cartOverlay.setAttribute("aria-hidden", "true");
  cartOpenButton.setAttribute("aria-expanded", "false");
  setBodyScrollLock();
  if (restoreFocus) cartOpenButton.focus();
}

function addConfiguredProduct() {
  const shoeColor = document.querySelector("input[name='shoeColor']:checked");
  const shoeSize = document.querySelector("input[name='shoeSize']:checked");
  const laceColor = document.querySelector("input[name='laceColor']:checked");

  if (!selectedProduct || !shoeColor || !shoeSize || !laceColor) {
    configFeedback.textContent = "Elige el color del zapato, la talla y el color de los cordones.";
    return;
  }

  const item = {
    productId: selectedProduct.id,
    shoeColor: shoeColor.value,
    size: Number(shoeSize.value),
    laceColor: laceColor.value,
    quantity: 1
  };
  const existingItem = cart.find(candidate =>
    candidate.productId === item.productId
    && candidate.shoeColor === item.shoeColor
    && candidate.size === item.size
    && candidate.laceColor === item.laceColor
  );

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push(item);
  }

  saveCart();
  renderCart();
  closeConfigurator(false);
  openCart();
}

productos.forEach((product, productIndex) => {
  const card = document.createElement("section");
  card.className = "product-card";
  card.innerHTML = `
    <img src="${product.imagen}" alt="${product.nombre}" loading="lazy">
    <h2>${product.nombre}</h2>
    <p class="price">${formatPrice(product.precio)} COP</p>
    <p class="description">${product.descripcion}</p>
    <button class="btn" type="button" data-product-index="${productIndex}">Personalizar / Comprar</button>
  `;
  track.append(card);
});

function updateCarousel() {
  const firstCard = track.firstElementChild;
  if (!firstCard) return;

  const cardStyle = getComputedStyle(firstCard);
  const cardStep = firstCard.getBoundingClientRect().width
    + parseFloat(cardStyle.marginLeft)
    + parseFloat(cardStyle.marginRight);
  const maxOffset = Math.max(0, track.scrollWidth - viewport.clientWidth);
  const maxIndex = Math.ceil(maxOffset / cardStep);

  carouselIndex = Math.min(carouselIndex, maxIndex);
  track.style.transform = `translateX(-${Math.min(carouselIndex * cardStep, maxOffset)}px)`;
  prevBtn.disabled = carouselIndex === 0;
  nextBtn.disabled = carouselIndex >= maxIndex;
}

function buildWhatsAppMessage() {
  return [
    "Hola Rome Style, quiero finalizar este pedido:",
    ...cart.map((item, index) => {
      const product = productos.find(candidate => candidate.id === item.productId);
      const subtotal = product.precio * item.quantity;
      return [
        `${index + 1}. ${product.nombre}`,
        `Color: ${item.shoeColor} | Talla: ${item.size} | Cordones: ${item.laceColor}`,
        `Cantidad: ${item.quantity} | Subtotal: ${formatPrice(subtotal)} COP`
      ].join("\n");
    }),
    `Total a pagar: ${formatPrice(getCartTotal())} COP`
  ].join("\n\n");
}

nextBtn.addEventListener("click", () => {
  carouselIndex += 1;
  updateCarousel();
});

prevBtn.addEventListener("click", () => {
  carouselIndex -= 1;
  updateCarousel();
});

track.addEventListener("click", event => {
  const productButton = event.target.closest("[data-product-index]");
  if (!productButton) return;
  openConfigurator(Number(productButton.dataset.productIndex), productButton);
});

document.getElementById("config-add").addEventListener("click", addConfiguredProduct);
document.getElementById("config-close").addEventListener("click", () => closeConfigurator(true));
document.getElementById("cart-close").addEventListener("click", () => closeCart(true));
cartOpenButton.addEventListener("click", openCart);

document.getElementById("cart-continue").addEventListener("click", () => {
  closeCart(true);
  document.getElementById("productos").scrollIntoView({ behavior: "smooth" });
});

configOverlay.addEventListener("click", event => {
  if (event.target === configOverlay) closeConfigurator(true);
});

cartOverlay.addEventListener("click", event => {
  if (event.target === cartOverlay) closeCart(true);
});

cartItems.addEventListener("click", event => {
  const actionButton = event.target.closest("[data-cart-action]");
  if (!actionButton) return;

  const lineIndex = Number(actionButton.dataset.lineIndex);
  const item = cart[lineIndex];
  if (!item) return;

  if (actionButton.dataset.cartAction === "increase") {
    item.quantity += 1;
  } else if (actionButton.dataset.cartAction === "decrease" && item.quantity > 1) {
    item.quantity -= 1;
  } else if (actionButton.dataset.cartAction === "remove") {
    cart.splice(lineIndex, 1);
  } else {
    return;
  }

  saveCart();
  renderCart();
});

document.getElementById("cart-checkout").addEventListener("click", () => {
  if (cart.length === 0) return;

  const message = buildWhatsAppMessage();
  window.location.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (configOverlay.classList.contains("is-open")) {
      closeConfigurator(true);
    } else if (cartOverlay.classList.contains("is-open")) {
      closeCart(true);
    }
    return;
  }

  if (event.key !== "Tab") return;
  const activeDialog = configOverlay.classList.contains("is-open")
    ? configModal
    : cartOverlay.classList.contains("is-open")
      ? cartDrawer
      : null;
  if (!activeDialog) return;

  const radioGroups = new Map();
  activeDialog.querySelectorAll("input[type='radio']").forEach(input => {
    if (!radioGroups.has(input.name)) radioGroups.set(input.name, input);
    if (input.checked) radioGroups.set(input.name, input);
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
});

window.addEventListener("resize", updateCarousel);
window.addEventListener("load", updateCarousel);
renderCart();
updateCarousel();
