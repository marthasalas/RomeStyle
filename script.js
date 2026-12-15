const productos = [
  {
    nombre: "Tenis Carolina Herrera",
    precio: "120.000",
    imagen: "Imagenes/CH.jpg",
    descripcion: "Confort y estilo para tus carreras. Materiales premium."
  },
  {
    nombre: "Tenis Boss",
    precio: "140.000",
    imagen: "Imagenes/BOSS.jpg",
    descripcion: "El tenis ideal para dia casual."
  },
  {
    nombre: "Calvin Klein",
    precio: "150.000",
    imagen: "Imagenes/CK.jpg",
    descripcion: "Diseño moderno para uso diario, cómodo y versátil."
  },
  {
    nombre: "Tommy",
    precio: "180.000",
    imagen: "Imagenes/TOMMY.jpg",
    descripcion: "Optimiza tu rendimiento con tecnología avanzada."
  },
  {
    nombre: "Louis Vuitton",
    precio: "135.000",
    imagen: "Imagenes/VL.jpg",
    descripcion: "Estilo urbano con comodidad para el día a día."
  },
  {
    nombre: "luis Vuitton Deportivos",
    precio: "160.000",
    imagen: "Imagenes/VL2.jpg",
    descripcion: "Diseño innovador para un rendimiento superior."
  },
  {
    nombre: "Adidas",
    precio: "130.000",
    imagen: "Imagenes/zapatos1.jpg",
    descripcion: "Comodidad y estilo para cualquier ocasión."
  }
];

const track = document.getElementById("productos-container");
const productSelect = document.getElementById("producto");

productos.forEach((p, productIndex) => {
  const option = document.createElement("option");
  option.value = String(productIndex);
  option.textContent = `${p.nombre} - $${p.precio} COP`;
  productSelect.append(option);

  const card = document.createElement("section");
  card.className = "product-card";
  card.innerHTML = `
    <img src="${p.imagen}" alt="${p.nombre}" loading="lazy">
    <h2>${p.nombre}</h2>
    <p class="price">$${p.precio} COP</p>
    <p class="description">${p.descripcion}</p>
    <a class="btn" href="#ordenar" data-product-index="${productIndex}">Comprar Ahora</a>
  `;
  track.append(card);
});

let index = 0;
const viewport = document.querySelector(".carousel-viewport");
const prevBtn = document.querySelector(".prev");
const nextBtn = document.querySelector(".next");

function updateCarousel() {
  const firstCard = track.firstElementChild;
  if (!firstCard) return;

  const cardStyle = getComputedStyle(firstCard);
  const cardStep = firstCard.getBoundingClientRect().width
    + parseFloat(cardStyle.marginLeft)
    + parseFloat(cardStyle.marginRight);
  const maxOffset = Math.max(0, track.scrollWidth - viewport.clientWidth);
  const maxIndex = Math.ceil(maxOffset / cardStep);

  index = Math.min(index, maxIndex);
  track.style.transform = `translateX(-${Math.min(index * cardStep, maxOffset)}px)`;
  prevBtn.disabled = index === 0;
  nextBtn.disabled = index >= maxIndex;
}

nextBtn.addEventListener("click", () => {
  index += 1;
  updateCarousel();
});

prevBtn.addEventListener("click", () => {
  index -= 1;
  updateCarousel();
});

track.addEventListener("click", event => {
  const buyLink = event.target.closest("[data-product-index]");
  if (!buyLink) return;

  productSelect.value = buyLink.dataset.productIndex;
});

window.addEventListener("resize", updateCarousel);
window.addEventListener("load", updateCarousel);
updateCarousel();

document.getElementById("pedido-form").addEventListener("submit", event => {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);
  const product = productos[Number(formData.get("producto"))];
  const message = [
    "Hola, quiero realizar este pedido:",
    `Producto: ${product.nombre} - $${product.precio} COP`,
    `Nombre: ${formData.get("nombre")}`,
    `Celular: ${formData.get("celular")}`,
    `Correo: ${formData.get("correo")}`,
    `Dirección: ${formData.get("direccion")}`,
    `Ciudad: ${formData.get("ciudad")}`
  ].join("\n");

  window.location.href = `https://wa.me/573118034317?text=${encodeURIComponent(message)}`;
});
