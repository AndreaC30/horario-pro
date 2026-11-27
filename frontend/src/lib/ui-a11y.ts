/**
 * Tokens de UI compartidos — estilo denso GDH + azul WorkShift.
 *
 * Radii:
 * - rounded-[10px] → section cards
 * - rounded-xl → modales / toast
 * - rounded-lg → inputs, botones, inner cards
 * - rounded-md → chips
 */

export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-border)] focus-visible:border-[var(--accent)]";

export const INPUT_CLASS = `w-full min-w-0 max-w-full min-h-touch rounded-lg border-2 border-border-field bg-[var(--bg)] px-3 py-2.5 text-base text-text-primary ${FOCUS_RING}`;

export const BTN_PRIMARY = `inline-flex min-h-touch-lg items-center justify-center rounded-lg bg-primary-solid px-5 py-3 text-base font-semibold text-primary-foreground hover:bg-primary-solid-hover disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`;

export const BTN_SECONDARY = `inline-flex min-h-touch-lg items-center justify-center rounded-lg border-2 border-border-field bg-surface px-5 py-3 text-base font-medium text-text-secondary hover:bg-surface-elevated hover:text-text-primary ${FOCUS_RING}`;

export const BTN_GHOST = `inline-flex min-h-touch items-center justify-center rounded-lg px-4 py-2 text-base font-medium text-text-secondary hover:bg-surface-elevated hover:text-text-primary ${FOCUS_RING}`;

export const SECTION_CARD =
  "rounded-[10px] border border-border bg-surface shadow-card";

export const INNER_CARD =
  "rounded-lg border border-border bg-[var(--bg-soft)]";
