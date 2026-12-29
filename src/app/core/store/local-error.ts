/**
 * A request the app itself refuses. Shaped like the failed HTTP responses the pages were written
 * against - `status` and `error.detail` - so they react to it the same way.
 */
export class LocalError extends Error {
  readonly error: { detail: string };

  constructor(
    readonly status: 400 | 404 | 409 | 500,
    detail: string,
    /** True where the failure is a normal answer, and must not be put on screen by itself. */
    readonly silent = false,
  ) {
    super(detail);
    this.name = 'LocalError';
    this.error = { detail };
  }
}

export const invalid = (detail: string): LocalError => new LocalError(400, detail);
export const notFound = (detail: string): LocalError => new LocalError(404, detail);
export const conflict = (detail: string): LocalError => new LocalError(409, detail);

/** Refuses a number outside its range, NaN included. Null and undefined pass: absent is allowed. */
export function requireRange(
  label: string,
  value: number | null | undefined,
  min: number,
  max: number,
): void {
  if (value === null || value === undefined) return;
  if (!(value >= min && value <= max))
    throw invalid(`${label}: ${min} és ${max} közötti szám kell.`);
}

/** The trimmed text, refused when there is nothing in it or it is too long to be a name. */
export function requireName(label: string, value: string, max = 200): string {
  const trimmed = value.trim();
  if (!trimmed) throw invalid(`${label}: nem lehet üres.`);
  if (trimmed.length > max) throw invalid(`${label}: legfeljebb ${max} karakter lehet.`);
  return trimmed;
}
