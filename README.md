# Rome Style

Landing page estática de calzado, sin proceso de compilación ni dependencias locales. Se puede abrir `index.html` directamente en el navegador.

## Estructura

```text
RomeStyle/
├── index.html
├── css/
│   ├── site.css       # Tema, estructura general, portada y catálogo
│   ├── benefits.css   # Beneficios de compra
│   └── store.css      # Ayuda, configurador y carrito
├── js/
│   ├── catalog.js     # Productos y opciones configurables
│   └── store.js       # Lógica del catálogo, carrusel, carrito y WhatsApp
└── Imagenes/          # Fotografías de productos
```

`index.html` carga `js/catalog.js` antes de `js/store.js`; conserva ese orden porque la lógica utiliza los datos del catálogo.

## Cambios frecuentes

### Agregar o editar productos

Modifica la lista `products` en `js/catalog.js`. Cada producto tiene:

- `id`: identificador único y estable; el carrito lo usa para reconocer el producto.
- `name`: nombre mostrado en la tienda.
- `price`: precio en pesos como entero, sin puntos ni símbolo (por ejemplo, `120000`).
- `image`: ruta relativa a `index.html`, por ejemplo `Imagenes/CH.jpg`.
- `video` (opcional): ruta relativa a un video MP4; cuando se define, se muestra un reproductor en la tarjeta del producto.
- `description`: texto breve de la tarjeta.

Las tarjetas, el configurador, el carrito y los mensajes de WhatsApp se generan a partir de este catálogo.

### Cambiar colores, cordones o tallas

Edita `options` en `js/catalog.js`. Los controles visuales se generan desde esas listas; no hace falta cambiar `index.html` ni `js/store.js`.

### Cambiar el número de WhatsApp

Actualiza `content` en la metaetiqueta `whatsapp-number` de `index.html`. El enlace del encabezado, el contacto y el cierre del carrito usan ese valor. Conserva también ese mismo número en los `href` de respaldo de los enlaces de WhatsApp para que sigan funcionando si JavaScript no carga.

### Cambiar el tema visual

Los colores, tipografías y estilos generales están en `css/site.css`. Los estilos específicos de beneficios están en `css/benefits.css`; los del configurador, carrito y sección de ayuda, en `css/store.css`.

## Almacenamiento del carrito

El carrito se guarda en `localStorage` con la clave `romeStyleCart`. Si se modifica el formato de los artículos, actualiza también `isValidCartItem` y considera cómo migrar los datos guardados previamente.
