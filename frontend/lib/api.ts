const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

type ApiErrorPayload = {
  message?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getErrorMessage(payload: unknown): string | undefined {
  if (!isRecord(payload)) return undefined;

  const message = (payload as ApiErrorPayload).message;

  if (typeof message === "string" && message.trim().length > 0) {
    return message;
  }

  if (Array.isArray(message)) {
    const messages = message.filter(
      (item): item is string => typeof item === "string",
    );
    return messages.length > 0 ? messages.join(", ") : undefined;
  }

  return undefined;
}

/**
 * Envoie une requête HTTP à l'API FLOWSPOT.
 *
 * Les en-têtes sont construits avec Headers afin de prendre en charge les
 * objets Headers, les tuples et les objets simples acceptés par fetch.
 * Les erreurs réseau et HTTP sont converties en messages exploitables.
 *
 * @param endpoint Chemin relatif à la racine de l'API.
 * @param options Options natives de fetch.
 * @returns La réponse désérialisée dans le type attendu.
 * @throws Une erreur si le serveur est inaccessible ou retourne un statut HTTP en erreur.
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  if (!endpoint.startsWith("/") || endpoint.startsWith("//")) {
    throw new Error("Le chemin de l'API est invalide.");
  }

  const headers = new Headers(options.headers);
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("flowspot_token");
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  headers.set("Accept", "application/json");

  if (
    options.body &&
    !(typeof FormData !== "undefined" && options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      cache: "no-store",
    });
  } catch {
    throw new Error("Impossible de joindre le serveur. Vérifiez que l'API est démarrée.");
  }

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    throw new Error(
      getErrorMessage(payload) ?? `Erreur API (${response.status})`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const payload: unknown = await response.json().catch(() => {
    throw new Error("La réponse du serveur est invalide.");
  });

  return payload as T;
}
