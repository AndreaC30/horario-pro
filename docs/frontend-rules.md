# Reglas del frontend (WorkShift)

Criterio principal: que la app sea fácil para cualquiera, también para personas mayores o poco acostumbradas al móvil.

## Legibilidad

- Escala de letra (`tailwind.config.js`): `text-xs` 14 px, `text-sm` 16 px, `text-base` 18 px. El texto normal es de 18 px y nada baja de 14 px.
- Etiquetas sin mayúsculas forzadas ni letra mono.
- Botones principales de 56 px de alto (`min-h-touch-lg`); el resto, 48 px como mínimo (`min-h-touch`).
- Contraste AA como mínimo. Campos y opciones con borde de 2 px (`border-border-field`, 3:1 o más).
- Botones principales sobre `bg-primary-solid` (blanco encima ≥ 5:1 en claro y oscuro). `text-primary` es para texto e iconos.
- Colores con opacidad (`bg-danger/10`…): solo con tokens que tengan `--x-rgb`. Después de compilar, `npm run check:css` lo comprueba.

## Glosario

Usa palabras de todos los días, y la misma en el botón y en el aviso.

| En vez de | Escribe |
|---|---|
| Registrar | Apuntar |
| Eliminar | Borrar |
| Duplicar | Copiar |
| Editar | Cambiar |
| Exportar CSV | Descargar para Excel |
| Estimado | Ganarás unos… |
| Tarifa, tarifa horaria | Precio por hora |
| Sin tarifa | Sin precio por hora |
| Extra conducción | Pago por conducción |
| Cliente / lugar | ¿Para quién has trabajado? |
| Hora inicio / Hora fin | Empecé a las / Terminé a las |
| Fin = ahora | Terminé ahora |
| Opciones | Más datos |
| Sesión | (evitar; «Salir» para cerrar sesión) |
