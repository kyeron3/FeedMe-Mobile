/**
 * The same app runs in two places: on a phone or tablet, where it keeps everything itself, and in
 * the browser of the Mac, where the program in mac/ serves it and keeps the diary in a file.
 */
export function onMac(): boolean {
  return document.querySelector('meta[name="feedme-mac"]') !== null;
}

/** What the program answered with instead of doing it. Status 0: it is not running. */
export class MacProgramError extends Error {
  constructor(
    readonly status: number,
    detail: string,
  ) {
    super(detail);
    this.name = 'MacProgramError';
  }
}

export async function askMacProgram<T>(
  method: 'GET' | 'POST' | 'DELETE',
  path: string,
  body?: unknown,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/${path}`, {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new MacProgramError(0, 'Nem fut a FeedMe Mobile a Macen. Indítsd el, és próbáld újra.');
  }

  const answer = await response.json().catch(() => ({}));
  if (!response.ok) throw new MacProgramError(response.status, answer.detail ?? 'Nem sikerült.');
  return answer as T;
}
