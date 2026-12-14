# WorkShift — Packaging comercial (Fase 5)

Documento de referencia para landing, ventas y fase 6 (Stripe). **No cobra todavía.**

---

## Frase de venta

**Para quién:** autónomos y freelancers que trabajan por horas con varios clientes o lugares.

**Problema:** llevas las horas en la cabeza, en WhatsApp o en hojas sueltas; no sabes al momento cuánto llevas este mes ni cuánto te deben los extras de conducción.

**Promesa:** WorkShift concentra jornadas, clientes y € estimados en una PWA en el móvil — registrar en segundos y revisar hoy / semana / mes sin Excel.

---

## Precio tentativo (plan único B2C)

| | |
|---|---|
| **Plan** | Freelancer |
| **Precio objetivo** | **4,99 €/mes** o **49 €/año** (~2 meses gratis) |
| **Qué incluye** | Todo el producto actual (sin límites artificiales de jornadas/clientes) |
| **Estado hoy** | **Early access — gratis** hasta activar pagos (Fase 6) |
| **Usuarios actuales** | Mantendrán acceso (grandfather / aviso previo antes de cobrar) |

> Revisar precio antes de Stripe según feedback; rango razonable B2C España: 3–7 €/mes.

---

## Incluido / no incluido

### Incluido (hoy)

- Cuenta personal con login seguro
- Clientes con tarifa horaria y color
- Registro de jornadas (inicio, fin, pausa, notas, extra conducción)
- Dashboard: hoy, semana, mes + ingresos estimados
- Historial con filtros y calendario
- Export CSV
- PWA instalable en móvil
- Recuperación de contraseña por email
- Copia de seguridad en servidor (operación)

### No incluido (v1 / futuro)

- Equipos, invitaciones ni roles (B2B)
- Informes PDF para cliente o gestoría
- Timer / cronómetro en curso (en roadmap)
- App en App Store / Play Store (es PWA)
- Nóminas, facturación legal ni control horario obligatorio
- Soporte telefónico 24/7
- Open API pública

---

## Mensajes clave en landing

1. Hero: autónomos / por horas — no “app genérica”.
2. Bloque precio: plan Freelancer + “gratis durante early access”.
3. Lista incluido / no incluido transparente.
4. CTA: “Crear cuenta gratis” (no “gratis para siempre sin contexto”).

---

## Próximo paso (Fase 6)

- Stripe Checkout + portal
- Flag `subscription_status` o similar
- Decisión explícita: id 1 e id 3 → plan gratuito de por vida o aviso 90 días
