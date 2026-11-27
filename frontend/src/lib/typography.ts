/**
 * Tipografía WorkShift. Criterio: legible para cualquiera, también personas mayores.
 * Escala (tailwind.config.js): text-xs 14 px · text-sm 16 px · text-base 18 px.
 * Sin mayúsculas forzadas ni letra mono en etiquetas; la mono solo para cifras si hace falta.
 */

/** Etiqueta corta encima de un bloque («Hoy», «Este mes»). */
export const TYPE_EYEBROW = "text-sm font-medium text-text-secondary";

/** Líneas secundarias bajo títulos. */
export const TYPE_CAPTION = "text-base text-text-secondary";

/** Párrafos y explicaciones. */
export const TYPE_BODY = "text-base leading-relaxed text-text-secondary";

/** Etiquetas de formulario. */
export const TYPE_LABEL = "text-base font-medium text-text-primary";

/** Ayudas bajo un campo. */
export const TYPE_HINT = "text-sm leading-relaxed text-text-secondary";

/** Datos pequeños (fechas, recuentos). */
export const TYPE_META = "text-sm tabular-nums text-text-secondary";

/** Números grandes. */
export const TYPE_HERO_NUMBER =
  "font-display text-3xl font-semibold tabular-nums tracking-tight text-primary sm:text-4xl";

/** Títulos de pantalla. */
export const TYPE_DISPLAY =
  "font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl";

/** Título de tarjeta. */
export const TYPE_CARD_TITLE = "mb-3 text-base font-semibold text-text-primary";
