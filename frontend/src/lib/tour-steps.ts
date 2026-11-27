export type TourStep = {
  /** Matches `[data-tour="…"]` in the DOM. */
  target: string;
  title: string;
  body: string;
  /** Route that must be active so the target exists (or bottom nav is visible). */
  path?: string;
};

/** Five-step product tour for first-time (and replayable) guidance. */
export const WORKSHIFT_TOUR_STEPS: TourStep[] = [
  {
    target: "hoy",
    title: "Hoy",
    body: "Aquí ves las horas de hoy y lo que ganarás en cuanto apuntes una jornada.",
    path: "/dashboard",
  },
  {
    target: "mes",
    title: "Este mes",
    body: "Lo que llevas este mes y esta semana, y un botón para apuntar otra jornada.",
    path: "/dashboard",
  },
  {
    target: "jornada-form",
    title: "Nueva jornada",
    body: "Elige para quién trabajaste y a qué horas. La app calcula las horas y lo que ganarás.",
    path: "/jornada/nueva",
  },
  {
    target: "nav-clientes",
    title: "Clientes",
    body: "Apunta a tus clientes con un color y, si quieres, su precio por hora.",
    path: "/clientes",
  },
  {
    target: "nav-historial",
    title: "Historial",
    body: "Mira y cambia las jornadas que ya apuntaste.",
    path: "/historial",
  },
];
