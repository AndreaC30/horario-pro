/** Paleta 2026 — alineada con docs/pliego/06-diseno-ui.md */
const PRESET_COLORS: { hex: string; name: string }[] = [
  { hex: "#2563EB", name: "Azul" },
  { hex: "#06B6D4", name: "Cian" },
  { hex: "#22C55E", name: "Verde" },
  { hex: "#F97316", name: "Naranja" },
  { hex: "#EC4899", name: "Rosa" },
  { hex: "#EAB308", name: "Amarillo" },
  { hex: "#64748B", name: "Gris" },
  { hex: "#84CC16", name: "Lima" },
  { hex: "#DC2626", name: "Rojo" },
  { hex: "#14B8A6", name: "Turquesa" },
  { hex: "#A855F7", name: "Violeta" },
  { hex: "#F43F5E", name: "Frambuesa" },
];

type ColorPickerProps = {
  value: string;
  onChange: (color: string) => void;
};

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {PRESET_COLORS.map(({ hex: color, name }) => (
        <button
          key={color}
          type="button"
          className={`h-11 w-11 rounded-full border-2 transition ${
            value === color
              ? "border-primary ring-2 ring-primary/40 ring-offset-2 ring-offset-background"
              : "border-white/20"
          }`}
          style={{ backgroundColor: color }}
          aria-label={`Color ${name}`}
          title={name}
          aria-pressed={value === color}
          onClick={() => onChange(color)}
        />
      ))}
    </div>
  );
}
