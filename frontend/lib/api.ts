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

  if (typeof message === "string" && message.length > 0) {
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
 * Le type générique décrit la forme attendue par l'appelant. Les données
 * provenant du réseau restent des données externes et doivent être validées
 * si une validation d'exécution stricte est nécessaire.
 *
 * @param endpoint Chemin relatif à la racine de l'API.
 * @param options Options natives de fetch.
 * @returns La réponse désérialisée dans le type attendu.
 * @throws Une erreur contenant le message retourné par l'API.
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    throw new Error(
      getErrorMessage(payload) ?? `Erreur API (${response.status})`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const payload: unknown = await response.json();
  return payload as T;
}
