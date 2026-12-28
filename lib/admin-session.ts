/** Fired when the server says the login has ended. */
export const LOGGED_OUT_EVENT = "myway-admin-logged-out";

/** Carries the server's explanation, and which form field it is about. */
export class AdminError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly field?: string,
  ) {
    super(message);
  }
}

/** Calls an admin address and returns its answer. Throws an AdminError that can be shown to staff. */
export async function adminApi<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      cache: "no-store",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new AdminError("Could not reach the website. Check your connection and try again.", 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event(LOGGED_OUT_EVENT));
    throw new AdminError(data?.error || "Something went wrong. Please try again.", res.status, data?.field);
  }
  return data as T;
}

export const errorText = (error: unknown) =>
  error instanceof AdminError ? error.message : "Something went wrong. Please try again.";
