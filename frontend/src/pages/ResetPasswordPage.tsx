import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";

import { LegalFooterLinks } from "../components/legal/LegalDocumentLayout";
import { BrandLogo } from "../components/ui/BrandLogo";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { TYPE_BODY, TYPE_DISPLAY } from "../lib/typography";
import { ApiError } from "../services/apiClient";
import { resetPassword } from "../services/authService";
import { OFFLINE_MESSAGE } from "../utils/network";

/** El token llega como #token=... (no se envía al servidor); se lee una vez y se borra de la URL. */
function readTokenFromHash(): string {
  const token = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("token") ?? "";
  if (token) {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  return token;
}

export function ResetPasswordPage() {
  const [token] = useState(readTokenFromHash);
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const online = useOnlineStatus();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    if (password !== password2) {
      setError("Las contraseñas no coinciden");
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo cambiar la contraseña");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-8 sm:px-6">
      <div className="mb-8 flex w-full flex-col items-center gap-3">
        <BrandLogo size="xl" showText={false} />
        <h1 className={`${TYPE_DISPLAY} text-center text-primary`}>WorkShift</h1>
      </div>

      <div className="card">
        {done ? (
          <div className="space-y-4">
            <p className={TYPE_BODY}>Contraseña cambiada. Ya puedes entrar con la nueva.</p>
            <Link to="/login" className="btn-primary block w-full text-center no-underline">
              Ir a entrar
            </Link>
          </div>
        ) : !token ? (
          <div className="space-y-4">
            <p className={TYPE_BODY}>
              El enlace no es válido. Pide uno nuevo desde «¿Olvidaste tu contraseña?».
            </p>
            <Link
              to="/login?mode=forgot"
              className="text-sm font-medium text-primary no-underline hover:text-primary-hover"
            >
              Pedir un enlace nuevo
            </Link>
          </div>
        ) : (
          <>
            <p className={`mb-4 ${TYPE_BODY}`}>Elige tu contraseña nueva</p>
            <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)}>
              <div>
                <Label htmlFor="new-password">Contraseña nueva (mín. 8)</Label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="new-password2">Repetir contraseña</Label>
                <Input
                  id="new-password2"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  value={password2}
                  onChange={(e) => setPassword2(e.target.value)}
                />
              </div>
              {!online ? <p className="text-sm text-warning">{OFFLINE_MESSAGE}</p> : null}
              {error ? (
                <div className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger">
                  {error}
                </div>
              ) : null}
              <Button type="submit" className="w-full" loading={submitting} disabled={!online}>
                Guardar contraseña
              </Button>
            </form>
          </>
        )}
        <LegalFooterLinks className="mt-6 text-center" />
      </div>
    </div>
  );
}
