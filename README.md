# PLAYER_ONE — Game Dev Portfolio

Portfolio interactivo para desarrollador(a) de videojuegos con estética
retro-arcade / synthwave / CRT. 100% estático (HTML + CSS + JS vanilla),
sin dependencias ni build step: simplemente abre `index.html`.

## Características

- **Pantalla de boot tipo consola** con barra de progreso y "press any key".
- **HUD fijo** con HP/XP, reloj en tiempo real y toggle de SFX.
- **Hero con personaje pixel animado** (SVG inline, sin assets externos).
- **Glitch title + grid floor** al estilo synthwave.
- **Marquee de skills** deslizando abajo.
- **Player card** con stats, inventario (tech stack) y logros.
- **Quest log** (timeline de hitos).
- **Galería de proyectos** filtrable por motor / game jam.
- **Builds descargables** presentados como cartuchos.
- **Reel de videos** (local .mp4 o YouTube embed).
- **Terminal de contacto** con redes + formulario que abre mailto.
- **Konami code easter egg** (↑ ↑ ↓ ↓ ← → ← → B A) o simplemente tecla `K`.
- **SFX sintéticos** con Web Audio API (beeps al interactuar).
- **Responsive** y con prefers-color/contrast en mente.

## Estructura

```
Portfolio/
├─ index.html
├─ css/
│  └─ style.css
├─ js/
│  └─ app.js
├─ data/
│  └─ projects.js       ← EDITA AQUÍ tus proyectos/builds/videos
├─ assets/
│  ├─ icons/
│  │  └─ favicon.svg
│  ├─ images/projects/  ← capturas (reemplaza los .svg por las tuyas)
│  ├─ videos/           ← .mp4 trailers / devlogs
│  └─ builds/           ← .zip de tus builds jugables
└─ README.md
```

## Cómo personalizarlo

### 1. Tu nombre y datos personales
Abre `index.html` y reemplaza todas las ocurrencias de `[TU_NOMBRE]`
por tu nombre. Actualiza también los links de contacto al final
(email, GitHub, itch.io, LinkedIn, Twitter).

### 2. Proyectos, builds y videos
Toda la data está en `data/projects.js`. Es un objeto con 3 listas:

- `projects`: tarjetas de la sección PROJECTS.
- `builds`: descargas .zip que aparecen como cartuchos.
- `videos`: videos locales o de YouTube del reel.

Ejemplo de proyecto nuevo:

```js
{
  id: "mi-juego",
  title: "MI JUEGO",
  year: "2026",
  engine: "Unity",
  tags: ["unity", "c#", "roguelike"],
  filters: ["unity"],            // usados por los chips de filtro
  ribbon: "NEW",                 // etiqueta superior (opcional)
  image: "assets/images/projects/mi-juego.png",
  desc: "Descripción breve.",
  link: "https://tu-link.com"
}
```

### 3. Stats y Quest log
En `index.html`, dentro de `.screen-about`, edita los porcentajes
de las stats y los hitos del Quest log.

### 4. Colores
Los colores neón están en variables CSS al inicio de `css/style.css`:

```css
--neon:   #c8ff00;  /* lime principal */
--neon-2: #00e5ff;  /* cyan */
--neon-3: #ff3ea5;  /* magenta */
--neon-4: #ffb020;  /* amber */
```

### 5. Formulario de contacto
Por defecto el form abre el cliente de correo del usuario con
`mailto:`. Si quieres recibir mensajes reales, conéctalo con
Formspree, Netlify Forms o similar editando `sendMessage` en
`js/app.js`.

## Deploy

Como es 100% estático, funciona en cualquier hosting:

- **GitHub Pages**: sube el repo y activa Pages en settings.
- **Netlify / Vercel**: drag & drop del directorio.
- **itch.io**: subir como "HTML5 game" funciona también.

## Accesibilidad / Performance

- Fuentes con `display=swap`.
- SVG inline para el personaje (sin peticiones extra).
- `loading="lazy"` en imágenes y iframes de YouTube.
- Respetar `prefers-reduced-motion` queda como tarea futura.

## Créditos

- Fuentes: Press Start 2P, VT323, Space Grotesk (Google Fonts).
- Paleta inspirada en synthwave / vaporwave.
- Built with ♥, coffee and pixels.
