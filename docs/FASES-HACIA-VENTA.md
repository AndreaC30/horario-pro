# WorkShift — Fases hacia producto vendible

Objetivo: cerrar huecos de **fiabilidad → confianza → cobro**, uno por uno.  
**Fuera de alcance por ahora:** revisión del cálculo `driving_extra` / € (fase posterior).

---

## Reglas fijas (producción con datos reales)

1. **No perder datos.** Antes de cualquier cambio de esquema, deploy o migración: backup verificado.
2. **Cuentas protegidas — no tocar su contenido** (ni borrar, ni “limpiar”, ni migrar a mano sus filas):
   - `andreacruz_30@hotmail.com` (user id **1**) — uso real prioritario
   - `maricosa30@gmail.com` (user id **3**) — uso real
3. Cuentas de prueba (`userprueba`, etc.) sí se pueden usar para ensayos.
4. Preferir cambios **aditivos** (columnas nuevas, flags, tablas nuevas). Evitar DROP / rewrites destructivos.
5. Probar en local (o con dump anónimo) antes de desplegar en `workshift.andreacruz.es`.
6. Tras cada fase en prod: smoke (`/health`, login) + comprobar que id 1 sigue intacto (conteo de jornadas/clientes).

---

## Mapa de fases

| Fase | Nombre | Para qué | Dependencias |
|------|--------|----------|--------------|
| **0** | Blindaje y baseline | Poder revertir y medir | — |
| **1** | Backups automáticos | No perder datos | Fase 0 |
| **2** | SMTP + recuperar contraseña | Uso diario serio / soporte | Fase 1 |
| **3** | Rate limit login | Seguridad básica | Fase 1 |
| **4** | Legal (privacidad, ToS, consentimiento) | Confianza / UE | Fase 1 |
| **5** | Packaging comercial (precio, landing) | Saber qué se vende | Fase 4 recomendada |
| **6** | Pagos (Stripe / plan único) | Cobrar | Fases 2 + 4 + 5 |
| **7** | Timer en curso (UI) | UX (no bloquea venta) | — |
| **8** | Cálculo € + `driving_extra` | **Aplazado** | Cuando se pida |
| **9+** | Orgs / roles B2B | Solo si se vende a equipos | Decisión de negocio |

Orden de ejecución acordado: **0 → 1 → 2 → 3 → 4 → 5 → 6**, luego 7. La 8 queda aparcada.

---

## Fase 0 — Blindaje y baseline

**Hecho cuando:**
- [x] Backup manual completo de Postgres en el VPS (dump en disco seguro).
- [x] Anotados conteos baseline de la cuenta protegida id 1: nº clientes, nº jornadas (y opcionalmente id 3).
- [x] Documento/regla de “no tocar estas cuentas” leída y aceptada en el chat de trabajo.
- [x] Confirmado dominio y health: `https://workshift.andreacruz.es/health`.

**Completada:** 2026-08-27  
**Health:** `200` `{"status":"ok","database":"connected"}`  
**Deploy:** rama `develop` @ `964346b`  
**Backup Fase 0:** `/var/backups/horariopro/horario_pro-fase0-20260827-111031.sql.gz` (gzip OK; incluye COPY users/clients/shifts)

**No incluye:** cambios de código de producto.

---

## Fase 1 — Backups automáticos

**Decisión:** retención **`RETENTION_DAYS=15`** (máx. ~15 dumps diarios; no acumular más).

**Hecho cuando:**
- [x] Script `deploy/scripts/backup-postgres.sh` operativo en el VPS (contenedor real `horario-db`).
- [x] Cron diario (03:30) con `RETENTION_DAYS=15`.
- [x] Al menos **una restauración de prueba** en entorno no productivo (DB temporal `horario-db-restore-test`, destruida después).
- [x] Ruta de backups documentada (dónde están, retención).

**Completada:** 2026-08-27  
**Cron:** `30 3 * * *` → `/var/backups/horariopro` + log `/var/log/horariopro-backup.log`  
**Restore test:** id1 = 5 clientes / 66 jornadas (igual que baseline); prod intacto tras la prueba.  
**Health post-fase:** ok.

**Riesgo:** bajo si solo se añade cron/script.  
**Verificación post-fase:** app sigue up; conteos id 1 = baseline.

---

## Fase 2 — SMTP + recuperación de contraseña

**Hecho cuando:**
- [x] Variables SMTP en `.env` del VPS (reutiliza mismo SMTP que GastoDeHoy; sin versionar secretos).
- [x] Email de prueba enviado correctamente.
- [x] Flujo forgot-password → email → reset funciona con cuenta de **prueba** (`gastodehoy+workshiftfase2@gmail.com`).
- [x] Landing/copy ya no dice que no hay recovery.

