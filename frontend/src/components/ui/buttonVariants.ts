import { FOCUS_RING } from "../../lib/ui-a11y";

export type ButtonVariant = "primary" | "ghost" | "danger" | "secondary";

/** Clases de cada variante; las usan `Button` y `ButtonLink` para que se vean igual. */
const variants: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  ghost: "btn-ghost",
  danger: `inline-flex min-h-touch-lg items-center justify-center rounded-xl bg-danger/10 border-2 border-danger/40 px-5 py-3 text-base font-semibold text-danger transition-all duration-200 hover:bg-danger/20 active:scale-[0.97] ${FOCUS_RING}`,
  secondary: `inline-flex min-h-touch-lg items-center justify-center rounded-xl border-2 border-border-field bg-surface px-5 py-3 text-base font-medium text-text-primary transition-all duration-200 hover:bg-surface-elevated active:scale-[0.97] ${FOCUS_RING}`,
};

export function buttonClass(variant: ButtonVariant = "primary", className = ""): string {
  return `${variants[variant]} ${className}`.trim();
}
