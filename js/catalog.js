(() => {
  "use strict";

  window.RomeStyle = window.RomeStyle || {};
  window.RomeStyle.catalog = {
    products: [
      {
        id: "carolina-herrera",
        name: "Tenis Carolina Herrera",
        price: 120000,
        image: "Imagenes/CH.jpg",
        description: "Confort y estilo para tus carreras. Materiales premium."
      },
      {
        id: "boss",
        name: "Tenis Boss",
        price: 140000,
        image: "Imagenes/BOSS.jpg",
        description: "El tenis ideal para dia casual."
      },
      {
        id: "calvin-klein",
        name: "Calvin Klein",
        price: 150000,
        image: "Imagenes/CK.jpg",
        description: "Diseño moderno para uso diario, cómodo y versátil."
      },
      {
        id: "tommy",
        name: "Tommy",
        price: 180000,
        image: "Imagenes/TOMMY.jpg",
        description: "Optimiza tu rendimiento con tecnología avanzada."
      },
      {
        id: "louis-vuitton",
        name: "Louis Vuitton",
        price: 135000,
        image: "Imagenes/VL.jpg",
        description: "Estilo urbano con comodidad para el día a día."
      },
      {
        id: "louis-vuitton-deportivos",
        name: "Louis Vuitton deportivos",
        price: 160000,
        image: "Imagenes/VL2.jpg",
        description: "Diseño innovador para un rendimiento superior."
      },
      {
        id: "adidas",
        name: "Adidas",
        price: 130000,
        image: "Imagenes/zapatos1.jpg",
        description: "Comodidad y estilo para cualquier ocasión."
      }
    ],
    options: {
      shoeColors: [
        { name: "Negro", swatch: "#171714" },
        { name: "Blanco", swatch: "#ffffff" },
        { name: "Café", swatch: "#805333" },
        { name: "Rojo", swatch: "#df473e" }
      ],
      laceColors: ["Blancos", "Negros", "Reflectivos", "Neón"],
      sizes: [35, 36, 37, 38, 39, 40, 41, 42, 43]
    }
  };
})();
