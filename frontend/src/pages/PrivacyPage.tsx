import { LegalDocumentLayout } from "../components/legal/LegalDocumentLayout";
import { LEGAL_CONTACT_EMAIL, LEGAL_LAST_UPDATED } from "../lib/legal";

export function PrivacyPage() {
  return (
    <LegalDocumentLayout title="Política de privacidad">
      <p className="text-sm text-text-muted">
        <strong>Última actualización:</strong> {LEGAL_LAST_UPDATED}
      </p>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">1. Responsable</h2>
        <p>
          El responsable del tratamiento es el titular del servicio WorkShift (
          <a href="https://workshift.andreacruz.es" className="text-primary">
            workshift.andreacruz.es
          </a>
          ). Contacto:{" "}
          <a href={`mailto:${LEGAL_CONTACT_EMAIL}`} className="text-primary">
            {LEGAL_CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">2. Datos que tratamos</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Email y contraseña (hash) para la cuenta.</li>
          <li>Nombre para mostrar (opcional).</li>
          <li>Clientes, jornadas laborales, notas, extras de conducción e importes estimados.</li>
          <li>Datos técnicos mínimos (logs de acceso, IP en rate limit de seguridad).</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">3. Finalidad y base legal</h2>
        <p>
          Prestamos el servicio de registro de jornadas y cálculo de horas/ingresos estimados. La base
          legal es la ejecución del contrato (cuenta de usuario) y, en su caso, el consentimiento al
          registrarte.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">4. Conservación</h2>
        <p>
          Conservamos los datos mientras mantengas la cuenta activa. Puedes solicitar la eliminación
          escribiendo a {LEGAL_CONTACT_EMAIL}.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">5. Cesiones y almacenamiento</h2>
        <p>
          No vendemos tus datos. El servicio se aloja en servidores gestionados por el titular (VPS en la
          UE). Solo usamos proveedores necesarios para el correo de recuperación de contraseña (SMTP).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">6. Tus derechos (RGPD)</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Acceso, rectificación y supresión de tus datos.</li>
          <li>Portabilidad: puedes exportar tus jornadas en CSV desde Historial.</li>
          <li>Limitación u oposición cuando corresponda.</li>
          <li>Reclamación ante la AEPD si lo consideras necesario.</li>
        </ul>
        <p>
          Para ejercer derechos:{" "}
          <a href={`mailto:${LEGAL_CONTACT_EMAIL}`} className="text-primary">
            {LEGAL_CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>

      <p className="text-sm text-text-muted">
        Este texto es informativo y no sustituye asesoramiento legal personalizado.
      </p>
    </LegalDocumentLayout>
  );
}
