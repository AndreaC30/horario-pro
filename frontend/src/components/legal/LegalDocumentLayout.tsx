import { Link } from "react-router-dom";

import { BrandLogo } from "../ui/BrandLogo";
import { TYPE_BODY, TYPE_DISPLAY, TYPE_EYEBROW } from "../../lib/typography";

type LegalDocumentLayoutProps = {
  title: string;
  children: React.ReactNode;
  backTo?: string;
};

export function LegalDocumentLayout({ title, children, backTo = "/" }: LegalDocumentLayoutProps) {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <header className="border-b border-border/70 px-4 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <BrandLogo size="sm" showText={false} />
          <Link
            to={backTo}
            className="text-sm font-medium text-primary no-underline hover:text-primary-hover"
          >
            Volver
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8 pb-16">
        <p className={TYPE_EYEBROW}>Legal</p>
        <h1 className={`${TYPE_DISPLAY} mt-1`}>{title}</h1>
        <div className={`${TYPE_BODY} mt-6 space-y-6`}>{children}</div>
      </main>
    </div>
  );
}

export function LegalFooterLinks({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs text-text-muted ${className}`}>
      <Link to="/terminos" className="text-text-secondary no-underline hover:text-primary">
        Términos de uso
      </Link>
      {" · "}
      <Link to="/privacidad" className="text-text-secondary no-underline hover:text-primary">
        Política de privacidad
      </Link>
    </p>
  );
}
