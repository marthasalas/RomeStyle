(() => {
  "use strict";

  // Archivo principal del catálogo. Aquí se agregan, eliminan o actualizan productos.
  // Los productos deben cargarse desde js/catalog.js antes que js/store.js.
  window.RomeStyle = window.RomeStyle || {};
  window.RomeStyle.catalog = {
    // products: lista de modelos mostrados en la página.
    // id: identificador único del modelo.
    // image: foto principal usada en la tarjeta.
    // variants: colores o referencias reales del mismo modelo.
    // Cada variante debe tener el nombre exacto del color y su imagen.
    products: [
      {
        id: "rs-runner",
        name: "RS Runner Deportivo",
        price: 120000,
        image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36.jpeg",
        description: "Modelo deportivo de suela alta. Colores disponibles según la variante.",
        variants: [
          { color: "Negro/Azul", image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36.jpeg" },
          { color: "Negro/Azul Oscuro", image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (2).jpeg" },
          { color: "Negro/Rosa", image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (5).jpeg" },
          { color: "Azul/Negro", image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (6).jpeg" },
          { color: "Negro", image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (8).jpeg" }
        ]
      },
      {
        id: "rs-chunky-claro",
        name: "RS Urbano Claro",
        price: 120000,
        image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (1).jpeg",
        description: "Silueta urbana con detalles claros.",
        variants: [
          { color: "Blanco/Azul", image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (1).jpeg" },
          { color: "Blanco/Gris", image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (9).jpeg" }
        ]
      },
      {
        id: "rs-chunky-rosa",
        name: "RS Urbano Rosa",
        price: 120000,
        image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (3).jpeg",
        description: "Silueta urbana con combinación rosa.",
        variants: [
          { color: "Rosa/Blanco", image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (3).jpeg" },
          { color: "Rosa/Lila", image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (4).jpeg" },
          { color: "Rosa/Negro", image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (7).jpeg" }
        ]
      },
      {
        id: "rs-formal-cafe",
        name: "RS Deportivo Casual",
        price: 120000,
        image: "Imagenes/1000565658.jpg",
        description: "Calzado clásico con acabados café.",
        variants: [
          { color: "Blanco/Negro", image: "Imagenes/1000565658.jpg" },
          { color: "Blanco/Azul Celeste", image: "Imagenes/1000565659.jpg" },
          { color: "Blanco/Gris", image: "Imagenes/1000565660.jpg" },
        ]
      },
      {
        id: "rs-bota",
        name: "RS Sandalias",
        price: 120000,
        image: "Imagenes/WhatsApp%20Image%202026-12-19%20at%2011.11.36%20(16).jpeg",
        description: "Sandalias femeninas con detalles RS.",
        variants: [
          { color: "Crema", image: "Imagenes/WhatsApp%20Image%202026-12-19%20at%2011.11.36%20(16).jpeg" },
          { color: "Negro", image: "Imagenes/sandalias2.jpeg" }
        ]
      },
      {
        id: "rs-abierto",
        name: "RS Chanclas",
        price: 120000,
        image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (15).jpeg",
        description: "Chanclas en generales.",
        variants: [
          { color: "Negro/Azul", image: "Imagenes/WhatsApp Image 2026-12-19 at 11.11.36 (15).jpeg" },
          { color: "Blanco/Azul", image: "Imagenes/chancletas2.jpeg" }
        ]
      }
    ],
    // Opciones comunes del configurador.
    // Si se agrega un color aquí, también debe agregarse a las variantes
    // de los productos donde esté disponible.
    options: {
      shoeColors: [
        { name: "Negro/Azul", swatch: "#171714" },
        { name: "Negro/Azul Oscuro", swatch: "#202d46" },
        { name: "Negro/Rosa", swatch: "#b56a78" },
        { name: "Azul/Negro", swatch: "#1769d2" },
        { name: "Negro", swatch: "#171714" },
        { name: "Crema", swatch: "#f5f5dc" },
        { name: "Blanco/Azul", swatch: "#ffffff" },
        { name: "Blanco/Azul Celeste", swatch: "#4c75a1" },
        { name: "Blanco/Negro", swatch: "#070707" },
        { name: "Blanco/Gris", swatch: "#aab3bbbe" },
        { name: "Rosa/Blanco", swatch: "#efb8c6" },
        { name: "Rosa/Lila", swatch: "#cfabc9" },
        { name: "Rosa/Negro", swatch: "#b56a78" },
        { name: "Café", swatch: "#805333" },
        { name: "Café Oscuro", swatch: "#523524" },
        { name: "Café Claro", swatch: "#b88a62" },
        { name: "Beige/Dorado", swatch: "#c9a66b" }
      ],
      laceColors: ["Blancos", "Negros", "Reflectivos", "Neón"],
      sizes: [35, 36, 37, 38, 39, 40, 41, 42, 43]
    }
  };
})();
