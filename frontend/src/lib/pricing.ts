/** Commercial packaging (Fase 5). Internal reference — not shown on landing until we have traction. */

/** Hero / positioning (public). */
export const PRICING_VALUE_PROP =
  "Para autónomos y freelancers que trabajan por horas: registra jornadas, clientes y € estimados sin Excel.";

/** Hidden from landing (2026-08-28): focus on users first, charge in Fase 6 when ready. */
export const SHOW_PUBLIC_PRICING = false;

export const PRICING_PLAN_NAME = "Freelancer";
export const PRICING_MONTHLY_EUR = "4,99";
export const PRICING_YEARLY_EUR = "49";

export const PRICING_EARLY_ACCESS_NOTE =
  "Early access: acceso completo gratis mientras preparamos el cobro. Avisaremos antes de activar la suscripción.";

export const PRICING_INCLUDED = [
  "Jornadas y clientes ilimitados",
  "Dashboard hoy, semana y mes",
  "Historial, calendario y export CSV",
  "Extras de conducción y notas en cada jornada",
  "PWA instalable en el móvil",
  "Recuperación de contraseña por email",
] as const;

export const PRICING_NOT_INCLUDED = [
  "Equipos ni multi-usuario",
  "Informes PDF",
  "App nativa en tiendas (App Store / Play)",
  "Nóminas ni facturación legal",
] as const;
