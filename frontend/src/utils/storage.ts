const TOKEN_KEY = "horariopro_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  // Los datos de la API en caché (service worker) no deben sobrevivir a la sesión.
  if (typeof caches !== "undefined") {
    void caches.delete("horario-api").catch(() => undefined);
  }
}