**Completada:** 2026-08-28  
**Cambios:** `SMTP_*` en `.env` VPS; compose + override pasan vars al backend; landing actualizada.  
**Verificación:** id 1 sigue **5 clientes / 66 jornadas**; API `/forgot-password` responde OK.

**Prohibido:** resetear o alterar la contraseña de `andreacruz_30@hotmail.com` en pruebas.  
**Verificación:** login id 1 sigue OK; no se ha tocado su fila salvo lo que el propio usuario haga.

---

## Fase 3 — Rate limit en login

**Hecho cuando:**
- [x] Límite en backend ante intentos fallidos de login (y forgot-password por IP).
- [x] Usuario legítimo no queda bloqueado en uso normal (10 fallos / 15 min; login correcto no cuenta).
- [x] Documentado umbral en `deploy/README.md` y `backend/.env.example`.

**Completada:** 2026-08-28  
**Umbrales:** login **10** fallos / **15 min** por IP; forgot-password **5** / **15 min** por IP.  
**Implementación:** `backend/app/core/rate_limit.py` + router auth.

**Riesgo:** bajo-medio (mal configurado puede bloquear IPs legítimas — probar con cuidado).

---

## Fase 4 — Legal mínimo UE

**Hecho cuando:**
- [x] Página de Política de privacidad (`/privacidad`).
- [x] Página de Términos de uso (`/terminos`).
- [x] Registro exige aceptación (checkbox + `terms_accepted_at` / `terms_version` en BD).
- [x] Enlaces visibles en landing, registro y cuenta.
- [ ] **Subtarea RGPD (futuro):** borrado de cuenta self-service (`DELETE /me`); hoy export CSV + contacto email.

**Completada:** 2026-08-28  
**Versión legal:** `2026-08-28` · usuarios existentes (id 1, 3) sin re-consentir (campos null).

**Notas:** textos pueden ser plantilla revisable; no sustituyen abogado, pero son mínimos para cobrar con seriedad.

---

## Fase 5 — Packaging comercial

**Hecho cuando:**
- [x] Frase de venta: para quién (freelancer) y qué problema resuelve.
- [x] Precio tentativo (plan único) escrito: **4,99 €/mes** o **49 €/año** — ver `docs/PACKAGING-COMERCIAL.md`.
- [x] Landing actualizada: early access gratis + precio futuro visible.
- [x] Lista “incluido / no incluido” en landing.

**Completada:** 2026-08-28  
**Estado cobro:** aún no activo (Fase 6). Early access = acceso completo gratis con aviso previo.

**No requiere** Stripe todavía.

---

## Fase 6 — Pagos (Stripe, plan único B2C)

**Hecho cuando:**
- [ ] Cuenta Stripe + claves en secretos del VPS.
- [ ] Checkout / portal de cliente.
- [ ] Acceso premium (o app completa) ligado a suscripción activa.
- [ ] Webhooks idempotentes; usuarios existentes (id 1, id 3) **no pierden acceso** durante la transición (grandfather / trial / plan free-to-paid acordado).
- [ ] Prueba con tarjeta de test; nunca con datos reales de las cuentas protegidas como “conejillo” destructivo.

**Decisión previa obligatoria:** ¿id 1 e id 3 quedan en plan gratuito de por vida / trial largo?

---

## Fase 7 — Timer en curso (UI)

**Hecho cuando:**
- [ ] UI para iniciar/parar timer (tabla `active_timers` ya existe).
- [ ] No rompe el flujo actual de “crear jornada manual”.

Opcional respecto a la venta; se puede intercalear tras fase 2 si hay tiempo.

---

## Fase 8 — Cálculo € + driving_extra *(APLAZADA)*

No ejecutar hasta petición explícita.  
Incluirá contrato de fórmula, tests y comprobación con datos reales **en lectura** (sin reescribir historial a ciegas).

---

## Cómo trabajamos cada fase

1. Acordar: “empezamos fase N”.
2. Checklist de la fase + plan de rollback.
3. Implementar en repo local → commit → push (cuando indiques).
4. Backup fresco en VPS → deploy.
5. Smoke + conteos cuentas protegidas.
6. Marcar fase como hecha en este documento.
7. Solo entonces pasar a N+1.

---

## Baseline inicial (Fase 0 — 2026-08-27)

| User | Email | Clientes | Jornadas | Fecha snapshot |
|------|-------|----------|-----------|----------------|
| 1 | andreacruz_30@hotmail.com | **5** | **66** | 2026-08-27 |
| 3 | maricosa30@gmail.com | **0** | **0** | 2026-08-27 |

Totales DB en ese momento: **3** users, **5** clients, **66** shifts (todo el historial de jornadas pertenece a id 1).

URL: https://workshift.andreacruz.es  
VPS path: `/root/horario-pro`  
Branch en VPS: `develop` @ `964346b` (main existe pero el stack corre desde develop).  
Backup: `/var/backups/horariopro/horario_pro-fase0-20260827-111031.sql.gz`
