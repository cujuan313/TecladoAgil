# Teclado Ágil

Aplicación web para practicar mecanografía en español. Incluye textos con tildes, ñ y diéresis, sonidos sintetizados, estadísticas en vivo, historial local y temas claro y oscuro con un acabado visual tipo aurora.

**Demo en vivo:** [https://teclado-agil.vercel.app/](https://teclado-agil.vercel.app/)

## Características

- **Cinco modos de práctica**
  - **Texto**: párrafos en español con tildes, ñ, ü, signos `¿¡` y mayúsculas.
  - **Palabras**: palabras aleatorias con opciones de puntuación, números y mayúsculas.
  - **Datos**: nombres, correos, teléfonos, fechas y direcciones (Enter cambia de línea).
  - **Códigos**: importes, IBAN, referencias, matrículas, IP, fechas y más.
  - **Mi texto**: pega tu propio texto y practícalo.
- **Duración**: 15, 30, 60 o 120 segundos, o el texto completo.
- **Estadísticas en vivo**: tiempo, WPM, precisión y errores.
- **Resultados**: WPM neto y bruto, precisión, consistencia, gráfica de velocidad y errores.
- **Sonidos**: clic de tecla, aviso de error y sonido de finalización, generados con Web Audio API (sin archivos externos).
- **Tema claro y oscuro** con detección del tema del sistema, paleta “Aurora fría”, superficies de cristal y fondo animado.
- **Detalles modernos**: spotlight que sigue al ratón, caret con halo, contadores animados, gráfica que se dibuja y confeti al terminar. Todo respeta `prefers-reduced-motion`.
- **Historial** y mejores marcas guardadas en `localStorage` (sin cuentas ni servidor).
- **Tildes con teclado muerto**: la entrada se captura con un `textarea` real, así que `´` + vocal, `¨` + `u` y la `ñ` funcionan de forma nativa.
- Atajo **Tab** para reiniciar la prueba.

## Requisitos

- Node.js 20.19+ o 22.12+ (probado con Node 24).
- npm 10 o superior.

## Desarrollo local

```bash
npm install
npm run dev
```

Abre la URL que muestra Vite (normalmente `http://localhost:5173`).

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga en caliente. |
| `npm run build` | Compila la web en `dist/`. |
| `npm run preview` | Sirve el build de producción localmente. |
| `npm test` | Ejecuta las pruebas con Vitest. |
| `npm run test:watch` | Pruebas en modo vigilancia. |

## Pruebas

Las pruebas cubren el cálculo de WPM, precisión, consistencia, gráfica, los generadores de contenido y la interfaz (montaje, escritura, reinicio, cambio de tema y migración de datos guardados):

```bash
npm test
```

El workflow de GitHub Actions (`.github/workflows/ci.yml`) ejecuta `npm ci`, las pruebas y el build en cada push a `main` y en cada pull request.

## Despliegue en Vercel

La versión de producción está disponible en **[https://teclado-agil.vercel.app/](https://teclado-agil.vercel.app/)**.

Para desplegarla de nuevo o en otra cuenta:

1. Sube el proyecto a un repositorio de GitHub.
2. En [Vercel](https://vercel.com/new), importa el repositorio.
3. Vercel detecta Vite automáticamente:
   - **Framework preset**: Vite
   - **Build command**: `npm run build`
   - **Output directory**: `dist`
4. No añadas variables de entorno. Pulsa **Deploy**.

No hacen falta variables de entorno ni rewrites: la app es una única página y todos los datos se guardan en el navegador. Cada push a `main` vuelve a desplegar automáticamente.

### Publicar en GitHub

```bash
git init
git add .
git commit -m "Añade Teclado Ágil"
git branch -M main
git remote add origin https://github.com/cujuan313/TecladoAgil.git
git push -u origin main
```

## Estructura

```text
.
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── components/      # interfaz: tabs, estadísticas, área de escritura, resultados…
│   ├── data/            # palabras, textos y datos de práctica
│   ├── hooks/           # motor de escritura, sonido, localStorage y animaciones
│   ├── styles/          # estilos y variables de tema
│   └── utils/           # generadores, métricas y pruebas
└── .github/workflows/   # integración continua
```

## Cómo se calculan las métricas

- **WPM bruto**: `(caracteres escritos / 5) / minutos`.
- **Precisión**: pulsaciones correctas entre pulsaciones totales; los errores cuentan aunque se corrijan con Backspace.
- **WPM neto**: WPM bruto multiplicado por la precisión.
- **Consistencia**: 100 menos el coeficiente de variación de la velocidad por intervalos.

## Licencia

[MIT](./LICENSE)
