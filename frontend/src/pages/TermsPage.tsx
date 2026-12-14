import { LegalDocumentLayout } from "../components/legal/LegalDocumentLayout";
import { LEGAL_CONTACT_EMAIL, LEGAL_LAST_UPDATED, LEGAL_TERMS_VERSION } from "../lib/legal";

export function TermsPage() {
  return (
    <LegalDocumentLayout title="Términos de uso">
      <p className="text-sm text-text-muted">
        <strong>Versión:</strong> {LEGAL_TERMS_VERSION} · <strong>Actualizado:</strong>{" "}
        {LEGAL_LAST_UPDATED}
      </p>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">1. Objeto</h2>
        <p>
          WorkShift es una aplicación web para registrar jornadas laborales, clientes y estimar ingresos
          por horas. Al crear cuenta aceptas estos términos.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">2. Cuenta y uso</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Eres responsable de la veracidad de los datos que introduces.</li>
          <li>Debes mantener tu contraseña en secreto.</li>
          <li>No uses el servicio para fines ilícitos ni para intentar acceder a datos ajenos.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">3. Naturaleza del servicio</h2>
        <p>
          WorkShift ayuda a llevar un registro personal o profesional de horas; no sustituye software de
          nóminas, control horario legal obligatorio ni asesoramiento fiscal/laboral. Los importes mostrados
          son estimaciones según las tarifas que configures.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">4. Disponibilidad</h2>
        <p>
          Procuramos mantener el servicio disponible, pero puede haber interrupciones por mantenimiento o
          causas técnicas. Recomendamos exportar CSV periódicamente como copia de tus datos.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">5. Propiedad intelectual</h2>
        <p>
          La aplicación, marca y código son del titular del servicio. Tus datos (jornadas, clientes, notas)
          son tuyos.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">6. Cancelación</h2>
        <p>
          Puedes dejar de usar el servicio en cualquier momento. Para eliminar tu cuenta y datos, escribe a{" "}
          <a href={`mailto:${LEGAL_CONTACT_EMAIL}`} className="text-primary">
            {LEGAL_CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">7. Limitación de responsabilidad</h2>
        <p>
          El servicio se ofrece «tal cual». No respondemos de decisiones laborales, fiscales o económicas
          que tomes basándote únicamente en la app.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-text-primary">8. Contacto</h2>
        <p>
          Dudas sobre estos términos:{" "}
          <a href={`mailto:${LEGAL_CONTACT_EMAIL}`} className="text-primary">
            {LEGAL_CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>

      <p className="text-sm text-text-muted">
        Plantilla orientativa; revisa con asesor legal si comercializas el producto a terceros.
      </p>
    </LegalDocumentLayout>
  );
}
