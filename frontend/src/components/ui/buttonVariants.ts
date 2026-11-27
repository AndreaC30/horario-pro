import { FOCUS_RING } from "../../lib/ui-a11y";

export type ButtonVariant = "primary" | "ghost" | "danger" | "secondary";

/** Clases de cada variante; las usan `Button` y `ButtonLink` para que se vean igual. */
const variants: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  ghost: "btn-ghost",
  danger: `inline-flex min-h-touch items-center justify-center rounded-xl bg-danger/10 border border-danger/30 px-4 py-2.5 text-sm font-semibold text-danger transition-all duration-200 hover:bg-danger/20 active:scale-[0.97] ${FOCUS_RING}`,
  secondary: `inline-flex min-h-touch items-center justify-center rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-all duration-200 hover:bg-surface-elevated active:scale-[0.97] ${FOCUS_RING}`,
};

export function buttonClass(variant: ButtonVariant = "primary", className = ""): string {
  return `${variants[variant]} ${className}`.trim();
}
