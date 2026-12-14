import { FormEvent, useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";

import { BrandLogo } from "../components/ui/BrandLogo";
import { LegalFooterLinks } from "../components/legal/LegalDocumentLayout";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { useAuth } from "../hooks/useAuth";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { TYPE_BODY, TYPE_DISPLAY } from "../lib/typography";
import { ApiError } from "../services/apiClient";
import { forgotPassword } from "../services/authService";
import { OFFLINE_MESSAGE } from "../utils/network";

type Mode = "login" | "register" | "forgot";

function modeFromSearch(raw: string | null): Mode {
  if (raw === "register") return "register";
  if (raw === "forgot") return "forgot";
  return "login";
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, isLoading, login, register } = useAuth();
  const [mode, setMode] = useState<Mode>(() => modeFromSearch(searchParams.get("mode")));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const online = useOnlineStatus();

  useEffect(() => {
    setMode(modeFromSearch(searchParams.get("mode")));
  }, [searchParams]);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setInfo(null);
    setPassword("");
    setPassword2("");
    setAcceptTerms(false);
    if (next === "register") {
      setSearchParams({ mode: "register" }, { replace: true });
    } else if (next === "forgot") {
      setSearchParams({ mode: "forgot" }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setInfo(null);

    if (mode === "forgot") {
      setSubmitting(true);
      try {
        const res = await forgotPassword(email);
        setInfo(res.detail);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "No se pudo enviar el correo");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === "register") {
      if (password.length < 8) {
        setError("La contraseña debe tener al menos 8 caracteres");
        return;
      }
      if (password !== password2) {
        setError("Las contraseñas no coinciden");
        return;
      }
      if (!acceptTerms) {
        setError("Debes aceptar los términos y la política de privacidad");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === "register") {
        await register(email, password, acceptTerms);
      } else {
        await login(email, password);
      }
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const message =
        err instanceof ApiError && err.status === 401
          ? "Email o contraseña incorrectos"
          : err instanceof ApiError && err.status === 409
            ? "Ya existe una cuenta con ese email"
            : err instanceof ApiError
              ? err.message
              : err instanceof Error
                ? err.message
                : mode === "register"
                  ? "No se pudo crear la cuenta"
                  : "No se pudo iniciar sesión";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-8 sm:px-6">
      <div className="mb-6">
        <Link
          to="/"
          className="text-sm font-medium text-text-muted no-underline transition hover:text-primary"
        >
          ← Volver a WorkShift
        </Link>
      </div>
      <div className="mb-8 flex w-full flex-col items-center gap-3">
        <BrandLogo size="xl" showText={false} />
        <h1 className={`${TYPE_DISPLAY} text-center text-primary`}>WorkShift</h1>
        <p className={`${TYPE_BODY} text-center`}>Registra tus jornadas y controla tus ingresos.</p>
      </div>

      <div className="card">
        {mode !== "forgot" ? (
          <div
            className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-border bg-[var(--bg-soft)] p-1"
            role="tablist"
            aria-label="Acceso"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`min-h-11 rounded-lg px-3 text-sm font-medium transition ${
                mode === "login"
                  ? "bg-surface text-text-primary shadow-card"
                  : "text-text-muted hover:text-text-primary"
              }`}
              onClick={() => switchMode("login")}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={`min-h-11 rounded-lg px-3 text-sm font-medium transition ${
                mode === "register"
                  ? "bg-surface text-text-primary shadow-card"
                  : "text-text-muted hover:text-text-primary"
              }`}
              onClick={() => switchMode("register")}
            >
              Crear cuenta
            </button>
          </div>
        ) : null}

        <p className={`mb-4 ${TYPE_BODY}`}>
          {mode === "login"
            ? "Accede a tu cuenta"
            : mode === "register"
              ? "Crea una cuenta nueva"
              : "Recuperar contraseña"}
        </p>

        <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)}>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          {mode !== "forgot" ? (
            <div>
              <Label htmlFor="password">
                {mode === "register" ? "Contraseña (mín. 8)" : "Contraseña"}
              </Label>
              <Input
                id="password"
                type="password"
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                required
                minLength={mode === "register" ? 8 : undefined}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          ) : null}
          {mode === "register" ? (
            <div>
              <Label htmlFor="password2">Repetir contraseña</Label>
              <Input
                id="password2"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="••••••••"
                value={password2}
                onChange={(e) => setPassword2(e.target.value)}
              />
            </div>
          ) : null}

          {mode === "register" ? (
            <label
              htmlFor="accept_terms"
              className="flex min-h-touch cursor-pointer items-start gap-3 text-sm text-text-secondary"
            >
              <input
                id="accept_terms"
                type="checkbox"
                className="mt-1 h-4 w-4 shrink-0 rounded border-border accent-primary"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                required
              />
              <span>
                He leído y acepto los{" "}
                <Link to="/terminos" className="font-medium text-primary no-underline hover:text-primary-hover">
                  términos de uso
                </Link>{" "}
                y la{" "}
                <Link to="/privacidad" className="font-medium text-primary no-underline hover:text-primary-hover">
                  política de privacidad
                </Link>
                .
              </span>
            </label>
          ) : null}

          {mode === "login" ? (
            <button
              type="button"
              className="text-sm font-medium text-primary hover:text-primary-hover"
              onClick={() => switchMode("forgot")}
            >
              ¿Olvidaste tu contraseña?
            </button>
          ) : null}

          {mode === "forgot" ? (
            <button
              type="button"
              className="text-sm font-medium text-primary hover:text-primary-hover"
              onClick={() => switchMode("login")}
            >
              Volver a entrar
            </button>
          ) : null}

          {!online ? <p className="text-sm text-warning">{OFFLINE_MESSAGE}</p> : null}
          {error ? (
            <div className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger" role="alert">
              {error}
            </div>
          ) : null}
          {info ? (
            <div className="rounded-lg border border-border bg-[var(--bg-soft)] px-3 py-2 text-sm text-text-secondary">
              {info}
            </div>
          ) : null}

          <Button type="submit" className="w-full" loading={submitting} disabled={!online}>
            {mode === "register"
              ? "Crear cuenta"
              : mode === "forgot"
                ? "Enviar enlace"
                : "Entrar"}
          </Button>
        </form>
        <LegalFooterLinks className="mt-6 text-center" />
      </div>
    </div>
  );
}
